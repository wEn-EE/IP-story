import { createPatch } from 'diff';
import type {
  AssistantArtifact,
  CandidateDraft,
  CandidatePool,
  DiceEvent,
  EngineTraceStep,
  LoreEntry,
  MapDocument,
  NarrativeNode,
  PersonaCard,
  ProcessArchive,
  Snapshot,
  UID,
} from '@ip-hua/contracts';
import { scanAiFlavor } from './ai-flavor-scanner.js';
import { evaluatePersonaBeat, rollStateMachineDice } from './dice-engine.js';
import type { TokenMeter } from './token-meter.js';
import { createUid } from './uid-registry.js';
import type { VersionDagEngine } from './version-dag.js';

export interface LlmTextGenerator {
  generate(params: {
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
  }>;
}

export interface FourEngineOptions {
  workUid: UID;
  node: NarrativeNode;
  personas: PersonaCard[];
  loreEntries: LoreEntry[];
  mapDoc?: MapDocument;
  polisherAssistant?: AssistantArtifact;
  /** 平行 N 稿数量（D60：默认 3，1–5 可调） */
  n?: number;
  baseSeed?: number;
  /** D64：AI 开关逐模块可选（全关即为纯写/程序性离线模式，零 Token） */
  useLlm?: {
    persona?: boolean;
    narrative?: boolean;
    worldview?: boolean;
    polish?: boolean;
  };
  llm?: LlmTextGenerator;
  tokenMeter?: TokenMeter;
}

export interface LoreInjectionResult {
  matched: LoreEntry[];
  headContext: string;
  tailConstraints: string;
}

/**
 * 世界书关键字触发注入 + Lost in the Middle 首尾排序裁剪（§13 Liu 2023）
 */
export function selectWorldbookContext(
  loreEntries: LoreEntry[],
  contextText: string,
  maxChars = 1800,
): LoreInjectionResult {
  const lower = contextText.toLowerCase();
  const matched = loreEntries
    .filter((entry) => {
      if (!entry.enabled) return false;
      if (entry.keys.length === 0) return true;
      return entry.keys.some((k) => k.trim() && lower.includes(k.trim().toLowerCase()));
    })
    .sort((a, b) => b.priority - a.priority);

  const heads: string[] = [];
  const tails: string[] = [];
  let budget = maxChars;

  for (const entry of matched) {
    const snippet = `【${entry.title}｜${entry.canonLevel}】${entry.content}`;
    if (snippet.length > budget && heads.length + tails.length > 0) continue;
    budget -= snippet.length;
    if (entry.position === 'tail' || entry.constraints.length > 0) {
      tails.push(snippet);
    } else {
      heads.push(snippet);
    }
  }

  return {
    matched,
    headContext: heads.join('\n'),
    tailConstraints: tails.join('\n'),
  };
}

/**
 * 世界观程序性校验器（零 Token 先行：检查禁忌词、必含词、canon 层级、地理绑定）
 */
export function validateWorldviewProcedural(params: {
  draftText: string;
  node: NarrativeNode;
  matchedLore: LoreEntry[];
  mapDoc?: MapDocument;
}): { passed: boolean; warnings: string[] } {
  const warnings: string[] = [];

  for (const lore of params.matchedLore) {
    for (const c of lore.constraints) {
      if (c.kind === 'forbid_keyword' && c.value && params.draftText.includes(c.value)) {
        warnings.push(`违反世界观约束「${lore.title}」：出现禁用词「${c.value}」（${c.message}）`);
      }
      if (c.kind === 'require_keyword' && c.value && !params.draftText.includes(c.value)) {
        warnings.push(`提示世界观要素「${lore.title}」：建议体现「${c.value}」（${c.message}）`);
      }
    }
  }

  if (params.node.locationUid && params.mapDoc) {
    const poi = params.mapDoc.pois.find((p) => p.uid === params.node.locationUid);
    if (!poi) {
      warnings.push(`节点绑定了地图地点 ${params.node.locationUid}，但当前地图中未找到该地点`);
    }
  }

  if (params.node.canonLevel !== 'canonical') {
    warnings.push(`当前分支为非主线 canon 层级（${params.node.canonLevel}），不影响主轴正史状态`);
  }

  const hardViolations = warnings.filter((w) => w.startsWith('违反世界观约束'));
  return {
    passed: hardViolations.length === 0,
    warnings,
  };
}

const ATMOSPHERE_ANGLES = [
  { label: '克制悬疑版', env: '雨线斜斜切过玻璃，屋内只剩台灯的一圈暖黄光晕，压低了所有声响。', pace: '以留白与停顿拉紧张力' },
  { label: '锋利交锋版', env: '冷风顺着未关严的窗缝灌进来，桌上的纸页微微卷起，气氛直逼临界点。', pace: '短句直推、情绪正面碰撞' },
  { label: '温润潜流版', env: '檐下滴水声有一下没一下地落着，看似寻常的寒暄背后，各自藏着未拆封的旧账。', pace: '外缓内紧、细节暗藏伏笔' },
  { label: '电影调度版', env: '镜头先掠过桌角那只失温的瓷杯，再缓缓推近彼此克制呼吸的侧脸。', pace: '强画面感与视听转场' },
  { label: '反套路冷幽默版', env: '按理说这种时候该响起宿命感的钟声，可窗外偏偏驶过一辆叮当作响的夜宵三轮车。', pace: '消解套路，以反差凸显真实' },
];

/**
 * §2.2 四引擎分支生成管线 → §2.1 平行 N 稿候选池（默认 3，1–5 可调，全留档）
 * ① 人物引擎 ×N（状态机或 LLM）
 * ② 叙事引擎（环境/事件/节奏/转场，编织互动链）
 * ③ 世界观引擎（世界书 Lost-in-the-Middle 注入 + 程序性校验先行）
 * ④ 润色助手（确定性 AI 味扫描零 Token + 可选助手/LLM 润色）
 */
export async function runFourEnginePipeline(options: FourEngineOptions): Promise<CandidatePool> {
  const n = Math.max(1, Math.min(5, options.n ?? 3));
  const baseSeed = options.baseSeed ?? 2026;
  const activePersonas = options.personas.filter((p) =>
    options.node.participantUids.length === 0 || options.node.participantUids.includes(p.uid),
  );
  const locationPoi = options.mapDoc?.pois.find((p) => p.uid === options.node.locationUid);
  const contextText = [
    options.node.title,
    options.node.summary,
    options.node.body,
    locationPoi?.name ?? '',
    locationPoi?.description ?? '',
    ...activePersonas.map((p) => p.deep.identity.name + ' ' + p.expressive.archetypeTags.join(' ')),
  ].join('\n');

  const loreInject = selectWorldbookContext(options.loreEntries, contextText);
  const candidates: CandidateDraft[] = [];

  for (let i = 0; i < n; i++) {
    const draftSeed = baseSeed + i * 97;
    const angle = ATMOSPHERE_ANGLES[i % ATMOSPHERE_ANGLES.length];
    const trace: EngineTraceStep[] = [];
    const beats: string[] = [];

    // ① 人物引擎 ×N
    const triggers = ['DISCOVER', 'SUSPECT', 'PROVOKE', 'COMFORT', 'RESOLVE'] as const;
    for (let pIdx = 0; pIdx < activePersonas.length; pIdx++) {
      const persona = activePersonas[pIdx];
      const t0 = Date.now();
      const beat = evaluatePersonaBeat({
        persona,
        nodeUid: options.node.uid,
        sceneContext: `${options.node.title}:${angle.label}`,
        seed: draftSeed + pIdx * 31,
        triggerEvent: triggers[(i + pIdx) % triggers.length],
      });

      if (options.useLlm?.persona && options.llm) {
        const res = await options.llm.generate({
          module: 'persona-engine',
          systemPrompt: `你正在扮演角色「${persona.deep.identity.name}」，底色：${persona.deep.temperamentBase}，语言风格：${persona.deep.speechStyle}，当前情绪：${beat.emotionState}(${beat.intensity}/20)。严格保持角色口吻，输出 2 句动作与台词。`,
          userPrompt: `场景：${options.node.title}（${locationPoi?.name ?? '未绑定地点'}）。状态机选定意图：${beat.intent}。前情：${options.node.summary || options.node.body.slice(0, 180)}`,
          maxTokens: 240,
        });
        options.tokenMeter?.recordUsage({
          work: options.workUid,
          actor: persona.uid,
          purpose: `人物引擎节拍(稿${i + 1})`,
          module: 'persona',
          model: res.model,
          tokensIn: res.tokensIn,
          tokensOut: res.tokensOut,
          cachedTokens: res.cachedTokens,
        });
        beats.push(res.text.trim());
        trace.push({
          engine: 'persona',
          mode: 'llm',
          actorUid: persona.uid,
          summary: `${persona.deep.identity.name}[${beat.emotionState}] -> ${beat.intent} (LLM)`,
          passed: true,
          warnings: [],
          tokensUsed: res.tokensIn + res.tokensOut,
          durationMs: Date.now() - t0,
        });
      } else {
        options.tokenMeter?.recordUsage({
          work: options.workUid,
          actor: persona.uid,
          purpose: `人物引擎状态机节拍(稿${i + 1})`,
          module: 'persona',
          model: 'procedural-zero-token',
          tokensIn: 0,
          tokensOut: 0,
        });
        beats.push(`${beat.actionLine}\n${beat.dialogueLine}`);
        trace.push({
          engine: 'persona',
          mode: 'procedural',
          actorUid: persona.uid,
          summary: `${persona.deep.identity.name}[${beat.emotionState}/${beat.intensity}] -> ${beat.intent} (状态机 0 Token)`,
          passed: true,
          warnings: [],
          tokensUsed: 0,
          durationMs: Date.now() - t0,
        });
      }
    }

    // ② 叙事引擎（环境、节奏、转场、格式适配，编织互动链）
    const tNar = Date.now();
    const locHeader = locationPoi
      ? `【${locationPoi.name} · ${options.node.storyTimeLabel}】`
      : `【${options.node.title} · ${options.node.storyTimeLabel}】`;
    let assembled = '';

    if (options.node.format === 'screenplay') {
      assembled = [
        `INT. ${locationPoi?.name ?? options.node.title} - ${options.node.storyTimeLabel}`,
        '',
        angle.env,
        '',
        ...beats,
        '',
        `> 转场提示：${options.node.summary || '镜头停在未拆封的线索上，等待下一步抉择。'}`,
      ].join('\n');
    } else if (options.node.format === 'tavern-dialogue') {
      assembled = [
        `*${angle.env}*`,
        '',
        ...beats,
        '',
        `*（当前地点：${locationPoi?.name ?? '未知'} · 时序：${options.node.storyTimeLabel} · 等待你的回应）*`,
      ].join('\n');
    } else {
      assembled = [
        locHeader,
        angle.env,
        options.node.summary ? `${options.node.summary}` : '',
        '',
        ...beats,
      ]
        .filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''))
        .join('\n');
    }

