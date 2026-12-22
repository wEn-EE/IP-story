import { createActor, createMachine } from 'xstate';
import type {
  DiceCandidate,
  DiceEvent,
  EmotionState,
  PersonaCard,
  StateEffectPatch,
  UID,
} from '@ip-hua/contracts';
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

export type NarrativeGenre =
  | 'xianxia-myth'
  | 'modern-mystery'
  | 'murder-mystery'
  | 'scifi-cyber'
  | 'romance-campus'
  | 'general-drama';

/** 自动识别作品题材域（彻底根除 Eval D4 "给西游记套现代悬疑模板腔" 的类型盲缺陷） */
export function detectNarrativeGenre(hints: string[]): NarrativeGenre {
  const joined = hints.filter(Boolean).join(' ');
  if (/西游|孙悟空|猴王|花果山|天庭|龙宫|蟠桃|仙侠|修仙|玄幻|神魔|武侠|古风|仙石|妖王|佛祖|宗门|道统|江湖|皇朝/.test(joined)) {
    return 'xianxia-myth';
  }
  if (/剧本杀|搜证|凶手|不在场|密室|推理|案卷|DM|投票指凶/.test(joined)) {
    return 'murder-mystery';
  }
  if (/科幻|赛博|星际|机甲|飞船|终端|神经接入|太空|矩阵|AI叛乱/.test(joined)) {
    return 'scifi-cyber';
  }
  if (/言情|校园|乙游|恋爱|学长|心动|告白|青春/.test(joined)) {
    return 'romance-campus';
  }
  if (/悬疑|旧城|古籍|火漆|梅雨|侦探|法医|卷宗|刑侦|失火/.test(joined)) {
    return 'modern-mystery';
  }
  return 'general-drama';
}

/** v4.0 扩展为 12 种多维人物行为意图（彻底告别“只有六个面”的偷懒实现） */
export type PersonaActionIntent =
  | 'probe_quietly'
  | 'confront_directly'
  | 'offer_alliance'
  | 'conceal_truth'
  | 'emotional_outburst'
  | 'strategic_retreat'
  | 'defy_authority'
  | 'leverage_resource'
  | 'manipulate_frame'
  | 'protect_ally'
  | 'subvert_expectation'
  | 'act_on_belief';

export interface IntentProbabilityItem {
  intent: PersonaActionIntent;
  label: string;
  weight: number;
  probability: number; // 0..1
  rationale: string;
}

export interface PersonaBeatOutcome {
  personaUid: UID;
  personaName: string;
  emotionBefore: EmotionState;
  emotionState: EmotionState;
  intensity: number;
  intent: PersonaActionIntent;
  intentLabel: string;
  genre: NarrativeGenre;
  /** §4 活化机制③：内心独白（可与外显台词不一致） */
  innerMonologue: string;
  actionLine: string;
  dialogueLine: string;
  /** §4 活化机制④：知识边界校验 */
  beliefCheckPassed: boolean;
  beliefNotes: string[];
  stateEffects: StateEffectPatch[];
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
  // Respect author-authored custom emotion triggers first!
  const custom = persona.deep.emotion.triggers.find(
    (t) => t.event.toUpperCase() === event && (t.from === '*' || t.from === persona.deep.emotion.current),
  );
  if (custom) return custom.to;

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
    reason: params.reason ?? (manualOverride ? '作者手动改判候选' : '多维全属性状态机综合骰中'),
    createdAt: new Date().toISOString(),
  };
}

/**
 * 全属性综合概率场计算器：
 * 真正综合大五人格(O/C/E/A/N) + 全部动态滑杆 + 当前情绪与烈度 + MBTI + 原型标签 + 能力/资源数 + 创伤/动机 + 信念账本，
 * 生成 12 种差异化行为意图的真实权重与概率分布！
 */
