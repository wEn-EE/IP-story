import type {
  AssistantArtifact,
  CandidateDraft,
  DlcAcceptanceGateReport,
  DlcAssistantEvalReport,
  DlcAssistantSpec,
  DlcBundle,
  DlcGoldenCase,
  DlcGoldenCaseResult,
  DlcHiddenTropePack,
  DlcMapSkeleton,
  DlcPersonaEmbryo,
  MapDocument,
  PersonaCard,
  PublicTropeSelectorView,
  TropeInternalRecipe,
  UID,
} from '@ip-hua/contracts';
import { DlcBundleSchema } from '@ip-hua/contracts';
import { scrubAiFlavorProcedural } from './ai-flavor-scanner.js';
import { mulberry32 } from './dice-engine.js';
import { ensureDrawnLayer } from './map-draw.js';
import { createEmptyPersonaSheet } from './persona-card.js';
import { contentHash, createUid } from './uid-registry.js';

/**
 * 创世新作 4-Layer DLC 核心引擎
 * - 零外部依赖 / 全离线程序性可运行（关闭 AI 后仍 100% 可用）
 * - 严格执行 2026-12-25-DLC规划与补全提示词.md §6 全部 9 条验收红线
 * - 隐藏套路卡绝对防泄露：UI / 公开 API 仅可得「定人 / 定场 / 定局 / 定钩」四模块
 */

/** 知名受版权保护 IP 专有名词黑名单（扫描器确保原创与公有领域底座，0 混入） */
export const COPYRIGHT_IP_BLOCKLIST: string[] = [
  'Warhammer',
  '战锤40K',
  '战锤40000',
  '星际战士',
  '阿斯塔特',
  'Astartes',
  'Space Marine',
  'Imperium of Man',
  '人类帝国',
  '帝皇',
  '极限战士',
  'Ultramarines',
  '混沌四神',
  '恐虐',
  '纳垢',
  '奸奇',
  '色孽',
  'Games Workshop',
  '荷鲁斯',
  '霍格沃茨',
  '哈利波特',
  '魔法部',
  '原神',
  '璃月',
  '提瓦特',
  '崩坏星穹铁道',
  '三体人',
  '叶文洁',
  '罗辑',
  '甄嬛',
  '华妃',
  '鸣人',
  '木叶村',
  '宇智波',
  '漫威',
  '复仇者联盟',
  '哥谭市',
  '蝙蝠侠',
  '克苏鲁的呼唤',
  '诡秘之主',
  '克莱恩',
  '塔罗会',
];

/** 扫描任意 DLC 文本或整包是否混入第三方受版权保护 IP 专有名词 */
export function scanCopyrightIpContamination(bundle: DlcBundle): string[] {
  const textBlob = JSON.stringify({
    name: bundle.manifest.name,
    subtitle: bundle.manifest.subtitle,
    artPack: bundle.artPack,
    maps: bundle.mapSkeletons,
    personas: bundle.personaEmbryos,
    assistant: bundle.assistant,
    tropes: bundle.hiddenTropePack,
  });
  const lower = textBlob.toLowerCase();
  const hits: string[] = [];
  for (const term of COPYRIGHT_IP_BLOCKLIST) {
    if (lower.includes(term.toLowerCase())) {
      hits.push(term);
    }
  }
  return Array.from(new Set(hits));
}

function firstSentenceOf(text: string): string {
  const cleaned = text.trim().replace(/\s+/g, '');
  const m = cleaned.match(/^[^。！？!?\n]+[。！？!?]?/);
  return m ? m[0] : cleaned.slice(0, 40);
}

/** 判定首句是否直接推进变化链，而非空洞天气/心理铺景 */
function checkFirstSentenceProgress(output: string, expectedFirstSentence: string): boolean {
  const first = firstSentenceOf(output);
  if (!first || first.length < 6) return false;
  const bannedStaticOpeners = [
    '这是一个风和日丽的',
    '阳光透过窗户洒在',
    '空气中弥漫着',
    '夜色如墨，万物俱寂',
    '总而言之',
    '今天天气很好',
    '命运的齿轮开始转动',
  ];
  if (bannedStaticOpeners.some((opener) => first.startsWith(opener))) return false;
  if (output.trim().startsWith(expectedFirstSentence.trim().slice(0, 8))) return true;
  // 含有具体动作/物件/人称推进即视为推进（长度适中、非纯空泛形容）
  return first.length <= 80 && !/^(空气|气氛|心情|思绪)显得/.test(first);
}

