import { z } from 'zod';
import { NamespaceSchema, UidSchema } from './uid.js';

export const CanonLevelSchema = z.enum([
  'canonical',
  'side',
  'prophecy',
  'dream',
  'parallel',
  'hypothetical',
]);
export type CanonLevel = z.infer<typeof CanonLevelSchema>;

export const ActorRefSchema = z.object({
  kind: z.enum(['human', 'model', 'system']),
  id: z.string().min(1),
  label: z.string().optional(),
});
export type ActorRef = z.infer<typeof ActorRefSchema>;

export const AclSchema = z.object({
  namespace: NamespaceSchema.default('author://'),
  ownerId: z.string().default('local-author'),
  visibility: z.enum(['private', 'shared', 'public']).default('private'),
  readOnly: z.boolean().default(false),
});
export type Acl = z.infer<typeof AclSchema>;

export const SourceSpanSchema = z.object({
  start: z.number().int().nonnegative(),
  end: z.number().int().nonnegative(),
  excerpt: z.string(),
});
export type SourceSpan = z.infer<typeof SourceSpanSchema>;

export const ProvenanceSchema = z.object({
  model: z.string(),
  promptUid: UidSchema.optional(),
  sourceSpans: z.array(SourceSpanSchema).default([]),
  confidence: z.number().min(0).max(1).default(1),
  strategy: z.enum(['procedural', 'llm', 'hybrid']).default('procedural'),
});
export type Provenance = z.infer<typeof ProvenanceSchema>;

/** AI 生成合成内容标识（§10.2 合规：显式+隐式标识） */
export const AiLabelSchema = z.object({
  generated: z.boolean(),
  model: z.string().optional(),
  promptUid: UidSchema.optional(),
  humanEdited: z.boolean().default(false),
  registrationNo: z.string().optional(),
});
export type AiLabel = z.infer<typeof AiLabelSchema>;

export const SzObjectSchema = z.object({
  uid: UidSchema,
  type: z.string().min(1),
  schemaVersion: z.number().int().positive().default(1),
  parents: z.array(UidSchema).default([]),
  contentHash: z.string().min(8),
  createdAt: z.string(),
  updatedAt: z.string().optional(),
  createdBy: ActorRefSchema,
  canonLevel: CanonLevelSchema.default('canonical'),
  acl: AclSchema,
  tags: z.array(z.string()).default([]),
  derivedFrom: z.array(UidSchema).optional(),
  provenance: ProvenanceSchema.optional(),
  aiLabel: AiLabelSchema.optional(),
  title: z.string().optional(),
  payload: z.unknown(),
});
export type SzObject<TPayload = unknown> = Omit<z.infer<typeof SzObjectSchema>, 'payload'> & {
  payload: TPayload;
};

export const DepthModeSchema = z.enum(['normal', 'deep']);
export type DepthMode = z.infer<typeof DepthModeSchema>;

export const WorkTemplateKindSchema = z.enum(['trope', 'anti-trope', 'blank']);
export type WorkTemplateKind = z.infer<typeof WorkTemplateKindSchema>;

export const WorkMetaSchema = z.object({
  uid: UidSchema,
  title: z.string().min(1),
  logline: z.string().default(''),
  genreTags: z.array(z.string()).default([]),
  templateKind: WorkTemplateKindSchema.default('trope'),
  templateId: z.string().optional(),
  stylePackId: z.string().default('pack-female-modern-orthodox-premium'),
  aiEnabledByModule: z.record(z.string(), z.boolean()).default({
    persona: true,
    lore: true,
    map: false,
    narrative: true,
    polish: true,
  }),
  depthByModule: z
    .object({
      persona: DepthModeSchema.default('normal'),
      world: DepthModeSchema.default('normal'),
      map: DepthModeSchema.default('normal'),
      narrative: DepthModeSchema.default('normal'),
    })
    .default({}),
  publicDisclosure: z
    .object({
      modelNames: z.array(z.string()).default([]),
      registrationCode: z.string().default('PENDING-LOCAL-DEMO'),
      aiDisclaimer: z
        .string()
        .default('本作品部分内容由创作者结合生成式人工智能辅助创作并经人工挑选审定'),
    })
    .default({}),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type WorkMeta = z.infer<typeof WorkMetaSchema>;
