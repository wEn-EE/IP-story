import type {
  DiceAxis,
  DiceExpressionRoll,
  DiceExpressionSpec,
  DiceFacetHit,
  UniverseDiceRoll,
} from '@ip-hua/contracts';
import { mulberry32 } from './dice-engine.js';

export const MAX_DICE_SPACE = 1_000_000_000_000; // 10^12
export const MAX_DICE_COUNT = 1000;
const EXPR_RE = /^\s*(\d*)\s*[dD]\s*(\d+)\s*(?:(kh|kl)\s*(\d+))?\s*(?:(dh|dl)\s*(\d+))?\s*(?:([+-])\s*(\d+))?\s*(!)?\s*$/;

function safePow(base: number, exp: number, cap = MAX_DICE_SPACE): number {
  let acc = 1;
  for (let i = 0; i < exp; i += 1) {
    acc *= base;
    if (acc > cap) return cap + 1;
  }
  return acc;
}

export function parseDiceExpression(expression: string): DiceExpressionSpec {
  const m = EXPR_RE.exec(expression);
  if (!m) {
    throw new Error(`骰子表达式无法解析：「${expression}」。正确写法如 d10000、3d6+2、2d20kh1、4d6dl1、d100!`);
  }
  const count = m[1] ? Number(m[1]) : 1;
  const sides = Number(m[2]);
  if (!Number.isInteger(count) || count < 1 || count > MAX_DICE_COUNT) {
    throw new Error(`骰子数量需在 1–${MAX_DICE_COUNT} 之间，当前：${m[1] || '1'}`);
  }
  if (!Number.isInteger(sides) || sides < 2 || sides > 1_000_000) {
    throw new Error(`骰子面数需在 2–1,000,000 之间，当前：${sides}`);
  }
  const keepMode = m[3] ? (m[3].toLowerCase() === 'kh' ? ('high' as const) : ('low' as const)) : undefined;
  const keepCount = m[4] ? Number(m[4]) : undefined;
  const dropMode = m[5] ? (m[5].toLowerCase() === 'dh' ? ('high' as const) : ('low' as const)) : undefined;
  const dropCount = m[6] ? Number(m[6]) : undefined;
  const modifier = m[7] ? (m[7] === '-' ? -Number(m[8]) : Number(m[8])) : 0;
  if (keepMode && keepCount && keepCount > count) {
    throw new Error(`保留数量 ${keepCount} 不能大于骰子数量 ${count}`);
  }
  if (dropMode && dropCount && dropCount >= count) {
    throw new Error(`丢弃数量 ${dropCount} 必须小于骰子数量 ${count}`);
  }
  const space = safePow(sides, count);
  if (space > MAX_DICE_SPACE) {
    throw new Error(`结果空间过大（${count}d${sides} 超过 10^12 种），请减少骰子数量或面数`);
  }
  return {
    raw: expression.trim(),
    count,
    sides,
    modifier,
    ...(keepMode ? { keepMode, keepCount: keepCount ?? 1 } : {}),
    ...(dropMode ? { dropMode, dropCount: dropCount ?? 1 } : {}),
    explode: Boolean(m[9]),
    totalSpace: space,
  };
}

export function diceOutcomeSpace(expression: string): number {
  return parseDiceExpression(expression).totalSpace;
}

export function decodeDiceIndex(index: number, count: number, sides: number): number[] {
  const dice: number[] = [];
  let n = Math.max(0, Math.floor(index));
  for (let i = 0; i < count; i += 1) {
    dice.push((n % sides) + 1);
    n = Math.floor(n / sides);
  }
  return dice;
}

export function encodeDiceIndex(dice: number[], sides: number): number {
  let index = 0;
  let mul = 1;
  for (const d of dice) {
    index += (Math.min(sides, Math.max(1, Math.round(d))) - 1) * mul;
    mul *= sides;
  }
  return index;
}

function applyKeepDrop(spec: DiceExpressionSpec, dice: number[]): { kept: number[]; total: number } {
  const sorted = dice
    .map((value, i) => ({ value, i }))
    .sort((a, b) => b.value - a.value || a.i - b.i);
  let chosen = sorted;
  if (spec.keepMode && spec.keepCount) {
    chosen = spec.keepMode === 'high' ? sorted.slice(0, spec.keepCount) : sorted.slice(-spec.keepCount);
  } else if (spec.dropMode && spec.dropCount) {
    chosen = spec.dropMode === 'high' ? sorted.slice(spec.dropCount) : sorted.slice(0, sorted.length - spec.dropCount);
  }
  const kept = chosen.sort((a, b) => a.i - b.i).map((x) => x.value);
  const total = kept.reduce((s, v) => s + v, 0) + spec.modifier;
  return { kept, total };
}

