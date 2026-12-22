import type {
  DualTimelineEvent,
  LoreEntry,
  NarrativeGraph,
  PersonaCard,
  SolvabilityReport,
  UID,
} from '@ip-hua/contracts';

/**
 * §12 / D69: 零 Token 程序性可解性与可达性求解器
 * - 图拓扑 BFS 可达性分析：验证从入口能否抵达每个结局、标记不可达孤儿与死胡同
 * - 人物知识边界一致性校验：检查 knows 与 unknown 冲突
 * - 双时序与世界观规则体检
 * - 返回带证人路径 (witnessPath) 的 SolvabilityReport
 */
export function runSolvabilitySolver(params: {
  workUid: UID;
  graph: NarrativeGraph;
  personas: PersonaCard[];
  loreEntries: LoreEntry[];
  timeline: DualTimelineEvent[];
}): SolvabilityReport {
  const { workUid, graph, personas, loreEntries, timeline } = params;
  const issues: SolvabilityReport['issues'] = [];
  const totalNodes = graph.nodes.length;

  if (totalNodes === 0) {
    return {
      workUid,
      totalNodes: 0,
      reachableNodes: 0,
      unreachableNodeUids: [],
      endingNodeUids: [],
      reachableEndingUids: [],
      deadEndNodeUids: [],
      score: 0,
      passed: false,
      issues: [{ severity: 'error', code: 'EMPTY_GRAPH', message: '叙事树为空，尚无可推演节点' }],
      witnessPath: [],
      checkedAt: new Date().toISOString(),
    };
  }

  const entryUid = graph.entryNodeUid ?? graph.nodes[0].uid;
  const outMap = new Map<UID, UID[]>();
  for (const e of graph.edges) {
    const arr = outMap.get(e.from) ?? [];
    arr.push(e.to);
    outMap.set(e.from, arr);
  }

  // BFS from entryUid, tracking parent for witnessPath reconstruction
  const visited = new Set<UID>();
  const parentMap = new Map<UID, UID>();
  const queue: UID[] = [entryUid];
  visited.add(entryUid);

  while (queue.length > 0) {
    const curr = queue.shift()!;
    for (const nxt of outMap.get(curr) ?? []) {
      if (!visited.has(nxt)) {
        visited.add(nxt);
        parentMap.set(nxt, curr);
        queue.push(nxt);
      }
    }
  }

  const unreachableNodeUids = graph.nodes.filter((n) => !visited.has(n.uid)).map((n) => n.uid);
  const endingNodeUids = graph.nodes.filter((n) => n.kind === 'ending').map((n) => n.uid);
  const reachableEndingUids = endingNodeUids.filter((uid) => visited.has(uid));
  const deadEndNodeUids = graph.nodes
    .filter((n) => n.kind !== 'ending' && (outMap.get(n.uid)?.length ?? 0) === 0)
    .map((n) => n.uid);

  // Reconstruct a shortest witness path from entry -> first reachable ending (or deepest reachable node)
  const targetForWitness =
    reachableEndingUids[0] ?? Array.from(visited)[visited.size - 1] ?? entryUid;
  const witnessPath: UID[] = [];
  let cursor: UID | undefined = targetForWitness;
  while (cursor) {
    witnessPath.unshift(cursor);
    cursor = parentMap.get(cursor);
  }

  // Record structural issues
  for (const uid of unreachableNodeUids) {
    const nd = graph.nodes.find((n) => n.uid === uid);
    issues.push({
      severity: 'error',
      code: 'UNREACHABLE_NODE',
      message: `节点「${nd?.title ?? uid}」从入口不可达（孤儿节点），玩家永远无法触发`,
      nodeUid: uid,
    });
  }

  for (const uid of endingNodeUids) {
    if (!visited.has(uid)) {
      const nd = graph.nodes.find((n) => n.uid === uid);
      issues.push({
        severity: 'error',
        code: 'UNREACHABLE_ENDING',
        message: `结局节点「${nd?.title ?? uid}」不可达，请检查上游连线`,
        nodeUid: uid,
      });
    }
  }

  if (endingNodeUids.length === 0) {
    issues.push({
      severity: 'warning',
      code: 'NO_EXPLICIT_ENDING',
      message: '尚未标记任何「结局 (ending)」类型节点，建议至少指定一个终幕节点以便求解器验证通关路径',
    });
  }

  for (const uid of deadEndNodeUids) {
    const nd = graph.nodes.find((n) => n.uid === uid);
    issues.push({
      severity: 'warning',
      code: 'DEAD_END_NON_ENDING',
      message: `非结局节点「${nd?.title ?? uid}」没有出边（死胡同），请连向下一幕或改为 ending`,
      nodeUid: uid,
    });
  }

  // Check persona belief contradictions (knows ∩ unknown ≠ ∅)
  for (const p of personas) {
    const knows = p.deep.beliefs?.knows ?? [];
    const unknown = p.deep.beliefs?.unknown ?? [];
    const overlap = knows.filter((k) => unknown.includes(k));
    if (overlap.length > 0) {
      issues.push({
        severity: 'error',
        code: 'BELIEF_CONTRADICTION',
        message: `角色「${p.deep.identity.name}」知识边界自相矛盾：同时标记为知道与不知道「${overlap.join('、')}」`,
      });
    }
  }

  // Check lore constraints coverage
  const activeConstraints = loreEntries.filter((l) => l.enabled).reduce((s, l) => s + l.constraints.length, 0);
  if (loreEntries.length > 0 && activeConstraints === 0) {
    issues.push({
      severity: 'info',
      code: 'NO_HARD_WORLD_CONSTRAINTS',
      message: `当前有 ${loreEntries.length} 条世界书但尚未配置程序性禁词/必含词规则，建议至少添加 1 条硬约束防设定漂移`,
    });
  }

  // Check timeline order link health
  const brokenTimeline = timeline.filter((t) => t.linkedNodeUid && !graph.nodes.some((n) => n.uid === t.linkedNodeUid));
  for (const t of brokenTimeline) {
    issues.push({
      severity: 'warning',
      code: 'TIMELINE_BROKEN_LINK',
      message: `年表事件「${t.title}」指向了已删除的叙事节点 ${t.linkedNodeUid}`,
    });
  }

  const errorCount = issues.filter((i) => i.severity === 'error').length;
  const warnCount = issues.filter((i) => i.severity === 'warning').length;
  const score = Math.max(0, Math.min(100, 100 - errorCount * 18 - warnCount * 6));

  return {
    workUid,
    totalNodes,
    reachableNodes: visited.size,
    unreachableNodeUids,
    endingNodeUids,
    reachableEndingUids,
    deadEndNodeUids,
    score,
    passed: errorCount === 0,
    issues,
    witnessPath,
    checkedAt: new Date().toISOString(),
  };
}
