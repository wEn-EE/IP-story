import { z } from 'zod';
import { PermissionSchema } from './permission.js';
import { UidSchema } from './uid.js';

export const AssistantRoleSchema = z.enum([
  'persona-actor',
  'narrative-director',
  'worldview-keeper',
  'style-polisher',
  'extractor',
  'critic',
  'general',
]);
export type AssistantRole = z.infer<typeof AssistantRoleSchema>;

export const EvalGoldenCaseSchema = z.object({
  id: z.string(),
  input: z.string(),
  expectedTraits: z.array(z.string()),
  forbiddenPatterns: z.array(z.string()).default([]),
  lastScore: z.number().min(0).max(100).optional(),
  lastPassed: z.boolean().optional(),
});
export type EvalGoldenCase = z.infer<typeof EvalGoldenCaseSchema>;

export const AssistantLineageEntrySchema = z.object({
  fromUid: UidSchema,
  action: z.enum(['created', 'forked', 'hired', 'rented', 'bought', 'poached']),
  actorId: z.string(),
  revenueSplitRatio: z.number().min(0).max(1).default(0.15),
  at: z.string(),
});
export type AssistantLineageEntry = z.infer<typeof AssistantLineageEntrySchema>;

/** AI 助手全 UID 产物（§3.2 / §12：调教=提示词+样例+评测，非微调） */
export const AssistantArtifactSchema = z.object({
  uid: UidSchema,
  name: z.string().min(1),
  role: AssistantRoleSchema,
  version: z.string().default('1.0.0'),
  status: z.enum(['draft', 'eval', 'published', 'deprecated']).default('published'),
  persona: z.string(), // 助手人设
  systemPrompt: z.string(),
  skills: z.array(z.string()).default([]), // Agent 可读技能规则包（学 gsap-skills）
  tools: z.array(z.string()).default([]), // MCP tool 白名单
  knowledgeUids: z.array(UidSchema).default([]),
  styleRules: z.array(z.string()).default([]),
  guardrails: z.array(z.string()).default([]),
  fewShotSamples: z.array(z.object({ input: z.string(), output: z.string() })).default([]),
  evalCases: z.array(EvalGoldenCaseSchema).default([]),
  lineage: z.array(AssistantLineageEntrySchema).default([]),
  permission: PermissionSchema,
  creatorId: z.string().default('official'),
  isOfficial: z.boolean().default(false),
  pricePoints: z.object({
    rent: z.number().int().nonnegative().default(20),
    hire: z.number().int().nonnegative().default(80),
    buy: z.number().int().nonnegative().default(300),
    poach: z.number().int().nonnegative().default(500),
  }),
  rating: z.number().min(0).max(5).default(4.8),
  subscribers: z.number().int().nonnegative().default(0),
  tags: z.array(z.string()).default([]),
});
export type AssistantArtifact = z.infer<typeof AssistantArtifactSchema>;

export const AssistantTeamSchema = z.object({
  uid: UidSchema,
  name: z.string().min(1),
  mode: z.enum(['solo-studio', 'agency-team', 'company-api']),
  memberUids: z.array(UidSchema).default([]),
  directorUid: UidSchema.optional(),
  mcpEndpoint: z.string().optional(),
});
export type AssistantTeam = z.infer<typeof AssistantTeamSchema>;
