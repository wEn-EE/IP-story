import { isValidUid, parseUid, type SzObject, type SzObjectType, type UID } from '@ip-hua/contracts';

/** Fast deterministic 64-bit-like hex hash (universal Browser + Node, sync) */
export function contentHash(input: unknown): string {
  const str = typeof input === 'string' ? input : stableStringify(input);
  let h1 = 0xdeadbeef ^ str.length;
  let h2 = 0x41c6ce57 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (
    (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0')
  );
}

export function stableStringify(value: unknown): string {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return '[' + value.map(stableStringify).join(',') + ']';
  }
  const keys = Object.keys(value as Record<string, unknown>).sort();
  return (
    '{' +
    keys
      .map((k) => `${JSON.stringify(k)}:${stableStringify((value as Record<string, unknown>)[k])}`)
      .join(',') +
    '}'
  );
}

let seqCounter = 0;

export function createUid<T extends SzObjectType>(type: T, deterministicSeed?: string): UID<T> {
  if (deterministicSeed) {
    return `sz:${type}:${contentHash(`${type}:${deterministicSeed}`)}` as UID<T>;
  }
  seqCounter += 1;
  const rand = Math.floor(Math.random() * 0xffffffff)
    .toString(36)
    .padStart(6, '0');
  const ts = Date.now().toString(36).slice(-5);
  const seq = seqCounter.toString(36).padStart(2, '0');
  return `sz:${type}:${ts}${seq}${rand}` as UID<T>;
}

const UID_GLOBAL_REGEX = /sz:[a-z]+:[a-zA-Z0-9_-]{4,64}/g;

export function extractUidsFromValue(value: unknown): UID[] {
  const found = new Set<UID>();
  const walk = (v: unknown) => {
    if (typeof v === 'string') {
      const matches = v.match(UID_GLOBAL_REGEX);
      if (matches) {
        for (const m of matches) {
          if (isValidUid(m)) found.add(m);
        }
      }
      return;
    }
    if (Array.isArray(v)) {
      for (const item of v) walk(item);
      return;
    }
    if (v && typeof v === 'object') {
      for (const val of Object.values(v as Record<string, unknown>)) {
        walk(val);
      }
    }
  };
  walk(value);
  return Array.from(found);
}

export interface UidIndexEntry {
  uid: UID;
  type: SzObjectType;
  title: string;
  tags: string[];
  outbound: Set<UID>;
  inbound: Set<UID>; // 反链索引
}

/** 万物 UID 注册表 + 双向超链/反链图（§4.3 / §6.1） */
export class UidRegistry {
  private entries = new Map<UID, UidIndexEntry>();

  register(obj: Pick<SzObject, 'uid' | 'title' | 'tags' | 'payload' | 'parents' | 'derivedFrom'>): void {
    const { type } = parseUid(obj.uid);
    const existing = this.entries.get(obj.uid);
    // Clean old outbound edges
    if (existing) {
      for (const target of existing.outbound) {
        this.entries.get(target)?.inbound.delete(obj.uid);
      }
    }

    const refs = new Set<UID>([
      ...extractUidsFromValue(obj.payload),
      ...(obj.parents ?? []),
      ...(obj.derivedFrom ?? []),
    ]);
    refs.delete(obj.uid);

    const entry: UidIndexEntry = {
      uid: obj.uid,
      type,
      title: obj.title || obj.uid,
      tags: [...(obj.tags ?? [])],
      outbound: refs,
      inbound: existing?.inbound ?? new Set<UID>(),
    };
    this.entries.set(obj.uid, entry);

    for (const target of refs) {
      let targetEntry = this.entries.get(target);
      if (!targetEntry) {
        const parsed = parseUid(target);
        targetEntry = {
          uid: target,
          type: parsed.type,
          title: target,
          tags: [],
          outbound: new Set(),
          inbound: new Set(),
        };
        this.entries.set(target, targetEntry);
      }
      targetEntry.inbound.add(obj.uid);
    }
  }

  unregister(uid: UID): void {
    const entry = this.entries.get(uid);
    if (!entry) return;
    for (const target of entry.outbound) {
      this.entries.get(target)?.inbound.delete(uid);
    }
    this.entries.delete(uid);
  }

  get(uid: UID): UidIndexEntry | undefined {
    return this.entries.get(uid);
  }

  getBacklinks(uid: UID): UID[] {
    return Array.from(this.entries.get(uid)?.inbound ?? []);
  }

  getOutboundLinks(uid: UID): UID[] {
    return Array.from(this.entries.get(uid)?.outbound ?? []);
  }

  listAll(): UidIndexEntry[] {
    return Array.from(this.entries.values());
  }

  findDanglingRefs(): Array<{ from: UID; missing: UID }> {
    const dangling: Array<{ from: UID; missing: UID }> = [];
    for (const entry of this.entries.values()) {
      for (const target of entry.outbound) {
        const t = this.entries.get(target);
        if (!t || (t.title === target && t.outbound.size === 0 && t.tags.length === 0)) {
          // Only flag if target was never explicitly registered
          if (!this.explicitlyRegistered.has(target)) {
            dangling.push({ from: entry.uid, missing: target });
          }
        }
      }
    }
    return dangling;
  }

  private explicitlyRegistered = new Set<UID>();

  markExplicit(uid: UID): void {
    this.explicitlyRegistered.add(uid);
  }
}
