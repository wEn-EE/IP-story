import type {
  NarrativeEdge,
  NarrativeGraph,
  NarrativeNode,
  PersonaCard,
  Poi,
  ScreenplayAltScene,
  ScreenplayElement,
  ScreenplayIR,
  UID,
} from '@ip-hua/contracts';
import { createUid } from './uid-registry.js';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function inferTimeOfDay(label: string): string {
  if (/夜|更|子时|深夜|凌晨|黄昏|暮|晚/.test(label)) return '夜';
  if (/晨|早|晓|黎明/.test(label)) return '晨';
  return '日';
}

function inferIntExt(placeName: string, body: string): 'INT.' | 'EXT.' | 'INT./EXT.' {
  if (/山|海|江|河|码头|街|路|林|崖|园|桥|天门|瑶池/.test(placeName)) return 'EXT.';
  if (/殿|宫|洞|楼|铺|厅|室|房|阁|寺|观|书店/.test(placeName)) return 'INT.';
  if (/窗外|屋内|室内/.test(body)) return 'INT.';
  return 'INT./EXT.';
}

/** 将一段自然语言正文拆解为标准剧本元素（场景头 / 动作 / 角色 / 括号提示 / 台词） */
function parseProseBlockToElements(params: {
  text: string;
  sceneNumber: string;
  sceneHeading: string;
  sourceNodeUid?: UID;
  knownPersonaNames: string[];
}): ScreenplayElement[] {
  const elements: ScreenplayElement[] = [];
  let seq = 0;
  const push = (
    kind: ScreenplayElement['kind'],
    text: string,
    extra?: Partial<Pick<ScreenplayElement, 'characterName' | 'sceneNumber'>>,
  ) => {
    const clean = text.trim();
    if (!clean) return;
    seq += 1;
    elements.push({
      id: `sp_${params.sceneNumber}_${seq}`,
      kind,
      text: clean,
      sourceNodeUid: params.sourceNodeUid,
      ...extra,
    });
  };

  push('slug', params.sceneHeading, { sceneNumber: params.sceneNumber });

  const normalized = params.text.replace(/\r\n?/g, '\n');
  const lines = normalized
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  // Match Chinese/English speaker + quote patterns, e.g.:
  // 孙悟空大怒道：“……” | 沈知微：“……” | “……”顾砚舟冷笑道。
  const speakerBeforeRe =
    /^([\u4e00-\u9fa5A-Za-z·]{1,10})([^“”「」":：]{0,14}?)(?:道|说|叹|笑|喝|怒|问|答|启奏|唤|喊|低声|冷声)?[：:]\s*[“「"]([^”」"]+)[”」"]/;
  const pureQuoteRe = /^[“「"]([^”」"]+)[”」"](.*)$/;

  let lastSpeaker = '角色';

  for (const line of lines) {
    // Skip bracketed prose headers that duplicate scene heading
    if (/^【[^】]+】$/.test(line)) {
      push('beat', line.slice(1, -1));
      continue;
    }

    const mBefore = line.match(speakerBeforeRe);
    if (mBefore) {
      const rawSpeaker = mBefore[1].trim();
      const matchedKnown = params.knownPersonaNames.find((n) => rawSpeaker.includes(n) || n.includes(rawSpeaker));
      const speaker =
        matchedKnown ??
        (rawSpeaker.replace(/(?:大怒|微笑|冷笑|启奏|叹|喝|怒|问|答|说|道|听罢|闻言)+$/, '').trim() || rawSpeaker);
      lastSpeaker = speaker;
      const cue = mBefore[2].trim();
      const quote = mBefore[3].trim();
      const remainder = line.slice(mBefore[0].length).trim();

      push('character', speaker, { characterName: speaker });
      if (cue && cue.length <= 12) {
        push('paren', `（${cue.replace(/[，,。]$/, '')}）`, { characterName: speaker });
      }
      push('dialogue', quote, { characterName: speaker });
      if (remainder) {
        push('action', remainder);
      }
      continue;
    }

    // Inline quote inside a longer descriptive sentence: split action + dialogue cleanly
    const inlineQuoteMatch = line.match(/([^“「"]+?)[：:]\s*[“「"]([^”」"]+)[”」"](.*)/);
    if (inlineQuoteMatch) {
      const lead = inlineQuoteMatch[1].trim();
      const quote = inlineQuoteMatch[2].trim();
      const tail = inlineQuoteMatch[3].trim();
      const tailClause = lead.split(/[，,。；;！!]/).pop()?.trim() ?? lead;
      const extractedFromClause = tailClause.match(
        /([\u4e00-\u9fa5]{2,6}?)(?:大怒|微笑|冷笑|启奏|献计|叹|喝|怒|问|答|说|道|叫|喊)+$/,
      )?.[1];
      const cleanedExtracted = extractedFromClause?.replace(/^(?:顿时|忽然|连忙|遂|却|那|只见|见|听)/, '');
      const foundSpeaker =
        params.knownPersonaNames.find((n) => tailClause.includes(n)) ??
        (cleanedExtracted && cleanedExtracted.length >= 2 ? cleanedExtracted : undefined) ??
        params.knownPersonaNames.find((n) => lead.includes(n)) ??
        lastSpeaker;
      lastSpeaker = foundSpeaker;
      if (lead) push('action', lead);
      push('character', foundSpeaker, { characterName: foundSpeaker });
      push('dialogue', quote, { characterName: foundSpeaker });
      if (tail) push('action', tail);
      continue;
    }

    const mPure = line.match(pureQuoteRe);
    if (mPure) {
      const quote = mPure[1].trim();
      const after = mPure[2].trim();
      const speaker = params.knownPersonaNames.find((n) => after.includes(n)) ?? lastSpeaker;
      lastSpeaker = speaker;
      push('character', speaker, { characterName: speaker });
      push('dialogue', quote, { characterName: speaker });
      if (after) push('action', after);
      continue;
    }

    // Check if an action line introduces a character name for subsequent standalone quotes
    const mentioned = params.knownPersonaNames.find((n) => line.includes(n));
    if (mentioned) lastSpeaker = mentioned;
    push('action', line);
  }

  return elements;
}

/** §8 管线①：自然语言文笔 / 导入小说 → 标准剧本 ScreenplayIR */
export function proseToScreenplayIR(params: {
  workUid: UID;
  title: string;
  rawText: string;
  personas?: PersonaCard[];
}): ScreenplayIR {
  const knownNames = (params.personas ?? []).map((p) => p.deep.identity.name);
  const normalized = params.rawText.replace(/\r\n?/g, '\n').trim();
  const chapterSplitRe = /(?=^\s*(?:第[零一二三四五六七八九十百0-9]+[回章节幕]|Chapter\s+\d+|#{1,3}\s+))/gm;
  const rawChunks = normalized.split(chapterSplitRe).map((s) => s.trim()).filter(Boolean);
  const chunks = rawChunks.length > 0 ? rawChunks : [normalized];

  const allElements: ScreenplayElement[] = [];
  chunks.forEach((chunk, idx) => {
    const lines = chunk.split('\n');
    const firstLine = lines[0]?.trim() ?? `第 ${idx + 1} 场`;
    const isHeading = /^(?:第[零一二三四五六七八九十百0-9]+[回章节幕]|Chapter\s+\d+|#{1,3}\s+)/.test(firstLine);
    const headingTitle = isHeading ? firstLine.replace(/^#+\s*/, '') : `场景 ${idx + 1}`;
    const body = isHeading ? lines.slice(1).join('\n').trim() || firstLine : chunk;
    const slug = `${idx + 1}. ${inferIntExt(headingTitle, body)} ${headingTitle} - ${inferTimeOfDay(body)}`;
    const sceneEls = parseProseBlockToElements({
      text: body,
      sceneNumber: String(idx + 1),
      sceneHeading: slug,
      knownPersonaNames: knownNames,
    });
    allElements.push(...sceneEls);
    if (idx < chunks.length - 1) {
      allElements.push({
        id: `sp_trans_${idx + 1}`,
        kind: 'transition',
        text: '切至：',
      });
    }
  });

  const totalChars = allElements.reduce((s, e) => s + e.text.length, 0);
  return {
    uid: createUid('screenplay'),
    workUid: params.workUid,
    title: params.title,
    authorNote: '由创世新作 ScreenplayIR 管线从自然语言正文自动改编（支持 Fountain / FDX 导出）',
    elements: allElements,
    altScenes: [],
    estimatedPages: Math.max(1, Math.ceil(totalChars / 520)),
    generatedAt: new Date().toISOString(),
  };
}

/** §8 管线②：分支叙事树 → 标准剧本 ScreenplayIR（主线展开为场次，未选/假想分支输出为 ALT 场景） */
export function narrativeGraphToScreenplayIR(params: {
  workUid: UID;
  title: string;
  graph: NarrativeGraph;
  personas: PersonaCard[];
  pois: Poi[];
}): ScreenplayIR {
  const { workUid, title, graph, personas, pois } = params;
  const knownNames = personas.map((p) => p.deep.identity.name);
  const poiByUid = new Map(pois.map((p) => [p.uid, p]));
  const nodeByUid = new Map(graph.nodes.map((n) => [n.uid, n]));

  // Trace primary canonical path from entryNodeUid
  const mainNodes: NarrativeNode[] = [];
  const visited = new Set<UID>();
  let cursor = graph.entryNodeUid ?? graph.nodes[0]?.uid;
  while (cursor && !visited.has(cursor)) {
    const nd = nodeByUid.get(cursor);
    if (!nd) break;
    visited.add(cursor);
    mainNodes.push(nd);
    const out = graph.edges
      .filter((e) => e.from === cursor && !visited.has(e.to))
      .sort((a, b) => {
        const canonA = a.canonLevel === 'canonical' ? 1 : 0;
        const canonB = b.canonLevel === 'canonical' ? 1 : 0;
        if (canonA !== canonB) return canonB - canonA;
        return b.weight - a.weight;
      });
    cursor = out[0]?.to;
  }

  // Remaining canonical nodes ordered by discourseOrder
  for (const nd of [...graph.nodes].sort((a, b) => a.discourseOrder - b.discourseOrder)) {
    if (!visited.has(nd.uid) && nd.canonLevel === 'canonical') {
      visited.add(nd.uid);
      mainNodes.push(nd);
    }
  }

  const altNodes = graph.nodes.filter((n) => !visited.has(n.uid));

  const elements: ScreenplayElement[] = [];
  mainNodes.forEach((node, idx) => {
    const poi = node.locationUid ? poiByUid.get(node.locationUid) : undefined;
    const placeName = poi?.name ?? node.title;
    const slug = `${idx + 1}. ${inferIntExt(placeName, node.body)} ${placeName}（${node.title}） - ${inferTimeOfDay(node.storyTimeLabel)}`;
    const sceneEls = parseProseBlockToElements({
      text: node.body || node.summary || node.title,
      sceneNumber: String(idx + 1),
      sceneHeading: slug,
      sourceNodeUid: node.uid,
      knownPersonaNames: knownNames,
    });
    elements.push(...sceneEls);

    // Note outgoing interactive choices as Beat markers
    const outEdges = graph.edges.filter((e) => e.from === node.uid);
    if (outEdges.length > 1) {
      elements.push({
        id: `sp_beat_choices_${idx + 1}`,
        kind: 'beat',
        text: `【互动分岔点】可选分支：${outEdges.map((e, i) => `${i + 1}) ${e.label}`).join(' ｜ ')}`,
        sourceNodeUid: node.uid,
      });
    }

    if (idx < mainNodes.length - 1) {
      elements.push({
        id: `sp_tr_${idx + 1}`,
        kind: 'transition',
        text: '切至：',
        sourceNodeUid: node.uid,
      });
    }
  });

  const altScenes: ScreenplayAltScene[] = altNodes.map((node, idx) => {
    const poi = node.locationUid ? poiByUid.get(node.locationUid) : undefined;
    const placeName = poi?.name ?? node.title;
    const slug = `ALT-${idx + 1}. ${inferIntExt(placeName, node.body)} ${placeName}（分支：${node.title}） - ${inferTimeOfDay(node.storyTimeLabel)}`;
    return {
      branchLabel: `${node.title} [${node.canonLevel}]`,
      sourceNodeUid: node.uid,
      elements: parseProseBlockToElements({
        text: node.body || node.summary || node.title,
        sceneNumber: `ALT${idx + 1}`,
        sceneHeading: slug,
        sourceNodeUid: node.uid,
        knownPersonaNames: knownNames,
      }),
    };
  });

  const totalChars =
    elements.reduce((s, e) => s + e.text.length, 0) +
    altScenes.reduce((s, alt) => s + alt.elements.reduce((a, e) => a + e.text.length, 0), 0);

  return {
    uid: createUid('screenplay'),
    workUid,
    title,
    authorNote: `由叙事树（主线 ${mainNodes.length} 场 + 平行分支 ${altScenes.length} 场）自动编译`,
    elements,
    altScenes,
    estimatedPages: Math.max(1, Math.ceil(totalChars / 520)),
    generatedAt: new Date().toISOString(),
  };
}

/** 导出标准 Fountain (.fountain) 格式剧本 */
export function screenplayToFountain(ir: ScreenplayIR): string {
  const lines: string[] = [
    `Title: ${ir.title}`,
    `Credit: Written with 创世新作 (IP化) ScreenplayIR`,
    `Notes: ${ir.authorNote}`,
    `Draft date: ${ir.generatedAt.slice(0, 10)}`,
    '',
    '===',
    '',
  ];

  const emitElements = (els: ScreenplayElement[]) => {
    for (const el of els) {
      if (el.kind === 'slug') {
        lines.push('', `.${el.text}`, '');
      } else if (el.kind === 'action') {
        lines.push(el.text, '');
      } else if (el.kind === 'character') {
        lines.push(`@${el.text}`);
      } else if (el.kind === 'paren') {
        lines.push(el.text.startsWith('(') || el.text.startsWith('（') ? el.text : `(${el.text})`);
      } else if (el.kind === 'dialogue') {
        lines.push(el.text, '');
      } else if (el.kind === 'transition') {
        lines.push(`> ${el.text}`, '');
      } else if (el.kind === 'beat') {
        lines.push(`[[ ${el.text} ]]`, '');
      }
    }
  };

  emitElements(ir.elements);

  if (ir.altScenes.length > 0) {
    lines.push('', '# === 平行分支备选场次 (ALT SCENES) ===', '');
    for (const alt of ir.altScenes) {
      lines.push(`/* ALT BRANCH: ${alt.branchLabel} */`);
      emitElements(alt.elements);
    }
  }

  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
}

/** 导出标准 Final Draft (.fdx) XML 格式剧本 */
export function screenplayToFdxXml(ir: ScreenplayIR): string {
  const typeMap: Record<ScreenplayElement['kind'], string> = {
    slug: 'Scene Heading',
    action: 'Action',
    character: 'Character',
    paren: 'Parenthetical',
    dialogue: 'Dialogue',
    transition: 'Transition',
    beat: 'General',
  };

  const allEls: ScreenplayElement[] = [
    ...ir.elements,
    ...ir.altScenes.flatMap((alt) => [
      { id: `alt_hdr_${alt.sourceNodeUid}`, kind: 'beat' as const, text: `=== ALT 分支：${alt.branchLabel} ===` },
      ...alt.elements,
    ]),
  ];

  const paragraphs = allEls
    .map(
      (el) =>
        `    <Paragraph Type="${typeMap[el.kind]}">\n      <Text>${escapeXml(el.text)}</Text>\n    </Paragraph>`,
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8" standalone="no" ?>
<FinalDraft DocumentType="Script" Template="No" Version="5">
  <TitlePage>
    <Content>
      <Paragraph Alignment="Center" Type="General"><Text>${escapeXml(ir.title)}</Text></Paragraph>
      <Paragraph Alignment="Center" Type="General"><Text>${escapeXml(ir.authorNote)}</Text></Paragraph>
    </Content>
  </TitlePage>
  <Content>
${paragraphs}
  </Content>
</FinalDraft>
`;
}

/** §8 管线③：Fountain 标准剧本 → 解析回 ScreenplayIR */
export function parseFountainToScreenplayIR(
  fountainText: string,
  workUid: UID,
  fallbackTitle = '导入剧本',
): ScreenplayIR {
  const lines = fountainText.replace(/\r\n?/g, '\n').split('\n');
  let title = fallbackTitle;
  const elements: ScreenplayElement[] = [];
  let seq = 0;
  let expectingDialogue = false;

  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line === '===' || line.startsWith('/*')) {
      expectingDialogue = false;
      continue;
    }
    if (/^Title:\s*/i.test(line)) {
      title = line.replace(/^Title:\s*/i, '').trim() || fallbackTitle;
      continue;
    }
    if (/^(?:Credit|Author|Notes|Draft date|Source):/i.test(line)) continue;
    if (line.startsWith('#')) continue;

    seq += 1;
    if (line.startsWith('.') || /^(?:INT\.|EXT\.|INT\.\/EXT\.|内景|外景)/i.test(line)) {
      expectingDialogue = false;
      elements.push({ id: `fp_${seq}`, kind: 'slug', text: line.replace(/^\./, '').trim() });
    } else if (line.startsWith('>')) {
      expectingDialogue = false;
      elements.push({ id: `fp_${seq}`, kind: 'transition', text: line.replace(/^>\s*/, '').trim() });
    } else if (line.startsWith('[[') && line.endsWith(']]')) {
      expectingDialogue = false;
      elements.push({ id: `fp_${seq}`, kind: 'beat', text: line.slice(2, -2).trim() });
    } else if (line.startsWith('@') || (/^[A-Z0-9_\s]{2,24}$/.test(line) && !expectingDialogue)) {
      expectingDialogue = true;
      const charName = line.replace(/^@/, '').trim();
      elements.push({ id: `fp_${seq}`, kind: 'character', text: charName, characterName: charName });
    } else if (expectingDialogue && (line.startsWith('(') || line.startsWith('（'))) {
      elements.push({ id: `fp_${seq}`, kind: 'paren', text: line });
    } else if (expectingDialogue) {
      elements.push({ id: `fp_${seq}`, kind: 'dialogue', text: line });
    } else {
      elements.push({ id: `fp_${seq}`, kind: 'action', text: line });
    }
  }

  const totalChars = elements.reduce((s, e) => s + e.text.length, 0);
  return {
    uid: createUid('screenplay'),
    workUid,
    title,
    authorNote: '从 Fountain 标准剧本导入解析',
    elements,
    altScenes: [],
    estimatedPages: Math.max(1, Math.ceil(totalChars / 520)),
    generatedAt: new Date().toISOString(),
  };
}

/** §8 管线③ 闭环：ScreenplayIR → 反立分支叙事树（场=节点，ALT 分支=假想节点） */
export function screenplayIRToNarrativeGraph(ir: ScreenplayIR, workUid: UID): NarrativeGraph {
  const scenes: Array<{ heading: string; lines: string[]; isAlt?: boolean }> = [];
  let current: { heading: string; lines: string[] } | null = null;

  for (const el of ir.elements) {
    if (el.kind === 'slug') {
      if (current) scenes.push(current);
      current = { heading: el.text, lines: [] };
    } else {
      if (!current) current = { heading: `${ir.title} · 第 1 场`, lines: [] };
      if (el.kind === 'character') current.lines.push(`${el.text}：`);
      else if (el.kind === 'dialogue') {
        const last = current.lines[current.lines.length - 1];
        if (last && last.endsWith('：')) {
          current.lines[current.lines.length - 1] = `${last}“${el.text}”`;
        } else {
          current.lines.push(`“${el.text}”`);
        }
      } else {
        current.lines.push(el.text);
      }
    }
  }
  if (current) scenes.push(current);

  const nodes: NarrativeNode[] = [];
  const edges: NarrativeEdge[] = [];

  scenes.forEach((sc, idx) => {
    const uid = createUid('node');
    const body = sc.lines.join('\n');
    nodes.push({
      uid,
      work: workUid,
      title: sc.heading.slice(0, 28),
      kind: idx === scenes.length - 1 ? 'ending' : 'real',
      format: 'screenplay',
      canonLevel: 'canonical',
      summary: body.slice(0, 64),
      body,
      participantUids: [],
      loreUids: [],
      storyTimeLabel: `第 ${idx + 1} 场`,
      storyTimestamp: idx + 1,
      discourseOrder: idx,
      position: { x: 80 + idx * 290, y: 140 },
      tags: ['标准剧本导入'],
    });
    if (idx > 0) {
      edges.push({
        uid: createUid('edge'),
        from: nodes[idx - 1].uid,
        to: uid,
        label: `切至第 ${idx + 1} 场`,
        weight: 1.5,
        canonLevel: 'canonical',
      });
    }
  });

  return {
    uid: createUid('node', `${workUid}:from-screenplay`),
    work: workUid,
    depthMode: 'deep',
    entryNodeUid: nodes[0]?.uid,
    nodes,
    edges,
  };
}