export function diceRange(spec: DiceExpressionSpec): { min: number; max: number } {
  if (spec.explode) return { min: spec.count + spec.modifier, max: Number.POSITIVE_INFINITY };
  const count = spec.keepMode
    ? (spec.keepCount ?? 1)
    : spec.dropMode
      ? Math.max(0, spec.count - (spec.dropCount ?? 1))
      : spec.count;
  return { min: count * 1 + spec.modifier, max: count * spec.sides + spec.modifier };
}

export function rollDiceExpression(expression: string, seed: number, opts?: { parentSeed?: number }): DiceExpressionRoll {
  const spec = parseDiceExpression(expression);
  const rng = mulberry32((seed ^ 0x9e3779b9) >>> 0);
  const r = rng();
  const index = Math.min(spec.totalSpace - 1, Math.floor(r * spec.totalSpace));
  let dice = decodeDiceIndex(index, spec.count, spec.sides);
  if (spec.explode) {
    const extra: number[] = [];
    const tailRng = mulberry32((seed ^ 0x51ed270b) >>> 0);
    let guard = 0;
    let frontier = dice.filter((d) => d === spec.sides).length;
    while (frontier > 0 && guard < 20) {
      for (let i = 0; i < frontier && guard < 20; i += 1) {
        const next = 1 + Math.floor(tailRng() * spec.sides);
        extra.push(next);
        guard += 1;
      }
      frontier = extra.slice(-frontier).filter((d) => d === spec.sides).length;
    }
    dice = [...dice, ...extra];
  }
  const { kept, total } = applyKeepDrop(spec, dice);
  const range = diceRange(spec);
  return {
    expression: spec.raw,
    seed,
    dice,
    kept,
    modifier: spec.modifier,
    total,
    minTotal: range.min,
    maxTotal: Number.isFinite(range.max) ? range.max : Number.MAX_SAFE_INTEGER,
    totalSpace: spec.totalSpace,
    outcomeIndex: index,
    createdAt: new Date().toISOString(),
    ...(opts?.parentSeed !== undefined ? { parentSeed: opts.parentSeed } : {}),
  };
}

export function enumerateDiceOutcomes(
  expression: string,
  limit = 10000,
): { totalSpace: number; truncated: boolean; items: Array<{ index: number; dice: number[]; total: number; label: string }> } {
  const spec = parseDiceExpression(expression);
  const n = Math.min(spec.totalSpace, limit);
  const items: Array<{ index: number; dice: number[]; total: number; label: string }> = [];
  for (let i = 0; i < n; i += 1) {
    const dice = decodeDiceIndex(i, spec.count, spec.sides);
    const { total } = applyKeepDrop(spec, dice);
    items.push({
      index: i,
      dice,
      total,
      label: `第 ${i + 1} / ${spec.totalSpace.toLocaleString('en-US')} 面 · ${dice.join('+')}${spec.modifier ? (spec.modifier > 0 ? `+${spec.modifier}` : spec.modifier) : ''} = ${total}`,
    });
  }
  return { totalSpace: spec.totalSpace, truncated: spec.totalSpace > n, items };
}

function axis(key: string, label: string, labels: string[]): DiceAxis {
  return {
    key,
    label,
    facets: labels.map((l, i) => ({ id: `${key}${String(i + 1).padStart(2, '0')}`, label: l, weight: 1 })),
  };
}