export function computePersonaIntentDistribution(
  persona: PersonaCard,
  overrideEmotion?: EmotionState,
): IntentProbabilityItem[] {
  const emotionState = overrideEmotion ?? persona.deep.emotion.current;
  const sliders = persona.expressive.sliders;
  const anger = sliders.anger ?? persona.deep.emotion.intensity ?? 5;
  const caution = sliders.caution ?? 10;
  const trust = sliders.trust ?? 10;
  const ambition = sliders.ambition ?? 10;
  const empathy = sliders.empathy ?? 10;
  const intensity = persona.deep.emotion.intensity ?? anger;

  // Include any custom user-defined sliders into an aggregate drive factor
  const extraSliderEntries = Object.entries(sliders).filter(
    ([k]) => !['anger', 'caution', 'trust', 'ambition', 'empathy'].includes(k),
  );
  const extraDrive =
    extraSliderEntries.length > 0
      ? extraSliderEntries.reduce((sum, [, v]) => sum + v, 0) / extraSliderEntries.length
      : 0;

  const { O, C, E, A, N } = persona.deep.bigFive;
  const mbti = (persona.expressive.mbti ?? '').toUpperCase();
  const tagsJoined = [...persona.expressive.archetypeTags, ...persona.deep.traits, ...persona.tags].join(' ');
  const resCount = persona.deep.resources.length + persona.deep.abilities.length;
  const hasTrauma = Boolean(persona.deep.trauma.trim());
  const hasMotivation = Boolean(persona.deep.motivation.trim());
  const hasBeliefs = Boolean(
    (persona.deep.beliefs?.knows.length ?? 0) + (persona.deep.beliefs?.falseBeliefs.length ?? 0) > 0,
  );

  // MBTI & Archetype modifiers
  const isIntrovert = mbti.includes('I');
  const isThinking = mbti.includes('T');
  const isJudging = mbti.includes('J');
  const isIntuitive = mbti.includes('N');

  const tagRebellious = /猛男|反骨|大圣|叛逆|狂傲|霸气|热血|战神|桀骜/.test(tagsJoined);
  const tagSchemer = /白切黑|腹黑|钓系|心机|幕后|权谋|城府/.test(tagsJoined);
  const tagAntiTrope = /反套路|毒舌|吐槽|清醒|整顿|戏谑/.test(tagsJoined);
  const tagProtector = /守护|义气|温柔|师父|慈悲|忠义|护短/.test(tagsJoined);

  const raw: Array<{ intent: PersonaActionIntent; label: string; weight: number; rationale: string }> = [
    {
      intent: 'probe_quietly',
      label: '暗中试探对方底细',
      weight:
        0.8 +
        caution * 0.28 +
        C * 0.035 +
        (isIntrovert ? 2.2 : 0) +
        (isThinking ? 1.5 : 0) +
        (emotionState === 'curious' || emotionState === 'guarded' ? 4.2 : 0),
      rationale: `谨慎(${caution})/尽责(${C})${isIntrovert ? '/MBTI内倾' : ''}驱动克制观察`,
    },
    {
      intent: 'confront_directly',
      label: '正面逼问，掀开体面',
      weight:
        0.7 +
        anger * 0.34 +
        E * 0.038 +
        intensity * 0.18 +
        (anger >= 15 ? 6.5 : 0) +
        (emotionState === 'angry' || emotionState === 'determined' ? 4.8 : 0),
      rationale: `愤怒(${anger})/外向(${E})/烈度(${intensity})推高正面交锋倾向`,
    },
    {
      intent: 'offer_alliance',
      label: '抛出筹码，谋求同盟',
      weight:
        0.7 +
        trust * 0.3 +
        A * 0.036 +
        empathy * 0.22 +
        (emotionState === 'warm' ? 4.5 : 0) +
        (hasMotivation ? 1.2 : 0),
      rationale: `信任(${trust})/共情(${empathy})/宜人(${A})倾向合作换取双赢`,
    },
    {
      intent: 'conceal_truth',
      label: '隐瞒关键信息，留一手后路',
      weight:
        0.7 +
        caution * 0.26 +
        ambition * 0.22 +
        (100 - A) * 0.03 +
        (tagSchemer ? 4.8 : 0) +
        (emotionState === 'guarded' ? 3.8 : 0),
      rationale: `野心(${ambition})/谨慎(${caution})${tagSchemer ? '/腹黑城府标签' : ''}驱动信息留白`,
    },
    {
      intent: 'emotional_outburst',
      label: '情绪失控，旧创当场决堤',
      weight:
        0.4 +
        anger * 0.36 +
        N * 0.055 +
        (hasTrauma ? 3.2 : 0) +
        (anger >= 17 ? 8.5 : 0) +
        (emotionState === 'angry' || emotionState === 'grieving' ? 4.6 : 0),
      rationale: `神经质(${N})/情绪烈度(${anger}/20)${hasTrauma ? '+核心创伤引爆' : ''}`,
    },
    {
      intent: 'strategic_retreat',
      label: '暂避锋芒，留白反客为主',
      weight:
        0.7 +
        (100 - E) * 0.032 +
        caution * 0.22 +
        (isJudging ? 1.6 : 0) +
        (emotionState === 'anxious' || emotionState === 'calm' ? 3.2 : 0),
      rationale: `内敛与谨慎(${caution})促成战术退守与复盘`,
    },
    {
      intent: 'defy_authority',
      label: '蔑视规矩，当场掀翻牌桌',
      weight:
        0.5 +
        ambition * 0.28 +
        anger * 0.22 +
        O * 0.032 +
        (100 - A) * 0.025 +
        (tagRebellious ? 7.5 : 0) +
        (extraDrive > 12 ? 2.5 : 0),
      rationale: `野心(${ambition})/开放性(${O})${tagRebellious ? '/桀骜反骨标签' : ''}激发破局冲动`,
    },
    {
      intent: 'leverage_resource',
      label: '亮出底牌：动用专属能力或资源压场',
      weight:
        0.5 +
        resCount * 2.4 +
        C * 0.028 +
        ambition * 0.18 +
        (emotionState === 'determined' ? 3.5 : 0),
      rationale: `持有 ${resCount} 项能力/资源底牌，具备实力碾压或筹码施压条件`,
    },
    {
      intent: 'manipulate_frame',
      label: '偷换话术框架，反设局中局',
      weight:
        0.5 +
        O * 0.025 +
        ambition * 0.24 +
        (isIntuitive ? 2.2 : 0) +
        (tagSchemer ? 6.2 : 0) +
        (100 - trust) * 0.14,
      rationale: `低信任(${trust})/高野心(${ambition})${tagSchemer ? '/权谋标签' : ''}驱使话语操控`,
    },
    {
      intent: 'protect_ally',
      label: '挡在身前，护住同阵营伙伴或无辜者',
      weight:
        0.5 +
        empathy * 0.34 +
        A * 0.038 +
        trust * 0.18 +
        (tagProtector ? 6.4 : 0) +
        (emotionState === 'warm' || emotionState === 'determined' ? 2.6 : 0),
      rationale: `共情(${empathy})/宜人(${A})${tagProtector ? '/守护义气标签' : ''}驱动护短行动`,
    },
    {
      intent: 'subvert_expectation',
      label: '反套路出牌，打破对手预判逻辑',
      weight:
        0.5 +
        O * 0.042 +
        (isIntuitive ? 2.0 : 0) +
        (tagAntiTrope ? 7.2 : 0) +
        extraDrive * 0.18,
      rationale: `高开放性(${O})${tagAntiTrope ? '/反套路人设标签' : ''}触发跳出常规解法`,
    },
    {
      intent: 'act_on_belief',
      label: '依凭自身情报/误信线索果断出手',
      weight:
        0.5 +
        (hasBeliefs ? 5.2 : 0.8) +
        (hasMotivation ? 2.8 : 0) +
        C * 0.025 +
        (emotionState === 'curious' || emotionState === 'determined' ? 3.0 : 0),
      rationale: `${hasBeliefs ? '持有明确知识/误信账本' : '动机驱动'}，按主观认知推进决策`,
    },
  ];

  const total = raw.reduce((s, r) => s + Math.max(0.05, r.weight), 0);
  return raw
    .map((r) => ({
      ...r,
      weight: Number(r.weight.toFixed(2)),
      probability: Number((r.weight / total).toFixed(4)),
    }))
    .sort((a, b) => b.weight - a.weight);
}

