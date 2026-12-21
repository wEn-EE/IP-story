import { z } from 'zod';
import { CanonLevelSchema, DepthModeSchema } from './object.js';
import { UidSchema } from './uid.js';

export const LoreEntrySchema = z.object({
  uid: UidSchema,
  work: UidSchema,
  title: z.string().min(1),
  category: z
    .enum(['worldview', 'rule', 'faction', 'item', 'location', 'history', 'custom'])
    .default('worldview'),
  keys: z.array(z.string()).default([]), // 关键字触发世界书注入
  secondaryKeys: z.array(z.string()).default([]),
  content: z.string().default(''),
  priority: z.number().int().min(0).max(1000).default(100), // 用于 Lost in the Middle 首尾排序
  position: z.enum(['head', 'tail', 'inline']).default('head'),
  canonLevel: CanonLevelSchema.default('canonical'),
  enabled: z.boolean().default(true),
  linkedUids: z.array(UidSchema).default([]),
  /** 程序性校验规则（零 token 世界观校验） */
  constraints: z
    .array(
      z.object({
        id: z.string(),
        kind: z.enum(['forbid_keyword', 'require_keyword', 'era_bound', 'custom_rule']),
        value: z.string(),
        message: z.string(),
      }),
    )
    .default([]),
});
export type LoreEntry = z.infer<typeof LoreEntrySchema>;

/** 国家/势力深度模式：政治经济学维度（§6.2） */
export const FactionPoliticalEconomySchema = z.object({
  uid: UidSchema,
  work: UidSchema,
  name: z.string().min(1),
  depthMode: DepthModeSchema.default('normal'),
  summary: z.string().default(''),
  regimeType: z.string().default(''), // 政体/组织形态
  fiscalSystem: z.string().default(''), // 财政税收与资源攫取
  economicBase: z.string().default(''), // 生产方式/产业结构/贸易路线
  classStructure: z.string().default(''), // 阶层利益集团与矛盾
  legitimacySource: z.string().default(''), // 意识形态与合法性来源
  militaryDoctrine: z.string().default(''), // 武装力量与治理半径
  externalRelations: z.array(z.object({ targetUid: UidSchema, stance: z.string() })).default([]),
});
export type FactionPoliticalEconomy = z.infer<typeof FactionPoliticalEconomySchema>;
