import type { DualTimelineEvent, LoreEntry, NarrativeGraph, PersonaCard, UID } from '@ip-hua/contracts';
import { contentHash, createUid } from './uid-registry.js';

export interface BoundSummary {
  uid: UID;
  targetUid: UID;
  targetType: 'persona' | 'lore' | 'narrative' | 'timeline';
  sourceHash: string;
  summary: string;
  keyPoints: string[];
  stale: boolean;
  generatedAt: string;
}

/**
 * 版本绑定总结概括引擎（§6.1：与对象内容 hash 绑定，源对象编辑后自动标记失效 stale=true）
 */
export class SummaryEngine {
  private cache = new Map<UID, BoundSummary>();

  summarizePersona(persona: PersonaCard): BoundSummary {
    const hash = contentHash(persona);
    const existing = this.cache.get(persona.uid);
    if (existing && existing.sourceHash === hash) return { ...existing, stale: false };

    const tags = persona.expressive.archetypeTags.slice(0, 4).join(' / ') || '未贴标';
    const summary = `${persona.deep.identity.name}（${persona.deep.identity.role}，${persona.deep.identity.occupation || '身份待定'}）：核心动机为「${persona.deep.motivation || '待补充'}」，情绪当前处于 ${persona.deep.emotion.current}（怒意 ${persona.expressive.sliders.anger ?? 0}/20），风格标签：${tags}。`;
    const keyPoints = [
      persona.expressive.mbti ? `MBTI: ${persona.expressive.mbti}` : '',
      persona.expressive.zodiac ? `星座: ${persona.expressive.zodiac}` : '',
      persona.deep.trauma ? `创伤: ${persona.deep.trauma.slice(0, 28)}` : '',
      `大五: O${persona.deep.bigFive.O}/C${persona.deep.bigFive.C}/E${persona.deep.bigFive.E}/A${persona.deep.bigFive.A}/N${persona.deep.bigFive.N}`,
    ].filter(Boolean);

    const bound: BoundSummary = {
      uid: createUid('summary'),
      targetUid: persona.uid,
      targetType: 'persona',
      sourceHash: hash,
      summary,
      keyPoints,
      stale: false,
      generatedAt: new Date().toISOString(),
    };
    this.cache.set(persona.uid, bound);
    return bound;
  }

  summarizeLore(entries: LoreEntry[], workUid: UID): BoundSummary {
    const hash = contentHash(entries);
    const existing = this.cache.get(workUid);
    if (existing && existing.sourceHash === hash && existing.targetType === 'lore') {
      return { ...existing, stale: false };
    }
    const active = entries.filter((e) => e.enabled);
    const summary = `共收录 ${entries.length} 条设定（启用 ${active.length} 条），覆盖 ${new Set(entries.map((e) => e.category)).size} 个类别，触发关键词 ${entries.reduce((s, e) => s + e.keys.length, 0)} 个。`;
    const bound: BoundSummary = {
      uid: createUid('summary'),
      targetUid: workUid,
      targetType: 'lore',
      sourceHash: hash,
      summary,
      keyPoints: active.slice(0, 5).map((e) => `${e.title}（${e.keys.slice(0, 3).join('/')}）`),
      stale: false,
      generatedAt: new Date().toISOString(),
    };
    this.cache.set(workUid, bound);
    return bound;
  }

  summarizeNarrative(graph: NarrativeGraph): BoundSummary {
    const hash = contentHash(graph);
    const existing = this.cache.get(graph.uid);
    if (existing && existing.sourceHash === hash) return { ...existing, stale: false };

    const realCount = graph.nodes.filter((n) => n.kind === 'real').length;
    const virtualCount = graph.nodes.filter((n) => n.kind === 'virtual').length;
    const snapCount = graph.nodes.filter((n) => n.kind === 'snapshot').length;
    const summary = `叙事树含 ${graph.nodes.length} 个节点（实在 ${realCount} / 虚拟 ${virtualCount} / 快照 ${snapCount}）、${graph.edges.length} 条分支连线。`;
    const bound: BoundSummary = {
      uid: createUid('summary'),
      targetUid: graph.uid,
      targetType: 'narrative',
      sourceHash: hash,
      summary,
      keyPoints: graph.nodes.slice(0, 5).map((n) => `${n.title} [${n.canonLevel}]`),
      stale: false,
      generatedAt: new Date().toISOString(),
    };
    this.cache.set(graph.uid, bound);
    return bound;
  }

