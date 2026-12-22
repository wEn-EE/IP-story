/**
 * 确定性程序性 AI 味扫描器（D56 / §15 / 学 dsh-novel-studio：零模型调用，命中带行号与改写建议）
 */

export type AiFlavorCategory =
  | 'transition_filler'   // 过渡套话与总结腔
  | 'translationese'      // 翻译腔/机翻结构
  | 'abstract_emotion'    // 空泛情绪形容词堆砌
  | 'sensory_cliche'      // 高频网文/AI 感官套句
  | 'template_framing';   // AI 典型总分总/排比句式

export interface AiFlavorHit {
  line: number;
  column: number;
  matched: string;
  category: AiFlavorCategory;
  severity: 'low' | 'medium' | 'high';
  suggestion: string;
}

export interface PlatformBaselineReport {
  baselineId: string;
  baselineName: string;
  alignmentScore: number; // 0-100
  notes: string[];
}

export interface AiFlavorScanReport {
  zeroModelCall: true;
  score: number; // 0 = 极自然, 100 = 浓重 AI 味
  grade: 'clean' | 'mild' | 'noticeable' | 'heavy';
  totalChars: number;
  sentenceCount: number;
  avgSentenceLength: number;
  sentenceLengthStdDev: number;
  hits: AiFlavorHit[];
  categoryCounts: Record<AiFlavorCategory, number>;
  baseline: PlatformBaselineReport;
}

interface LexiconRule {
  phrase: string;
  category: AiFlavorCategory;
  severity: 'low' | 'medium' | 'high';
  suggestion: string;
}

