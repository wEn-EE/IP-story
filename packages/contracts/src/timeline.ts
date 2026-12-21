import { z } from 'zod';
import { CanonLevelSchema } from './object.js';
import { UidSchema } from './uid.js';

export const DualTimelineEventSchema = z.object({
  uid: UidSchema,
  work: UidSchema,
  title: z.string().min(1),
  description: z.string().default(''),
  storyTime: z.string(), // 主轴时序（世界内时间）ISO 或架空纪年
  storySortKey: z.number(), // 数值排序键，支持架空纪年
  discourseIndex: z.number().int().nonnegative(), // 叙事时序（读者看到的顺序）
  canonLevel: CanonLevelSchema.default('canonical'),
  linkedNodeUid: UidSchema.optional(),
  linkedLocationUid: UidSchema.optional(),
  participantUids: z.array(UidSchema).default([]),
});
export type DualTimelineEvent = z.infer<typeof DualTimelineEventSchema>;

export const RelationEdgeSchema = z.object({
  uid: UidSchema,
  work: UidSchema,
  fromUid: UidSchema,
  toUid: UidSchema,
  relationType: z.string().min(1), // 例如：宿敌、暗恋、利益同盟、师徒、失联旧友
  intensity: z.number().min(-10).max(10).default(5),
  secret: z.boolean().default(false),
  notes: z.string().default(''),
  evidenceNodeUids: z.array(UidSchema).default([]),
});
export type RelationEdge = z.infer<typeof RelationEdgeSchema>;
