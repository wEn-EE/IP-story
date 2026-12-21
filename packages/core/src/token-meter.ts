import type { BudgetPolicy, CreationLedgerEntry, TokenRecord, UID } from '@ip-hua/contracts';
import { createUid } from './uid-registry.js';

export interface ModelPricingEntry {
  model: string;
  provider: string;
  role: string;
  inputPeakPerM: number;
  inputOffPeakPerM: number;
  outputPeakPerM: number;
  outputOffPeakPerM: number;
  cacheHitPeakPerM: number;
  cacheHitOffPeakPerM: number;
  batchDiscount: number; // e.g. 0.5 = 50% off, 0.6 = 40% off (pays 60%)
  supportsVision: boolean;
}

/** §9.2 官方定价表（元 / 百万 token，时点 2026-12-21） */
export const MODEL_PRICING_TABLE: Record<string, ModelPricingEntry> = {
  'procedural-zero-token': {
    model: 'procedural-zero-token',
    provider: 'local-engine',
    role: '程序性状态机/规则引擎（零 Token）',
    inputPeakPerM: 0,
    inputOffPeakPerM: 0,
    outputPeakPerM: 0,
    outputOffPeakPerM: 0,
    cacheHitPeakPerM: 0,
    cacheHitOffPeakPerM: 0,
    batchDiscount: 1,
    supportsVision: false,
  },
  'deepseek-v4.1-flash': {
    model: 'deepseek-v4.1-flash',
    provider: 'DeepSeek',
    role: '后端日常/高并发（闲时半价）',
    inputPeakPerM: 2,
    inputOffPeakPerM: 1,
    outputPeakPerM: 8,
    outputOffPeakPerM: 4,
    cacheHitPeakPerM: 0.04,
    cacheHitOffPeakPerM: 0.02,
    batchDiscount: 1,
    supportsVision: true,
  },
  'deepseek-v4-pro': {
    model: 'deepseek-v4-pro',
    provider: 'DeepSeek',
    role: '后端硬推理/复杂逻辑',
    inputPeakPerM: 9,
    inputOffPeakPerM: 4.5,
    outputPeakPerM: 27,
    outputOffPeakPerM: 13.5,
    cacheHitPeakPerM: 0.3,
    cacheHitOffPeakPerM: 0.15,
    batchDiscount: 1,
    supportsVision: false,
  },
  'glm-5.4': {
    model: 'glm-5.4',
    provider: '智谱 Zhipu',
    role: '长程/长链路编排',
    inputPeakPerM: 8,
    inputOffPeakPerM: 8,
    outputPeakPerM: 28,
    outputOffPeakPerM: 28,
    cacheHitPeakPerM: 2,
    cacheHitOffPeakPerM: 2,
    batchDiscount: 1,
    supportsVision: true,
  },
  'minimax-m4': {
    model: 'minimax-m4',
    provider: 'MiniMax',
    role: '前端/UI与多模态',
    inputPeakPerM: 5,
    inputOffPeakPerM: 5,
    outputPeakPerM: 20,
    outputOffPeakPerM: 20,
    cacheHitPeakPerM: 0.3,
    cacheHitOffPeakPerM: 0.3,
    batchDiscount: 1,
    supportsVision: true,
  },
  'kimi-k3.1-pro': {
    model: 'kimi-k3.1-pro',
    provider: 'Moonshot Kimi',
    role: '长文抽取/拆解/独立评审',
    inputPeakPerM: 13,
    inputOffPeakPerM: 13,
    outputPeakPerM: 68,
    outputOffPeakPerM: 68,
    cacheHitPeakPerM: 1.3,
    cacheHitOffPeakPerM: 1.3,
    batchDiscount: 0.6,
    supportsVision: true,
  },
  'qwen4-max': {
    model: 'qwen4-max',
    provider: '阿里云百炼 Qwen',
    role: '中文创意正文/润色旗舰',
    inputPeakPerM: 10,
    inputOffPeakPerM: 10,
    outputPeakPerM: 30,
    outputOffPeakPerM: 30,
    cacheHitPeakPerM: 0.5,
    cacheHitOffPeakPerM: 0.5,
    batchDiscount: 0.5,
    supportsVision: true,
  },
  'qwen3.8-flash': {
    model: 'qwen3.8-flash',
    provider: '阿里云百炼 Qwen',
    role: '摘要/压缩/小模型先抽',
    inputPeakPerM: 0.8,
    inputOffPeakPerM: 0.8,
    outputPeakPerM: 2.7,
    outputOffPeakPerM: 2.7,
    cacheHitPeakPerM: 0.1,
    cacheHitOffPeakPerM: 0.1,
    batchDiscount: 0.5,
    supportsVision: true,
  },
};