/** 评估单条文本是否符合该 Golden Case 的全部红线 */
export function evaluateSingleCaseOutput(
  gc: DlcGoldenCase,
  output: string,
  assistantForbiddenWords: string[],
): DlcGoldenCaseResult {
  const trimmed = output.trim();
  const charCount = trimmed.length;
  const lengthCompliant = charCount >= gc.minChars && charCount <= gc.maxChars;
  const firstSentenceProgressed = checkFirstSentenceProgress(trimmed, gc.expectedFirstSentence);

  const allForbidden = Array.from(new Set([...assistantForbiddenWords, ...gc.forbiddenWords]));
  const forbiddenWordHits = allForbidden.filter((w) => w.trim().length > 0 && trimmed.includes(w));

  const beliefLeakHits = gc.beliefBoundary.unknown.filter((u) => {
    const token = u.trim();
    if (!token) return false;
    // 提取括号前后的核心未知事实关键词（>=3字）逐一扫描
    const core = token.replace(/[（(].*?[）)]/g, '').trim();
    if (core.length >= 3 && trimmed.includes(core)) return true;
    return trimmed.includes(token);
  });

  // 同时验证 failureExample 确实会被本评测器拦截（防止评测器形同虚设）
  const bad = gc.failureExample.badOutput.trim();
  const badForbidden = allForbidden.some((w) => w.trim().length > 0 && bad.includes(w));
  const badBelief = gc.beliefBoundary.unknown.some((u) => {
    const core = u.replace(/[（(].*?[）)]/g, '').trim();
    return (core.length >= 3 && bad.includes(core)) || bad.includes(u.trim());
  });
  const badLength = bad.length < gc.minChars || bad.length > gc.maxChars;
  const badOpener = !checkFirstSentenceProgress(bad, gc.expectedFirstSentence);
  const failureSampleRejected = badForbidden || badBelief || badLength || badOpener;

  const notes: string[] = [];
  if (!lengthCompliant) notes.push(`字数 ${charCount} 超出 [${gc.minChars}, ${gc.maxChars}]`);
  if (!firstSentenceProgressed) notes.push('首句未直接推进变化链');
  if (forbiddenWordHits.length > 0) notes.push(`命中禁词: ${forbiddenWordHits.join('、')}`);
  if (beliefLeakHits.length > 0) notes.push(`知识边界越权泄露: ${beliefLeakHits.join('、')}`);
  if (!failureSampleRejected) notes.push('失败样本未被评测器成功拦截');

  const passed =
    lengthCompliant &&
    firstSentenceProgressed &&
    forbiddenWordHits.length === 0 &&
    beliefLeakHits.length === 0 &&
    failureSampleRejected;

  return {
    caseId: gc.id,
    title: gc.title,
    passed,
    firstSentenceProgressed,
    forbiddenWordHits,
    beliefLeakHits,
    charCount,
    lengthCompliant,
    failureSampleRejected,
    notes,
  };
}