    let modelUsed = 'procedural-zero-token';
    if (options.useLlm?.narrative && options.llm) {
      const res = await options.llm.generate({
        module: 'narrative-engine',
        systemPrompt: `你是叙事引擎（导演）。风格方向：${angle.label}（${angle.pace}）。将给定的人物互动链与世界书首尾上下文编织成一段自然、有画面感的正文，禁止AI套话。\n${loreInject.headContext}`,
        userPrompt: `节点：${options.node.title}\n互动链草稿：\n${assembled}\n\n世界观约束（必须遵守）：\n${loreInject.tailConstraints || '无特殊禁令'}`,
        maxTokens: 650,
      });
      assembled = res.text.trim();
      modelUsed = res.model;
      options.tokenMeter?.recordUsage({
        work: options.workUid,
        actor: 'narrative-engine',
        purpose: `叙事编织(稿${i + 1})`,
        module: 'narrative',
        model: res.model,
        tokensIn: res.tokensIn,
        tokensOut: res.tokensOut,
        cachedTokens: res.cachedTokens,
      });
      trace.push({
        engine: 'narrative',
        mode: 'llm',
        summary: `叙事引擎编织（${angle.label} / ${res.model}）`,
        passed: true,
        warnings: [],
        tokensUsed: res.tokensIn + res.tokensOut,
        durationMs: Date.now() - tNar,
      });
    } else {
      trace.push({
        engine: 'narrative',
        mode: 'procedural',
        summary: `叙事引擎程序性编织（${angle.label} / 0 Token）`,
        passed: true,
        warnings: [],
        tokensUsed: 0,
        durationMs: Date.now() - tNar,
      });
    }

