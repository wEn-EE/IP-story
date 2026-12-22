import { z } from 'zod';
import { ChangeChainSchema } from './entity-snapshot.js';
import { UidSchema } from './uid.js';

export const EngineTraceStepSchema = z.object({
  engine: z.enum(['persona', 'narrative', 'worldview', 'polish']),
  mode: z.enum(['procedural', 'llm']),
  actorUid: UidSchema.optional(),
  assistantUid: UidSchema.optional(),
  summary: z.string(),
  passed: z.boolean().default(true),
  warnings: z.array(z.string()).default([]),
  tokensUsed: z.number().int().nonnegative().default(0),
  durationMs: z.number().nonnegative().default(0),
});
export type EngineTraceStep = z.infer<typeof EngineTraceStepSchema>;

export const CandidateDraftSchema = z.object({
  id: UidSchema,
  index: z.number().int().nonnegative(),
  title: z.string(),
  text: z.string(),
  seed: z.number().int(),
  engineTrace: z.array(EngineTraceStepSchema).default([]),
  aiFlavorScore: z.number().min(0).max(100).default(0),
  worldCheckPassed: z.boolean().default(true),
  worldCheckNotes: z.array(z.string()).default([]),
  modelUsed: z.string().optional(),
  /** D71: 分支体量校验（300–2500 字）与实体变化链 */
  wordCount: z.number().int().nonnegative().optional(),
  lenCheck: z.boolean().optional(),
  changeChain: ChangeChainSchema.optional(),
  createdAt: z.string(),
});
export type CandidateDraft = z.infer<typeof CandidateDraftSchema>;

/** 平行 N 稿候选池（§2.1 / D60：默认 3，1–5 可调，全留档不丢弃） */
export const CandidatePoolSchema = z.object({
  uid: UidSchema,
  work: UidSchema,
  nodeUid: UidSchema,
  n: z.number().int().min(1).max(5).default(3),
  candidates: z.array(CandidateDraftSchema).min(1),
  pickedId: UidSchema.optional(),
  stitchedText: z.string().optional(),
  snapshotRef: UidSchema.optional(),
  diceEventRef: UidSchema.optional(),
  createdAt: z.string(),
});
export type CandidatePool = z.infer<typeof CandidatePoolSchema>;
