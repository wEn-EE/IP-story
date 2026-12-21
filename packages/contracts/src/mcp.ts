import { z } from 'zod';
import { UidSchema } from './uid.js';

/** MCP 兼容协议契约（D54 / §19：助手与工具/知识对外统一暴露） */
export const McpToolDescriptorSchema = z.object({
  name: z.string().min(1),
  description: z.string(),
  inputSchema: z.record(z.string(), z.unknown()),
  requiresWriteConfirm: z.boolean().default(false),
  ownerUid: UidSchema.optional(),
});
export type McpToolDescriptor = z.infer<typeof McpToolDescriptorSchema>;

export const McpResourceDescriptorSchema = z.object({
  uri: z.string(), // e.g. sz://author/sz:lore:xxxx
  name: z.string(),
  mimeType: z.string().default('application/json'),
  description: z.string().optional(),
});
export type McpResourceDescriptor = z.infer<typeof McpResourceDescriptorSchema>;

export const McpPromptDescriptorSchema = z.object({
  name: z.string(),
  description: z.string(),
  arguments: z
    .array(
      z.object({
        name: z.string(),
        description: z.string().optional(),
        required: z.boolean().default(false),
      }),
    )
    .default([]),
});
export type McpPromptDescriptor = z.infer<typeof McpPromptDescriptorSchema>;

export const McpManifestSchema = z.object({
  protocolVersion: z.literal('2025-03-26').default('2025-03-26'),
  serverName: z.string().default('ip-hua-chuangshi-mcp'),
  serverVersion: z.string().default('0.1.0'),
  tools: z.array(McpToolDescriptorSchema).default([]),
  resources: z.array(McpResourceDescriptorSchema).default([]),
  prompts: z.array(McpPromptDescriptorSchema).default([]),
});
export type McpManifest = z.infer<typeof McpManifestSchema>;
