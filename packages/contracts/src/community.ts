import { z } from 'zod';
import { UidSchema } from './uid.js';

/** 五维 DLC 矩阵（§6.2 / §18） */
export const FiveDimMatrixSchema = z.object({
  audience: z.enum(['male', 'female', 'general']), // 男频/女频/通用
  positioning: z.enum(['mass', 'premium', 'general']), // 下沉/精品/通用
  culture: z.enum(['eastern', 'western', 'fusion']), // 东方/西方/融合
  era: z.enum(['ancient', 'modern', 'future']), // 古代/现代/未来
  mode: z.enum(['orthodox', 'unorthodox']), // 本格/变格
  subGenres: z.array(z.string()).default([]), // 日式/欧美/韩式/言情/校园/战锤等特化标签
});
export type FiveDimMatrix = z.infer<typeof FiveDimMatrixSchema>;

/** 可挂载资源/皮肤/人物/操作包（§6.1 / P7 美术槽位停止门禁） */
export const MountablePackSchema = z.object({
  uid: UidSchema,
  id: z.string(),
  name: z.string(),
  packKind: z.enum(['skin', 'character-pack', 'resource-pack', 'operation-pack', 'dlc-bundle']),
  version: z.string().default('1.0.0'),
  matrix: FiveDimMatrixSchema,
  description: z.string(),
  isPlaceholderArt: z.boolean().default(true), // P7 标志：程序全量跑通，美术占位槽位待替换
  themeTokens: z.record(z.string(), z.string()).default({}),
  artSlots: z
    .array(
      z.object({
        slotId: z.string(),
        kind: z.enum(['avatar', 'stage-bg', 'map-tile', 'prop-icon', 'card-frame', 'rive-anim']),
        recommendedSpec: z.string(),
        placeholderSvg: z.string().optional(),
        mountedUrl: z.string().optional(),
      }),
    )
    .default([]),
  operationLayout: z
    .object({
      defaultView: z.string().optional(),
      leftRailCollapsed: z.boolean().optional(),
      showDeepFieldsByDefault: z.boolean().optional(),
      quickTags: z.array(z.string()).default([]),
    })
    .optional(),
  recommendedAssistantUids: z.array(UidSchema).default([]),
});
export type MountablePack = z.infer<typeof MountablePackSchema>;

export const ForumPostSchema = z.object({
  uid: UidSchema,
  title: z.string().min(1),
  category: z.enum(['official-guide', 'showcase', 'critique', 'worldbuilding', 'workshop-req', 'process-exhibit']),
  authorId: z.string(),
  authorName: z.string(),
  isOfficialCurated: z.boolean().default(false),
  body: z.string(),
  attachedUids: z.array(UidSchema).default([]),
  upvotes: z.number().int().nonnegative().default(0),
  replies: z
    .array(
      z.object({
        id: z.string(),
        authorName: z.string(),
        body: z.string(),
        createdAt: z.string(),
      }),
    )
    .default([]),
  createdAt: z.string(),
});
export type ForumPost = z.infer<typeof ForumPostSchema>;

export const FunnelEventSchema = z.object({
  eventName: z.enum([
    'demo_opened',
    'tree_planted',
    'candidate_picked',
    'player_exported',
    'share_card_generated',
    'douyin_miniprogram_entry',
    'enterprise_lead_submitted',
    'membership_upgraded',
  ]),
  channel: z.enum(['web-demo', 'douyin-miniprogram', 'enterprise-lead', 'wechat-channel-v2']),
  workUid: UidSchema.optional(),
  properties: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).default({}),
  timestamp: z.string(),
});
export type FunnelEvent = z.infer<typeof FunnelEventSchema>;
