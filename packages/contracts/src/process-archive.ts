import { z } from 'zod';
import { UidSchema } from './uid.js';

export const PickRecordSchema = z.object({
  poolUid: UidSchema,
  nodeUid: UidSchema,
  chosenId: UidSchema,
  rejectedIds: z.array(UidSchema).default([]),
  reason: z.string().optional(),
  at: z.string(),
});
export type PickRecord = z.infer<typeof PickRecordSchema>;

export const HumanEditRecordSchema = z.object({
  target: UidSchema,
  diff: z.string(),
  addedChars: z.number().int().nonnegative().default(0),
  removedChars: z.number().int().nonnegative().default(0),
  at: z.string(),
});
export type HumanEditRecord = z.infer<typeof HumanEditRecordSchema>;

export const AiDisclosureSchema = z.object({
  models: z.array(z.string()).default([]),
  aiGeneratedRatio: z.number().min(0).max(1).default(0),
  humanContributionRatio: z.number().min(0).max(1).default(1),
  note: z.string().default('仅作创作透明披露与版权复盘，非审查指标（D63）'),
});
export type AiDisclosure = z.infer<typeof AiDisclosureSchema>;

/** 创作过程档案（§2.1 / D62：挑选即创作，版权举证与过程展资产） */
export const ProcessArchiveSchema = z.object({
  uid: UidSchema,
  work: UidSchema,
  picks: z.array(PickRecordSchema).default([]),
  humanEdits: z.array(HumanEditRecordSchema).default([]),
  aiDisclosure: AiDisclosureSchema,
  updatedAt: z.string(),
});
export type ProcessArchive = z.infer<typeof ProcessArchiveSchema>;