  checkStale(targetUid: UID, currentObject: unknown): boolean {
    const cached = this.cache.get(targetUid);
    if (!cached) return true;
    const stale = cached.sourceHash !== contentHash(currentObject);
    cached.stale = stale;
    return stale;
  }
}

export interface GraphDiagnostic {
  severity: 'error' | 'warning' | 'info';
  code: 'DEAD_END' | 'UNREACHABLE' | 'DANGLING_EDGE' | 'CYCLE' | 'TIMELINE_FLASHBACK';
  nodeUid?: UID;
  message: string;
}

/** 程序性结构校验器（零 Token：断链、死胡同、不可达节点、环路、双时序倒叙标记 — 学 Twine/dsh-novelsupport） */
export function validateNarrativeAndTimeline(
  graph: NarrativeGraph,
  timeline: DualTimelineEvent[],
): GraphDiagnostic[] {
  const diagnostics: GraphDiagnostic[] = [];
  const nodeMap = new Map(graph.nodes.map((n) => [n.uid, n]));
  const outMap = new Map<UID, UID[]>();

  for (const n of graph.nodes) outMap.set(n.uid, []);

  for (const edge of graph.edges) {
    if (!nodeMap.has(edge.from) || !nodeMap.has(edge.to)) {
      diagnostics.push({
        severity: 'error',
        code: 'DANGLING_EDGE',
        message: `断链连线 ${edge.uid}：${edge.from} -> ${edge.to} 指向不存在的节点`,
      });
      continue;
    }
    outMap.get(edge.from)!.push(edge.to);
  }

  // Dead ends (non-ending nodes with 0 outgoing edges)
  for (const n of graph.nodes) {
    if (n.kind !== 'ending' && (outMap.get(n.uid)?.length ?? 0) === 0) {
      diagnostics.push({
        severity: 'warning',
        code: 'DEAD_END',
        nodeUid: n.uid,
        message: `死胡同节点「${n.title}」没有后续分支且未标记为结局节点`,
      });
    }
  }

  // Reachability + cycle detection from entryNodeUid
  const entry = graph.entryNodeUid ?? graph.nodes[0]?.uid;
  if (entry && nodeMap.has(entry)) {
    const visited = new Set<UID>();
    const stack = new Set<UID>();
    const dfs = (u: UID) => {
      visited.add(u);
      stack.add(u);
      for (const v of outMap.get(u) ?? []) {
        if (!visited.has(v)) {
          dfs(v);
        } else if (stack.has(v)) {
          diagnostics.push({
            severity: 'info',
            code: 'CYCLE',
            nodeUid: v,
            message: `检测到循环叙事路径（回到「${nodeMap.get(v)?.title ?? v}」），请确认是否为时间循环设计`,
          });
        }
      }
      stack.delete(u);
    };
    dfs(entry);

    for (const n of graph.nodes) {
      if (!visited.has(n.uid)) {
        diagnostics.push({
          severity: 'warning',
          code: 'UNREACHABLE',
          nodeUid: n.uid,
          message: `孤立节点「${n.title}」无法从起点到达`,
        });
      }
    }
  }

  // Dual timeline flashback / order check
  const byDiscourse = [...timeline].sort((a, b) => a.discourseIndex - b.discourseIndex);
  for (let i = 1; i < byDiscourse.length; i++) {
    if (byDiscourse[i].storySortKey < byDiscourse[i - 1].storySortKey) {
      diagnostics.push({
        severity: 'info',
        code: 'TIMELINE_FLASHBACK',
        nodeUid: byDiscourse[i].linkedNodeUid,
        message: `双时序倒叙/插叙检测：叙事序 #${byDiscourse[i].discourseIndex}「${byDiscourse[i].title}」(${byDiscourse[i].storyTime}) 早于前一呈现事件「${byDiscourse[i - 1].title}」`,
      });
    }
  }

  return diagnostics;
}
