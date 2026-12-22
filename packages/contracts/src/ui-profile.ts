import { z } from 'zod';

/** D73 / §6: 创作场景 UI Profile 分级制（按场景裁剪面板、政策提示与默认助手坞，杜绝杂乱） */
export const SceneProfileIdSchema = z.enum([
  'all',
  'interactive-script',
  'novel',
  'murder-mystery',
  'tavern-card',
  'visual-novel',
  'screenplay',
]);
export type SceneProfileId = z.infer<typeof SceneProfileIdSchema>;

export const UiDensitySchema = z.enum(['compact', 'standard', 'spacious']);
export type UiDensity = z.infer<typeof UiDensitySchema>;

export const UiAnimTierSchema = z.enum(['full', 'lite', 'off']);
export type UiAnimTier = z.infer<typeof UiAnimTierSchema>;

export const UiProfileSchema = z.object({
  id: SceneProfileIdSchema,
  name: z.string(),
  badge: z.string(),
  description: z.string(),
  defaultTab: z.string(),
  defaultFormat: z.enum(['prose', 'screenplay', 'interactive-choices', 'tavern-dialogue', 'murder-mystery']),
  /** 仅展示与当前创作场景相关的下游政策（例：写剧本杀永不出番茄/起点网文政策） */
  allowedPolicyPlatformIds: z.array(z.string()).default([]),
  /** 重点高亮的导航域 */
  featuredTabs: z.array(z.string()).default([]),
  /** 隐藏或折叠的无关导航域 */
  hiddenTabs: z.array(z.string()).default([]),
  recommendedAssistantRoles: z.array(z.string()).default([]),
  animTier: UiAnimTierSchema.default('lite'),
  density: UiDensitySchema.default('standard'),
});
export type UiProfile = z.infer<typeof UiProfileSchema>;
