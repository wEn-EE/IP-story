import { z } from 'zod';
import { UidSchema } from './uid.js';

/** D76 / §8: 自研格式无关标准剧本中间表示 ScreenplayIR（支持 Fountain / FDX / 叙事树双向转换） */
export const ScreenplayElementKindSchema = z.enum([
  'slug',
  'action',
  'character',
  'paren',
  'dialogue',
  'transition',
  'beat',
]);
export type ScreenplayElementKind = z.infer<typeof ScreenplayElementKindSchema>;

export const ScreenplayElementSchema = z.object({
  id: z.string(),
  kind: ScreenplayElementKindSchema,
  text: z.string(),
  characterName: z.string().optional(),
  sceneNumber: z.string().optional(),
  sourceNodeUid: UidSchema.optional(),
});
export type ScreenplayElement = z.infer<typeof ScreenplayElementSchema>;

export const ScreenplayAltSceneSchema = z.object({
  branchLabel: z.string(),
  sourceNodeUid: UidSchema,
  elements: z.array(ScreenplayElementSchema).default([]),
});
export type ScreenplayAltScene = z.infer<typeof ScreenplayAltSceneSchema>;

export const ScreenplayIRSchema = z.object({
  uid: UidSchema,
  workUid: UidSchema,
  title: z.string(),
  authorNote: z.string().default(''),
  elements: z.array(ScreenplayElementSchema).default([]),
  altScenes: z.array(ScreenplayAltSceneSchema).default([]),
  estimatedPages: z.number().nonnegative().default(1),
  generatedAt: z.string(),
});
export type ScreenplayIR = z.infer<typeof ScreenplayIRSchema>;
