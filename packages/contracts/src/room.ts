import { z } from 'zod';
import { UidSchema } from './uid.js';

/** D79 / §10: 剧本杀单人/多人房间契约（一人一角色，真人进房接管则对应 AI 座位让位） */
export const RoomPhaseSchema = z.enum(['read', 'intro', 'investigate', 'discuss', 'vote', 'debrief']);
export type RoomPhase = z.infer<typeof RoomPhaseSchema>;

export const RoomRoleSeatSchema = z.object({
  personaUid: UidSchema,
  personaName: z.string(),
  controlledBy: z.enum(['ai', 'human']).default('ai'),
  playerName: z.string().optional(),
  seatKey: z.string(),
  secretClue: z.string().default(''),
  ready: z.boolean().default(false),
});
export type RoomRoleSeat = z.infer<typeof RoomRoleSeatSchema>;

export const RoomMessageSchema = z.object({
  id: z.string(),
  channel: z.enum(['public', 'private', 'system']),
  senderName: z.string(),
  senderPersonaUid: UidSchema.optional(),
  targetPersonaUid: UidSchema.optional(),
  text: z.string(),
  phase: RoomPhaseSchema,
  at: z.string(),
});
export type RoomMessage = z.infer<typeof RoomMessageSchema>;

export const RoomSpecSchema = z.object({
  uid: UidSchema,
  workUid: UidSchema,
  mode: z.enum(['solo', 'multi']).default('solo'),
  roles: z.array(RoomRoleSeatSchema).default([]),
  phase: RoomPhaseSchema.default('read'),
  inviteToken: z.string(),
  aiEnabled: z.boolean().default(true),
  messages: z.array(RoomMessageSchema).default([]),
  votes: z.record(z.string(), z.string()).default({}),
  createdAt: z.string(),
});
export type RoomSpec = z.infer<typeof RoomSpecSchema>;

/** §12 / D69: 零 Token 程序性可解性与可达性求解器报告 */
export const SolvabilityReportSchema = z.object({
  workUid: UidSchema,
  totalNodes: z.number().int().nonnegative(),
  reachableNodes: z.number().int().nonnegative(),
  unreachableNodeUids: z.array(UidSchema).default([]),
  endingNodeUids: z.array(UidSchema).default([]),
  reachableEndingUids: z.array(UidSchema).default([]),
  deadEndNodeUids: z.array(UidSchema).default([]),
  score: z.number().min(0).max(100),
  passed: z.boolean(),
  issues: z
    .array(
      z.object({
        severity: z.enum(['error', 'warning', 'info']),
        code: z.string(),
        message: z.string(),
        nodeUid: UidSchema.optional(),
      }),
    )
    .default([]),
  witnessPath: z.array(UidSchema).default([]),
  checkedAt: z.string(),
});
export type SolvabilityReport = z.infer<typeof SolvabilityReportSchema>;
