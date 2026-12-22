import { createActor, createMachine } from 'xstate';
import type { DiceCandidate, DiceEvent, EmotionState, PersonaCard, UID } from '@ip-hua/contracts';
import { contentHash, createUid } from './uid-registry.js';

/** Deterministic Mulberry32 PRNG: same seed+stateHash => exact replay; different seed => varied output */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashToUint32(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export type PersonaActionIntent =
  | 'probe_quietly'
  | 'confront_directly'
  | 'offer_alliance'
  | 'conceal_truth'
  | 'emotional_outburst'
  | 'strategic_retreat';

export interface PersonaBeatOutcome {
  personaUid: UID;
  personaName: string;
  emotionState: EmotionState;
  intensity: number;
  intent: PersonaActionIntent;
  actionLine: string;
  dialogueLine: string;
  diceEvent: DiceEvent;
}

/** Real XState v5 character emotion state machine */
export function buildEmotionMachine(persona: PersonaCard) {
  const initialState = persona.deep.emotion.current || persona.deep.emotion.initial || 'calm';
  return createMachine({
    id: `emotion-${persona.uid}`,
    initial: initialState,
    states: {
      calm: { on: { PROVOKE: 'angry', SUSPECT: 'guarded', DISCOVER: 'curious', COMFORT: 'warm', LOSS: 'grieving', RESOLVE: 'determined', STRESS: 'anxious' } },
      curious: { on: { PROVOKE: 'guarded', DISCOVER: 'determined', STRESS: 'anxious', COMFORT: 'warm', CALM: 'calm' } },
      guarded: { on: { PROVOKE: 'angry', COMFORT: 'calm', DISCOVER: 'curious', STRESS: 'anxious', RESOLVE: 'determined' } },
      warm: { on: { PROVOKE: 'guarded', LOSS: 'grieving', STRESS: 'anxious', RESOLVE: 'determined', CALM: 'calm' } },
      anxious: { on: { PROVOKE: 'angry', COMFORT: 'calm', RESOLVE: 'determined', LOSS: 'grieving' } },
      angry: { on: { COMFORT: 'guarded', CALM: 'calm', RESOLVE: 'determined', LOSS: 'grieving' } },
      grieving: { on: { COMFORT: 'warm', RESOLVE: 'determined', PROVOKE: 'angry', CALM: 'calm' } },
      determined: { on: { STRESS: 'anxious', LOSS: 'grieving', PROVOKE: 'angry', CALM: 'calm' } },
    },
  });
}

export function transitionPersonaEmotion(
  persona: PersonaCard,
  event: 'PROVOKE' | 'SUSPECT' | 'DISCOVER' | 'COMFORT' | 'LOSS' | 'RESOLVE' | 'STRESS' | 'CALM',
): EmotionState {
  const machine = buildEmotionMachine(persona);
  const actor = createActor(machine);
  actor.start();
  actor.send({ type: event });
  const next = String(actor.getSnapshot().value) as EmotionState;
  actor.stop();
  return next;
}

/** 通用受控随机状态机骰子：同输入不同种子产出不同结果，全候选可查可选可复现 */
export function rollStateMachineDice(params: {
  nodeUid: UID;
  stateObject: unknown;
  candidates: DiceCandidate[];
  seed?: number;
  manualChosenId?: string;
  reason?: string;
}): DiceEvent {
  if (params.candidates.length === 0) {
    throw new Error('Dice requires at least one candidate');
  }
  const stateHash = contentHash(params.stateObject);
  const seed = params.seed ?? 1001;
  const combinedSeed = (seed ^ hashToUint32(stateHash)) >>> 0;
  const rng = mulberry32(combinedSeed);
  const rollValue = Number(rng().toFixed(6));

  const totalWeight = params.candidates.reduce((sum, c) => sum + Math.max(0.01, c.weight), 0);
  let cursor = rollValue * totalWeight;
  let picked = params.candidates[params.candidates.length - 1];
  for (const cand of params.candidates) {
    cursor -= Math.max(0.01, cand.weight);
    if (cursor <= 0) {
      picked = cand;
      break;
    }
  }

  let manualOverride = false;
  let chosenId = picked.id;
  if (params.manualChosenId && params.candidates.some((c) => c.id === params.manualChosenId)) {
    chosenId = params.manualChosenId;
    manualOverride = chosenId !== picked.id;
  }

  return {
    uid: createUid('dice'),
    nodeUid: params.nodeUid,
    seed,
    stateHash,
    rollValue,
    candidates: params.candidates,
    chosenId,
    manualOverride,
    reason: params.reason ?? (manualOverride ? '作者手动改判候选' : '状态机权重骰子命中'),
    createdAt: new Date().toISOString(),
  };
}

/** 人物状态机行为生成器（零 Token 程序性通道，融合大五/滑杆/情绪/创伤/动机/男频女频标签） */
export function evaluatePersonaBeat(params: {
  persona: PersonaCard;
  nodeUid: UID;
  sceneContext: string;
  seed: number;
  triggerEvent?: 'PROVOKE' | 'SUSPECT' | 'DISCOVER' | 'COMFORT' | 'LOSS' | 'RESOLVE' | 'STRESS' | 'CALM';
}): PersonaBeatOutcome {
  const { persona, nodeUid, sceneContext, seed } = params;
  const emotionState = params.triggerEvent
    ? transitionPersonaEmotion(persona, params.triggerEvent)
    : persona.deep.emotion.current;

  const anger = persona.expressive.sliders.anger ?? persona.deep.emotion.intensity ?? 5;
  const caution = persona.expressive.sliders.caution ?? 10;
  const trust = persona.expressive.sliders.trust ?? 10;
  const ambition = persona.expressive.sliders.ambition ?? 10;
  const { O, C, E, A, N } = persona.deep.bigFive;

  const candidates: DiceCandidate[] = [
    {
      id: 'probe_quietly',
      label: '不动声色地试探对方底牌',
      weight: 1 + caution * 0.25 + C * 0.04 + (emotionState === 'curious' || emotionState === 'guarded' ? 4 : 0),
      rationale: `谨慎(${caution})/尽责性(${C})驱动观察与试探`,
    },
    {
      id: 'confront_directly',
      label: '直面冲突，撕开表面体面',
      weight: 1 + anger * 0.35 + E * 0.04 + (anger >= 16 ? 8 : 0) + (emotionState === 'angry' || emotionState === 'determined' ? 5 : 0),
      rationale: `愤怒(${anger})/外向(${E})推高正面摊牌倾向`,
    },
    {
      id: 'offer_alliance',
      label: '抛出筹码，试探建立暂时同盟',
      weight: 1 + trust * 0.25 + A * 0.04 + O * 0.03 + (emotionState === 'warm' ? 4 : 0),
      rationale: `信任(${trust})/宜人(${A})倾向合作换取信息`,
    },
    {
      id: 'conceal_truth',
      label: '隐瞒关键线索，反手布下烟雾弹',
      weight: 1 + caution * 0.3 + ambition * 0.2 + (100 - A) * 0.03 + (emotionState === 'guarded' ? 4 : 0),
      rationale: `野心(${ambition})/防备心驱动信息留白`,
    },
    {
      id: 'emotional_outburst',
      label: '情绪防线失守，旧创被瞬间引爆',
      weight: 0.6 + anger * 0.4 + N * 0.05 + (anger >= 18 ? 10 : 0) + (emotionState === 'angry' || emotionState === 'grieving' ? 5 : 0),
      rationale: `神经质(${N})/高烈度情绪(${anger}/20)触发爆发`,
    },
    {
      id: 'strategic_retreat',
      label: '暂避锋芒，留下一句意味深长的尾音',
      weight: 1 + (100 - E) * 0.03 + caution * 0.2 + (emotionState === 'anxious' || emotionState === 'calm' ? 3 : 0),
      rationale: `内敛退守以争取复盘时间`,
    },
  ];

  const diceEvent = rollStateMachineDice({
    nodeUid,
    stateObject: {
      personaUid: persona.uid,
      emotionState,
      anger,
      caution,
      trust,
      ambition,
      bigFive: persona.deep.bigFive,
      sceneContext,
    },
    candidates,
    seed,
  });

  const intent = diceEvent.chosenId as PersonaActionIntent;
  const name = persona.deep.identity.name;
  const motif = persona.deep.motivation || '守住自己最在乎的秘密';
  const styleHint = persona.deep.speechStyle || persona.expressive.archetypeTags.slice(0, 2).join('、') || '克制而锋利';
  const sampleQuote = persona.deep.samples[0];

  const templates: Record<PersonaActionIntent, { action: string; dialogue: string }> = {
    probe_quietly: {
      action: `${name}指节轻叩桌面，目光没有离开对方瞳孔半寸，以${styleHint}的节奏把话题往暗处引。`,
      dialogue: sampleQuote && seed % 2 === 0
        ? `“${sampleQuote}——不过眼下，你好像漏掉了一件最要紧的事。”`
        : `“你刚才说得太顺了。顺得像提前背过三遍——不妨告诉我，你在替谁遮掩？”`,
    },
    confront_directly: {
      action: `${name}往前迈了半步，压低的声线里裹着藏不住的锐气（怒意 ${anger}/20），彻底掀开桌上那层客套。`,
      dialogue: `“别再绕弯子了。为了${motif}，我今天把底牌摊在这儿——你敢不敢把真话也放上来？”`,
    },
    offer_alliance: {
      action: `${name}将手里的证物推过桌沿半寸，神色放缓，却把退路算得清清楚楚。`,
      dialogue: `“单凭我们任何一方都掀不动这盘棋。先做一笔交易：我给你缺的那一页，你把真相分我一半。”`,
    },
    conceal_truth: {
      action: `${name}不动声色地把信封折角压进袖口，唇角微扬，顺手把水搅得更浑。`,
      dialogue: `“我当然希望事情真如你所想那样简单。可惜有些门，推开之前最好先想想自己能不能全身而退。”`,
    },
    emotional_outburst: {
      action: `${name}呼吸骤然一沉，积压的旧痛（${persona.deep.trauma || '未解心结'}）在刹那被撞开裂口，声调罕见地失了控。`,
      dialogue: `“够了！你根本不知道当年那件事拿走了什么——不要用局外人的口吻，替我做决定！”`,
    },
    strategic_retreat: {
      action: `${name}收回视线，把杯中早已凉透的茶放到一边，起身整理衣襟，反客为主地截断了逼问。`,
      dialogue: `“今天的话就说到这里。明晚雨停之前，你会主动来找我的。”`,
    },
  };

  const chosen = templates[intent];
  return {
    personaUid: persona.uid,
    personaName: name,
    emotionState,
    intensity: anger,
    intent,
    actionLine: chosen.action,
    dialogueLine: chosen.dialogue,
    diceEvent,
  };
}

/**
 * 叙事分支程序性条件表达式安全求值器（零 eval，零注入风险）：
 * 支持如：`anger >= 12`、`trust > 8`、`caution < 15`、`emotion == angry`、`turns >= 2`、`flag:clue`
 */
export function evaluateEdgeCondition(
  expr: string | undefined,
  context: {
    sliders: Record<string, number>;
    emotion: string;
    turns: number;
    flags?: Set<string> | string[];
  },
): { satisfied: boolean; reason: string } {
  const trimmed = (expr ?? '').trim();
  if (!trimmed) return { satisfied: true, reason: '无前置条件' };

  const flagSet = Array.isArray(context.flags) ? new Set(context.flags) : context.flags ?? new Set<string>();

  // Support AND clauses via && or ，
  const parts = trimmed.split(/\s*&&\s*/).filter(Boolean);
  for (const part of parts) {
    if (part.startsWith('flag:')) {
      const f = part.slice(5).trim();
      if (!flagSet.has(f)) return { satisfied: false, reason: `缺少状态标记 ${f}` };
      continue;
    }
    const cmp = part.match(/^([a-zA-Z_]+)\s*(>=|<=|==|!=|>|<)\s*([a-zA-Z0-9_.-]+)$/);
    if (!cmp) {
      return { satisfied: true, reason: `自定义说明条件：${part}` };
    }
    const [, rawKey, op, rawVal] = cmp;
    const key = rawKey.toLowerCase();
    let actual: string | number = context.sliders[key] ?? 0;
    if (key === 'emotion') actual = context.emotion;
    else if (key === 'turns' || key === 'turn') actual = context.turns;

    const numTarget = Number(rawVal);
    const isNum = !Number.isNaN(numTarget) && typeof actual === 'number';

    let ok = true;
    if (isNum) {
      const a = actual as number;
      if (op === '>=') ok = a >= numTarget;
      else if (op === '<=') ok = a <= numTarget;
      else if (op === '>') ok = a > numTarget;
      else if (op === '<') ok = a < numTarget;
      else if (op === '==') ok = a === numTarget;
      else if (op === '!=') ok = a !== numTarget;
    } else {
      const a = String(actual).toLowerCase();
      const b = rawVal.toLowerCase();
      ok = op === '!=' ? a !== b : a === b;
    }

    if (!ok) {
      return { satisfied: false, reason: `条件未满足：${part}（当前 ${key}=${actual}）` };
    }
  }
  return { satisfied: true, reason: `条件满足：${trimmed}` };
}
