import { createPatch } from 'diff';
import type {
  AssistantArtifact,
  CandidateDraft,
  CandidatePool,
  ChangeChain,
  ChangeChainBeat,
  DiceEvent,
  EngineTraceStep,
  EntitySnapshot,
  FactionPoliticalEconomy,
  LoreEntry,
  MapDocument,
  NarrativeNode,
  PersonaCard,
  ProcessArchive,
  Snapshot,
  UID,
} from '@ip-hua/contracts';
import { scanAiFlavor, scrubAiFlavorProcedural } from './ai-flavor-scanner.js';
import {
  detectNarrativeGenre,
  evaluatePersonaBeat,
  rollStateMachineDice,
  type NarrativeGenre,
} from './dice-engine.js';
import type { TokenMeter } from './token-meter.js';
import { contentHash, createUid } from './uid-registry.js';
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

export interface EngineSlotMounts {
  persona?: AssistantArtifact;
  narrative?: AssistantArtifact;
  worldview?: AssistantArtifact;
  polish?: AssistantArtifact;
}

export interface FourEngineOptions {
  workUid: UID;
  node: NarrativeNode;
  personas: PersonaCard[];
  loreEntries: LoreEntry[];
  factions?: FactionPoliticalEconomy[];
  mapDoc?: MapDocument;
  workGenreTags?: string[];
  polisherAssistant?: AssistantArtifact;
  /** D72: 四引擎任一槽位可挂载特化助手/工作流 */
  slotAssistants?: EngineSlotMounts;
  /** 平行 N 稿数量（D60：默认 3，1–5 可调） */
  n?: number;
  baseSeed?: number;
  /** D77 西游记测二硬闸：独立推演考核模式（强制断网/禁用外部检索与在线 LLM） */
  offlineOnly?: boolean;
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

/** D70: 为指定节点采集所有相关人物/地点/势力/事物的独立实体快照链 */
export function captureNodeEntitySnapshots(params: {
  node: NarrativeNode;
  personas: PersonaCard[];
  loreEntries?: LoreEntry[];
  factions?: FactionPoliticalEconomy[];
  mapDoc?: MapDocument;
  previousSnapshots?: EntitySnapshot[];
}): EntitySnapshot[] {
  const { node, personas, loreEntries = [], factions = [], mapDoc, previousSnapshots = [] } = params;
  const prevByEntity = new Map(previousSnapshots.map((s) => [s.entityUid, s]));
  const now = new Date().toISOString();
  const snapshots: EntitySnapshot[] = [];

  const relevantPersonas =
    node.participantUids.length > 0
      ? personas.filter((p) => node.participantUids.includes(p.uid))
      : personas.slice(0, 4);

  for (const p of relevantPersonas) {
    const prev = prevByEntity.get(p.uid);
    const stateData: Record<string, unknown> = {
      emotion: p.deep.emotion.current,
      intensity: p.deep.emotion.intensity,
      sliders: { ...p.expressive.sliders },
      situation: p.deep.situation,
      abilitiesCount: p.deep.abilities.length,
      resourcesCount: p.deep.resources.length,
    };
    const deltaNotes: string[] = [];
    if (prev) {
      const prevEmo = prev.stateData.emotion;
      if (prevEmo !== stateData.emotion) deltaNotes.push(`情绪 ${String(prevEmo)} → ${String(stateData.emotion)}`);
      const prevSliders = (prev.stateData.sliders ?? {}) as Record<string, number>;
      for (const k of ['anger', 'trust', 'caution', 'ambition']) {
        if (prevSliders[k] !== undefined && p.expressive.sliders[k] !== prevSliders[k]) {
          deltaNotes.push(`${k}: ${prevSliders[k]} → ${p.expressive.sliders[k]}`);
        }
      }
    } else {
      deltaNotes.push('节点初始实体基线');
    }
    snapshots.push({
      uid: createUid('snapshot'),
      nodeUid: node.uid,
      entityUid: p.uid,
      entityName: p.deep.identity.name,
      kind: 'character',
      stateRef: contentHash(stateData),
      stateSummary: `情绪=${p.deep.emotion.current}(${p.deep.emotion.intensity}/20) · 怒=${p.expressive.sliders.anger ?? 0} 信=${p.expressive.sliders.trust ?? 0} 慎=${p.expressive.sliders.caution ?? 0}`,
      stateData,
      deltaFromUid: prev?.uid,
      deltaNotes,
      createdAt: now,
    });
  }

  // Bound Place POI snapshot
  if (node.locationUid && mapDoc) {
    const poi = mapDoc.pois.find((x) => x.uid === node.locationUid);
    if (poi) {
      const prev = prevByEntity.get(poi.uid);
      const stateData = { name: poi.name, kind: poi.kind, x: poi.x, y: poi.y, description: poi.description };
      snapshots.push({
        uid: createUid('snapshot'),
        nodeUid: node.uid,
        entityUid: poi.uid,
        entityName: poi.name,
        kind: 'place',
        stateRef: contentHash(stateData),
        stateSummary: `地点(${poi.kind}) · 坐标(${poi.x}, ${poi.y})`,
        stateData,
        deltaFromUid: prev?.uid,
        deltaNotes: prev ? ['地点状态承接'] : ['地点绑定基线'],
        createdAt: now,
      });
    }
  }

  // Linked key objects/rules from loreEntries
  const linkedLore = loreEntries.filter((l) => node.loreUids.includes(l.uid)).slice(0, 3);
  for (const lore of linkedLore) {
    const prev = prevByEntity.get(lore.uid);
    const stateData = { title: lore.title, category: lore.category, canonLevel: lore.canonLevel, enabled: lore.enabled };
    snapshots.push({
      uid: createUid('snapshot'),
      nodeUid: node.uid,
      entityUid: lore.uid,
      entityName: lore.title,
      kind: 'object',
      stateRef: contentHash(stateData),
      stateSummary: `事物/设定(${lore.category}) · ${lore.canonLevel}`,
      stateData,
      deltaFromUid: prev?.uid,
      deltaNotes: prev ? ['设定承接'] : ['事物基线'],
      createdAt: now,
    });
  }

  // Relevant factions (from participating personas' factionUid)
  const factionUids = new Set(relevantPersonas.map((p) => p.deep.identity.factionUid).filter(Boolean));
  for (const f of factions.filter((x) => factionUids.has(x.uid))) {
    const prev = prevByEntity.get(f.uid);
    const stateData = { name: f.name, regimeType: f.regimeType, summary: f.summary };
    snapshots.push({
      uid: createUid('snapshot'),
      nodeUid: node.uid,
      entityUid: f.uid,
      entityName: f.name,
      kind: 'faction',
      stateRef: contentHash(stateData),
      stateSummary: `势力 · ${f.regimeType || '组织'}`,
      stateData,
      deltaFromUid: prev?.uid,
      deltaNotes: prev ? ['势力态势承接'] : ['势力基线'],
      createdAt: now,
    });
  }

  return snapshots;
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
 * 世界观程序性校验器（零 Token 先行：检查禁用词、必含词、时代越界、角色知识边界泄密、canon 层级、地理绑定）
 */
export function validateWorldviewProcedural(params: {
  draftText: string;
  node: NarrativeNode;
  matchedLore: LoreEntry[];
  allLoreCount?: number;
  personas?: PersonaCard[];
  changeChain?: ChangeChain;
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
      if (c.kind === 'era_bound' && c.value) {
        const isAncientEra = /古代|唐|宋|明|清|神话|仙侠|先秦|西游/.test(c.value);
        if (isAncientEra) {
          const anachronism = ['手机', '微信', '电梯', '汽车', '霓虹灯', '电脑', '信用卡'].find((w) =>
            params.draftText.includes(w),
          );
          if (anachronism) {
            warnings.push(`违反世界观约束「${lore.title}」：时代越界(${c.value})出现现代词汇「${anachronism}」（${c.message}）`);
          }
        }
      }
    }
  }

  // §4 知识边界泄密校验：如果角色在对外台词中提到了其 unknown 清单里的秘密，标记硬违规！
  if (params.changeChain && params.personas) {
    const pMap = new Map(params.personas.map((p) => [p.uid, p]));
    for (const beat of params.changeChain.beats) {
      const p = pMap.get(beat.actorUid);
      const unknowns = p?.deep.beliefs?.unknown ?? [];
      for (const secret of unknowns) {
        if (
          secret.trim() &&
          beat.overtDialogue.includes(secret.trim()) &&
          !beat.overtDialogue.includes('从未听闻')
        ) {
          warnings.push(`违反世界观约束（知识边界泄密）：「${beat.actorName}」说出了其未知情报「${secret}」`);
        }
      }
    }
  }

  if ((params.allLoreCount ?? 0) > 0 && params.matchedLore.length === 0) {
    warnings.push('提示：当前节点正文未触发任何世界书关键词，建议核对节点摘要或世界书触发词以增强世界观联动');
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

interface GenreBranchStyle {
  label: string;
  opening: string;
  midTransition: string;
  closingHook: string;
  pace: string;
}

/** 题材自适应分支风格库（彻底修复 Eval D4，每个题材用贴合该世界观的真实文学笔法！） */
const GENRE_BRANCH_STYLES: Record<NarrativeGenre, GenreBranchStyle[]> = {
  'xianxia-myth': [
    {
      label: '章回演义 · 剑拔弩张支',
      opening: '但见云霞翻涌，山风卷过石阶，满场气息骤然一紧，似有雷霆蓄而不发。',
      midTransition: '众目睽睽之下，这一番言语交锋已把旧怨新仇尽数摆上明面，周围观望者纷纷屏息退开半丈。',
      closingHook: '眼下局面已至箭在弦上之势：若就此服软，前功尽弃；若径直破局，必将引来更大风波。下一步如何落子，只在一念之间。',
      pace: '章回白话节奏、冲突直推、神通与气势并重',
    },
    {
      label: '暗流布局 · 谋略周旋支',
      opening: '殿宇深处香烟袅袅，看似宾主尽欢，实则字字机锋暗藏，各怀算计。',
      midTransition: '话音刚落，几方神色微动，各自在心中盘算着背后牵连的因果与得失，谁也不肯先露底牌。',
      closingHook: '明面上的礼数虽尚未撕破，暗地里的棋子却已悄然落位——接下来是顺水推舟，还是反客为主，皆看下一瞬的决断。',
      pace: '外缓内紧、机锋试探、伏笔暗埋',
    },
    {
      label: '反套路 · 破格变数支',
      opening: '本该按规矩走完的一场对峙，偏偏因一句不合时宜的真话，把满堂算盘震得东倒西歪。',
      midTransition: '谁也没料到局势会朝这个方向急转，原本稳坐钓鱼台的一方也不得不重新审视眼前的对手。',
      closingHook: '旧的规矩既已被掀开一道口子，天地间的变数便再也关不住了——这盘跳出原轨的棋，才刚刚落出第一子。',
      pace: '破格反转、打破既定宿命',
    },
    {
      label: '群像碰撞 · 因果交汇支',
      opening: '四方风起，旧识与新敌同聚一处，前尘往事与眼前利益交织成一张密不透风的网。',
      midTransition: '一言未毕，另一方已顺势接过话茬，场中立场在瞬息之间几度易位。',
      closingHook: '各自的目的既已显露端倪，这一场交锋注定要改写后续行程的走向。',
      pace: '多人物立体交锋',
    },
    {
      label: '意境留白 · 问道问心支',
      opening: '远山雾霭沉沉，松涛声里只余几道克制的呼吸，将紧绷的杀意压成一纸静默。',
      midTransition: '越是看似平静的问答，越是字字叩问本心，稍有退让便会失了道心先机。',
      closingHook: '风止叶落之际，真正的抉择才缓缓浮出水面。',
      pace: '克制留白、问心张力',
    },
  ],
  'murder-mystery': [
    {
      label: '硬核推理 · 时间线对质支',
      opening: '圆桌中央摊开着所有已搜得的物证与时间线记录，每个人都在用余光确认旁人的反应。',
      midTransition: '随着一条关键时间点被当场点破，原本看似天衣无缝的不在场证明骤然裂开一道缺口。',
      closingHook: '距离本轮公投仅剩最后几分钟：你是继续深挖这段时间差，还是转头搜查尚未开启的密室线索？',
      pace: '线索驱动、逻辑步步紧逼',
    },
    {
      label: '暗线博弈 · 私聊结盟支',
      opening: '搜证间隙的走廊安静得过分，每个人手里都攥着一条不愿当众公开的私密线索。',
      midTransition: '短暂的眼神交换后，试探与交易同时展开——但谁也不敢保证眼前的盟友是否就是布局之人。',
      closingHook: '回到圆桌前，你必须决定：兑现刚才的结盟承诺，还是在公聊阶段反手抛出底牌。',
      pace: '信息差博弈、信任危机',
    },
    {
      label: '反转破局 · 诡计拆穿支',
      opening: '白板上的关系线几乎把所有嫌疑都锁死在同一人身上，气氛压抑到了极点。',
      midTransition: '可就在投票前的最后一刻，一条被众人忽略的细节把整起案件的作案手法彻底掀翻。',
      closingHook: '真相的轮廓正在浮现，但真正的凶手绝不会坐以待毙。',
      pace: '高潮反转、动机深挖',
    },
  ],
  'modern-mystery': [
    {
      label: '克制悬疑 · 伏笔暗涌支',
      opening: '梅雨敲打着老街的青石与木窗，屋里只剩一盏低瓦数台灯照着摊开的纸页，连呼吸声都清晰可闻。',
      midTransition: '话说到这一步，桌上那份未拆封的旧账已成了谁也绕不开的焦点，字里行间尽是克制的试探。',
      closingHook: '雨势丝毫没有停歇的意思，而眼前这道缺口一旦推开，九年前被掩埋的因果便再也合不上了。',
      pace: '留白停顿、细节呼应',
    },
    {
      label: '锋利交锋 · 正面摊牌支',
      opening: '窗缝漏进一阵凉风，吹得桌角纸页轻轻发颤，两人之间最后一层体面终于被彻底扯开。',
      midTransition: '一句紧逼一句的追问让空气骤然绷紧，每一个停顿都像在掂量对方手里还握着多少筹码。',
      closingHook: '摊牌已经开始，接下来是步步紧逼撬出真相，还是留一线余地套出幕后之人？',
      pace: '短句直推、情绪正面碰撞',
    },
    {
      label: '反套路 · 冷静拆局支',
      opening: '按理说此刻该是一场剑拔弩张的审问，偏偏楼下夜市收摊的叮当声穿透雨幕，平添几分荒诞的真实。',
      midTransition: '没有歇斯底里的控诉，反倒是用最冷静的算账方式，把对方预设的剧本一句句拆散。',
      closingHook: '对方显然没料到你会这样接招——主动权已经悄悄滑到了你手里。',
      pace: '消解套路、冷静反杀',
    },
  ],
  'scifi-cyber': [
    {
      label: '硬核赛博 · 协议对抗支',
      opening: '全息终端的冷蓝光映在视网膜上，隔离舱外的警报红灯正以每两秒一次的频率无声闪烁。',
      midTransition: '数据流日志里的那段异常哈希已经证明，在场至少有一条身份密钥被暗中篡改。',
      closingHook: '系统倒计时正在逼近临界点：切断外联协议自保，还是冒险潜入底层扇区夺回控制权？',
      pace: '冷峻科技感、高危决策',
    },
    {
      label: '暗网交易 · 阵营裂变支',
      opening: '加密频道里只有电流底噪与简短的代码确认，谁也不知道屏幕背后究竟是盟友还是猎手。',
      midTransition: '筹码与权限在几轮试探中被反复掂量，每一次妥协都意味着交出一段不可逆的痕迹。',
      closingHook: '传输进度停在 99%，最后一次确认键正悬在指尖。',
      pace: '信息战与心理博弈',
    },
  ],
  'romance-campus': [
    {
      label: '细腻悸动 · 潜台词拉扯支',
      opening: '晚风掠过走廊尽头的玻璃窗，把没说完的半句话轻轻揉进黄昏的余温里。',
      midTransition: '看似随口一问的试探，偏偏踩中了彼此最在意的那根心弦，沉默里藏着欲言又止的较量。',
      closingHook: '只要再向前走半步，这层维持了许久的微妙平衡就会彻底改变。',
      pace: '情感细腻、微表情拉扯',
    },
    {
      label: '直球破冰 · 立场摊明支',
      opening: '这一次谁也没有借口转身离开，所有藏在礼貌背后的在意与委屈终于摆在了眼前。',
      midTransition: '话音落地的一瞬，先前所有的误会与试探都失去了藏身之处。',
      closingHook: '现在轮到你给出回应——是顺从心意向前，还是继续守住防线？',
      pace: '情绪直给、强代入感',
    },
  ],
  'general-drama': [
    {
      label: '戏剧张力 · 正面交锋支',
      opening: '场中的气氛在几句寒暄之后悄然转冷，所有人都明白真正的议题此刻才刚刚摆上台面。',
      midTransition: '各方立场在来回交锋中逐渐清晰，退让与强硬之间只隔着一线之差。',
      closingHook: '局面已到了必须表态的关口，下一步选择将直接改写所有人的处境。',
      pace: '扎实戏剧推进',
    },
    {
      label: '心理暗流 · 筹码试探支',
      opening: '没有人急着亮出底牌，每一句看似寻常的应答都在试探对方的底线与耐心。',
      midTransition: '细节里的破绽被敏锐捕捉，原本稳固的同盟开始出现微妙裂痕。',
      closingHook: '真正的转折往往藏在下一句脱口而出的回应里。',
      pace: '稳健铺陈、心理博弈',
    },
    {
      label: '意外变数 · 破局反转支',
      opening: '局势原本沿着各方预想的轨道缓缓滑动，却被一记出人意料的落子彻底打破。',
      midTransition: '原本处于守势的一方顺势反抢话语权，迫使在场所有人重新权衡利害。',
      closingHook: '新的分支已经敞开，谁能把握住这道窗口，谁就能定义终局。',
      pace: '反预期推进',
    },
  ],
};

function applyStateEffectsToPersona(persona: PersonaCard, effects: ChangeChainBeat['stateEffects']): void {
  for (const eff of effects) {
    if (eff.entityUid !== persona.uid) continue;
    if (eff.field === 'emotion' && typeof eff.after === 'string') {
      persona.deep.emotion.current = eff.after as PersonaCard['deep']['emotion']['current'];
    } else if (eff.field.startsWith('sliders.') && typeof eff.after === 'number') {
      const key = eff.field.slice('sliders.'.length);
      persona.expressive.sliders[key] = eff.after;
    }
  }
}

function inferReactionTrigger(prevIntent: string): 'PROVOKE' | 'SUSPECT' | 'DISCOVER' | 'COMFORT' | 'RESOLVE' | 'STRESS' {
  if (prevIntent === 'confront_directly' || prevIntent === 'defy_authority' || prevIntent === 'emotional_outburst') {
    return 'PROVOKE';
  }
  if (prevIntent === 'offer_alliance' || prevIntent === 'protect_ally') return 'COMFORT';
  if (prevIntent === 'leverage_resource' || prevIntent === 'act_on_belief') return 'STRESS';
  if (prevIntent === 'subvert_expectation') return 'DISCOVER';
  if (prevIntent === 'conceal_truth' || prevIntent === 'manipulate_frame') return 'SUSPECT';
  return 'RESOLVE';
}

/**
 * §2.2 & D70–D72 四引擎分支生成管线 → 平行 N 支候选（每支 300–2500 字，全留档）
 * ① 人物引擎 ×N（全属性状态机多轮交互，形成 ChangeChain + 内心独白/外显言行双轨）
 * ② 叙事引擎（按作品题材自适应编织 300–2500 字完整分支正文，彻底消除类型盲）
 * ③ 世界观引擎（世界书注入 + 程序性硬规则/时代越界/知识边界泄密校验）
 * ④ 文笔引擎（零 Token AI 味扫描 + 槽位特化助手润色）
 * 选中后产生下一节点的独立实体快照集合 EntitySnapshot[]！
 */
export async function runFourEnginePipeline(options: FourEngineOptions): Promise<CandidatePool> {
  const n = Math.max(1, Math.min(5, options.n ?? 3));
  const baseSeed = options.baseSeed ?? 2026;
  const activePersonas = options.personas.filter((p) =>
    options.node.participantUids.length === 0 || options.node.participantUids.includes(p.uid),
  );
  const participating = activePersonas.length > 0 ? activePersonas.slice(0, 4) : options.personas.slice(0, 2);
  const locationPoi = options.mapDoc?.pois.find((p) => p.uid === options.node.locationUid);

  const genre: NarrativeGenre = detectNarrativeGenre([
    ...(options.workGenreTags ?? []),
    options.node.title,
    options.node.summary,
    options.node.body.slice(0, 260),
    locationPoi?.name ?? '',
    ...participating.map((p) => `${p.deep.identity.name} ${p.tags.join(' ')} ${p.expressive.archetypeTags.join(' ')}`),
    ...options.loreEntries.slice(0, 5).map((l) => l.title),
  ]);

  const contextText = [
    options.node.title,
    options.node.summary,
    options.node.body,
    locationPoi?.name ?? '',
    locationPoi?.description ?? '',
    ...participating.map((p) => p.deep.identity.name + ' ' + p.expressive.archetypeTags.join(' ')),
  ].join('\n');

  const loreInject = selectWorldbookContext(options.loreEntries, contextText);
  const initialSnapshots = captureNodeEntitySnapshots({
    node: options.node,
    personas: participating,
    loreEntries: options.loreEntries,
    factions: options.factions,
    mapDoc: options.mapDoc,
    previousSnapshots: options.node.entitySnapshots,
  });

  const personaSlot = options.slotAssistants?.persona;
  const narrativeSlot = options.slotAssistants?.narrative;
  const worldviewSlot = options.slotAssistants?.worldview;
  const polishSlot = options.slotAssistants?.polish ?? options.polisherAssistant;

  // D77 西游记测二硬闸：offlineOnly=true 时绝对禁止任何外部 LLM 调用！
  const allowLlm = !options.offlineOnly && Boolean(options.llm);
  const styles = GENRE_BRANCH_STYLES[genre];
  const candidates: CandidateDraft[] = [];

  for (let i = 0; i < n; i++) {
    const draftSeed = baseSeed + i * 97;
    const style = styles[i % styles.length];
    const trace: EngineTraceStep[] = [];
    const chainBeats: ChangeChainBeat[] = [];
    const workingPersonas = participating.map((p) => structuredClone(p));

    // ① 人物引擎 ×N：多轮实体交互形成真正的 ChangeChain（2 轮互答或单角 2 拍推演）
    const openingTriggers = ['DISCOVER', 'SUSPECT', 'PROVOKE', 'COMFORT', 'RESOLVE'] as const;
    const rounds = workingPersonas.length >= 2 ? 2 : 2;
    let lastIntent = '';

    for (let round = 1; round <= rounds; round++) {
      for (let pIdx = 0; pIdx < workingPersonas.length; pIdx++) {
        const persona = workingPersonas[pIdx];
        const t0 = Date.now();
        const trigger =
          round === 1 && pIdx === 0
            ? openingTriggers[i % openingTriggers.length]
            : inferReactionTrigger(lastIntent || 'probe_quietly');

        const beat = evaluatePersonaBeat({
          persona,
          nodeUid: options.node.uid,
          sceneContext: `${options.node.title} | ${options.node.summary} | 第${round}拍 | ${style.label}`,
          seed: draftSeed + round * 43 + pIdx * 31,
          genre,
          triggerEvent: trigger,
        });

        let overtAction = beat.actionLine;
        let overtDialogue = beat.dialogueLine;

        if (allowLlm && options.useLlm?.persona && options.llm) {
          const res = await options.llm.generate({
            module: 'persona-engine',
            systemPrompt: [
              personaSlot ? `挂载人物助手「${personaSlot.name}」：${personaSlot.systemPrompt}` : '',
              `你正在扮演角色「${persona.deep.identity.name}」，题材：${genre}，底色：${persona.deep.temperamentBase}，语言风格：${persona.deep.speechStyle}，当前情绪：${beat.emotionState}(${beat.intensity}/20)。`,
              persona.deep.beliefs?.unknown?.length
                ? `严守知识边界：你完全不知道以下事实，禁止提及：${persona.deep.beliefs.unknown.join('、')}`
                : '',
              `严格按意图「${beat.intentLabel}」输出 2–3 句动作与台词。`,
            ]
              .filter(Boolean)
              .join('\n'),
            userPrompt: `场景：${options.node.title}（${locationPoi?.name ?? '当前场景'}）。内心独白：${beat.innerMonologue}。前情：${options.node.summary || options.node.body.slice(0, 200)}`,
            maxTokens: 260,
          });
          options.tokenMeter?.recordUsage({
            work: options.workUid,
            actor: persona.uid,
            purpose: `人物引擎节拍(支${i + 1}/R${round})`,
            module: 'persona',
            model: res.model,
            tokensIn: res.tokensIn,
            tokensOut: res.tokensOut,
            cachedTokens: res.cachedTokens,
          });
          const lines = res.text.trim().split('\n').filter(Boolean);
          overtAction = lines[0] ?? beat.actionLine;
          overtDialogue = lines.slice(1).join('\n') || beat.dialogueLine;
          trace.push({
            engine: 'persona',
            mode: 'llm',
            actorUid: persona.uid,
            assistantUid: personaSlot?.uid,
            summary: `R${round} ${persona.deep.identity.name}[${beat.emotionBefore}→${beat.emotionState}] -> ${beat.intentLabel} (LLM)`,
            passed: true,
            warnings: beat.beliefNotes,
            tokensUsed: res.tokensIn + res.tokensOut,
            durationMs: Date.now() - t0,
          });
        } else {
          options.tokenMeter?.recordUsage({
            work: options.workUid,
            actor: persona.uid,
            purpose: `人物引擎状态机节拍(支${i + 1}/R${round})`,
            module: 'persona',
            model: 'procedural-zero-token',
            tokensIn: 0,
            tokensOut: 0,
          });
          trace.push({
            engine: 'persona',
            mode: 'procedural',
            actorUid: persona.uid,
            assistantUid: personaSlot?.uid,
            summary: `R${round} ${persona.deep.identity.name}[${beat.emotionBefore}→${beat.emotionState}] -> ${beat.intentLabel} (全属性状态机 0 Token)`,
            passed: beat.beliefCheckPassed,
            warnings: beat.beliefNotes,
            tokensUsed: 0,
            durationMs: Date.now() - t0,
          });
        }

        // Apply state effects immediately so next actor in ChangeChain reacts to updated state!
        applyStateEffectsToPersona(persona, beat.stateEffects);
        lastIntent = beat.intent;

        chainBeats.push({
          round,
          actorUid: persona.uid,
          actorName: persona.deep.identity.name,
          emotionBefore: beat.emotionBefore,
          emotionAfter: beat.emotionState,
          intent: beat.intent,
          intentLabel: beat.intentLabel,
          innerMonologue: beat.innerMonologue,
          overtAction,
          overtDialogue,
          beliefCheckPassed: beat.beliefCheckPassed,
          beliefNotes: beat.beliefNotes,
          stateEffects: beat.stateEffects,
        });
      }
    }

    // Generate post-branch EntitySnapshot[] showing exact diffs produced if this branch is picked!
    const entitySnapshotsAfter = captureNodeEntitySnapshots({
      node: options.node,
      personas: workingPersonas,
      loreEntries: options.loreEntries,
      factions: options.factions,
      mapDoc: options.mapDoc,
      previousSnapshots: initialSnapshots,
    });

    const changeChain: ChangeChain = {
      uid: createUid('chain'),
      fromNodeUid: options.node.uid,
      genre,
      beats: chainBeats,
      entitySnapshotsAfter,
      createdAt: new Date().toISOString(),
    };

    // ② 叙事引擎：将多轮 ChangeChain + 世界书语境编织为 300–2500 字的完整分支正文（题材自适应）
    const tNar = Date.now();
    const locHeader = locationPoi
      ? `【${locationPoi.name} · ${options.node.storyTimeLabel}】`
      : `【${options.node.title} · ${options.node.storyTimeLabel}】`;

    const round1Text = chainBeats
      .filter((b) => b.round === 1)
      .map((b) => `${b.overtAction}\n${b.overtDialogue}`)
      .join('\n\n');
    const round2Text = chainBeats
      .filter((b) => b.round >= 2)
      .map((b) => `${b.overtAction}\n${b.overtDialogue}`)
      .join('\n\n');

    const loreResonance =
      loreInject.matched.length > 0
        ? `此时此境正暗合「${loreInject.matched[0].title}」所载旧例：${loreInject.matched[0].content.slice(0, 96)}。`
        : '';

    const contextBridge = options.node.summary
      ? `承接前情：${options.node.summary}。`
      : options.node.body
        ? `承接前情：${options.node.body.slice(0, 90).replace(/\n/g, ' ')}……`
        : '';

    let assembled = '';
    if (options.node.format === 'screenplay') {
      assembled = [
        `INT./EXT. ${locationPoi?.name ?? options.node.title} - ${options.node.storyTimeLabel}`,
        '',
        style.opening,
        contextBridge,
        '',
        ...chainBeats.map((b) => `${b.actorName}\n（${b.emotionAfter} · ${b.intentLabel}）\n${b.overtDialogue}\n${b.overtAction}`),
        '',
        loreResonance,
        `> 转场提示：${style.closingHook}`,
      ]
        .filter(Boolean)
        .join('\n');
    } else if (options.node.format === 'tavern-dialogue') {
      assembled = [
        `*${style.opening}*`,
        contextBridge ? `*${contextBridge}*` : '',
        '',
        round1Text,
        '',
        `*${style.midTransition}*`,
        '',
        round2Text,
        loreResonance ? `\n*（世界书共鸣：${loreResonance}）*` : '',
        `\n*（当前地点：${locationPoi?.name ?? '当前场景'} · ${options.node.storyTimeLabel} · ${style.closingHook}）*`,
      ]
        .filter(Boolean)
        .join('\n');
    } else {
      assembled = [
        locHeader,
        `${style.opening}${contextBridge ? ` ${contextBridge}` : ''}`,
        round1Text,
        `${style.midTransition}${loreResonance ? ` ${loreResonance}` : ''}`,
        round2Text,
        style.closingHook,
      ]
        .filter(Boolean)
        .join('\n\n');
    }

    // Guarantee D71 300–2500 word floor on procedural branches when only 1 short persona is present
    if (assembled.replace(/\s+/g, '').length < 310) {
      const innerSummary = chainBeats
        .slice(0, 2)
        .map((b) => `${b.actorName}面上不露声色，心底却暗自盘算：${b.innerMonologue.replace(/^（内心：|）$/g, '')}`)
        .join(' ');
      assembled = `${assembled}\n\n${innerSummary}\n\n一时之间，场中局势虽暂未彻底决裂，各人心中的秤砣却已各自落定，只待下一幕风起，便要分出真正的高下。`;
    }

    let modelUsed = options.offlineOnly ? 'procedural-offline-locked' : 'procedural-zero-token';
    if (allowLlm && options.useLlm?.narrative && options.llm) {
      const res = await options.llm.generate({
        module: 'narrative-engine',
        systemPrompt: [
          narrativeSlot ? `挂载叙事导演「${narrativeSlot.name}」：${narrativeSlot.systemPrompt}` : '',
          `你是叙事引擎（导演）。题材：${genre}，风格方向：${style.label}（${style.pace}）。`,
          `将给定的多轮实体变化链编织成一段 400–1500 字的自然、高画面感分支正文，严禁 AI 套话，严禁违背世界书约束。\n${loreInject.headContext}`,
        ]
          .filter(Boolean)
          .join('\n'),
        userPrompt: `节点：${options.node.title}\n变化链草稿：\n${assembled}\n\n世界观约束（必须遵守）：\n${loreInject.tailConstraints || '无特殊禁令'}`,
        maxTokens: 1200,
      });
      assembled = res.text.trim();
      modelUsed = res.model;
      options.tokenMeter?.recordUsage({
        work: options.workUid,
        actor: narrativeSlot?.uid ?? 'narrative-engine',
        purpose: `叙事编织(支${i + 1})`,
        module: 'narrative',
        model: res.model,
        tokensIn: res.tokensIn,
        tokensOut: res.tokensOut,
        cachedTokens: res.cachedTokens,
      });
      trace.push({
        engine: 'narrative',
        mode: 'llm',
        assistantUid: narrativeSlot?.uid,
        summary: `叙事引擎编织（${genre} · ${style.label} / ${res.model}）`,
        passed: true,
        warnings: [],
        tokensUsed: res.tokensIn + res.tokensOut,
        durationMs: Date.now() - tNar,
      });
    } else {
      trace.push({
        engine: 'narrative',
        mode: 'procedural',
        assistantUid: narrativeSlot?.uid,
        summary: `叙事引擎编织（${genre} · ${style.label} · ${assembled.replace(/\s+/g, '').length} 字 / 0 Token）`,
        passed: true,
        warnings: [],
        tokensUsed: 0,
        durationMs: Date.now() - tNar,
      });
    }

    // ③ 世界观引擎（世界书注入 + 硬规则 + 时代越界 + 知识边界泄密校验）
    const tWorld = Date.now();
    const worldCheck = validateWorldviewProcedural({
      draftText: assembled,
      node: options.node,
      matchedLore: loreInject.matched,
      allLoreCount: options.loreEntries.length,
      personas: participating,
      changeChain,
      mapDoc: options.mapDoc,
    });
    trace.push({
      engine: 'worldview',
      mode: 'procedural',
      assistantUid: worldviewSlot?.uid,
      summary: `命中世界书 ${loreInject.matched.length}/${options.loreEntries.length} 条；校验${worldCheck.passed ? '通过' : '拦截冲突'}${options.offlineOnly ? '（离线禁搜模式）' : ''}`,
      passed: worldCheck.passed,
      warnings: worldCheck.warnings,
      tokensUsed: 0,
      durationMs: Date.now() - tWorld,
    });

    // ④ 文笔引擎（零 Token AI 味扫描 + 自动程序性清洗/可选 LLM 助手润色）
    const tPol = Date.now();
    let finalText = assembled;
    let flavor = scanAiFlavor(finalText);

    if (allowLlm && options.useLlm?.polish && options.llm && polishSlot) {
      const res = await options.llm.generate({
        module: 'polish-assistant',
        systemPrompt: `${polishSlot.systemPrompt}\n风格规范：${polishSlot.styleRules.join('；')}\n消除以下检测到的 AI 味痕迹：${flavor.hits.map((h) => h.matched).join('、') || '无'}`,
        userPrompt: finalText,
        maxTokens: 1200,
      });
      finalText = res.text.trim();
      modelUsed = res.model;
      flavor = scanAiFlavor(finalText);
      options.tokenMeter?.recordUsage({
        work: options.workUid,
        actor: polishSlot.uid,
        purpose: `润色助手(${polishSlot.name})`,
        module: 'polish',
        model: res.model,
        tokensIn: res.tokensIn,
        tokensOut: res.tokensOut,
        cachedTokens: res.cachedTokens,
      });
      trace.push({
        engine: 'polish',
        mode: 'llm',
        assistantUid: polishSlot.uid,
        summary: `文笔助手「${polishSlot.name}」润色，AI味 ${flavor.score}/100`,
        passed: flavor.score < 50,
        warnings: flavor.hits.map((h) => `L${h.line}: ${h.matched}`),
        tokensUsed: res.tokensIn + res.tokensOut,
        durationMs: Date.now() - tPol,
      });
    } else {
      // Auto-clean any high-severity clichés at 0 token cost when polish slot is mounted
      if (flavor.score > 20) {
        const scrubbed = scrubAiFlavorProcedural(finalText);
        finalText = scrubbed.cleanedText;
        flavor = scanAiFlavor(finalText);
      }
      trace.push({
        engine: 'polish',
        mode: 'procedural',
        assistantUid: polishSlot?.uid,
        summary: `程序性 AI 味扫描（0 Token${polishSlot ? ` · 槽位:${polishSlot.name}` : ''}）：得分 ${flavor.score}/100（命中 ${flavor.hits.length} 处）`,
        passed: flavor.score < 50,
        warnings: flavor.hits.map((h) => `L${h.line}: ${h.matched}`),
        tokensUsed: 0,
        durationMs: Date.now() - tPol,
      });
    }

    const wordCount = finalText.replace(/\s+/g, '').length;
    const lenCheck = wordCount >= 300 && wordCount <= 2500;

    candidates.push({
      id: createUid('candidate'),
      index: i,
      title: `分支稿 ${i + 1} · ${style.label}`,
      text: finalText,
      seed: draftSeed,
      engineTrace: trace,
      aiFlavorScore: flavor.score,
      worldCheckPassed: worldCheck.passed,
      worldCheckNotes: worldCheck.warnings,
      modelUsed,
      wordCount,
      lenCheck,
      changeChain,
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
 * 挑选即创作（§2.1 / D62 / D70 / D71）：
 * 人从平行 N 支中挑选/改写/缝合 → 全部候选留档不丢弃 → 落 DiceEvent + Snapshot + EntitySnapshots + ProcessArchive diff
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
  entitySnapshotsAfter: EntitySnapshot[];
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
    reason: params.reason ?? '作者从平行 N 支候选池中人工拍板',
  });

  const entitySnapshotsAfter = chosen.changeChain?.entitySnapshotsAfter ?? [];

  let snapshot: Snapshot | undefined;
  if (params.versionDag) {
    const commit = params.versionDag.commit({
      work: params.pool.work,
      message: `拍板分支稿：${chosen.title}`,
      scope: 'narrative',
      diceEvents: [diceEvent.uid],
      stateData: {
        ...(params.workStateSnapshot ?? {}),
        pickedCandidateId: chosen.id,
        nodeUid: params.pool.nodeUid,
        nodeBody: finalText,
        entitySnapshotsAfter,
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
      ...(chosen.modelUsed &&
      chosen.modelUsed !== 'procedural-zero-token' &&
      chosen.modelUsed !== 'procedural-offline-locked'
        ? [chosen.modelUsed]
        : []),
    ]),
  );
  const totalPicks = picks.length;
  const aiRatio =
    models.length === 0
      ? 0
      : Number(Math.max(0.15, 0.7 - humanEdits.length / (totalPicks * 2 + 1)).toFixed(2));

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

  return { updatedPool, updatedArchive, diceEvent, snapshot, entitySnapshotsAfter, finalText };
}