const AI_FLAVOR_LEXICON: LexiconRule[] = [
  // 1. transition_filler (过渡套话与总结腔)
  { phrase: '总而言之', category: 'transition_filler', severity: 'high', suggestion: '删去总结连接词，用动作或意象自然收束' },
  { phrase: '综上所述', category: 'transition_filler', severity: 'high', suggestion: '论文腔明显，改为人物内心或具体细节收尾' },
  { phrase: '值得注意的是', category: 'transition_filler', severity: 'high', suggestion: '直接呈现需要被注意的细节，避免旁白说教' },
  { phrase: '显而易见', category: 'transition_filler', severity: 'medium', suggestion: '用场景证据让读者自行察觉' },
  { phrase: '毫无疑问', category: 'transition_filler', severity: 'medium', suggestion: '删去断言词，改用具体反应体现笃定' },
  { phrase: '与此同时', category: 'transition_filler', severity: 'low', suggestion: '高频切换词，可用空行或感官锚点自然切镜' },
  { phrase: '不仅如此', category: 'transition_filler', severity: 'medium', suggestion: '减少递进连接词，直接叠加下一动作' },
  { phrase: '换句话说', category: 'transition_filler', severity: 'medium', suggestion: '删掉重复解释，挑更锋利的那一句保留' },
  { phrase: '事实上', category: 'transition_filler', severity: 'low', suggestion: '叙事中常多余，可直接陈述事实' },
  { phrase: '某种意义上', category: 'transition_filler', severity: 'high', suggestion: '模糊化套词，改写为具体的心理判断' },
  { phrase: '归根结底', category: 'transition_filler', severity: 'medium', suggestion: '议论文连接词，改为人物自白或具象比喻' },
  { phrase: '不可否认', category: 'transition_filler', severity: 'medium', suggestion: '改为具体承认的细节动作' },
  { phrase: '毋庸置疑', category: 'transition_filler', severity: 'high', suggestion: '书面断言过重，降低说教感' },
  { phrase: '然而，命运', category: 'transition_filler', severity: 'high', suggestion: 'AI 高频转折模板，改为具体变故的发生' },
  { phrase: '就这样，一切', category: 'transition_filler', severity: 'medium', suggestion: '压缩概括，落到当下瞬间' },

  // 2. translationese (翻译腔/机翻结构)
  { phrase: '空气中弥漫着', category: 'translationese', severity: 'high', suggestion: 'AI 第一高频开场，改为具体气味来源或体感' },
  { phrase: '一股难以言喻的', category: 'translationese', severity: 'high', suggestion: '“难以言喻”等于偷懒，用生理反应替代' },
  { phrase: '不由自主地', category: 'translationese', severity: 'medium', suggestion: '删掉修饰副词，直接写肌肉/眼神反应' },
  { phrase: '在某种程度上', category: 'translationese', severity: 'high', suggestion: '典型英文 to some extent 翻译腔' },
  { phrase: '深吸了一口气', category: 'translationese', severity: 'medium', suggestion: '高频套动作，可换更贴合性格的微动作' },
  { phrase: '眼神中闪过一丝', category: 'translationese', severity: 'high', suggestion: 'AI 最常复用的微表情句式，改写眼神落点' },
  { phrase: '嘴角勾起一抹', category: 'translationese', severity: 'high', suggestion: '高频模板微表情，改为具体神态变化' },
  { phrase: '仿佛时间静止了', category: 'translationese', severity: 'high', suggestion: '用听觉/光影停顿表现凝固感' },
  { phrase: '一种莫名的', category: 'translationese', severity: 'medium', suggestion: '具象化这种感受的来源' },
  { phrase: '这不仅仅是一场', category: 'translationese', severity: 'high', suggestion: '典型 "This is not just..." 排比模板' },
  { phrase: '而是一场关于', category: 'translationese', severity: 'high', suggestion: '删去宏大升华，回到当下处境' },
  { phrase: '在那一刻，她明白了', category: 'translationese', severity: 'medium', suggestion: '不要替读者总结“她明白了”，展示她的决定' },
  { phrase: '在那一刻，他明白了', category: 'translationese', severity: 'medium', suggestion: '不要替读者总结“他明白了”，展示他的决定' },
  { phrase: '心脏漏跳了一拍', category: 'translationese', severity: 'medium', suggestion: '常见恋爱套句，尝试更独特的生理描写' },

  // 3. abstract_emotion (空泛情绪词堆砌)
  { phrase: '复杂的情绪', category: 'abstract_emotion', severity: 'high', suggestion: '把“复杂”拆成两种具体冲突的念头' },
  { phrase: '五味杂陈', category: 'abstract_emotion', severity: 'medium', suggestion: '成语概括过快，给出具体触发记忆' },
  { phrase: '心中涌起一阵', category: 'abstract_emotion', severity: 'medium', suggestion: '改为身体感受或行为停顿' },
  { phrase: '内心波涛汹涌', category: 'abstract_emotion', severity: 'high', suggestion: '抽象夸张，改为克制的外部细节反衬' },
  { phrase: '带着几分神秘', category: 'abstract_emotion', severity: 'medium', suggestion: '不要直接说“神秘”，写出令人疑惑的违和处' },
  { phrase: '充满着未知与挑战', category: 'abstract_emotion', severity: 'high', suggestion: '公文/宣传腔，删除并具体化眼前的危险' },
  { phrase: '交织着痛苦与希望', category: 'abstract_emotion', severity: 'high', suggestion: 'AI 典型二元对立升华句' },
  { phrase: '深深地叹了口气', category: 'abstract_emotion', severity: 'low', suggestion: '注意单章出现频次，避免重复' },
  { phrase: '前所未有的', category: 'abstract_emotion', severity: 'medium', suggestion: '弱化夸张词，用过往对比体现反常' },

  // 4. sensory_cliche (高频感官套话)
  { phrase: '阳光透过窗户洒在', category: 'sensory_cliche', severity: 'high', suggestion: '高频开篇模板，换更具时代感的光影细节' },
  { phrase: '细雨如丝', category: 'sensory_cliche', severity: 'medium', suggestion: '改为雨点打在具体物件上的声响或触感' },
  { phrase: '如同一把利刃', category: 'sensory_cliche', severity: 'medium', suggestion: '换用契合人物职业/背景的比喻' },
  { phrase: '宛如置身于', category: 'sensory_cliche', severity: 'medium', suggestion: '直接写感官压迫感，少用“宛如”' },
  { phrase: '夜色如墨', category: 'sensory_cliche', severity: 'low', suggestion: '传统套句，可用灯光/招牌/倒影勾勒夜色' },
  { phrase: '死一般的寂静', category: 'sensory_cliche', severity: 'medium', suggestion: '用极细微的背景声反衬安静（如钟摆、冰箱嗡鸣）' },
  { phrase: '瞳孔微微一缩', category: 'sensory_cliche', severity: 'medium', suggestion: '网文/AI 极高频反应，换更贴合角色的动作' },
  { phrase: '指节微微泛白', category: 'sensory_cliche', severity: 'medium', suggestion: '高频紧张描写，一章内勿多次复用' },

  // 5. template_framing (AI 典型升华/结尾模板)
  { phrase: '这只是一个开始', category: 'template_framing', severity: 'high', suggestion: 'AI 章节收尾头号套话，改为具体悬念钩子' },
  { phrase: '真正的风暴才刚刚开始', category: 'template_framing', severity: 'high', suggestion: '删去预告腔，用一条突发信息/敲门声作结' },
  { phrase: '命运的齿轮开始转动', category: 'template_framing', severity: 'high', suggestion: '极重 AI/营销号套话，强烈建议重写' },
  { phrase: '谁也不知道未来会怎样', category: 'template_framing', severity: 'high', suggestion: '空洞结尾，落回角色下一步行动' },
  { phrase: '既是一次考验，也是一次机遇', category: 'template_framing', severity: 'high', suggestion: '典型排比公文腔' },
  { phrase: '在光与影的交错中', category: 'template_framing', severity: 'high', suggestion: '虚浮意象堆砌，改写具体空间位置' },
  { phrase: '时间仿佛在这一刻', category: 'template_framing', severity: 'high', suggestion: '降频使用，改写具体瞬间动作' },
];

