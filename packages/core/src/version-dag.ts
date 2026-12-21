import { createTwoFilesPatch, diffLines } from 'diff';
import type { Namespace, SaveSlot, Snapshot, SnapshotScope, UID, VersionNode } from '@ip-hua/contracts';
import { contentHash, createUid } from './uid-registry.js';

export interface DiffHunkSummary {
  addedLines: number;
  removedLines: number;
  unifiedPatch: string;
  parts: Array<{ value: string; added?: boolean; removed?: boolean }>;
}

/**
 * 历史树（Version DAG）+ 快照体系 + 多槽存档库 + ≤2 次点击回滚（§5 / §6.1 / §15）
 */
export class VersionDagEngine {
  private snapshots = new Map<UID, Snapshot>();
  private versions = new Map<UID, VersionNode>();
  private saveSlots = new Map<string, SaveSlot>(); // key = `${namespace}:${slotIndex}`
  private headByBranch = new Map<string, UID>();

  createSnapshot(params: {
    work: UID;
    scope: SnapshotScope;
    label: string;
    stateData: Record<string, unknown>;
    parent?: UID;
    diceEvents?: UID[];
    namespace?: Namespace;
  }): Snapshot {
    const uid = createUid('snapshot');
    const stateRef = contentHash(params.stateData);
    const snap: Snapshot = {
      uid,
      work: params.work,
      scope: params.scope,
      label: params.label,
      stateRef,
      parent: params.parent,
      diceEvents: params.diceEvents ?? [],
      namespace: params.namespace ?? 'author://',
      stateData: structuredClone(params.stateData),
      createdAt: new Date().toISOString(),
    };
    this.snapshots.set(uid, snap);
    return structuredClone(snap);
  }

  commit(params: {
    work: UID;
    message: string;
    stateData: Record<string, unknown>;
    branch?: string;
    scope?: SnapshotScope;
    diceEvents?: UID[];
    authorKind?: 'human' | 'model' | 'system';
    parentUids?: UID[];
  }): { version: VersionNode; snapshot: Snapshot } {
    const branch = params.branch ?? 'main';
    const prevVersionUid = this.headByBranch.get(branch);
    const prevVersion = prevVersionUid ? this.versions.get(prevVersionUid) : undefined;
    const prevSnapshot = prevVersion ? this.snapshots.get(prevVersion.snapshotUid) : undefined;

    const snapshot = this.createSnapshot({
      work: params.work,
      scope: params.scope ?? 'full',
      label: params.message,
      stateData: params.stateData,
      parent: prevSnapshot?.uid,
      diceEvents: params.diceEvents,
      namespace: 'author://',
    });

    const diffSummary = prevSnapshot
      ? this.summarizeDiff(prevSnapshot.stateData, snapshot.stateData)
      : '初始种树提交';

    const version: VersionNode = {
      uid: createUid('save'),
      work: params.work,
      parentUids: params.parentUids ?? (prevVersionUid ? [prevVersionUid] : []),
      branch,
      message: params.message,
      snapshotUid: snapshot.uid,
      diffSummary,
      authorKind: params.authorKind ?? 'human',
      createdAt: snapshot.createdAt,
    };

    this.versions.set(version.uid, version);
    this.headByBranch.set(branch, version.uid);
    return { version: structuredClone(version), snapshot };
  }

  getSnapshot(uid: UID): Snapshot | null {
    const s = this.snapshots.get(uid);
    return s ? structuredClone(s) : null;
  }

  getVersion(uid: UID): VersionNode | null {
    const v = this.versions.get(uid);
    return v ? structuredClone(v) : null;
  }

  getHead(branch = 'main'): VersionNode | null {
    const uid = this.headByBranch.get(branch);
    return uid ? this.getVersion(uid) : null;
  }

  listVersions(workUid?: UID): VersionNode[] {
    return Array.from(this.versions.values())
      .filter((v) => !workUid || v.work === workUid)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
      .map((v) => structuredClone(v));
  }

  listSnapshots(namespace?: Namespace): Snapshot[] {
    return Array.from(this.snapshots.values())
      .filter((s) => !namespace || s.namespace === namespace)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
      .map((s) => structuredClone(s));
  }

  /** ≤2 次点击回滚：创建一条指向目标状态的新版本节点（历史绝不丢失，可继续回溯） */
  rollbackToVersion(targetVersionUid: UID, branch = 'main'): {
    restoredState: Record<string, unknown>;
    rollbackVersion: VersionNode;
    diffFromPreviousHead: DiffHunkSummary;
  } {
    const targetVersion = this.versions.get(targetVersionUid);
    if (!targetVersion) {
      throw new Error(`Target version not found: ${targetVersionUid}`);
    }
    const targetSnap = this.snapshots.get(targetVersion.snapshotUid);
    if (!targetSnap) {
      throw new Error(`Target snapshot missing: ${targetVersion.snapshotUid}`);
    }

    const currentHead = this.getHead(branch);
    const currentSnap = currentHead ? this.snapshots.get(currentHead.snapshotUid) : undefined;
    const diffFromPreviousHead = this.diffStates(
      currentSnap?.stateData ?? {},
      targetSnap.stateData,
      currentHead?.message ?? 'empty',
      targetVersion.message,
    );

    const { version: rollbackVersion } = this.commit({
      work: targetVersion.work,
      branch,
      message: `回滚至：${targetVersion.message}`,
      stateData: targetSnap.stateData,
      parentUids: currentHead ? [currentHead.uid, targetVersion.uid] : [targetVersion.uid],
      authorKind: 'human',
    });

    return {
      restoredState: structuredClone(targetSnap.stateData),
      rollbackVersion,
      diffFromPreviousHead,
    };
  }

