import { z } from 'zod';
import { EntitySnapshotSchema } from './entity-snapshot.js';
import { CanonLevelSchema, DepthModeSchema } from './object.js';
import { UidSchema } from './uid.js';

/** 虚拟节点 / 实在节点 / 快照节点（§6.1 分支叙事树） */
export const NarrativeNodeKindSchema = z.enum(['real', 'virtual', 'snapshot', 'ending']);
export type NarrativeNodeKind = z.infer<typeof NarrativeNodeKindSchema>;

export const NarrativeFormatSchema = z.enum([
  'prose',
  'screenplay',
  'interactive-choices',
  'tavern-dialogue',
  'murder-mystery',
]);
export type NarrativeFormat = z.infer<typeof NarrativeFormatSchema>;

export const NarrativeNodeSchema = z.object({
  uid: UidSchema,
  work: UidSchema,
  title: z.string().min(1),
  kind: NarrativeNodeKindSchema.default('real'),
  format: NarrativeFormatSchema.default('interactive-choices'),
  canonLevel: CanonLevelSchema.default('canonical'),
  summary: z.string().default(''),
  body: z.string().default(''),
  locationUid: UidSchema.optional(), // 绑定地图地点 UID
  participantUids: z.array(UidSchema).default([]), // 出场人物 UID
  loreUids: z.array(UidSchema).default([]), // 关联世界书 UID
  storyTimeLabel: z.string().default('第1日 · 晨'),
  storyTimestamp: z.number().default(1), // 主轴时序
  discourseOrder: z.number().int().nonnegative().default(0), // 叙事时序
  snapshotUid: UidSchema.optional(),
  /** D70: 本节点保存的所有相关人物/地点/势力/事物实体独立快照集合 */
  entitySnapshots: z.array(EntitySnapshotSchema).optional(),
  activePoolUid: UidSchema.optional(),
  position: z.object({ x: z.number(), y: z.number() }).default({ x: 0, y: 0 }),
  tags: z.array(z.string()).default([]),
});
export type NarrativeNode = z.infer<typeof NarrativeNodeSchema>;

export const NarrativeEdgeSchema = z.object({
  uid: UidSchema,
  from: UidSchema,
  to: UidSchema,
  label: z.string().default('继续'),
  conditionExpr: z.string().optional(), // 程序性条件表达式
  weight: z.number().positive().default(1), // 状态机骰子权重
  canonLevel: CanonLevelSchema.default('canonical'),
});
export type NarrativeEdge = z.infer<typeof NarrativeEdgeSchema>;

export const NarrativeGraphSchema = z.object({
  uid: UidSchema,
  work: UidSchema,
  depthMode: DepthModeSchema.default('normal'),
  entryNodeUid: UidSchema.optional(),
  nodes: z.array(NarrativeNodeSchema).default([]),
  edges: z.array(NarrativeEdgeSchema).default([]),
});
export type NarrativeGraph = z.infer<typeof NarrativeGraphSchema>;