const SEVERITY_WEIGHT = { low: 4, medium: 8, high: 14 };

export function scanAiFlavor(
  text: string,
  baselineId: 'female-modern-premium' | 'male-fast-paced' | 'mystery-script' | 'tavern-rp' = 'female-modern-premium',
): AiFlavorScanReport {
  const lines = text.split(/\r?\n/);
  const hits: AiFlavorHit[] = [];
  const categoryCounts: Record<AiFlavorCategory, number> = {
    transition_filler: 0,
    translationese: 0,
    abstract_emotion: 0,
    sensory_cliche: 0,
    template_framing: 0,
  };

  for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
    const lineText = lines[lineIdx];
    for (const rule of AI_FLAVOR_LEXICON) {
      let pos = 0;
      while (pos < lineText.length) {
        const found = lineText.indexOf(rule.phrase, pos);
        if (found === -1) break;
        hits.push({
          line: lineIdx + 1,
          column: found + 1,
          matched: rule.phrase,
          category: rule.category,
          severity: rule.severity,
          suggestion: rule.suggestion,
        });
        categoryCounts[rule.category] += 1;
        pos = found + rule.phrase.length;
      }
    }
  }

  // Sentence rhythm / variance analysis (AI text tends to have overly uniform sentence lengths)
  const sentences = text
    .split(/[。！？!?…\n]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 2);
  const totalChars = text.replace(/\s+/g, '').length;
  const lengths = sentences.map((s) => s.length);
  const avgSentenceLength =
    lengths.length > 0 ? Number((lengths.reduce((a, b) => a + b, 0) / lengths.length).toFixed(1)) : 0;
  const variance =
    lengths.length > 1
      ? lengths.reduce((acc, l) => acc + (l - avgSentenceLength) ** 2, 0) / lengths.length
      : 0;
  const sentenceLengthStdDev = Number(Math.sqrt(variance).toFixed(1));

  // Compute score 0-100
  const rawHitPenalty = hits.reduce((sum, h) => sum + SEVERITY_WEIGHT[h.severity], 0);
  const densityFactor = totalChars > 0 ? (rawHitPenalty / Math.max(200, totalChars)) * 450 : 0;
  const uniformityPenalty = sentences.length >= 5 && sentenceLengthStdDev < 4.5 ? 12 : 0;
  const score = Math.min(100, Math.round(densityFactor + uniformityPenalty));

  const grade: AiFlavorScanReport['grade'] =
    score < 15 ? 'clean' : score < 35 ? 'mild' : score < 65 ? 'noticeable' : 'heavy';

  const baseline = evaluatePlatformBaseline(text, avgSentenceLength, sentenceLengthStdDev, score, baselineId);

  return {
    zeroModelCall: true,
    score,
    grade,
    totalChars,
    sentenceCount: sentences.length,
    avgSentenceLength,
    sentenceLengthStdDev,
    hits,
    categoryCounts,
    baseline,
  };
}