  diffVersions(fromVersionUid: UID, toVersionUid: UID): DiffHunkSummary {
    const v1 = this.versions.get(fromVersionUid);
    const v2 = this.versions.get(toVersionUid);
    const s1 = v1 ? this.snapshots.get(v1.snapshotUid)?.stateData ?? {} : {};
    const s2 = v2 ? this.snapshots.get(v2.snapshotUid)?.stateData ?? {} : {};
    return this.diffStates(s1, s2, v1?.message ?? fromVersionUid, v2?.message ?? toVersionUid);
  }

  diffStates(
    before: Record<string, unknown>,
    after: Record<string, unknown>,
    beforeLabel = 'before',
    afterLabel = 'after',
  ): DiffHunkSummary {
    const textA = JSON.stringify(before, null, 2);
    const textB = JSON.stringify(after, null, 2);
    const parts = diffLines(textA, textB);
    let addedLines = 0;
    let removedLines = 0;
    for (const p of parts) {
      const count = p.count ?? p.value.split('\n').filter(Boolean).length;
      if (p.added) addedLines += count;
      if (p.removed) removedLines += count;
    }
    const unifiedPatch = createTwoFilesPatch(beforeLabel, afterLabel, textA, textB);
    return { addedLines, removedLines, unifiedPatch, parts };
  }

  private summarizeDiff(before: Record<string, unknown>, after: Record<string, unknown>): string {
    const d = this.diffStates(before, after);
    return `+${d.addedLines} / -${d.removedLines} 行变更`;
  }

  /** 多槽存档库（严格区分 author:// 与 play://） */
  saveToSlot(params: {
    work: UID;
    slotIndex: number;
    name: string;
    namespace: Namespace;
    stateData: Record<string, unknown>;
    currentNodeUid?: UID;
  }): SaveSlot {
    const snap = this.createSnapshot({
      work: params.work,
      scope: 'full',
      label: `存档槽 #${params.slotIndex + 1} · ${params.name}`,
      stateData: params.stateData,
      namespace: params.namespace,
    });
    const key = `${params.namespace}:${params.slotIndex}`;
    const slot: SaveSlot = {
      uid: createUid('save'),
      work: params.work,
      slotIndex: params.slotIndex,
      name: params.name,
      namespace: params.namespace,
      snapshotUid: snap.uid,
      currentNodeUid: params.currentNodeUid,
      updatedAt: snap.createdAt,
    };
    this.saveSlots.set(key, slot);
    return structuredClone(slot);
  }

  loadFromSlot(namespace: Namespace, slotIndex: number): { slot: SaveSlot; stateData: Record<string, unknown> } | null {
    const slot = this.saveSlots.get(`${namespace}:${slotIndex}`);
    if (!slot) return null;
    const snap = this.snapshots.get(slot.snapshotUid);
    if (!snap) return null;
    return { slot: structuredClone(slot), stateData: structuredClone(snap.stateData) };
  }

  listSlots(namespace?: Namespace): SaveSlot[] {
    return Array.from(this.saveSlots.values())
      .filter((s) => !namespace || s.namespace === namespace)
      .sort((a, b) => a.slotIndex - b.slotIndex)
      .map((s) => structuredClone(s));
  }

  exportState(): {
    snapshots: Snapshot[];
    versions: VersionNode[];
    saveSlots: SaveSlot[];
    heads: Array<[string, UID]>;
  } {
    return {
      snapshots: Array.from(this.snapshots.values()),
      versions: Array.from(this.versions.values()),
      saveSlots: Array.from(this.saveSlots.values()),
      heads: Array.from(this.headByBranch.entries()),
    };
  }

  importState(data: {
    snapshots?: Snapshot[];
    versions?: VersionNode[];
    saveSlots?: SaveSlot[];
    heads?: Array<[string, UID]>;
  }): void {
    this.snapshots.clear();
    this.versions.clear();
    this.saveSlots.clear();
    this.headByBranch.clear();
    for (const s of data.snapshots ?? []) this.snapshots.set(s.uid, structuredClone(s));
    for (const v of data.versions ?? []) this.versions.set(v.uid, structuredClone(v));
    for (const slot of data.saveSlots ?? []) {
      this.saveSlots.set(`${slot.namespace}:${slot.slotIndex}`, structuredClone(slot));
    }
    for (const [b, uid] of data.heads ?? []) this.headByBranch.set(b, uid);
  }
}