    // ③ 世界观引擎（世界书注入 + 程序性校验先行）
    const tWorld = Date.now();
    const worldCheck = validateWorldviewProcedural({
      draftText: assembled,
      node: options.node,
      matchedLore: loreInject.matched,
      mapDoc: options.mapDoc,
    });
    trace.push({
      engine: 'worldview',
      mode: 'procedural',
      summary: `命中世界书 ${loreInject.matched.length} 条；程序性校验${worldCheck.passed ? '通过' : '发现冲突'}`,
      passed: worldCheck.passed,
      warnings: worldCheck.warnings,
      tokensUsed: 0,
      durationMs: Date.now() - tWorld,
    });

    // ④ 润色助手（文笔引擎：零 Token AI 味扫描 + 可选 LLM 润色）
    const tPol = Date.now();
    let finalText = assembled;
    let flavor = scanAiFlavor(finalText);

    if (options.useLlm?.polish && options.llm && options.polisherAssistant) {
      const res = await options.llm.generate({
        module: 'polish-assistant',
        systemPrompt: `${options.polisherAssistant.systemPrompt}\n风格规范：${options.polisherAssistant.styleRules.join('；')}\n消除以下检测到的 AI 味痕迹：${flavor.hits.map((h) => h.matched).join('、') || '无'}`,
        userPrompt: finalText,
        maxTokens: 700,
      });
      finalText = res.text.trim();
      modelUsed = res.model;
      flavor = scanAiFlavor(finalText);
      options.tokenMeter?.recordUsage({
        work: options.workUid,
        actor: options.polisherAssistant.uid,
        purpose: `润色助手(${options.polisherAssistant.name})`,
        module: 'polish',
        model: res.model,
        tokensIn: res.tokensIn,
        tokensOut: res.tokensOut,
        cachedTokens: res.cachedTokens,
      });
      trace.push({
        engine: 'polish',
        mode: 'llm',
        assistantUid: options.polisherAssistant.uid,
        summary: `润色助手「${options.polisherAssistant.name}」精修，AI味评分 ${flavor.score}/100`,
        passed: flavor.score < 50,
        warnings: flavor.hits.map((h) => `L${h.line}: ${h.matched}`),
        tokensUsed: res.tokensIn + res.tokensOut,
        durationMs: Date.now() - tPol,
      });
    } else {
      trace.push({
        engine: 'polish',
        mode: 'procedural',
        assistantUid: options.polisherAssistant?.uid,
        summary: `程序性 AI 味扫描（0 Token）：得分 ${flavor.score}/100（命中 ${flavor.hits.length} 处）`,
        passed: flavor.score < 50,
        warnings: flavor.hits.map((h) => `L${h.line}: ${h.matched}`),
        tokensUsed: 0,
        durationMs: Date.now() - tPol,
      });
    }

