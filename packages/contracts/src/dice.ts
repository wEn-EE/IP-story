import { z } from 'zod';
import { UidSchema } from './uid.js';

export const DiceWeightContributionSchema = z.object({
  intent: z.string().min(1),
  dimension: z.string().min(1),
  source: z.string().min(1),
  hit: z.string().min(1),
  delta: z.number(),
  reason: z.string().min(1),
});
export type DiceWeightContribution = z.infer<typeof DiceWeightContributionSchema>;

export const DiceCandidateSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  weight: z.number().positive(),
  llmRef: UidSchema.optional(),
  stateDelta: z.record(z.string(), z.unknown()).optional(),
  rationale: z.string().optional(),
  weightSources: z.array(DiceWeightContributionSchema).optional(),
  weightDimensions: z.array(z.string()).optional(),
});
export type DiceCandidate = z.infer<typeof DiceCandidateSchema>;

export const DiceFacetHitSchema = z.object({
  axis: z.string(),
  axisLabel: z.string().default(''),
  facetId: z.string(),
  label: z.string(),
});
export type DiceFacetHit = z.infer<typeof DiceFacetHitSchema>;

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
  weightTrace: z.array(DiceWeightContributionSchema).optional(),
  activeDimensions: z.array(z.string()).optional(),
  createdAt: z.string(),
  expression: z.string().optional(),
  dice: z.array(z.number().int()).optional(),
  rollTotal: z.number().int().optional(),
  outcomeIndex: z.number().int().nonnegative().optional(),
  totalSpace: z.number().int().positive().optional(),
  facets: z.array(DiceFacetHitSchema).optional(),
  sentence: z.string().optional(),
  parentUid: UidSchema.optional(),
});
export type DiceEvent = z.infer<typeof DiceEventSchema>;

export const DiceExpressionSpecSchema = z.object({
  raw: z.string().min(1),
  count: z.number().int().min(1).max(1000),
  sides: z.number().int().min(2).max(1_000_000),
  modifier: z.number().int().default(0),
  keepMode: z.enum(['high', 'low']).optional(),
  keepCount: z.number().int().min(1).optional(),
  dropMode: z.enum(['high', 'low']).optional(),
  dropCount: z.number().int().min(1).optional(),
  explode: z.boolean().default(false),
  totalSpace: z.number().int().positive(),
});
export type DiceExpressionSpec = z.infer<typeof DiceExpressionSpecSchema>;

export const DiceExpressionRollSchema = z.object({
  expression: z.string(),
  seed: z.number().int(),
  dice: z.array(z.number().int()),
  kept: z.array(z.number().int()),
  modifier: z.number().int(),
  total: z.number().int(),
  minTotal: z.number().int(),
  maxTotal: z.number().int(),
  totalSpace: z.number().int().positive(),
  outcomeIndex: z.number().int().nonnegative(),
  createdAt: z.string(),
  parentSeed: z.number().int().optional(),
});
export type DiceExpressionRoll = z.infer<typeof DiceExpressionRollSchema>;

export const DiceFacetSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  weight: z.number().positive().default(1),
});
export type DiceFacet = z.infer<typeof DiceFacetSchema>;

export const DiceAxisSchema = z.object({
  key: z.string().min(1),
  label: z.string().min(1),
  facets: z.array(DiceFacetSchema).min(1),
});
export type DiceAxis = z.infer<typeof DiceAxisSchema>;

export const UniverseDiceRollSchema = z.object({
  expression: z.string().default('1d10000'),
  seed: z.number().int(),
  index: z.number().int().nonnegative(),
  totalSpace: z.number().int().positive(),
  facets: z.array(DiceFacetHitSchema),
  sentence: z.string(),
  createdAt: z.string(),
});
export type UniverseDiceRoll = z.infer<typeof UniverseDiceRollSchema>;
