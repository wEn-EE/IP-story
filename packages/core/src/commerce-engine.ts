import type {
  CommerceOrder,
  CreatorSettlement,
  MarketListing,
  MembershipTier,
  PointsLedgerEntry,
  SubscriptionState,
  UID,
} from '@ip-hua/contracts';
import { createUid } from './uid-registry.js';

export class ReverseFiatRedemptionForbiddenError extends Error {
  constructor() {
    super('[POLICY_VIOLATION] 点数严禁反向兑换法币（D57 合规铁律：创作者现金分成请走独立法币结算中心轨）');
    this.name = 'ReverseFiatRedemptionForbiddenError';
  }
}

export interface MembershipRecord {
  userId: string;
  tier: MembershipTier;
  state: SubscriptionState;
  monthlyPointsGrant: number;
  byokEnabled: boolean;
  openApiEnabled: boolean;
  deepModeFree: true; // D17：深度模式永久免费，仅 AI 算力/接口收费
  graceUntil?: string;
  updatedAt: string;
}

export const PLACEHOLDER_PRICING = {
  free: { label: '免费版（永久免费）', priceCny: 0, monthlyPoints: 300 },
  firstMonth: { label: '首月体验会员', priceCny: 6, monthlyPoints: 3000 },
  monthly: { label: '连续包月会员（可随时一键取消）', priceCny: 28, monthlyPoints: 3000 },
  yearly: { label: '年度会员', priceCny: 268, monthlyPoints: 3600 },
  team: { label: '团队协作席位', priceCny: 68, monthlyPoints: 5000 },
  pointsPack1000: { label: 'AI 算力点数包（1000 点）', priceCny: 9.9, points: 1000 },
} as const;

/**
 * 商业五中心引擎（计费 / 订单 / 权益 / 结算 / 风控）+ 点数经济（D57 / §11）
 * - 订单幂等、状态机严格校验
 * - 免费点数带有效期，付费点数永久有效，消耗时优先扣免费点数
 * - 创作者 85/15 现金分成走法币结算中心，与点数完全分轨
 */
export class CommerceEngine {
  private pointsLedger: PointsLedgerEntry[] = [];
  private orders = new Map<UID, CommerceOrder>();
  private orderByIdempotency = new Map<string, UID>();
  private settlements: CreatorSettlement[] = [];
  private memberships = new Map<string, MembershipRecord>();
  private listings = new Map<UID, MarketListing>();

  constructor(defaultUserId = 'local-author') {
    this.memberships.set(defaultUserId, {
      userId: defaultUserId,
      tier: 'free',
      state: 'active',
      monthlyPointsGrant: 300,
      byokEnabled: true,
      openApiEnabled: false,
      deepModeFree: true,
      updatedAt: new Date().toISOString(),
    });
    // 新人礼免费点数（不花钱也能拿算力 §11.2）
    this.grantFreePoints(defaultUserId, 500, '新人创作者冷启动礼遇', 'init-welcome-500');
  }

  getPointsBalance(userId: string): { paid: number; free: number; total: number } {
    const now = Date.now();
    let paid = 0;
    let free = 0;
    for (const entry of this.pointsLedger) {
      if (entry.userId !== userId) continue;
      if (entry.bucket === 'free_points' && entry.delta > 0 && entry.expiresAt && Date.parse(entry.expiresAt) < now) {
        continue;
      }
      if (entry.bucket === 'paid_points') paid += entry.delta;
      else free += entry.delta;
    }
    return { paid: Math.max(0, paid), free: Math.max(0, free), total: Math.max(0, paid) + Math.max(0, free) };
  }

  grantFreePoints(userId: string, amount: number, reason: string, idempotencyKey: string, ttlDays = 90): PointsLedgerEntry {
    const existing = this.pointsLedger.find((e) => e.idempotencyKey === idempotencyKey);
    if (existing) return existing;
    const entry: PointsLedgerEntry = {
      id: `pts_${this.pointsLedger.length + 1}`,
      userId,
      bucket: 'free_points',
      delta: Math.abs(amount),
      reason,
      expiresAt: new Date(Date.now() + ttlDays * 86400_000).toISOString(),
      idempotencyKey,
      createdAt: new Date().toISOString(),
    };
    this.pointsLedger.push(entry);
    return entry;
  }

