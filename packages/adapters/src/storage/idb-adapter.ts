import { openDB, type IDBPDatabase } from 'idb';
import JSZip from 'jszip';
import type { ProjectWorkspaceData } from '@ip-hua/core';

const DB_NAME = 'ip-hua-chuangshi-db';
const DB_VERSION = 1;
const STORE_WORKS = 'works';
const STORE_KV = 'kv';

export interface StorageAdapter {
  saveProject(project: ProjectWorkspaceData): Promise<void>;
  loadProject(workUid: string): Promise<ProjectWorkspaceData | null>;
  listProjectMetas(): Promise<Array<{ uid: string; title: string; updatedAt: string }>>;
  deleteProject(workUid: string): Promise<void>;
  setKv(key: string, value: unknown): Promise<void>;
  getKv<T = unknown>(key: string): Promise<T | null>;
}

/** IndexedDB 本地优先存储适配器（无 IndexedDB 环境自动回退内存，支持一键换底层引擎） */
export class IdbStorageAdapter implements StorageAdapter {
  private memoryWorks = new Map<string, ProjectWorkspaceData>();
  private memoryKv = new Map<string, unknown>();
  private dbPromise: Promise<IDBPDatabase> | null = null;

  private getDb(): Promise<IDBPDatabase> | null {
    if (typeof indexedDB === 'undefined') return null;
    if (!this.dbPromise) {
      this.dbPromise = openDB(DB_NAME, DB_VERSION, {
        upgrade(db) {
          if (!db.objectStoreNames.contains(STORE_WORKS)) {
            db.createObjectStore(STORE_WORKS, { keyPath: 'work.uid' });
          }
          if (!db.objectStoreNames.contains(STORE_KV)) {
            db.createObjectStore(STORE_KV);
          }
        },
      });
    }
    return this.dbPromise;
  }

  async saveProject(project: ProjectWorkspaceData): Promise<void> {
    const cloned = structuredClone(project);
    this.memoryWorks.set(cloned.work.uid, cloned);
    const dbP = this.getDb();
    if (!dbP) return;
    const db = await dbP;
    await db.put(STORE_WORKS, cloned);
  }

  async loadProject(workUid: string): Promise<ProjectWorkspaceData | null> {
    const dbP = this.getDb();
    if (dbP) {
      const db = await dbP;
      const found = (await db.get(STORE_WORKS, workUid)) as ProjectWorkspaceData | undefined;
      if (found) return structuredClone(found);
    }
    const mem = this.memoryWorks.get(workUid);
    return mem ? structuredClone(mem) : null;
  }

  async listProjectMetas(): Promise<Array<{ uid: string; title: string; updatedAt: string }>> {
    const dbP = this.getDb();
    if (dbP) {
      const db = await dbP;
      const all = (await db.getAll(STORE_WORKS)) as ProjectWorkspaceData[];
      return all.map((p) => ({ uid: p.work.uid, title: p.work.title, updatedAt: p.work.updatedAt }));
    }
    return Array.from(this.memoryWorks.values()).map((p) => ({
      uid: p.work.uid,
      title: p.work.title,
      updatedAt: p.work.updatedAt,
    }));
  }

  async deleteProject(workUid: string): Promise<void> {
    this.memoryWorks.delete(workUid);
    const dbP = this.getDb();
    if (!dbP) return;
    const db = await dbP;
    await db.delete(STORE_WORKS, workUid);
  }

  async setKv(key: string, value: unknown): Promise<void> {
    this.memoryKv.set(key, structuredClone(value));
    const dbP = this.getDb();
    if (!dbP) return;
    const db = await dbP;
    await db.put(STORE_KV, structuredClone(value), key);
  }

  async getKv<T = unknown>(key: string): Promise<T | null> {
    const dbP = this.getDb();
    if (dbP) {
      const db = await dbP;
      const val = await db.get(STORE_KV, key);
      if (val !== undefined) return structuredClone(val) as T;
    }
    const mem = this.memoryKv.get(key);
    return mem !== undefined ? (structuredClone(mem) as T) : null;
  }
}

/** 作者完整包 ZIP 导出与回读（D8 / §6.1：导出可无损回读） */
export async function exportAuthorPackageZip(
  project: ProjectWorkspaceData,
  extra?: { versionHistory?: unknown; tokenRecords?: unknown },
): Promise<Uint8Array> {
  const zip = new JSZip();
  zip.file(
    'manifest.json',
    JSON.stringify(
      {
        format: 'ip-hua-author-package',
        schemaVersion: 1,
        workUid: project.work.uid,
        title: project.work.title,
        exportedAt: new Date().toISOString(),
        publicDisclosure: project.work.publicDisclosure,
      },
      null,
      2,
    ),
  );
  zip.file('work.json', JSON.stringify(project, null, 2));
  zip.file('process-archive.json', JSON.stringify(project.processArchive, null, 2));
  if (extra?.versionHistory) {
    zip.file('version-dag.json', JSON.stringify(extra.versionHistory, null, 2));
  }
  if (extra?.tokenRecords) {
    zip.file('token-ledger.json', JSON.stringify(extra.tokenRecords, null, 2));
  }
  return zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
}

export async function importAuthorPackageZip(bytes: Uint8Array | ArrayBuffer): Promise<{
  project: ProjectWorkspaceData;
  versionHistory?: unknown;
  tokenRecords?: unknown;
}> {
  const zip = await JSZip.loadAsync(bytes);
  const workFile = zip.file('work.json');
  if (!workFile) throw new Error('无效的作者包：缺少 work.json');
  const project = JSON.parse(await workFile.async('string')) as ProjectWorkspaceData;
  const verFile = zip.file('version-dag.json');
  const tokFile = zip.file('token-ledger.json');
  return {
    project,
    versionHistory: verFile ? JSON.parse(await verFile.async('string')) : undefined,
    tokenRecords: tokFile ? JSON.parse(await tokFile.async('string')) : undefined,
  };
}
