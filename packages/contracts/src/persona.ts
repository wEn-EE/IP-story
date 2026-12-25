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
  /** §4 人物活化机制①：语言指纹（自称/口头禅/禁忌词/句式节奏） */
  voiceFingerprint: z
    .object({
      selfAddress: z.string().default('我'),
      catchphrases: z.array(z.string()).default([]),
      tabooWords: z.array(z.string()).default([]),
      rhythm: z.enum(['short-sharp', 'measured', 'poetic-archaic', 'casual']).default('measured'),
    })
    .optional(),
  /** §4 人物活化机制④：知识边界三本账（防止 OOC 剧透/泄露角色不知道的事） */
  beliefs: z
    .object({
      knows: z.array(z.string()).default([]),
      unknown: z.array(z.string()).default([]),
      falseBeliefs: z.array(z.string()).default([]),
    })
    .optional(),
  /** §4 人物活化机制②：记忆层（带遗忘权重与来源节点） */
  memories: z
    .array(
      z.object({
        id: z.string(),
        summary: z.string(),
        salience: z.number().min(0).max(10).default(7),
        sourceNodeUid: UidSchema.optional(),
      }),
    )
    .optional(),
  /** §4 人物活化机制⑦：防 OOC 行为边界 */
  behaviorBoundaries: z.array(z.string()).optional(),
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

/* ============================================================================
 * 完整人物卡（酒馆 V2/V3 + Talkmaker 多维卡面，与队友 26 字段 / 14 维倾向完全对齐）
 * ========================================================================== */

export const PersonaRelationSchema = z.object({
  name: z.string(),
  relation: z.string().default(''),
  attitude: z.string().default(''),
  note: z.string().default(''),
});
export type PersonaRelation = z.infer<typeof PersonaRelationSchema>;

export const PersonaExampleSchema = z.object({
  user: z.string().default(''),
  char: z.string().default(''),
});
export type PersonaExample = z.infer<typeof PersonaExampleSchema>;

export const PersonaBookEntrySchema = z.object({
  uid: UidSchema.optional(),
  keys: z.array(z.string()).default([]),
  secondaryKeys: z.array(z.string()).default([]),
  content: z.string().default(''),
  enabled: z.boolean().default(true),
  constant: z.boolean().default(false),
  selective: z.boolean().default(true),
  order: z.number().int().default(100),
  position: z.enum(['head', 'tail', 'inline']).default('head'),
  comment: z.string().default(''),
});
export type PersonaBookEntry = z.infer<typeof PersonaBookEntrySchema>;

export const PersonaSheetSchema = z.object({
  nickname: z.string().default(''),
  gender: z.string().default(''),
  age: z.string().default(''),
  species: z.string().default(''),
  appearance: z.string().default(''),
  identity: z.string().default(''),
  affiliation: z.string().default(''),
  intro: z.string().default(''),
  greeting: z.string().default(''),
  altGreetings: z.array(z.string()).default([]),
  personaSetting: z.string().default(''),
  description: z.string().default(''),
  personality: z.string().default(''),
  scenario: z.string().default(''),
  mesExample: z.string().default(''),
  examples: z.array(PersonaExampleSchema).default([]),
  systemPrompt: z.string().default(''),
  postHistory: z.string().default(''),
  creatorNotes: z.string().default(''),
  creator: z.string().default(''),
  characterVersion: z.string().default(''),
  background: z.string().default(''),
  goal: z.string().default(''),
  fear: z.string().default(''),
  wound: z.string().default(''),
  secret: z.string().default(''),
  catchphrases: z.array(z.string()).default([]),
  speechTics: z.array(z.string()).default([]),
  tone: z.string().default(''),
  taboos: z.array(z.string()).default([]),
  likes: z.array(z.string()).default([]),
  dislikes: z.array(z.string()).default([]),
  habits: z.array(z.string()).default([]),
  values: z.array(z.string()).default([]),
  relationships: z.array(PersonaRelationSchema).default([]),
  lorebook: z.array(PersonaBookEntrySchema).default([]),
  tags: z.array(z.string()).default([]),
  source: z.enum(['manual', 'tavern-v2', 'tavern-v3', 'talkmaker', 'llm', 'procedural', 'template']).default('manual'),
});
export type PersonaSheet = z.infer<typeof PersonaSheetSchema>;

/** 14 维人物倾向（0-20） */
export const PERSONA_DIMENSIONS = [
  { key: 'anger', label: '易怒', hint: '被冒犯时情绪爆发的门槛' },
  { key: 'caution', label: '谨慎', hint: '遇事先观察还是先行动' },
  { key: 'trust', label: '信任', hint: '对陌生人/同伴的默认相信程度' },
  { key: 'ambition', label: '野心', hint: '对权力、目标、赢的渴望' },
  { key: 'empathy', label: '共情', hint: '对他人情绪的体察与在乎' },
  { key: 'expressiveness', label: '表达欲', hint: '把想法说出口、主动开启话题的倾向' },
  { key: 'aggression', label: '攻击性', hint: '正面冲突、先发制人的倾向' },
  { key: 'selfControl', label: '自制力', hint: '压住冲动、按计划行事的能力' },
  { key: 'curiosity', label: '好奇', hint: '对异常、秘密、未知的探究欲' },
  { key: 'loyalty', label: '忠诚', hint: '对承诺、同伴、旧情的看重程度' },
  { key: 'humor', label: '幽默', hint: '用玩笑、反讽化解紧张的倾向' },
  { key: 'romance', label: '浪漫', hint: '对情感表达、仪式感的敏感度' },
  { key: 'rationality', label: '理性', hint: '用证据、利益、逻辑做决定的倾向' },
  { key: 'fanaticism', label: '狂热', hint: '为信念/执念不惜代价的烈度' },
] as const;
export type PersonaDimensionKey = (typeof PERSONA_DIMENSIONS)[number]['key'];

export const PersonaCardSchema = z.object({
  uid: UidSchema,
  work: UidSchema,
  depthMode: DepthModeSchema.default('normal'),
  expressive: PersonaExpressiveTagsSchema.default({}),
  deep: PersonaDeepSchema,
  sheet: PersonaSheetSchema.optional(),
  mountedAssistantUid: UidSchema.optional(), // 可装上 AI 助手来更好扮演
  aiControlledInPlay: z.boolean().default(false),
  tags: z.array(z.string()).default([]),
});
export type PersonaCard = z.infer<typeof PersonaCardSchema>;