  spendPoints(userId: string, amount: number, reason: string, idempotencyKey: string): { ok: boolean; error?: string } {
    if (this.pointsLedger.some((e) => e.idempotencyKey === idempotencyKey)) {
      return { ok: true }; // 幂等
    }
    const bal = this.getPointsBalance(userId);
    if (bal.total < amount) {
      return { ok: false, error: `点数不足：当前可用 ${bal.total} 点，需要 ${amount} 点（可通过社区评审/活动或充值获取）` };
    }
    // 优先扣除带有效期的免费点数，保护用户永久付费点数
    const freeUse = Math.min(bal.free, amount);
    const paidUse = amount - freeUse;
    const now = new Date().toISOString();
    if (freeUse > 0) {
      this.pointsLedger.push({
        id: `pts_${this.pointsLedger.length + 1}`,
        userId,
        bucket: 'free_points',
        delta: -freeUse,
        reason,
        idempotencyKey: `${idempotencyKey}:free`,
        createdAt: now,
      });
    }
    if (paidUse > 0) {
      this.pointsLedger.push({
        id: `pts_${this.pointsLedger.length + 1}`,
        userId,
        bucket: 'paid_points',
        delta: -paidUse,
        reason,
        idempotencyKey: `${idempotencyKey}:paid`,
        createdAt: now,
      });
    }
    return { ok: true };
  }

  /** D57 合规红线：严禁点数反向兑法币 */
  attemptRedeemPointsToFiat(): never {
    throw new ReverseFiatRedemptionForbiddenError();
  }

  /** 订单中心（幂等 + 状态机 created -> paid -> failed | refunded | charged_back） */
  createOrder(params: {
    idempotencyKey: string;
    buyerId: string;
    itemUid?: UID;
    itemTitle: string;
    channel: CommerceOrder['channel'];
    amountCny: number;
    pointsDelta?: number;
  }): CommerceOrder {
    const existingUid = this.orderByIdempotency.get(params.idempotencyKey);
    if (existingUid) {
      return structuredClone(this.orders.get(existingUid)!);
    }
    const now = new Date();
    const order: CommerceOrder = {
      uid: createUid('order'),
      idempotencyKey: params.idempotencyKey,
      buyerId: params.buyerId,
      itemUid: params.itemUid,
      itemTitle: params.itemTitle,
      channel: params.channel,
      amountCny: params.amountCny,
      pointsDelta: params.pointsDelta ?? 0,
      state: 'created',
      refundWindowUntil: new Date(now.getTime() + 7 * 86400_000).toISOString(),
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    };
    this.orders.set(order.uid, order);
    this.orderByIdempotency.set(params.idempotencyKey, order.uid);
    return structuredClone(order);
  }

  payOrder(orderUid: UID, creatorId?: string): { order: CommerceOrder; settlement?: CreatorSettlement } {
    const order = this.orders.get(orderUid);
    if (!order) throw new Error(`Order not found: ${orderUid}`);
    if (order.state === 'paid') return { order: structuredClone(order) }; // 幂等
    if (order.state !== 'created') throw new Error(`Illegal order transition: ${order.state} -> paid`);

    order.state = 'paid';
    order.updatedAt = new Date().toISOString();

    if (order.pointsDelta > 0) {
      this.pointsLedger.push({
        id: `pts_${this.pointsLedger.length + 1}`,
        userId: order.buyerId,
        bucket: 'paid_points',
        delta: order.pointsDelta,
        reason: `充值订单 ${order.uid}（${order.itemTitle}）`,
        idempotencyKey: `order-pay:${order.uid}`,
        createdAt: order.updatedAt,
      });
    }

    // 结算中心法币轨：85/15 创作者分成，不经过点数轨
    let settlement: CreatorSettlement | undefined;
    if (creatorId && order.amountCny > 0) {
      const creatorShareCny = Number((order.amountCny * 0.85).toFixed(2));
      const platformFeeCny = Number((order.amountCny - creatorShareCny).toFixed(2));
      settlement = {
        uid: createUid('settlement'),
        creatorId,
        sourceOrderUid: order.uid,
        grossCny: order.amountCny,
        creatorShareCny,
        platformFeeCny,
        lineageShareCny: 0,
        state: 'pending',
        createdAt: order.updatedAt,
      };
      this.settlements.push(settlement);
    }

    return { order: structuredClone(order), settlement };
  }

  refundOrder(orderUid: UID): CommerceOrder {
    const order = this.orders.get(orderUid);
    if (!order) throw new Error(`Order not found: ${orderUid}`);
    if (order.state !== 'paid') throw new Error(`Only paid orders can be refunded (current: ${order.state})`);
    order.state = 'refunded';
    order.updatedAt = new Date().toISOString();
    return structuredClone(order);
  }

