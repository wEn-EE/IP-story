import { z } from 'zod';
import { UidSchema } from './uid.js';

export const DiceCandidateSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  weight: z.number().positive(),
  llmRef: UidSchema.optional(),
  stateDelta: z.record(z.string(), z.unknown()).optional(),
  rationale: z.string().optional(),
});
export type DiceCandidate = z.infer<typeof DiceCandidateSchema>;

export const DiceEventSchema = z.object({
  uid: UidSchema,
  nodeUid: UidSchema,
  seed: z.number().int(),
  stateHash: z.string().min(8),
  rollValue: z.number().min(0).max(1),
  candidates: z.array(DiceCandidateSchema).min(1),
  chosenId: z.string().min(1),
  manualOverride: z.boolean().default(false),
  reason: z.string().optional(),
  createdAt: z.string(),
});
export type DiceEvent = z.infer<typeof DiceEventSchema>;
