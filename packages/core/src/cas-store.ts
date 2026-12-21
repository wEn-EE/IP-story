import type { Acl, ActorRef, AiLabel, CanonLevel, Namespace, Provenance, SzObject, SzObjectType, UID } from '@ip-hua/contracts';
import { contentHash, createUid, UidRegistry } from './uid-registry.js';

export class NamespaceIsolationError extends Error {
  constructor(
    public readonly callerNamespace: Namespace,
    public readonly targetNamespace: Namespace,
    public readonly targetUid: UID,
  ) {
    super(
      `[ISOLATION_VIOLATION] Context "${callerNamespace}" is forbidden from mutating "${targetNamespace}" object ${targetUid}`,
    );
    this.name = 'NamespaceIsolationError';
  }
}

export interface WriteObjectInput<TPayload = unknown> {
  uid?: UID;
  type: SzObjectType;
  title?: string;
  payload: TPayload;
  createdBy?: ActorRef;
  canonLevel?: CanonLevel;
  namespace?: Namespace;
  tags?: string[];
  parents?: UID[];
  derivedFrom?: UID[];
  provenance?: Provenance;
  aiLabel?: AiLabel;
  readOnly?: boolean;
}

/**
 * 内容寻址存储 + 命名空间硬隔离（author:// / play:// / fork://）
 * 保证玩家数据绝对无法反向污染作者权威库（§10.1 / §15 破坏性隔离测试靶点）
 */
export class ContentAddressedStore {
  private blobs = new Map<string, string>(); // contentHash -> serialized JSON
  private objects = new Map<UID, SzObject>();
  public readonly registry = new UidRegistry();

  put<TPayload>(
    input: WriteObjectInput<TPayload>,
    callerNamespace: Namespace = input.namespace ?? 'author://',
  ): SzObject<TPayload> {
    const uid = input.uid ?? createUid(input.type);
    const existing = this.objects.get(uid);

    // HARD ISOLATION GATE:
    // 1. play:// can NEVER write to author:// or mutate an existing author:// object
    // 2. fork:// cannot mutate author:// in-place (must fork to a new UID in fork://)
    const targetNamespace = existing?.acl.namespace ?? input.namespace ?? callerNamespace;
    if (callerNamespace === 'play://' && targetNamespace !== 'play://') {
      throw new NamespaceIsolationError(callerNamespace, targetNamespace, uid);
    }
    if (callerNamespace === 'fork://' && targetNamespace === 'author://') {
      throw new NamespaceIsolationError(callerNamespace, targetNamespace, uid);
    }
    if (existing?.acl.readOnly && callerNamespace !== 'author://') {
      throw new NamespaceIsolationError(callerNamespace, existing.acl.namespace, uid);
    }

    const serialized = JSON.stringify(input.payload);
    const hash = contentHash(serialized);
    this.blobs.set(hash, serialized);

    const now = new Date().toISOString();
    const acl: Acl = {
      namespace: targetNamespace,
      ownerId: existing?.acl.ownerId ?? (callerNamespace === 'play://' ? 'local-player' : 'local-author'),
      visibility: existing?.acl.visibility ?? 'private',
      readOnly: input.readOnly ?? existing?.acl.readOnly ?? false,
    };

    const obj: SzObject<TPayload> = {
      uid,
      type: input.type,
      schemaVersion: 1,
      parents: input.parents ?? (existing ? [existing.uid] : []),
      contentHash: hash,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
      createdBy: input.createdBy ?? { kind: 'human', id: 'local-author' },
      canonLevel: input.canonLevel ?? existing?.canonLevel ?? 'canonical',
      acl,
      tags: input.tags ?? existing?.tags ?? [],
      derivedFrom: input.derivedFrom ?? existing?.derivedFrom,
      provenance: input.provenance ?? existing?.provenance,
      aiLabel: input.aiLabel ?? existing?.aiLabel,
      title: input.title ?? existing?.title ?? uid,
      payload: input.payload,
    };

    this.objects.set(uid, obj);
    this.registry.markExplicit(uid);
    this.registry.register(obj);
    return obj;
  }

  get<TPayload = unknown>(uid: UID): SzObject<TPayload> | null {
    const obj = this.objects.get(uid);
    if (!obj) return null;
    // Deep clone on read so callers in play:// cannot mutate author:// object references in memory
    return structuredClone(obj) as SzObject<TPayload>;
  }

  getBlob(hash: string): string | null {
    return this.blobs.get(hash) ?? null;
  }

  delete(uid: UID, callerNamespace: Namespace = 'author://'): boolean {
    const existing = this.objects.get(uid);
    if (!existing) return false;
    if (callerNamespace !== 'author://' && existing.acl.namespace === 'author://') {
      throw new NamespaceIsolationError(callerNamespace, existing.acl.namespace, uid);
    }
    this.objects.delete(uid);
    this.registry.unregister(uid);
    return true;
  }

  /** 显式派生 author:// -> fork://，保留 derivedFrom 血缘链 */
  fork<TPayload = unknown>(sourceUid: UID, actorId: string): SzObject<TPayload> {
    const source = this.get<TPayload>(sourceUid);
    if (!source) {
      throw new Error(`Cannot fork missing UID: ${sourceUid}`);
    }
    const newUid = createUid(source.type as SzObjectType);
    return this.put(
      {
        uid: newUid,
        type: source.type as SzObjectType,
        title: `${source.title ?? source.uid} (派生)`,
        payload: source.payload,
        namespace: 'fork://',
        createdBy: { kind: 'human', id: actorId },
        canonLevel: source.canonLevel,
        tags: [...source.tags, 'forked'],
        derivedFrom: [...(source.derivedFrom ?? []), source.uid],
        aiLabel: source.aiLabel,
      },
      'fork://',
    );
  }

  listByNamespace(namespace: Namespace): SzObject[] {
    return Array.from(this.objects.values())
      .filter((o) => o.acl.namespace === namespace)
      .map((o) => structuredClone(o));
  }

  listByType<TPayload = unknown>(type: string, namespace?: Namespace): SzObject<TPayload>[] {
    return Array.from(this.objects.values())
      .filter((o) => o.type === type && (!namespace || o.acl.namespace === namespace))
      .map((o) => structuredClone(o) as SzObject<TPayload>);
  }

  exportAll(): { objects: SzObject[]; blobs: Record<string, string> } {
    return {
      objects: Array.from(this.objects.values()).map((o) => structuredClone(o)),
      blobs: Object.fromEntries(this.blobs.entries()),
    };
  }

  importAll(bundle: { objects: SzObject[]; blobs?: Record<string, string> }): void {
    if (bundle.blobs) {
      for (const [k, v] of Object.entries(bundle.blobs)) {
        this.blobs.set(k, v);
      }
    }
    for (const obj of bundle.objects) {
      this.objects.set(obj.uid, structuredClone(obj));
      this.registry.markExplicit(obj.uid);
      this.registry.register(obj);
    }
  }
}
