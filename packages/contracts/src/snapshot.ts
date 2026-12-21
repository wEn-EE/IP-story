import { z } from 'zod';
import { NamespaceSchema, UidSchema } from './uid.js';

export const SnapshotScopeSchema = z.enum(['world', 'character', 'narrative', 'full']);
export type SnapshotScope = z.infer<typeof SnapshotScopeSchema>;

export const SnapshotSchema = z.object({
  uid: UidSchema,
  work: UidSchema,
  scope: SnapshotScopeSchema,
  label: z.string().default('自动快照'),
  stateRef: z.string().min(8),
  parent: UidSchema.optional(),
  diceEvents: z.array(UidSchema).default([]),
  namespace: NamespaceSchema.default('author://'),
  stateData: z.record(z.string(), z.unknown()).default({}),
  createdAt: z.string(),
});
export type Snapshot = z.infer<typeof SnapshotSchema>;

export const VersionNodeSchema = z.object({
  uid: UidSchema,
  work: UidSchema,
  parentUids: z.array(UidSchema).default([]),
  branch: z.string().default('main'),
  message: z.string(),
  snapshotUid: UidSchema,
  diffSummary: z.string().default(''),
  authorKind: z.enum(['human', 'model', 'system']).default('human'),
  createdAt: z.string(),
});
export type VersionNode = z.infer<typeof VersionNodeSchema>;

export const SaveSlotSchema = z.object({
  uid: UidSchema,
  work: UidSchema,
  slotIndex: z.number().int().nonnegative(),
  name: z.string(),
  namespace: NamespaceSchema,
  snapshotUid: UidSchema,
  currentNodeUid: UidSchema.optional(),
  updatedAt: z.string(),
});
export type SaveSlot = z.infer<typeof SaveSlotSchema>;