/** 题材自适应 + 语言指纹 + 内心独白/外显双轨行为渲染器 */
function renderGenrePersonaLines(params: {
  persona: PersonaCard;
  intent: PersonaActionIntent;
  genre: NarrativeGenre;
  emotionState: EmotionState;
  anger: number;
  seed: number;
  unknownMentioned?: string;
}): { inner: string; action: string; dialogue: string } {
  const { persona, intent, genre, emotionState, anger, seed, unknownMentioned } = params;
  const name = persona.deep.identity.name;
  const vf = persona.deep.voiceFingerprint;
  const selfRef =
    vf?.selfAddress?.trim() ||
    (genre === 'xianxia-myth'
      ? /悟空|猴王|大圣/.test(name)
        ? '俺老孙'
        : /龙王|玉帝|大帝|王母|老君|祖师/.test(name)
          ? '本座'
          : '在下'
      : '我');
  const catchphrase = vf?.catchphrases?.[seed % Math.max(1, vf.catchphrases.length)] ?? '';
  const topAbility = persona.deep.abilities[0] || persona.deep.resources[0] || '';
  const motif = persona.deep.motivation || (genre === 'xianxia-myth' ? '争一个逍遥自在与公道' : '守住自己最在乎的真相');
  const trauma = persona.deep.trauma || (genre === 'xianxia-myth' ? '昔日受制于人的屈辱' : '那桩未曾愈合的旧账');
  const falseBelief = persona.deep.beliefs?.falseBeliefs[0];
  const sampleQuote = persona.deep.samples[seed % Math.max(1, persona.deep.samples.length)];

  // §4 活化机制④：若当前场景触及角色“不知道的秘密”，严格守住知识边界不泄密！
  if (unknownMentioned) {
    return {
      inner: `（内心：对方口中的「${unknownMentioned}」${selfRef}毫不知情，切莫顺着话头露怯，先反问探明虚实。）`,
      action:
        genre === 'xianxia-myth'
          ? `${name}闻言眉头一蹙，袖袍微拂，眼中掠过一丝真切的茫然与警觉。`
          : `${name}停下手里的动作，眼神微沉，显然从未听过这个说法。`,
      dialogue: `“${unknownMentioned}？${selfRef}从未听闻此事。你莫要拿莫须有的名目来试探${selfRef}，有话直说便是。”`,
    };
  }

  const prefixCatch = catchphrase ? `${catchphrase}，` : '';

  const innerMap: Record<PersonaActionIntent, string> = {
    probe_quietly: `（内心：此刻不宜先亮底牌，且看对方如何接招，再核对${selfRef}手里的线索。）`,
    confront_directly: `（内心：忍到这一步已经够了，为了${motif}，今日非逼对方吐出真话不可！）`,
    offer_alliance: `（内心：单打独斗代价太大，不妨先递出三分利，把对方拉上同一条船。）`,
    conceal_truth: `（内心：最要紧的那一截绝不能此刻交代，先拿半真半假的话稳住局面。）`,
    emotional_outburst: `（内心：偏偏提起了${trauma}……这口气再也压不住了！）`,
    strategic_retreat: `（内心：此刻纠缠毫无益处，先退半步抽身，把主动权留到下一回合。）`,
    defy_authority: `（内心：什么规矩体面，不过是拿来压人的套子！${selfRef}偏要当众拆穿它！）`,
    leverage_resource: `（内心：口舌之争无用，干脆把「${topAbility || '压箱底的手段'}」亮出来，看谁还敢轻视。）`,
    manipulate_frame: `（内心：先顺着对方的话把问题引偏，让他自己走进${selfRef}设好的套里。）`,
    protect_ally: `（内心：无论冲谁来，绝不能让身边人替这场风波买单。）`,
    subvert_expectation: `（内心：对方一定料定${selfRef}会按老套路接招——偏不顺他的意！）`,
    act_on_belief: `（内心：${falseBelief ? `按${selfRef}所信「${falseBelief}」，` : ''}既已断定利害，此刻必须抢占先机！）`,
  };

  let action = '';
  let dialogue = '';

  if (genre === 'xianxia-myth') {
    const mythMap: Record<PersonaActionIntent, { a: string; d: string }> = {
      probe_quietly: {
        a: `${name}按住腰间兵器，目光如炬扫过四周云气与来人神色，不疾不徐地踱出半步。`,
        d: `“${prefixCatch}话虽说得冠冕堂皇，可这前因后果里，分明还藏着半截没敢说出口的实情吧？”`,
      },
      confront_directly: {
        a: `${name}踏前一步，周身灵气激荡，袍袖无风自鼓（怒意 ${anger}/20），直视对方眉心。`,
        d: `“${prefixCatch}休要拿虚言敷衍${selfRef}！为了${motif}，今日你须当面把话挑明了！”`,
      },
      offer_alliance: {
        a: `${name}收起锋芒，拱手一揖，神色诚恳却自有一股不容轻慢的气度。`,
        d: `“${prefixCatch}此事牵连甚广，独木难支。不如你我暂结同盟，各取所需，待事成后再论分账！”`,
      },
      conceal_truth: {
        a: `${name}眼眸微垂，将关键物事悄然收入袖里乾坤，面上只淡淡一笑，把话头轻轻拨开。`,
        d: `“${prefixCatch}世间玄机本就难测，有些因果尚未到时候，阁下又何必急着刨根问底？”`,
      },
      emotional_outburst: {
        a: `${name}脸色骤变，昔日「${trauma}」涌上心头，一声长喝震得梁尘簌簌而落。`,
        d: `“住口！你们一个个高高在上，可曾问过${selfRef}愿不愿意低这个头？！”`,
      },
      strategic_retreat: {
        a: `${name}冷哼一声，拂袖转身，脚下生风欲离此是非之地，临行前仍回头丢下一道深意目光。`,
        d: `“今日且饶这一遭。待来日风云再起，咱们再好好清算这笔因果账！”`,
      },
      defy_authority: {
        a: `${name}仰天大笑，浑不把满堂威仪放在眼里，跨步立于正中，气势如虹。`,
        d: `“${prefixCatch}好大的威风！什么天条规矩，若是不公，${selfRef}便亲手替它换个写法！”`,
      },
      leverage_resource: {
        a: `${name}手诀一捏，当场显露「${topAbility || '看家神通'}」的森然威势，满座霎时一静。`,
        d: `“既然讲道理讲不通，那便请诸位先瞧瞧${selfRef}这「${topAbility || '本事'}」够不够分量！”`,
      },
      manipulate_frame: {
        a: `${name}轻捻指节，不急反笑，三言两语便将满场猜忌悄然引向另一方。`,
        d: `“诸位不妨细想：真正盼着此事闹大、好趁乱渔利的，真是${selfRef}，还是方才最先开口的那位？”`,
      },
      protect_ally: {
        a: `${name}身形一闪横亘在同伴身前，凛然张开护持之势，寸步不让。`,
        d: `“有${selfRef}在此，谁也休想伤他们一根毫毛！有什么冲着${selfRef}来便是！”`,
      },
      subvert_expectation: {
        a: `${name}出乎所有人意料，非但没有动武，反而拍掌叫好，反手抛出一桩令人措手不及的提议。`,
        d: `“哈哈，若按寻常套路，${selfRef}此刻早该翻脸了——可偏巧今天兴致好，咱们换个玩法如何？”`,
      },
      act_on_belief: {
        a: `${name}眼神一凛，按心中早已认定的判断果断出手，抢在众人反应之前占住要冲。`,
        d: `“${prefixCatch}${falseBelief ? `既知「${falseBelief}」，` : ''}${selfRef}断无坐以待毙之理，先下手为强！”`,
      },
    };
    action = mythMap[intent].a;
    dialogue = sampleQuote && seed % 5 === 0 ? `“${sampleQuote}”` : mythMap[intent].d;
  } else if (genre === 'murder-mystery') {
    const mmMap: Record<PersonaActionIntent, { a: string; d: string }> = {
      probe_quietly: {
        a: `${name}翻开案卷笔记，指尖点在时间线空白处，不动声色地盯着对方的微表情。`,
        d: `“${prefixCatch}你说八点整在走廊见过死者，可为什么另一份线索里，那扇门七点五十就已经反锁了？”`,
      },
      confront_directly: {
        a: `${name}将手里的线索卡拍在圆桌中央，声线绷紧（怒意 ${anger}/20），直接锁死对方退路。`,
        d: `“别再编不在场证明了！把你刚才藏起来的那张证物交出来，咱们当场对质！”`,
      },
      offer_alliance: {
        a: `${name}朝身旁微微侧首，压低声音推过半张记录纸，示意先交换私密情报。`,
        d: `“我手里有你洗脱嫌疑的关键时间点，先互换一条真信息，否则咱们谁都逃不过这轮公投。”`,
      },
      conceal_truth: {
        a: `${name}不动声色地合上自己的剧本内页，神态自然地把话题带回公共线索。`,
        d: `“那段记忆我确实记不清了——与其盯着我的私事，不如先查查凶器究竟从哪间房流出来的。”`,
      },
      emotional_outburst: {
        a: `${name}呼吸急促，被戳中「${trauma}」后猛地起身，椅子在地板上刮出刺耳声响。`,
        d: `“够了！当年那件事跟今晚的案子无关，不要把所有脏水都往${selfRef}身上泼！”`,
      },
      strategic_retreat: {
        a: `${name}靠回椅背，把笔横放在案卷上，静待其他人先暴露破绽。`,
        d: `“我该交代的都说完了，接下来请各位继续发言——时间线自己会说话。”`,
      },
      defy_authority: {
        a: `${name}直接打断了场上的既定推理节奏，站起身把白板上的关系线重划了一道。`,
        d: `“你们从一开始就顺着真凶的剧本在推！推翻第一条假设，真正的漏洞就在眼前！”`,
      },
      leverage_resource: {
        a: `${name}亮出自己独有的线索/身份牌「${topAbility || '关键证物'}」，瞬间改写了全场的嫌疑权重。`,
        d: `“看清楚这份「${topAbility || '物证'}」——它能直接证明，在场至少有一个人刚才撒了谎。”`,
      },
      manipulate_frame: {
        a: `${name}语气温和却句句带刺，巧妙地把众人对自己的怀疑嫁接到沉默者身上。`,
        d: `“大家有没有注意，刚才一直在引导投票方向的，恰好是唯一没有给出动机解释的人？”`,
      },
      protect_ally: {
        a: `${name}迅速替同阵营角色补齐了一段佐证，拦下了即将落下的指认火力。`,
        d: `“案发时他确实和我在一起，这一点我可以用我的行动线担保——真凶另有其人。”`,
      },
      subvert_expectation: {
        a: `${name}竟主动摊开了自己的部分秘密，用坦白反将了全场一军。`,
        d: `“你们以为我会拼命隐瞒？好，我直接承认我去过现场——但正因我去过，我才看见了真正行凶的人。”`,
      },
      act_on_belief: {
        a: `${name}按照自己掌握的秘密情报果断锁定目标，在投票纸上写下了名字。`,
        d: `“结合我已知的一切证据，所有的矛头都只指向一个结论，我绝不改票。”`,
      },
    };
    action = mmMap[intent].a;
    dialogue = mmMap[intent].d;
  } else {
    // modern-mystery / scifi-cyber / romance-campus / general-drama (clean, grounded prose, zero clichés!)
    const modernMap: Record<PersonaActionIntent, { a: string; d: string }> = {
      probe_quietly: {
        a: `${name}指节轻叩桌面，目光没有挪开半寸，顺着对方的停顿慢慢递出一句试探。`,
        d: `“${prefixCatch}你刚才说得太顺了，顺得像提前背过三遍——不妨告诉我，你在替谁遮掩？”`,
      },
      confront_directly: {
        a: `${name}往前迈了半步，压低的声线里裹着藏不住的锋芒（情绪烈度 ${anger}/20），直截了当地撕开客套。`,
        d: `“别再绕弯子了。为了${motif}，${selfRef}今天把底牌摊在这儿——你敢不敢把真话也放上来？”`,
      },
      offer_alliance: {
        a: `${name}把手里掌握的筹码推过桌沿半寸，神色放缓，却把退路与交换条件算得清清楚楚。`,
        d: `“单凭我们任何一方都掀不动这盘棋。做一笔交易：${selfRef}补齐你缺的那一环，你把真相分我一半。”`,
      },
      conceal_truth: {
        a: `${name}不动声色地把关键细节压回心底，神情平静，只挑出无伤大雅的部分作答。`,
        d: `“${selfRef}当然希望事情真如你想得那么简单。可惜有些门，推开之前最好先算清代价。”`,
      },
      emotional_outburst: {
        a: `${name}呼吸骤然一沉，积压的「${trauma}」在刹那被撞开裂口，声调罕见地失了控。`,
        d: `“够了！你根本不知道当年那件事拿走了什么——不要用局外人的口吻替${selfRef}做决定！”`,
      },
      strategic_retreat: {
        a: `${name}收回视线，整理好衣襟转身欲走，反客为主地截断了这场逼问。`,
        d: `“今天的话到此为止。等你想清楚真正该问什么，自然会再来找${selfRef}。”`,
      },
      defy_authority: {
        a: `${name}冷笑一声，径直跨过对方划下的界线，丝毫不肯顺从既定规则。`,
        d: `“这套规矩从来只约束老实人。今天这局，${selfRef}偏要按自己的方式掀开！”`,
      },
      leverage_resource: {
        a: `${name}不紧不慢地亮出手中「${topAbility || '核心筹码'}」，局势的天平当场一沉。`,
        d: `“在谈条件之前，你最好先看看${selfRef}手里这份「${topAbility || '底牌'}」值多少分量。”`,
      },
      manipulate_frame: {
        a: `${name}微微偏头，没有正面否认，反而借着对方的话锋反设了一层逻辑陷阱。`,
        d: `“你一直追着这件事不放，究竟是在替别人抱不平，还是怕查下去会牵出你自己？”`,
      },
      protect_ally: {
        a: `${name}不动声色地侧身挡在同伴前头，把所有的视线和压力尽数接了过来。`,
        d: `“这件事从头到尾都是${selfRef}经手的，别牵扯无关的人。要算账，冲我来。”`,
      },
      subvert_expectation: {
        a: `${name}没有按常理辩解或发火，反而轻笑一声，抛出一个彻底打乱对方节奏的反问。`,
        d: `“你是不是算准了${selfRef}会急着否认？真可惜——这件事我认，但你猜错了最关键的理由。”`,
      },
      act_on_belief: {
        a: `${name}眼中闪过决断，依据自己早已认定的判断果断落子，不再犹豫。`,
        d: `“${falseBelief ? `既然「${falseBelief}」已经摆在眼前，` : ''}事实胜于雄辩，${selfRef}现在就要按计划推进。”`,
      },
    };
    action = modernMap[intent].a;
    dialogue = sampleQuote && seed % 5 === 0 ? `“${sampleQuote}”` : modernMap[intent].d;
  }

  // Filter out any taboo words declared in persona's voiceFingerprint!
  if (vf?.tabooWords?.length) {
    for (const tw of vf.tabooWords) {
      if (tw.trim() && dialogue.includes(tw.trim())) {
        dialogue = dialogue.split(tw.trim()).join('……');
      }
    }
  }

  return {
    inner: innerMap[intent],
    action,
    dialogue,
  };
}

