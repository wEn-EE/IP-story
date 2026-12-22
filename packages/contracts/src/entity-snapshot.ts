import { z } from 'zod';
import { UidSchema } from './uid.js';

/** D70: 实体级独立快照（每个节点保存所有相关人物/事物/地点/势力的独立快照与差分） */
export const EntitySnapshotSchema = z.object({
  uid: UidSchema,
  nodeUid: UidSchema,
  entityUid: UidSchema,
  entityName: z.string(),
  kind: z.enum(['character', 'object', 'place', 'faction']),
  stateRef: z.string().min(6),
  stateSummary: z.string(),
  stateData: z.record(z.string(), z.unknown()).default({}),
  deltaFromUid: UidSchema.optional(),
  deltaNotes: z.array(z.string()).default([]),
  createdAt: z.string(),
});
export type EntitySnapshot = z.infer<typeof EntitySnapshotSchema>;

export const StateEffectPatchSchema = z.object({
  entityUid: UidSchema,
  entityName: z.string(),
  field: z.string(),
  before: z.union([z.string(), z.number(), z.boolean()]),
  after: z.union([z.string(), z.number(), z.boolean()]),
});
export type StateEffectPatch = z.infer<typeof StateEffectPatchSchema>;

/** D71 + 活化七机制③④: 单拍交互（内心独白/外显言行双轨 + 知识边界校验 + 状态变更效果） */
export const ChangeChainBeatSchema = z.object({
  round: z.number().int().positive(),
  actorUid: UidSchema,
  actorName: z.string(),
  emotionBefore: z.string(),
  emotionAfter: z.string(),
  intent: z.string(),
  intentLabel: z.string(),
  /** 内心独白（可与外显言行故意不一致，供创作者检视或玩家"读心"授权位） */
  innerMonologue: z.string(),
  overtAction: z.string(),
  overtDialogue: z.string(),
  beliefCheckPassed: z.boolean().default(true),
  beliefNotes: z.array(z.string()).default([]),
  stateEffects: z.array(StateEffectPatchSchema).default([]),
});
export type ChangeChainBeat = z.infer<typeof ChangeChainBeatSchema>;

/** D71: 多引擎交互产生的实体变化链 → 经世界观校验 → 文笔引擎成文为 300–2500 字分支 */
export const ChangeChainSchema = z.object({
  uid: UidSchema,
  fromNodeUid: UidSchema,
  genre: z.string(),
  beats: z.array(ChangeChainBeatSchema).default([]),
  entitySnapshotsAfter: z.array(EntitySnapshotSchema).default([]),
  createdAt: z.string(),
});
export type ChangeChain = z.infer<typeof ChangeChainSchema>;
