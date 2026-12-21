import { Compiler } from 'inkjs/compiler/Compiler';
import type { NarrativeGraph, NarrativeNode, UID } from '@ip-hua/contracts';
import { createUid } from '@ip-hua/core';

export interface RuntimeChoice {
  index: number;
  label: string;
  targetNodeUid?: UID;
}

export interface RuntimeStepResult {
  text: string;
  choices: RuntimeChoice[];
  canContinue: boolean;
  ended: boolean;
  currentNodeUid?: UID;
}

/**
 * NarrativeGraph -> Ink 源代码编译 + inkjs 运行时封装（§7.1 叙事运行时胶囊）
 */
export function compileNarrativeGraphToInkSource(graph: NarrativeGraph): string {
  const idMap = new Map<UID, string>();
  graph.nodes.forEach((n, idx) => idMap.set(n.uid, `node_${idx}`));

  const entryUid = graph.entryNodeUid ?? graph.nodes[0]?.uid;
  const entryKnot = entryUid ? idMap.get(entryUid) : 'node_0';

  const lines: string[] = [];
  if (entryKnot) lines.push(`-> ${entryKnot}`, '');

  for (const node of graph.nodes) {
    const knot = idMap.get(node.uid)!;
    lines.push(`=== ${knot} ===`);
    lines.push(`【${node.title}】`);
    const safeBody = (node.body || node.summary || '（待补充正文）')
      .split(/\r?\n/)
      .map((l) => l.replace(/^[+*->#]/, '· '))
      .join('\n');
    lines.push(safeBody);

    const outEdges = graph.edges.filter((e) => e.from === node.uid && idMap.has(e.to));
    if (outEdges.length === 0) {
      lines.push('-> END');
    } else {
      for (const edge of outEdges) {
        const targetKnot = idMap.get(edge.to)!;
        lines.push(`+ [${edge.label.replace(/[\[\]]/g, '')}] -> ${targetKnot}`);
      }
    }
    lines.push('');
  }
  return lines.join('\n');
}

export class InkNarrativeRuntime {
  private story: ReturnType<Compiler['Compile']>;

  constructor(graph: NarrativeGraph) {
    const inkSource = compileNarrativeGraphToInkSource(graph);
    const compiler = new Compiler(inkSource);
    this.story = compiler.Compile();
  }

  step(): RuntimeStepResult {
    const chunks: string[] = [];
    while (this.story.canContinue) {
      const line = this.story.Continue();
      if (line) chunks.push(line.trim());
    }
    const choices: RuntimeChoice[] = this.story.currentChoices.map((c) => ({
      index: c.index,
      label: c.text,
    }));
    return {
      text: chunks.join('\n\n'),
      choices,
      canContinue: this.story.canContinue,
      ended: !this.story.canContinue && choices.length === 0,
    };
  }

  choose(choiceIndex: number): RuntimeStepResult {
    this.story.ChooseChoiceIndex(choiceIndex);
    return this.step();
  }

  saveJson(): string {
    return this.story.state.ToJson();
  }

  loadJson(stateJson: string): void {
    this.story.state.LoadJson(stateJson);
  }
}

/**
 * Fountain 标准剧本格式双向导入/导出（§6.1 验收：Fountain 导入导出）
 */
export function exportNarrativeToFountain(workTitle: string, graph: NarrativeGraph): string {
  const out: string[] = [
    `Title: ${workTitle}`,
    `Credit: Created with 创世新作 (IP化)`,
    `Draft date: ${new Date().toISOString().slice(0, 10)}`,
    '',
  ];
  for (const node of graph.nodes) {
    out.push(`INT. ${node.title} - ${node.storyTimeLabel}`);
    out.push('');
    if (node.summary) {
      out.push(`= ${node.summary}`);
      out.push('');
    }
    out.push(node.body || '（场景动作待补）');
    out.push('');
    const edges = graph.edges.filter((e) => e.from === node.uid);
    if (edges.length > 0) {
      out.push(`/* 分支去向: ${edges.map((e) => e.label).join(' | ')} */`);
      out.push('');
    }
  }
  return out.join('\n');
}

export function importFountainToNarrativeGraph(workUid: UID, fountainText: string): NarrativeGraph {
  const lines = fountainText.split(/\r?\n/);
  const nodes: NarrativeNode[] = [];
  let currentTitle = '开场场景';
  let currentTime = '日';
  let buffer: string[] = [];

  const flush = () => {
    const body = buffer.join('\n').trim();
    if (!body && nodes.length === 0) return;
    const idx = nodes.length;
    nodes.push({
      uid: createUid('node'),
      work: workUid,
      title: currentTitle,
      kind: 'real',
      format: 'screenplay',
      canonLevel: 'canonical',
      summary: body.split('\n')[0]?.slice(0, 40) || currentTitle,
      body,
      participantUids: [],
      loreUids: [],
      storyTimeLabel: currentTime,
      storyTimestamp: idx + 1,
      discourseOrder: idx,
      position: { x: 100 + idx * 300, y: 160 },
      tags: ['Fountain导入'],
    });
    buffer = [];
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (/^(Title|Credit|Author|Draft date):/i.test(trimmed)) continue;
    const headingMatch = trimmed.match(/^(?:INT\.|EXT\.|INT\/EXT\.|EST\.)\s*(.+)$/i);
    if (headingMatch) {
      flush();
      const parts = headingMatch[1].split(/\s+-\s+/);
      currentTitle = parts[0].trim();
      currentTime = parts[1]?.trim() || '未知时段';
      continue;
    }
    buffer.push(line);
  }
  flush();

  if (nodes.length > 0) {
    nodes[nodes.length - 1].kind = 'ending';
  }

  const edges = nodes.slice(0, -1).map((n, i) => ({
    uid: createUid('edge'),
    from: n.uid,
    to: nodes[i + 1].uid,
    label: '下一场',
    weight: 1,
    canonLevel: 'canonical' as const,
  }));

  return {
    uid: createUid('node'),
    work: workUid,
    depthMode: 'normal',
    entryNodeUid: nodes[0]?.uid,
    nodes,
    edges,
  };
}