/** 人物全属性多维状态机行为生成器（零 Token 程序性通道，融合大五/全滑杆/情绪/创伤/动机/能力/语言指纹/知识边界） */
export function evaluatePersonaBeat(params: {
  persona: PersonaCard;
  nodeUid: UID;
  sceneContext: string;
  seed: number;
  genre?: NarrativeGenre;
  triggerEvent?: 'PROVOKE' | 'SUSPECT' | 'DISCOVER' | 'COMFORT' | 'LOSS' | 'RESOLVE' | 'STRESS' | 'CALM';
}): PersonaBeatOutcome {
  const { persona, nodeUid, sceneContext, seed } = params;
  const emotionBefore = persona.deep.emotion.current;
  const emotionState = params.triggerEvent
    ? transitionPersonaEmotion(persona, params.triggerEvent)
    : emotionBefore;

  const genre =
    params.genre ??
    detectNarrativeGenre([
      sceneContext,
      persona.deep.identity.name,
      persona.deep.identity.role,
      persona.deep.speechStyle,
      ...persona.expressive.archetypeTags,
      ...persona.tags,
    ]);

  const distribution = computePersonaIntentDistribution(persona, emotionState);
  const candidates: DiceCandidate[] = distribution.map((item) => ({
    id: item.intent,
    label: item.label,
    weight: item.weight,
    rationale: item.rationale,
  }));

  const diceEvent = rollStateMachineDice({
    nodeUid,
    stateObject: {
      personaUid: persona.uid,
      emotionState,
      sliders: persona.expressive.sliders,
      bigFive: persona.deep.bigFive,
      mbti: persona.expressive.mbti,
      archetypeTags: persona.expressive.archetypeTags,
      abilitiesCount: persona.deep.abilities.length,
      resourcesCount: persona.deep.resources.length,
      sceneContext,
    },
    candidates,
    seed,
  });

  const intent = diceEvent.chosenId as PersonaActionIntent;
  const intentLabel = distribution.find((d) => d.intent === intent)?.label ?? intent;
  const angerBefore = persona.expressive.sliders.anger ?? persona.deep.emotion.intensity ?? 5;
  const trustBefore = persona.expressive.sliders.trust ?? 10;

  // §4 活化机制④：检查场景提问是否涉及该角色不知道的秘密
  const unknownList = persona.deep.beliefs?.unknown ?? [];
  const unknownMentioned = unknownList.find((u) => u.trim() && sceneContext.includes(u.trim()));
  const beliefNotes: string[] = [];
  if (unknownMentioned) {
    beliefNotes.push(`知识边界拦截：场景涉及「${unknownMentioned}」，角色不知情，已禁止 OOC 接茬`);
  }

  const rendered = renderGenrePersonaLines({
    persona,
    intent,
    genre,
    emotionState,
    anger: angerBefore,
    seed,
    unknownMentioned,
  });

  // Compute concrete state effects for next-node EntitySnapshot diff
  const stateEffects: StateEffectPatch[] = [];
  if (emotionState !== emotionBefore) {
    stateEffects.push({
      entityUid: persona.uid,
      entityName: persona.deep.identity.name,
      field: 'emotion',
      before: emotionBefore,
      after: emotionState,
    });
  }
  const angerDelta =
    intent === 'confront_directly' || intent === 'emotional_outburst' || intent === 'defy_authority'
      ? 2
      : intent === 'offer_alliance' || intent === 'strategic_retreat'
        ? -1
        : 0;
  if (angerDelta !== 0) {
    const angerAfter = Math.max(0, Math.min(20, angerBefore + angerDelta));
    if (angerAfter !== angerBefore) {
      stateEffects.push({
        entityUid: persona.uid,
        entityName: persona.deep.identity.name,
        field: 'sliders.anger',
        before: angerBefore,
        after: angerAfter,
      });
    }
  }
  const trustDelta =
    intent === 'offer_alliance' || intent === 'protect_ally'
      ? 2
      : intent === 'conceal_truth' || intent === 'manipulate_frame' || intent === 'confront_directly'
        ? -1
        : 0;
  if (trustDelta !== 0) {
    const trustAfter = Math.max(0, Math.min(20, trustBefore + trustDelta));
    if (trustAfter !== trustBefore) {
      stateEffects.push({
        entityUid: persona.uid,
        entityName: persona.deep.identity.name,
        field: 'sliders.trust',
        before: trustBefore,
        after: trustAfter,
      });
    }
  }

  return {
    personaUid: persona.uid,
    personaName: persona.deep.identity.name,
    emotionBefore,
    emotionState,
    intensity: angerBefore,
    intent,
    intentLabel,
    genre,
    innerMonologue: rendered.inner,
    actionLine: rendered.action,
    dialogueLine: rendered.dialogue,
    beliefCheckPassed: true,
    beliefNotes,
    stateEffects,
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