  /** 权益中心（无诱导续费、一键取消、深度模式免费） */
  upgradeMembership(userId: string, tier: MembershipTier, channel: CommerceOrder['channel'] = 'mock'): {
    membership: MembershipRecord;
    order: CommerceOrder;
  } {
    const priceMap: Record<MembershipTier, { cny: number; pts: number }> = {
      free: { cny: 0, pts: 300 },
      monthly: { cny: 28, pts: 3000 },
      yearly: { cny: 268, pts: 3600 },
      team: { cny: 68, pts: 5000 },
    };
    const spec = priceMap[tier];
    const order = this.createOrder({
      idempotencyKey: `sub-${userId}-${tier}-${Date.now()}`,
      buyerId: userId,
      itemTitle: `创世新作会员（${tier}）`,
      channel,
      amountCny: spec.cny,
      pointsDelta: spec.pts,
    });
    this.payOrder(order.uid);

    const record: MembershipRecord = {
      userId,
      tier,
      state: 'active',
      monthlyPointsGrant: spec.pts,
      byokEnabled: true,
      openApiEnabled: tier !== 'free',
      deepModeFree: true,
      updatedAt: new Date().toISOString(),
    };
    this.memberships.set(userId, record);
    return { membership: structuredClone(record), order };
  }

  cancelMembership(userId: string): MembershipRecord {
    const curr = this.memberships.get(userId);
    if (!curr) throw new Error(`Membership not found for ${userId}`);
    curr.state = 'canceled';
    curr.graceUntil = new Date(Date.now() + 7 * 86400_000).toISOString();
    curr.updatedAt = new Date().toISOString();
    return structuredClone(curr);
  }

  getMembership(userId: string): MembershipRecord {
    return structuredClone(this.memberships.get(userId)!);
  }

  /** UID 市场：一切有 UID 的东西均可上架（附带 AI 披露字段与派生链分成字段） */
  listAssetOnMarket(input: Omit<MarketListing, 'uid' | 'salesCount'>): MarketListing {
    const listing: MarketListing = {
      ...structuredClone(input),
      uid: createUid('listing'),
      salesCount: 0,
    };
    this.listings.set(listing.uid, listing);
    return structuredClone(listing);
  }

  purchaseListingWithPoints(listingUid: UID, buyerId: string): { ok: boolean; error?: string; listing?: MarketListing } {
    const listing = this.listings.get(listingUid);
    if (!listing) return { ok: false, error: '商品不存在' };
    const spend = this.spendPoints(
      buyerId,
      listing.pricePoints,
      `购买 UID 商品：${listing.title} (${listing.assetUid})`,
      `buy-listing:${listing.uid}:${buyerId}:${Date.now()}`,
    );
    if (!spend.ok) return spend;
    listing.salesCount += 1;
    return { ok: true, listing: structuredClone(listing) };
  }

  listMarketListings(): MarketListing[] {
    return Array.from(this.listings.values()).map((l) => structuredClone(l));
  }

  listOrders(): CommerceOrder[] {
    return Array.from(this.orders.values()).map((o) => structuredClone(o));
  }

  listSettlements(): CreatorSettlement[] {
    return this.settlements.map((s) => structuredClone(s));
  }

  listPointsLedger(userId?: string): PointsLedgerEntry[] {
    return this.pointsLedger.filter((e) => !userId || e.userId === userId);
  }

  /** 风控与对账中心：验证账本恒等式 */
  reconcile(): {
    balanced: boolean;
    totalGrossCny: number;
    totalCreatorShareCny: number;
    totalPlatformFeeCny: number;
    ordersCount: number;
    ledgerEntriesCount: number;
  } {
    const paidOrders = Array.from(this.orders.values()).filter((o) => o.state === 'paid');
    const totalGrossCny = Number(paidOrders.reduce((s, o) => s + o.amountCny, 0).toFixed(2));
    const totalCreatorShareCny = Number(this.settlements.reduce((s, x) => s + x.creatorShareCny, 0).toFixed(2));
    const totalPlatformFeeCny = Number(this.settlements.reduce((s, x) => s + x.platformFeeCny, 0).toFixed(2));
    const settledGross = Number(this.settlements.reduce((s, x) => s + x.grossCny, 0).toFixed(2));
    const balanced = Math.abs(totalCreatorShareCny + totalPlatformFeeCny - settledGross) < 0.01;
    return {
      balanced,
      totalGrossCny,
      totalCreatorShareCny,
      totalPlatformFeeCny,
      ordersCount: this.orders.size,
      ledgerEntriesCount: this.pointsLedger.length,
    };
  }
}