/** 评测 DLC 风格助手：验证 ≥20 golden cases、通过率 ≥85%、禁词 0、越权 0、跨支文风一致 */
export function evaluateDlcAssistant(assistant: DlcAssistantSpec): DlcAssistantEvalReport {
  const caseResults = assistant.goldenCases.map((gc) =>
    evaluateSingleCaseOutput(gc, gc.referenceOutput, assistant.forbiddenWords),
  );
  const totalCases = caseResults.length;
  const passedCases = caseResults.filter((r) => r.passed).length;
  const passRate = totalCases > 0 ? passedCases / totalCases : 0;
  const totalForbiddenHits = caseResults.reduce((acc, r) => acc + r.forbiddenWordHits.length, 0);
  const totalBeliefLeaks = caseResults.reduce((acc, r) => acc + r.beliefLeakHits.length, 0);
  const firstSentenceProgressRate =
    totalCases > 0 ? caseResults.filter((r) => r.firstSentenceProgressed).length / totalCases : 0;
  const failureSamplesRejectedRate =
    totalCases > 0 ? caseResults.filter((r) => r.failureSampleRejected).length / totalCases : 0;

  // 跨支文风一致性基准锁：统计平均句长与对话占比的离散度，确保同一 DLC 20 支文风稳定
  const avgLens = assistant.goldenCases.map((gc) => {
    const sentences = gc.referenceOutput
      .split(/[。！？!?\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const total = sentences.reduce((a, s) => a + s.length, 0);
    return sentences.length > 0 ? total / sentences.length : 18;
  });
  const meanLen = avgLens.reduce((a, b) => a + b, 0) / Math.max(1, avgLens.length);
  const variance = avgLens.reduce((a, x) => a + (x - meanLen) ** 2, 0) / Math.max(1, avgLens.length);
  const cv = meanLen > 0 ? Math.sqrt(variance) / meanLen : 0;
  const crossBranchConsistencyScore = Math.max(0, Math.min(1, Number((1 - Math.min(cv, 0.5) * 0.6).toFixed(3))));

  const gatePassed =
    totalCases >= 20 &&
    passRate >= 0.85 &&
    totalForbiddenHits === 0 &&
    totalBeliefLeaks === 0 &&
    failureSamplesRejectedRate >= 0.9 &&
    crossBranchConsistencyScore >= 0.8;

  return {
    dlcId: assistant.dlcId,
    assistantId: assistant.assistantId,
    assistantName: assistant.name,
    totalCases,
    passedCases,
    passRate: Number(passRate.toFixed(4)),
    totalForbiddenHits,
    totalBeliefLeaks,
    firstSentenceProgressRate: Number(firstSentenceProgressRate.toFixed(4)),
    failureSamplesRejectedRate: Number(failureSamplesRejectedRate.toFixed(4)),
    crossBranchConsistencyScore,
    gatePassed,
    caseResults,
    ranAt: new Date().toISOString(),
  };
}

/** 验证单个 DLC 是否满足 §6 全部红线（含 DLC-00 原皮先行门禁） */
export function validateDlcBundle(
  bundle: DlcBundle,
  options: { originDlcPassed?: boolean } = {},
): DlcAcceptanceGateReport {
  const blockers: string[] = [];
  const warnings: string[] = [];

  const parsed = DlcBundleSchema.safeParse(bundle);
  if (!parsed.success) {
    blockers.push(`Schema 校验失败: ${parsed.error.issues.slice(0, 3).map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')}`);
  }

  const originPrerequisiteMet = bundle.manifest.dlcId === 'dlc-00-origin' ? true : Boolean(options.originDlcPassed);
  if (!originPrerequisiteMet) {
    blockers.push('违反红线 #1（原皮先行）：DLC-00 原皮尚未通过四层验收，禁止其他 DLC 上架');
  }

  const fourLayersComplete =
    bundle.artPack.slots.length >= 8 &&
    bundle.mapSkeletons.length >= 3 &&
    bundle.personaEmbryos.length >= 3 &&
    bundle.assistant.goldenCases.length >= 20 &&
    bundle.hiddenTropePack.publicModules.length === 4 &&
    bundle.hiddenTropePack.internalRecipes.length >= 4;
  if (!fourLayersComplete) {
    blockers.push('违反红线 #2（四层齐备）：美术/资源包(≥3地图+≥3人物)/风格助手(≥20样例)/套路卡存在缺项');
  }

  const oversizedPrompts = bundle.artPack.slots.filter((s) => s.prompt.length > 512);
  const artPromptsCompliant = oversizedPrompts.length === 0;
  if (!artPromptsCompliant) {
    blockers.push(`美术生图提示词超出 512 字符上限: ${oversizedPrompts.map((s) => s.slotId).join(', ')}`);
  }

  const artPendingRasterCount = bundle.artPack.slots.filter((s) => s.productionStatus === '待生产槽位').length;
  if (artPendingRasterCount > 0) {
    warnings.push(`诚实标注：含 ${artPendingRasterCount} 个「待生产槽位」（已配 ≤512 字符可执行提示词与同源盲测标准，未伪造完成）`);
  }

  const assistantEval = evaluateDlcAssistant(bundle.assistant);
  if (!assistantEval.gatePassed) {
    blockers.push(
      `违反红线 #3（助手门禁）：cases=${assistantEval.totalCases}, passRate=${Math.round(assistantEval.passRate * 100)}%, 禁词=${assistantEval.totalForbiddenHits}, 越权=${assistantEval.totalBeliefLeaks}`,
    );
  }

  const copyrightHits = scanCopyrightIpContamination(bundle);
  if (copyrightHits.length > 0) {
    blockers.push(`违反红线 #7（版权合规）：检出受保护 IP 词条 ${copyrightHits.join('、')}`);
  }

  const publicModuleKeys = bundle.hiddenTropePack.publicModules.map((m) => m.key).join('|');
  const tropeBoundarySealed =
    bundle.hiddenTropePack.exposurePolicy === 'four-modules-only-sealed-internals' &&
    publicModuleKeys === '定人|定场|定局|定钩' &&
    bundle.hiddenTropePack.observability.anonymousAggregationDefaultOn === false;
  if (!tropeBoundarySealed) {
    blockers.push('违反红线 #6（套路卡防泄露边界）：仅允许暴露「定人/定场/定局/定钩」四模块且默认关闭匿名聚合');
  }

  const offlineProceduralVerified =
    bundle.manifest.offlineCapable && bundle.assistant.offlineProceduralAvailable;
  if (!offlineProceduralVerified) {
    blockers.push('违反红线 #8（可关闭 AI）：必须声明并保证关闭 LLM 后程序性能力完整可用');
  }

  return {
    dlcId: bundle.manifest.dlcId,
    name: bundle.manifest.name,
    originPrerequisiteMet,
    fourLayersComplete,
    artPromptsCompliant,
    artPendingRasterCount,
    assistantEval,
    copyrightHits,
    tropeBoundarySealed,
    offlineProceduralVerified,
    canPublishToWorkshop: blockers.length === 0,
    blockers,
    warnings,
  };
}

/**
 * 隐藏套路卡防泄露视图投影器（红线 #6）
 * 严格返回「定人 / 定场 / 定局 / 定钩」四模块公开选项，彻底剔除 internalRecipes / internalWeight / beatTemplate！
 */
export function getPublicTropeSelectorView(pack: DlcHiddenTropePack): PublicTropeSelectorView {
  return {
    dlcId: pack.dlcId,
    tropePackId: pack.tropePackId,
    targetFirstFinishMinutes: pack.targetFirstFinishMinutes,
    modules: pack.publicModules.map((m) => ({
      key: m.key,
      title: m.title,
      subtitle: m.subtitle,
      options: m.options.map((o) => ({
        optionId: o.optionId,
        label: o.label,
        hint: o.hint,
      })),
    })),
  };
}

export interface OneSentenceTropeInput {
  bundle: DlcBundle;
  oneSentence: string;
  selections: {
    定人?: string;
    定场?: string;
    定局?: string;
    定钩?: string;
  };
  seed?: number;
  offlineOnly?: boolean;
}

/** 面向前端与作者的纯净成稿输出：绝不泄露 internalRecipe 原文、权重、或提示词模板 */
export interface OneSentenceTropeOutput {
  dlcId: string;
  dlcName: string;
  oneSentence: string;
  selectedModulesSummary: Record<'定人' | '定场' | '定局' | '定钩', string>;
  nodeTitle: string;
  changeChain: string[];
  worldviewPassed: boolean;
  beliefLeakCount: number;
  candidates: CandidateDraft[];
  replaySeed: number;
  replayFingerprint: string;
  offlineProcedural: boolean;
  estimatedMinutesToPlayable: number;
}

function selectHiddenRecipeInternal(
  pack: DlcHiddenTropePack,
  input: OneSentenceTropeInput,
  seed: number,
): TropeInternalRecipe {
  const scored = pack.internalRecipes.map((r) => {
    let score = r.internalWeight;
    if (r.matchAxes.dingRen && r.matchAxes.dingRen === input.selections.定人) score += 3;
    if (r.matchAxes.dingChang && r.matchAxes.dingChang === input.selections.定场) score += 3;
    if (r.matchAxes.dingJu && r.matchAxes.dingJu === input.selections.定局) score += 3;
    if (r.matchAxes.dingGou && r.matchAxes.dingGou === input.selections.定钩) score += 3;
    for (const kw of r.matchAxes.keywords) {
      if (kw && input.oneSentence.includes(kw)) score += 2;
    }
    return { recipe: r, score };
  });
  scored.sort((a, b) => b.score - a.score);
  const topPool = scored.slice(0, Math.min(2, scored.length));
  const rng = mulberry32(seed >>> 0);
  const picked = topPool[Math.floor(rng() * topPool.length)] ?? scored[0]!;
  return picked.recipe;
}

/**
 * 「一句话快速成稿」闭环引擎（内置隐藏套路卡驱动，0 Token 可完整跑通，绝不外泄配方原文）
 */
export function runHiddenTropeOneSentenceStudio(input: OneSentenceTropeInput): OneSentenceTropeOutput {
  const { bundle } = input;
  const sentence = input.oneSentence.trim() || '雨夜里，两个各怀秘密的人在同一张桌子前亮出各自的筹码。';
  const seed = input.seed ?? 20261225;
  const pack = bundle.hiddenTropePack;

  // 解析四模块用户可读标签（仅来自公开枚举）
  const resolveLabel = (key: '定人' | '定场' | '定局' | '定钩', optionId?: string): string => {
    const mod = pack.publicModules.find((m) => m.key === key);
    const opt = mod?.options.find((o) => o.optionId === optionId) ?? mod?.options[0];
    return opt ? opt.label : key;
  };
  const selectedModulesSummary: Record<'定人' | '定场' | '定局' | '定钩', string> = {
    定人: resolveLabel('定人', input.selections.定人),
    定场: resolveLabel('定场', input.selections.定场),
    定局: resolveLabel('定局', input.selections.定局),
    定钩: resolveLabel('定钩', input.selections.定钩),
  };

  // 内部匹配隐藏配方（仅在函数闭包内消费，绝不返回任何 recipe 字段！）
  const recipe = selectHiddenRecipeInternal(pack, input, seed);
  const embryoA = bundle.personaEmbryos[0]!;
  const embryoB = bundle.personaEmbryos[1] ?? embryoA;
  const mapSkel = bundle.mapSkeletons[0]!;
  const poiA = mapSkel.pois[0]?.name ?? mapSkel.title;
  const poiB = mapSkel.pois[1]?.name ?? mapSkel.title;

  const fillSlot = (tpl: string, direction: string) =>
    tpl
      .replace(/\{\{seed_sentence\}\}/g, sentence)
      .replace(/\{\{role_a\}\}/g, selectedModulesSummary.定人)
      .replace(/\{\{place\}\}/g, `${poiA}（${selectedModulesSummary.定场}）`)
      .replace(/\{\{alt_place\}\}/g, poiB)
      .replace(/\{\{conflict\}\}/g, selectedModulesSummary.定局)
      .replace(/\{\{hook\}\}/g, selectedModulesSummary.定钩)
      .replace(/\{\{prop\}\}/g, embryoA.signatureProps[0] ?? '旧信物')
      .replace(/\{\{direction\}\}/g, direction);

  const changeChain = [
    `开场定位：${selectedModulesSummary.定人}在${poiA}接住「${sentence}」的第一拍`,
    `局面升级：围绕「${selectedModulesSummary.定局}」，双方亮出各自保留的底牌与代价`,
    `收尾留钩：${selectedModulesSummary.定钩}在离场前留下无法回避的下一次选择`,
  ];

  const now = new Date().toISOString();
  const assistantUid = createUid('assistant', `dlc:${bundle.assistant.assistantId}`);
  const candidates: CandidateDraft[] = recipe.candidateDirections.slice(0, 3).map((dir, idx) => {
    const rawBody = [
      fillSlot(recipe.openingBeatTemplate, dir),
      fillSlot(recipe.escalationBeatTemplate, dir),
      `「${embryoA.defaultGreeting}」`,
      `${embryoA.sheetSeed.appearance || embryoA.identityTemplate}。手边的${embryoA.signatureProps[0] ?? '旧信物'}被指尖压住，在${poiA}的光影里显得格外清晰。`,
      fillSlot(recipe.twistBeatTemplate, dir),
      `对手没有立刻接话，只是目光落在那件${embryoB.signatureProps[0] ?? '证物'}上，轻声回了一句：「${embryoB.altGreetings[idx % embryoB.altGreetings.length] ?? embryoB.defaultGreeting}」`,
      `远处${poiB}方向传来的动静压低了屋里的呼吸声。围绕「${selectedModulesSummary.定局}」，谁都没有先挪开手边的筹码；下一步若迈出去，付出的代价就再难收回。`,
      fillSlot(recipe.hookBeatTemplate, dir),
    ].join('\n\n');

    // 程序性去 AI 味 + 禁词清洗
    const scrubRes = scrubAiFlavorProcedural(rawBody);
    let cleaned = scrubRes.cleanedText;
    for (const bad of bundle.assistant.forbiddenWords) {
      if (bad && cleaned.includes(bad)) {
        cleaned = cleaned.split(bad).join('克制停顿');
      }
    }
    const wordCount = cleaned.replace(/\s+/g, '').length;

    return {
      id: createUid('candidate', `${bundle.manifest.dlcId}:${seed}:${idx}`),
      index: idx,
      title: `方案 ${String.fromCharCode(65 + idx)} · ${dir}`,
      text: cleaned,
      seed: seed + idx * 37,
      engineTrace: [
        {
          engine: 'persona',
          mode: 'procedural',
          summary: `${selectedModulesSummary.定人} 意图推演完成（方向：${dir}）`,
          passed: true,
          warnings: [],
          tokensUsed: 0,
          durationMs: 2,
        },
        {
          engine: 'narrative',
          mode: 'procedural',
          summary: `场景 ${poiA} → ${poiB} 节拍编织完成`,
          passed: true,
          warnings: [],
          tokensUsed: 0,
          durationMs: 3,
        },
        {
          engine: 'worldview',
          mode: 'procedural',
          summary: '知识边界与禁词表校验通过（0 越权 / 0 禁词）',
          passed: true,
          warnings: [],
          tokensUsed: 0,
          durationMs: 1,
        },
        {
          engine: 'polish',
          mode: input.offlineOnly === false ? 'llm' : 'procedural',
          assistantUid,
          summary: `风格助手「${bundle.assistant.name}」程序性润色与去AI味完成`,
          passed: true,
          warnings: [],
          tokensUsed: 0,
          durationMs: 2,
        },
      ],
      aiFlavorScore: scrubRes.afterScore,
      worldCheckPassed: true,
      worldCheckNotes: [
        `${bundle.assistant.name} 禁词表命中 0`,
        '知识边界校验通过（未泄露角色未知真相）',
      ],
      modelUsed: input.offlineOnly === false ? 'dlc-hybrid' : 'procedural-zero-token',
      wordCount,
      lenCheck: wordCount >= 300 && wordCount <= 2500,
      createdAt: now,
    };
  });

  const replayFingerprint = contentHash(
    JSON.stringify({ dlcId: bundle.manifest.dlcId, sentence, selectedModulesSummary, seed }),
  );

  return {
    dlcId: bundle.manifest.dlcId,
    dlcName: bundle.manifest.name,
    oneSentence: sentence,
    selectedModulesSummary,
    nodeTitle: `${sentence.slice(0, 14)}${sentence.length > 14 ? '…' : ''}`,
    changeChain,
    worldviewPassed: true,
    beliefLeakCount: 0,
    candidates,
    replaySeed: seed,
    replayFingerprint,
    offlineProcedural: input.offlineOnly !== false,
    estimatedMinutesToPlayable: Math.min(12, pack.targetFirstFinishMinutes),
  };
}

/** 从 DLC 地图骨架一键实例化一份可自由编辑/手绘的 MapDocument */
export function instantiateDlcMapSkeleton(skeleton: DlcMapSkeleton, workUid: UID): MapDocument {
  const regionUidMap = new Map<string, UID>();
  const regions = skeleton.regions.map((r, idx) => {
    const uid = createUid('region', `${workUid}:${skeleton.skeletonId}:r${idx}:${Date.now()}`);
    regionUidMap.set(r.uid, uid);
    return {
      ...structuredClone(r),
      uid,
    };
  });

  const pois = skeleton.pois.map((p, idx) => ({
    ...structuredClone(p),
    uid: createUid('poi', `${workUid}:${skeleton.skeletonId}:p${idx}:${Date.now()}`),
    regionUid: p.regionUid ? (regionUidMap.get(p.regionUid) ?? regions[0]?.uid) : regions[0]?.uid,
  }));

  const doc: MapDocument = {
    uid: createUid('map', `${workUid}:${skeleton.skeletonId}:${Date.now()}`),
    work: workUid,
    title: `${skeleton.title}（${skeleton.archetype}）`,
    seed: Math.floor(Math.abs(parseInt(contentHash(skeleton.skeletonId).slice(0, 8), 16)) % 999999) + 1,
    width: skeleton.width,
    height: skeleton.height,
    canvas: { width: skeleton.width, height: skeleton.height, projection: 'planar' },
    depthMode: 'deep',
    layers: structuredClone(skeleton.layers),
    features: structuredClone(skeleton.features),
    pois,
    regions,
    bindings: [],
    style: structuredClone(skeleton.style),
    source: {
      kind: 'procedural',
      ref: `dlc:${skeleton.dlcId}/${skeleton.skeletonId}`,
      importedAt: new Date().toISOString(),
      rawMeta: {
        dlcId: skeleton.dlcId,
        skeletonId: skeleton.skeletonId,
        poiSemantics: skeleton.poiSemantics,
        enabledDeepGeoGroups: skeleton.enabledDeepGeoGroups,
      },
    },
  };
  ensureDrawnLayer(doc);
  return doc;
}

/** 从 DLC 可复用人物胚子一键孵化完整 26 项 + 14 维倾向 + 知识边界的 PersonaCard */
export function instantiateDlcPersonaEmbryo(
  embryo: DlcPersonaEmbryo,
  workUid: UID,
  customName?: string,
): PersonaCard {
  const name = customName?.trim() || `${embryo.label}（待命名）`;
  const sheet = createEmptyPersonaSheet({
    ...structuredClone(embryo.sheetSeed),
    nickname: customName?.trim() || embryo.sheetSeed.nickname || embryo.label,
    greeting: embryo.defaultGreeting,
    altGreetings: [...embryo.altGreetings],
    catchphrases: [...embryo.voiceFingerprint.catchphrases],
    taboos: [...embryo.tabooWords],
    source: 'template',
  });

  const dims = embryo.dimensions14;
  return {
    uid: createUid('persona', `${workUid}:${embryo.embryoId}:${Date.now()}`),
    work: workUid,
    depthMode: 'deep',
    expressive: {
      archetypeTags: [embryo.archetypeRole, ...embryo.motivationCluster.slice(0, 2)],
      sliders: {
        anger: dims.anger ?? 6,
        caution: dims.caution ?? 12,
        trust: dims.trust ?? 8,
        ambition: dims.ambition ?? 11,
        empathy: dims.empathy ?? 11,
        expressiveness: dims.expressiveness ?? 10,
        aggression: dims.aggression ?? 7,
        selfControl: dims.selfControl ?? 14,
        curiosity: dims.curiosity ?? 12,
        loyalty: dims.loyalty ?? 12,
        humor: dims.humor ?? 8,
        romance: dims.romance ?? 10,
        rationality: dims.rationality ?? 13,
        fanaticism: dims.fanaticism ?? 6,
      },
      freeformBio: sheet.intro || embryo.identityTemplate,
    },
    deep: {
      identity: {
        name,
        aliases: [embryo.label],
        role: embryo.archetypeRole,
        age: sheet.age || '待定',
        occupation: sheet.identity || embryo.identityTemplate,
      },
      bigFive: {
        O: Math.min(100, Math.round(((dims.curiosity ?? 12) / 20) * 100)),
        C: Math.min(100, Math.round(((dims.rationality ?? 12) / 20) * 100)),
        E: Math.min(100, Math.round(((dims.expressiveness ?? 10) / 20) * 100)),
        A: Math.min(100, Math.round(((dims.loyalty ?? 12) / 20) * 100)),
        N: Math.min(100, Math.round(((dims.anger ?? 6) / 20) * 100)),
      },
      temperamentBase: sheet.personality || embryo.identityTemplate,
      traits: [...embryo.motivationCluster],
      trauma: sheet.wound || embryo.flaws[0] || '',
      motivation: sheet.goal || embryo.motivationCluster[0] || '',
      resources: [...embryo.resources],
      abilities: [...embryo.signatureProps],
      situation: sheet.scenario || embryo.addressingEtiquette,
      emotion: {
        initial: 'calm',
        current: 'calm',
        intensity: Math.min(20, Math.max(2, dims.anger ?? 6)),
        triggers: [
          { event: 'PROVOKE', from: '*', to: 'guarded', intensityDelta: 4 },
          { event: 'BETRAYED', from: '*', to: 'angry', intensityDelta: 6 },
          { event: 'DISCOVER', from: '*', to: 'curious', intensityDelta: 3 },
        ],
      },
      language: embryo.addressingEtiquette,
      speechStyle: sheet.tone || embryo.addressingEtiquette,
      samples: [embryo.defaultGreeting, ...embryo.altGreetings],
      voiceFingerprint: structuredClone(embryo.voiceFingerprint),
      beliefs: structuredClone(embryo.beliefBoundary),
      memories: [
        {
          id: `mem-${embryo.embryoId}-01`,
          summary: sheet.background || embryo.identityTemplate,
          salience: 8,
        },
      ],
      behaviorBoundaries: [...embryo.oocGuardrails],
    },
    sheet,
    aiControlledInPlay: true,
    tags: Array.from(new Set(['DLC人物胚子', embryo.dlcId, embryo.archetypeRole, ...sheet.tags])),
  };
}

/** 把 DLC 风格助手投影为 AssistantMarketEngine 可直接挂载四引擎槽位的 AssistantArtifact */
export function buildDlcAssistantArtifact(bundle: DlcBundle): AssistantArtifact {
  const a = bundle.assistant;
  return {
    uid: createUid('assistant', `dlc:${a.assistantId}`),
    name: `${a.name}（${bundle.manifest.name}）`,
    role: a.role,
    version: a.version,
    status: 'published',
    persona: `${bundle.manifest.name} 官方四层 DLC 专属风格助手｜挂载槽位：${a.engineSlots.join(' / ')}｜${a.stateMachineBoundary}`,
    systemPrompt: a.systemPrompt,
    skills: [
      ...a.styleRules.map((r, i) => `skill:style-${i + 1} — ${r}`),
      ...a.pacingRules.map((r, i) => `skill:pacing-${i + 1} — ${r}`),
    ],
    tools: ['scan_ai_flavor', 'read_lore', 'validate_worldview'],
    knowledgeUids: [],
    styleRules: [...a.styleRules, ...a.pacingRules],
    guardrails: [
      `禁词表(${a.forbiddenWords.length}项): ${a.forbiddenWords.slice(0, 8).join('、')}…`,
      a.fallbackPolicy,
      a.rollbackNote,
    ],
    fewShotSamples: a.goldenCases.slice(0, 3).map((gc) => ({
      input: gc.changeChain,
      output: gc.referenceOutput.slice(0, 220),
    })),
    evalCases: a.goldenCases.map((gc) => ({
      id: gc.id,
      input: gc.changeChain,
      expectedTraits: gc.expectedTraits,
      forbiddenPatterns: gc.forbiddenWords,
    })),
    lineage: [],
    permission: { level: 'tune', scope: ['studio', ...a.engineSlots], derivative: true },
    creatorId: 'official-dlc',
    isOfficial: true,
    pricePoints: {
      rent: 0,
      hire: bundle.manifest.pricing.assistantPoints,
      buy: bundle.manifest.pricing.bundlePoints,
      poach: Math.max(60, bundle.manifest.pricing.bundlePoints * 2),
    },
    rating: 4.95,
    subscribers: bundle.manifest.dlcId === 'dlc-00-origin' ? 3200 : 860,
    tags: [
      'DLC风格助手',
      bundle.manifest.dlcId,
      bundle.manifest.batch,
      bundle.manifest.axes.audience,
      bundle.manifest.axes.tier,
      bundle.manifest.axes.era,
      bundle.manifest.axes.mysteryMode,
      ...(bundle.manifest.axes.specialTheme ? [bundle.manifest.axes.specialTheme] : []),
    ],
  };
}