export const UNIVERSE_DICE_AXES: DiceAxis[] = [
  axis('time', '时机', ['黎明前', '正午', '黄昏', '午夜', '雨夜', '雪霁', '雾起', '风止', '祭典夜', '落潮时', '灯尽时', '钟响三下']),
  axis('place', '地点', ['城门', '渡口', '旧宅', '长廊', '市集', '祠堂', '断桥', '酒肆', '密室', '高塔', '荒原', '地宫']),
  axis('who', '在场者', ['信使', '宿敌', '旧友', '债主', '师长', '同门', '陌生人', '叛徒', '孩童', '守夜人', '说书人', '戴面具的人']),
  axis('omen', '征兆', ['灯焰偏斜', '杯沿裂纹', '乌鸦三匝', '旧钟自鸣', '墨迹未干', '镜中迟影', '猫避火光', '纸页自翻', '逆风翻伞', '河水倒流', '香灰成线', '井底回声']),
  axis('item', '信物', ['半枚玉珏', '褪色婚书', '无字牌位', '断齿木梳', '铜钥匙', '一封未寄出的信', '染血袖扣', '缺角棋子', '旧船票', '半张地图', '铜镜', '空药瓶']),
  axis('turn', '变故', ['秘密提前泄露', '盟友临阵倒戈', '证物失窃', '旧案重启', '误会升级', '身份被揭穿', '天灾突至', '援兵抵达', '规则反噬', '记忆错位', '契约到期', '第三方入场']),
  axis('mood', '情绪暗流', ['隐忍', '猜忌', '愧疚', '执念', '怜悯', '羞耻', '侥幸', '嫉妒', '决绝', '怀旧', '惶恐', '释然']),
  axis('cost', '代价', ['失一诺', '断一臂', '散尽家财', '众叛亲离', '损十年寿', '失一城', '沦为棋子', '背负污名', '永失所爱', '被困此地', '记忆残缺', '再无退路']),
  axis('thread', '暗线', ['幕后主使现身', '预言应验一半', '旧神苏醒', '密诏流出', '商路断绝', '禁术反噬', '双生替身', '时间闭环', '第三方势力入局', '遗书系伪造', '失踪者归来', '门后另有世界']),
  axis('after', '余韵', ['余烬未冷', '潮声渐远', '铃声不止', '墨香犹在', '血腥未散', '檀香将尽', '铁锈味起', '雨停', '灯灭', '钟鸣', '鸦散', '雪落无声']),
];

export function universeDiceSpace(axes: DiceAxis[] = UNIVERSE_DICE_AXES): number {
  let space = 1;
  for (const a of axes) {
    space *= Math.max(1, a.facets.length);
    if (space > MAX_DICE_SPACE) {
      throw new Error('万象骰轴面总空间超过 10^12，请减少轴数或每轴面数');
    }
  }
  return space;
}

export function decodeUniverseIndex(index: number, axes: DiceAxis[] = UNIVERSE_DICE_AXES): DiceFacetHit[] {
  const space = universeDiceSpace(axes);
  let n = ((index % space) + space) % space;
  const h: DiceFacetHit[] = [];
  for (const a of axes) {
    const len = Math.max(1, a.facets.length);
    const f = a.facets[n % len]!;
    n = Math.floor(n / len);
    h.push({ axis: a.key, axisLabel: a.label, facetId: f.id, label: f.label });
  }
  return h;
}

export function encodeUniverseIndex(facets: DiceFacetHit[], axes: DiceAxis[] = UNIVERSE_DICE_AXES): number {
  let index = 0;
  let mul = 1;
  for (const a of axes) {
    const len = Math.max(1, a.facets.length);
    const hit = facets.find((f) => f.axis === a.key);
    const fi = hit ? Math.max(0, a.facets.findIndex((f) => f.id === hit.facetId)) : 0;
    index += fi * mul;
    mul *= len;
  }
  return index;
}

export function composeUniverseSentence(facets: DiceFacetHit[]): string {
  const get = (key: string) => facets.find((f) => f.axis === key)?.label ?? '';
  return `【${get('time')} · ${get('place')}】${get('who')}入场，征兆是「${get('omen')}」，手中攥着「${get('item')}」。变故陡生：${get('turn')}；暗流里翻涌着「${get('mood')}」，代价是「${get('cost')}」；而真正的暗线指向——${get('thread')}。余韵：${get('after')}。`;
}

export function rollUniverseDice(params: {
  seed: number;
  axes?: DiceAxis[];
  index?: number;
  parentSeed?: number;
}): UniverseDiceRoll & { parentSeed?: number } {
  const axes = params.axes && params.axes.length > 0 ? params.axes : UNIVERSE_DICE_AXES;
  const space = universeDiceSpace(axes);
  const rng = mulberry32((params.seed ^ 0x85ebca6b) >>> 0);
  const r = rng();
  const index =
    params.index !== undefined
      ? ((Math.floor(params.index) % space) + space) % space
      : Math.min(space - 1, Math.floor(r * space));
  const facets = decodeUniverseIndex(index, axes);
  return {
    expression: `1d${space}`,
    seed: params.seed,
    index,
    totalSpace: space,
    facets,
    sentence: composeUniverseSentence(facets),
    createdAt: new Date().toISOString(),
    ...(params.parentSeed !== undefined ? { parentSeed: params.parentSeed } : {}),
  };
}

export function formatDiceSpace(space: number): string {
  if (space >= 100_000_000) return `${(space / 100_000_000).toFixed(1).replace(/\.0$/, '')} 亿`;
  if (space >= 10_000) return `${(space / 10_000).toFixed(1).replace(/\.0$/, '')} 万`;
  return String(space);
}