/** 峰谷判断：工作日 9-12 / 14-18 点为高峰，其余为闲时（§9.2） */
export function isOffPeakTime(date = new Date()): boolean {
  const day = date.getDay(); // 0 Sun, 6 Sat
  if (day === 0 || day === 6) return true;
  const hour = date.getHours();
  const isPeak = (hour >= 9 && hour < 12) || (hour >= 14 && hour < 18);
  return !isPeak;
}

export function calculateTokenCostCny(params: {
  model: string;
  tokensIn: number;
  tokensOut: number;
  cachedTokens?: number;
  offPeak?: boolean;
  batch?: boolean;
}): number {
  const pricing = MODEL_PRICING_TABLE[params.model] ?? MODEL_PRICING_TABLE['qwen3.8-flash'];
  const offPeak = params.offPeak ?? isOffPeakTime();
  const cached = Math.min(params.cachedTokens ?? 0, params.tokensIn);
  const uncachedIn = Math.max(0, params.tokensIn - cached);

  const inRate = offPeak ? pricing.inputOffPeakPerM : pricing.inputPeakPerM;
  const outRate = offPeak ? pricing.outputOffPeakPerM : pricing.outputPeakPerM;
  const cacheRate = offPeak ? pricing.cacheHitOffPeakPerM : pricing.cacheHitPeakPerM;

  // Batch 与前缀缓存折扣不叠加，择优（§9.4）
  const rawCost = (uncachedIn * inRate + params.tokensOut * outRate) / 1_000_000;
  const cacheCost = (cached * cacheRate) / 1_000_000;
  const withCache = rawCost + cacheCost;
  const withBatch =
    params.batch && pricing.batchDiscount < 1
      ? ((params.tokensIn * inRate + params.tokensOut * outRate) / 1_000_000) * pricing.batchDiscount
      : Infinity;

  return Number(Math.min(withCache, withBatch).toFixed(6));
}

export type BudgetStatus = 'ok' | 'soft_warn' | 'degrade_flash' | 'hard_fuse_blocked';

/** 两本台账：收支/Token 台账 + 创作台账（D12 / §6.1 / §9.4） */
export class TokenMeter {
  private tokenRecords: TokenRecord[] = [];
  private creationLedger: CreationLedgerEntry[] = [];
  private policy: BudgetPolicy;

  constructor(policy?: Partial<BudgetPolicy>) {
    this.policy = {
      softLimitCny: policy?.softLimitCny ?? 10,
      warnLimitCny: policy?.warnLimitCny ?? 30,
      hardFuseCny: policy?.hardFuseCny ?? 50,
      preferOffPeak: policy?.preferOffPeak ?? true,
      preferPrefixCache: policy?.preferPrefixCache ?? true,
      defaultMaxTokens: policy?.defaultMaxTokens ?? 1200,
    };
  }

  getPolicy(): BudgetPolicy {
    return { ...this.policy };
  }

  updatePolicy(patch: Partial<BudgetPolicy>): void {
    this.policy = { ...this.policy, ...patch };
  }

  getTotalCostCny(workUid?: UID): number {
    const sum = this.tokenRecords
      .filter((r) => !workUid || r.work === workUid)
      .reduce((acc, r) => acc + r.cost, 0);
    return Number(sum.toFixed(6));
  }