    candidates.push({
      id: createUid('candidate'),
      index: i,
      title: `候选稿 ${i + 1} · ${angle.label}`,
      text: finalText,
      seed: draftSeed,
      engineTrace: trace,
      aiFlavorScore: flavor.score,
      worldCheckPassed: worldCheck.passed,
      worldCheckNotes: worldCheck.warnings,
      modelUsed,
      createdAt: new Date().toISOString(),
    });
  }

  return {
    uid: createUid('pool'),
    work: options.workUid,
    nodeUid: options.node.uid,
    n,
    candidates,
    createdAt: new Date().toISOString(),
  };
}

/**
 * 挑选即创作（§2.1 / D62）：
 * 人从平行 N 稿中挑选/改写/缝合 → 全部候选留档不丢弃 → 落 DiceEvent + Snapshot + ProcessArchive diff
 */
export function commitCandidatePick(params: {
  pool: CandidatePool;
  chosenCandidateId: UID;
  editedText?: string;
  reason?: string;
  archive: ProcessArchive;
  versionDag?: VersionDagEngine;
  workStateSnapshot?: Record<string, unknown>;
}): {
  updatedPool: CandidatePool;
  updatedArchive: ProcessArchive;
  diceEvent: DiceEvent;
  snapshot?: Snapshot;
  finalText: string;
} {
  const chosen = params.pool.candidates.find((c) => c.id === params.chosenCandidateId);
  if (!chosen) {
    throw new Error(`Candidate ${params.chosenCandidateId} not found in pool ${params.pool.uid}`);
  }

  const finalText = params.editedText ?? chosen.text;
  const diceEvent = rollStateMachineDice({
    nodeUid: params.pool.nodeUid,
    stateObject: { poolUid: params.pool.uid, candidates: params.pool.candidates.map((c) => c.id) },
    candidates: params.pool.candidates.map((c) => ({
      id: c.id,
      label: c.title,
      weight: Math.max(1, 100 - c.aiFlavorScore),
    })),
    seed: chosen.seed,
    manualChosenId: chosen.id,
    reason: params.reason ?? '作者从平行 N 稿候选池中人工拍板',
  });

  let snapshot: Snapshot | undefined;
  if (params.versionDag) {
    const commit = params.versionDag.commit({
      work: params.pool.work,
      message: `拍板候选稿：${chosen.title}`,
      scope: 'narrative',
      diceEvents: [diceEvent.uid],
      stateData: {
        ...(params.workStateSnapshot ?? {}),
        pickedCandidateId: chosen.id,
        nodeUid: params.pool.nodeUid,
        nodeBody: finalText,
      },
      authorKind: 'human',
    });
    snapshot = commit.snapshot;
  }

  const updatedPool: CandidatePool = {
    ...params.pool,
    pickedId: chosen.id,
    stitchedText: finalText !== chosen.text ? finalText : undefined,
    diceEventRef: diceEvent.uid,
    snapshotRef: snapshot?.uid,
  };

  const picks = [
    ...params.archive.picks,
    {
      poolUid: params.pool.uid,
      nodeUid: params.pool.nodeUid,
      chosenId: chosen.id,
      rejectedIds: params.pool.candidates.filter((c) => c.id !== chosen.id).map((c) => c.id),
      reason: params.reason,
      at: new Date().toISOString(),
    },
  ];

  const humanEdits = [...params.archive.humanEdits];
  if (finalText !== chosen.text) {
    const patch = createPatch(chosen.title, chosen.text, finalText);
    const addedChars = Math.max(0, finalText.length - chosen.text.length);
    const removedChars = Math.max(0, chosen.text.length - finalText.length);
    humanEdits.push({
      target: chosen.id,
      diff: patch,
      addedChars,
      removedChars,
      at: new Date().toISOString(),
    });
  }

  const models = Array.from(
    new Set([
      ...params.archive.aiDisclosure.models,
      ...(chosen.modelUsed && chosen.modelUsed !== 'procedural-zero-token' ? [chosen.modelUsed] : []),
    ]),
  );
  const totalPicks = picks.length;
  const aiRatio = models.length === 0 ? 0 : Number(Math.max(0.15, 0.7 - humanEdits.length / (totalPicks * 2 + 1)).toFixed(2));

  const updatedArchive: ProcessArchive = {
    ...params.archive,
    picks,
    humanEdits,
    aiDisclosure: {
      models,
      aiGeneratedRatio: aiRatio,
      humanContributionRatio: Number((1 - aiRatio).toFixed(2)),
      note: params.archive.aiDisclosure.note,
    },
    updatedAt: new Date().toISOString(),
  };

  return { updatedPool, updatedArchive, diceEvent, snapshot, finalText };
}
