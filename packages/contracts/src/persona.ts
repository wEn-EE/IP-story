import { z } from 'zod';
import { DepthModeSchema } from './object.js';
import { UidSchema } from './uid.js';

export const BigFiveSchema = z.object({
  O: z.number().min(0).max(100).default(50), // Openness
  C: z.number().min(0).max(100).default(50), // Conscientiousness
  E: z.number().min(0).max(100).default(50), // Extraversion
  A: z.number().min(0).max(100).default(50), // Agreeableness
  N: z.number().min(0).max(100).default(50), // Neuroticism
});
export type BigFive = z.infer<typeof BigFiveSchema>;

export const EmotionStateSchema = z.enum([
  'calm',
  'curious',
  'guarded',
  'warm',
  'anxious',
  'angry',
  'grieving',
  'determined',
]);
export type EmotionState = z.infer<typeof EmotionStateSchema>;

export const EmotionMachineSpecSchema = z.object({
  initial: EmotionStateSchema.default('calm'),
  current: EmotionStateSchema.default('calm'),
  intensity: z.number().min(0).max(20).default(5), // 支持 0-20 档滑杆（用户原始示例：愤怒调到20最高档）
  triggers: z
    .array(
      z.object({
        event: z.string(),
        from: z.union([EmotionStateSchema, z.literal('*')]),
        to: EmotionStateSchema,
        intensityDelta: z.number().default(3),
      }),
    )
    .default([]),
});
export type EmotionMachineSpec = z.infer<typeof EmotionMachineSpecSchema>;

export const PersonaIdentitySchema = z.object({
  name: z.string().min(1),
  aliases: z.array(z.string()).default([]),
  role: z.string().default('主要角色'),
  age: z.string().default('未知'),
  occupation: z.string().default(''),
  factionUid: UidSchema.optional(),
  avatarSlot: z.string().optional(), // 美术挂载槽位，不硬编码美术资产
});
export type PersonaIdentity = z.infer<typeof PersonaIdentitySchema>;

/** 深度模式人设（§5 / §6.2：大五人格、性格底色、创伤动机、资源能力、处境、情绪、语言、风格、身份） */
export const PersonaDeepSchema = z.object({
  identity: PersonaIdentitySchema,
  bigFive: BigFiveSchema.default({}),
  temperamentBase: z.string().default(''), // 性格底色
  traits: z.array(z.string()).default([]),
  trauma: z.string().default(''),
  motivation: z.string().default(''),
  resources: z.array(z.string()).default([]),
  abilities: z.array(z.string()).default([]),
  situation: z.string().default(''),
  emotion: EmotionMachineSpecSchema.default({}),
  language: z.string().default(''),
  speechStyle: z.string().default(''),
  samples: z.array(z.string()).default([]),
});
export type PersonaDeep = z.infer<typeof PersonaDeepSchema>;

/** 自由风格描述（男频粗粝词 + 女频 MBTI/星座/塔罗并存，共用 schema，不强制描述方式） */
export const PersonaExpressiveTagsSchema = z.object({
  archetypeTags: z.array(z.string()).default([]), // 如：天降猛男、屌丝逆袭、白切黑、清冷钓系
  mbti: z.string().optional(),
  zodiac: z.string().optional(),
  tarot: z.string().optional(),
  sliders: z.record(z.string(), z.number().min(0).max(20)).default({
    anger: 4,
    trust: 10,
    ambition: 12,
    caution: 10,
    empathy: 12,
  }),
  freeformBio: z.string().default(''),
});
export type PersonaExpressiveTags = z.infer<typeof PersonaExpressiveTagsSchema>;

export const PersonaCardSchema = z.object({
  uid: UidSchema,
  work: UidSchema,
  depthMode: DepthModeSchema.default('normal'),
  expressive: PersonaExpressiveTagsSchema.default({}),
  deep: PersonaDeepSchema,
  mountedAssistantUid: UidSchema.optional(), // 可装上 AI 助手来更好扮演
  aiControlledInPlay: z.boolean().default(false),
  tags: z.array(z.string()).default([]),
});
export type PersonaCard = z.infer<typeof PersonaCardSchema>;