  getBudgetStatus(workUid?: UID): { status: BudgetStatus; spentCny: number; remainingCny: number } {
    const spent = this.getTotalCostCny(workUid);
    const remaining = Math.max(0, Number((this.policy.hardFuseCny - spent).toFixed(4)));
    let status: BudgetStatus = 'ok';
    if (spent >= this.policy.hardFuseCny) status = 'hard_fuse_blocked';
    else if (spent >= this.policy.warnLimitCny) status = 'degrade_flash';
    else if (spent >= this.policy.softLimitCny) status = 'soft_warn';
    return { status, spentCny: spent, remainingCny: remaining };
  }

  recordUsage(params: {
    work: UID;
    actor: string;
    purpose: string;
    module: string;
    model: string;
    tokensIn: number;
    tokensOut: number;
    cachedTokens?: number;
    offPeak?: boolean;
    batch?: boolean;
  }): TokenRecord {
    const offPeak = params.offPeak ?? isOffPeakTime();
    const cachedTokens = params.cachedTokens ?? 0;
    const cost = calculateTokenCostCny({
      model: params.model,
      tokensIn: params.tokensIn,
      tokensOut: params.tokensOut,
      cachedTokens,
      offPeak,
      batch: params.batch,
    });
    const budget = this.getBudgetStatus(params.work);
    const budgetCheck = budget.spentCny + cost <= this.policy.hardFuseCny || cost === 0;

    const record: TokenRecord = {
      uid: createUid('token'),
      work: params.work,
      actor: params.actor,
      purpose: params.purpose,
      module: params.module,
      model: params.model,
      tokensIn: params.tokensIn,
      tokensOut: params.tokensOut,
      cachedTokens,
      cost,
      currency: 'CNY',
      cached: cachedTokens > 0,
      offPeak,
      batch: Boolean(params.batch),
      budgetCheck,
      createdAt: new Date().toISOString(),
    };
    this.tokenRecords.push(record);
    return record;
  }

  recordCreation(entry: Omit<CreationLedgerEntry, 'uid' | 'createdAt'>): CreationLedgerEntry {
    const full: CreationLedgerEntry = {
      ...entry,
      uid: createUid('token'),
      createdAt: new Date().toISOString(),
    };
    this.creationLedger.push(full);
    return full;
  }

  listTokenRecords(workUid?: UID): TokenRecord[] {
    return this.tokenRecords.filter((r) => !workUid || r.work === workUid);
  }

  listCreationLedger(workUid?: UID): CreationLedgerEntry[] {
    return this.creationLedger.filter((r) => !workUid || r.work === workUid);
  }

  getSummaryByModule(workUid?: UID): Array<{
    module: string;
    calls: number;
    tokensIn: number;
    tokensOut: number;
    costCny: number;
    zeroTokenCalls: number;
  }> {
    const map = new Map<
      string,
      { module: string; calls: number; tokensIn: number; tokensOut: number; costCny: number; zeroTokenCalls: number }
    >();
    for (const r of this.listTokenRecords(workUid)) {
      const curr = map.get(r.module) ?? {
        module: r.module,
        calls: 0,
        tokensIn: 0,
        tokensOut: 0,
        costCny: 0,
        zeroTokenCalls: 0,
      };
      curr.calls += 1;
      curr.tokensIn += r.tokensIn;
      curr.tokensOut += r.tokensOut;
      curr.costCny = Number((curr.costCny + r.cost).toFixed(6));
      if (r.cost === 0 && r.tokensIn === 0 && r.tokensOut === 0) curr.zeroTokenCalls += 1;
      map.set(r.module, curr);
    }
    return Array.from(map.values());
  }

  importRecords(tokenRecords: TokenRecord[], creationLedger: CreationLedgerEntry[]): void {
    this.tokenRecords = [...tokenRecords];
    this.creationLedger = [...creationLedger];
  }
}
