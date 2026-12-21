import {
  isOffPeakTime,
  MODEL_PRICING_TABLE,
  type LlmTextGenerator,
  type TokenMeter,
} from '@ip-hua/core';
import type { UID } from '@ip-hua/contracts';

export type TaskRouteKey =
  | 'orchestration'
  | 'backend-hard'
  | 'daily-fast'
  | 'long-extract'
  | 'chinese-creative'
  | 'summary-compress'
  | 'local-fallback';

/** §9.1 任务路由表（全可切换 + BYOK + 本地兜底） */
export const TASK_MODEL_ROUTES: Record<TaskRouteKey, { primary: string; fallback: string; reasoningDefault: boolean }> = {
  orchestration: { primary: 'glm-5.4', fallback: 'kimi-k3.1-pro', reasoningDefault: true },
  'backend-hard': { primary: 'deepseek-v4-pro', fallback: 'glm-5.4', reasoningDefault: true },
  'daily-fast': { primary: 'deepseek-v4.1-flash', fallback: 'qwen3.8-flash', reasoningDefault: false },
  'long-extract': { primary: 'kimi-k3.1-pro', fallback: 'qwen3.8-flash', reasoningDefault: false },
  'chinese-creative': { primary: 'qwen4-max', fallback: 'glm-5.4', reasoningDefault: false },
  'summary-compress': { primary: 'qwen3.8-flash', fallback: 'deepseek-v4.1-flash', reasoningDefault: false },
  'local-fallback': { primary: 'procedural-zero-token', fallback: 'qwen3.8-flash', reasoningDefault: false },
};

export interface AiGatewayConfig {
  mode: 'procedural-offline' | 'byok-openai-compatible' | 'one-api-gateway';
  baseUrl: string;
  apiKey: string;
  preferredModel: string;
  enableSupplierSafetyCheck: boolean; // §10.2 对外服务默认开启供应商内容安全校验
  enablePrefixCache: boolean;
  preferOffPeakBatch: boolean;
  enableReasoning: boolean;
  maxTokens: number;
}

export const DEFAULT_AI_GATEWAY_CONFIG: AiGatewayConfig = {
  mode: 'procedural-offline',
  baseUrl: 'https://api.deepseek.com/v1',
  apiKey: '',
  preferredModel: 'qwen4-max',
  enableSupplierSafetyCheck: true,
  enablePrefixCache: true,
  preferOffPeakBatch: true,
  enableReasoning: false,
  maxTokens: 1000,
};

/**
 * AI 网关适配器（one-api / OpenAI-compatible BYOK / 离线零 Token 兜底）
 * 集成 §9.4 省 Token 七招 + 三级预算自动降级熔断
 */
export class AiGatewayAdapter implements LlmTextGenerator {
  private config: AiGatewayConfig;
  private tokenMeter?: TokenMeter;
  private workUid?: UID;

  constructor(config?: Partial<AiGatewayConfig>, opts?: { tokenMeter?: TokenMeter; workUid?: UID }) {
    this.config = { ...DEFAULT_AI_GATEWAY_CONFIG, ...config };
    this.tokenMeter = opts?.tokenMeter;
    this.workUid = opts?.workUid;
  }

  getConfig(): AiGatewayConfig {
    return { ...this.config };
  }

  updateConfig(patch: Partial<AiGatewayConfig>): void {
    this.config = { ...this.config, ...patch };
  }

  /** 按任务与预算自动路由最优模型（含预算超限降级至 Flash / 熔断回落程序性通道） */
  selectModelForTask(route: TaskRouteKey): {
    model: string;
    offPeak: boolean;
    degraded: boolean;
    blockedByBudget: boolean;
  } {
    const offPeak = isOffPeakTime();
    const budget = this.tokenMeter?.getBudgetStatus(this.workUid);
    if (budget?.status === 'hard_fuse_blocked') {
      return { model: 'procedural-zero-token', offPeak, degraded: true, blockedByBudget: true };
    }
    if (budget?.status === 'degrade_flash') {
      return { model: 'qwen3.8-flash', offPeak, degraded: true, blockedByBudget: false };
    }
    const spec = TASK_MODEL_ROUTES[route];
    // 闲时优先调度 DeepSeek V4.1-Flash（半价）
    if (this.config.preferOffPeakBatch && offPeak && route === 'daily-fast') {
      return { model: 'deepseek-v4.1-flash', offPeak: true, degraded: false, blockedByBudget: false };
    }
    return {
      model: this.config.preferredModel || spec.primary,
      offPeak,
      degraded: false,
      blockedByBudget: false,
    };
  }

  async generate(params: {
    module: string;
    systemPrompt: string;
    userPrompt: string;
    model?: string;
    maxTokens?: number;
  }): Promise<{
    text: string;
    model: string;
    tokensIn: number;
    tokensOut: number;
    cachedTokens?: number;
  }> {
    const route: TaskRouteKey =
      params.module === 'extractor'
        ? 'long-extract'
        : params.module === 'polish-assistant'
          ? 'chinese-creative'
          : 'daily-fast';
    const decision = this.selectModelForTask(route);
    const chosenModel = params.model ?? decision.model;

    // If offline mode, missing API key, or budget hard-fused -> deterministic zero-network local generator
    if (
      this.config.mode === 'procedural-offline' ||
      !this.config.apiKey.trim() ||
      decision.blockedByBudget ||
      chosenModel === 'procedural-zero-token'
    ) {
      return {
        text: params.userPrompt.slice(0, 600),
        model: 'procedural-zero-token',
        tokensIn: 0,
        tokensOut: 0,
        cachedTokens: 0,
      };
    }

    // Real OpenAI-compatible / one-api endpoint call with safety check & max_tokens guard
    const endpoint = `${this.config.baseUrl.replace(/\/$/, '')}/chat/completions`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.config.apiKey}`,
      },
      body: JSON.stringify({
        model: chosenModel,
        max_tokens: Math.min(params.maxTokens ?? this.config.maxTokens, this.config.maxTokens),
        temperature: 0.75,
        messages: [
          { role: 'system', content: params.systemPrompt },
          { role: 'user', content: params.userPrompt },
        ],
        ...(this.config.enableSupplierSafetyCheck ? { enable_safety_check: true } : {}),
      }),
    });

    if (!response.ok) {
      throw new Error(`AI Gateway HTTP ${response.status}: ${await response.text()}`);
    }

    const json = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
      usage?: { prompt_tokens?: number; completion_tokens?: number; prompt_tokens_details?: { cached_tokens?: number } };
    };

    return {
      text: json.choices?.[0]?.message?.content ?? '',
      model: chosenModel,
      tokensIn: json.usage?.prompt_tokens ?? Math.ceil((params.systemPrompt.length + params.userPrompt.length) / 2),
      tokensOut: json.usage?.completion_tokens ?? 120,
      cachedTokens: this.config.enablePrefixCache ? (json.usage?.prompt_tokens_details?.cached_tokens ?? 0) : 0,
    };
  }

  static listSupportedModels() {
    return Object.values(MODEL_PRICING_TABLE);
  }
}