function evaluatePlatformBaseline(
  text: string,
  avgLen: number,
  stdDev: number,
  aiScore: number,
  baselineId: 'female-modern-premium' | 'male-fast-paced' | 'mystery-script' | 'tavern-rp',
): PlatformBaselineReport {
  const quoteCount = (text.match(/[“”「」"]/g) ?? []).length / 2;
  const notes: string[] = [];
  let alignment = 90 - Math.round(aiScore * 0.45);

  const names = {
    'female-modern-premium': '女频·现代·本格·精品基线',
    'male-fast-paced': '男频·强节奏爽感基线',
    'mystery-script': '剧本杀/互动剧舞台基线',
    'tavern-rp': '酒馆 AI 沉浸对话基线',
  };

  if (baselineId === 'female-modern-premium') {
    if (stdDev >= 5) notes.push('长短句错落感良好，具备纸感呼吸节奏');
    else notes.push('句长偏均匀，建议穿插极短句制造情绪留白');
    if (quoteCount >= 1) notes.push('包含有效台词交锋');
  } else if (baselineId === 'male-fast-paced') {
    if (avgLen <= 26) notes.push('短句干脆，节奏推进明快');
    else {
      alignment -= 8;
      notes.push('平均句长偏长，男频节奏建议拆短句、前置钩子');
    }
  } else if (baselineId === 'mystery-script') {
    if (quoteCount >= 2) notes.push('台词驱动密度达标');
    else {
      alignment -= 10;
      notes.push('建议增加对白与线索触发点');
    }
  } else {
    if (quoteCount >= 1) notes.push('符合角色扮演交互语境');
  }

  return {
    baselineId,
    baselineName: names[baselineId],
    alignmentScore: Math.max(0, Math.min(100, alignment)),
    notes,
  };
}

/** 零 Token 程序性一键去 AI 味改写器（针对高频翻译腔/模板套话做无损替换或清理） */
const PROCEDURAL_DE_AI_REPLACEMENTS: Array<[RegExp, string]> = [
  [/空气中弥漫着([^，。！？\n]{1,12})的(气息|气氛|味道)/g, '屋里浮着一层$1的味儿'],
  [/嘴角勾起一抹([^，。！？\n]{0,6})冷笑/g, '唇角微微一压，笑意未达眼底'],
  [/嘴角勾起一抹([^，。！？\n]{0,6})笑/g, '唇边轻轻一挑'],
  [/眼神中闪过一丝([^，。！？\n]{1,8})/g, '目光微微一顿，掠过几分$1'],
  [/总而言之[，,]?/g, ''],
  [/综上所述[，,]?/g, ''],
  [/值得注意的是[，,]?/g, ''],
  [/毫无疑问[，,]?/g, ''],
  [/显而易见[，,]?/g, ''],
  [/不由自主地/g, '下意识'],
  [/在某种程度上[，,]?/g, '说到底，'],
  [/某种意义上[，,]?/g, ''],
  [/一股难以言喻的/g, '一阵说不清道不明的'],
  [/内心波涛汹涌/g, '胸口像压了一块沉石'],
  [/这只是一个开始/g, '后面还有更麻烦的账等着算'],
  [/命运的齿轮开始转动/g, '这一步踏出去，谁也回不了头'],
  [/真正的风暴才刚刚开始/g, '窗外的雨势，这才真正大了起来'],
];

export function scrubAiFlavorProcedural(text: string): {
  cleanedText: string;
  replacementsApplied: number;
  beforeScore: number;
  afterScore: number;
} {
  const beforeScore = scanAiFlavor(text).score;
  let next = text;
  let replacementsApplied = 0;
  for (const [re, rep] of PROCEDURAL_DE_AI_REPLACEMENTS) {
    const matches = next.match(re);
    if (matches) {
      replacementsApplied += matches.length;
      next = next.replace(re, rep);
    }
  }
  const afterScore = scanAiFlavor(next).score;
  return { cleanedText: next, replacementsApplied, beforeScore, afterScore };
}
