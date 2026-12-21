import { z } from 'zod';

/** AI 助手五档权限体系（§5 / D15 / §11.3） */
export const AssistantPermissionLevelSchema = z.enum([
  'read',         // 租用：可使用不可改调教
  'tune',         // 雇佣：可在原调教结果上二次修改
  'redistribute', // 再分发权
  'commercial',   // 商业化权
  'team',         // 团队共享协作权
]);
export type AssistantPermissionLevel = z.infer<typeof AssistantPermissionLevelSchema>;

export const PermissionSchema = z.object({
  level: AssistantPermissionLevelSchema,
  scope: z.array(z.string()).default(['studio']),
  duration: z.string().optional(),
  territory: z.array(z.string()).optional(),
  derivative: z.boolean().default(false),
});
export type Permission = z.infer<typeof PermissionSchema>;

/** DSH 能力缝三档沙箱权限（D53 / §10.1） */
export const SandboxCapabilityTierSchema = z.enum([
  'readonly',        // 只读（默认，无写权限、无网络）
  'workspace-write', // 工作区可写（命令与文件共享同一可写根）
  'full-access',     // 完全访问（逐档升级、单次生效、需用户显式确认）
]);
export type SandboxCapabilityTier = z.infer<typeof SandboxCapabilityTierSchema>;

export const SandboxPolicySchema = z.object({
  tier: SandboxCapabilityTierSchema.default('readonly'),
  writableRoot: z.string().default('play://'),
  allowNetwork: z.boolean().default(false),
  allowedTools: z.array(z.string()).default([]),
  singleUseElevation: z.boolean().default(true),
  requireUserConfirmForWrite: z.boolean().default(true),
});
export type SandboxPolicy = z.infer<typeof SandboxPolicySchema>;
