import { z } from 'zod';
import { UidSchema } from './uid.js';

export const TokenRecordSchema = z.object({
  uid: UidSchema,
  work: UidSchema,
  actor: z.string(),
  purpose: z.string(),
  module: z.string(),
  model: z.string(),
  tokensIn: z.number().int().nonnegative(),
  tokensOut: z.number().int().nonnegative(),
  cachedTokens: z.number().int().nonnegative().default(0),
  cost: z.number().nonnegative(),
  currency: z.string().default('CNY'),
  cached: z.boolean().default(false),
  offPeak: z.boolean().default(false),
  batch: z.boolean().default(false),
  budgetCheck: z.boolean().default(true),
  createdAt: z.string(),
});
export type TokenRecord = z.infer<typeof TokenRecordSchema>;

export const CreationLedgerEntrySchema = z.object({
  uid: UidSchema,
  work: UidSchema,
  action: z.enum([
    'plant_tree',
    'edit_persona',
    'edit_lore',
    'edit_map',
    'generate_candidates',
    'pick_candidate',
    'human_edit',
    'rollback',
    'export_player',
    'mount_pack',
    'ai_extract',
  ]),
  targetUid: UidSchema.optional(),
  summary: z.string(),
  wordDelta: z.number().int().default(0),
  actorKind: z.enum(['human', 'model', 'system']).default('human'),
  createdAt: z.string(),
});
export type CreationLedgerEntry = z.infer<typeof CreationLedgerEntrySchema>;

export const BudgetPolicySchema = z.object({
  softLimitCny: z.number().positive().default(10),
  warnLimitCny: z.number().positive().default(30),
  hardFuseCny: z.number().positive().default(50),
  preferOffPeak: z.boolean().default(true),
  preferPrefixCache: z.boolean().default(true),
  defaultMaxTokens: z.number().int().positive().default(1200),
});
export type BudgetPolicy = z.infer<typeof BudgetPolicySchema>;
