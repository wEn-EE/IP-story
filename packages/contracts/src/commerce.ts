import { z } from 'zod';
import { UidSchema } from './uid.js';

export const MembershipTierSchema = z.enum(['free', 'monthly', 'yearly', 'team']);
export type MembershipTier = z.infer<typeof MembershipTierSchema>;

export const SubscriptionStateSchema = z.enum([
  'trial',
  'active',
  'past_due',
  'canceled',
  'expired',
]);
export type SubscriptionState = z.infer<typeof SubscriptionStateSchema>;

export const OrderStateSchema = z.enum([
  'created',
  'paid',
  'failed',
  'refunded',
  'charged_back',
]);
export type OrderState = z.infer<typeof OrderStateSchema>;

export const SettlementStateSchema = z.enum(['pending', 'available', 'withdrawn']);
export type SettlementState = z.infer<typeof SettlementStateSchema>;

/** 点数账本条目（D57：付费点数长期有效，免费点数带有效期；严禁反向兑法币） */
export const PointsLedgerEntrySchema = z.object({
  id: z.string(),
  userId: z.string(),
  bucket: z.enum(['paid_points', 'free_points']),
  delta: z.number().int(), // 正=获取，负=消耗
  reason: z.string(),
  expiresAt: z.string().optional(), // 免费点数有效期
  idempotencyKey: z.string(),
  createdAt: z.string(),
});
export type PointsLedgerEntry = z.infer<typeof PointsLedgerEntrySchema>;

export const CommerceOrderSchema = z.object({
  uid: UidSchema,
  idempotencyKey: z.string(),
  buyerId: z.string(),
  itemUid: UidSchema.optional(),
  itemTitle: z.string(),
  channel: z.enum(['mock', 'alipay', 'wechat_reserved', 'douyin_miniprogram_reserved']),
  amountCny: z.number().nonnegative(),
  pointsDelta: z.number().int().default(0),
  state: OrderStateSchema,
  refundWindowUntil: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type CommerceOrder = z.infer<typeof CommerceOrderSchema>;

/** 创作者法币分成结算单（85/15 分成，法币轨与点数轨彻底分离） */
export const CreatorSettlementSchema = z.object({
  uid: UidSchema,
  creatorId: z.string(),
  sourceOrderUid: UidSchema,
  grossCny: z.number().nonnegative(),
  creatorShareCny: z.number().nonnegative(), // 85%
  platformFeeCny: z.number().nonnegative(), // 15%
  lineageShareCny: z.number().nonnegative().default(0),
  state: SettlementStateSchema,
  createdAt: z.string(),
});
export type CreatorSettlement = z.infer<typeof CreatorSettlementSchema>;

export const MarketListingSchema = z.object({
  uid: UidSchema,
  assetUid: UidSchema, // 一切有 UID 的东西均可上架
  assetType: z.string(),
  title: z.string(),
  description: z.string(),
  sellerId: z.string(),
  pricePoints: z.number().int().nonnegative(),
  priceCny: z.number().nonnegative().optional(),
  aiDisclosure: z.object({
    usesAi: z.boolean(),
    models: z.array(z.string()).default([]),
    humanContributionNote: z.string().default(''),
  }),
  derivedFrom: z.array(UidSchema).default([]),
  tags: z.array(z.string()).default([]),
  salesCount: z.number().int().nonnegative().default(0),
});
export type MarketListing = z.infer<typeof MarketListingSchema>;
