import React, { useMemo, useState } from 'react';
import {
  Background,
  Controls,
  MiniMap,
  ReactFlow,
  type Edge as FlowEdge,
  type Node as FlowNode,
} from '@xyflow/react';
import { Button, Input, Modal, Select, Slider, Tag, TextArea, Toast } from '@douyinfe/semi-ui';
import {
  AlertTriangle,
  Check,
  Download,
  GitBranch,
  LayoutGrid,
  Maximize2,
  Plus,
  ScanSearch,
  Scissors,
  Sparkles,
  Upload,
} from 'lucide-react';
import type { CanonLevel, NarrativeFormat, NarrativeNode, NarrativeNodeKind, UID } from '@ip-hua/contracts';
import {
  adaptTextToInteractiveSlices,
  createUid,
  scanAiFlavor,
  validateNarrativeAndTimeline,
} from '@ip-hua/core';
import {
  autoLayoutNarrativeGraph,
  exportNarrativeToFountain,
  importFountainToNarrativeGraph,
} from '@ip-hua/adapters';
import { FocusStageModal, PaperCard, UidChip } from '@ip-hua/ui';
import { useStudio } from '../state/studio-store.js';

const CANON_COLORS: Record<CanonLevel, string> = {
  canonical: '#2c6b5b',
  side: '#5e6e82',
  prophecy: '#8d5b9e',
  dream: '#a5793a',
  parallel: '#367588',
  hypothetical: '#b33b2c',
};

const NODE_KIND_LABEL: Record<NarrativeNodeKind, string> = {
  real: '实在节点',
  virtual: '虚拟节点',
  snapshot: '快照分岔点',
  ending: '终幕节点',
};

export const NarrativeStudioView: React.FC = () => {
  const {
    project,
    selectedUid,
    setSelectedUid,
    jumpToUid,
    updateProject,
    generateCandidatesForNode,
    pickCandidateInPool,
    assistantMarket,
    markGoldenStep,
    activeSkinId,
  } = useStudio();
  const isDark = activeSkinId !== 'pack-female-modern-orthodox-premium';

  const [parallelN, setParallelN] = useState(3);
  const [polisherUid, setPolisherUid] = useState<string>(
    () => assistantMarket.listAssistants().find((a) => a.role === 'style-polisher')?.uid ?? '',
  );
  const [generating, setGenerating] = useState(false);
  const [editingDraftText, setEditingDraftText] = useState<Record<string, string>>({});
  const [focusVisible, setFocusVisible] = useState(false);
  const [adaptModalOpen, setAdaptModalOpen] = useState(false);
  const [novelInput, setNovelInput] = useState('');
  const [fountainModalOpen, setFountainModalOpen] = useState(false);
  const [fountainText, setFountainText] = useState('');
  const [newEdgeTarget, setNewEdgeTarget] = useState<string>('');
  const [newEdgeLabel, setNewEdgeLabel] = useState('继续探索');

  const activeNode: NarrativeNode | undefined = useMemo(() => {
    const bySel = project.narrativeGraph.nodes.find((n) => n.uid === selectedUid);
    return bySel ?? project.narrativeGraph.nodes[0];
  }, [project.narrativeGraph.nodes, selectedUid]);

  const diagnostics = useMemo(
    () => validateNarrativeAndTimeline(project.narrativeGraph, project.timeline),
    [project.narrativeGraph, project.timeline],
  );

  const aiFlavorReport = useMemo(
    () => scanAiFlavor(activeNode?.body ?? ''),
    [activeNode?.body],
  );

  const activePools = useMemo(
    () => project.candidatePools.filter((p) => p.nodeUid === activeNode?.uid),
    [project.candidatePools, activeNode?.uid],
  );
  const latestPool = activePools[0];

  const flowNodes: FlowNode[] = useMemo(
    () =>
      project.narrativeGraph.nodes.map((n) => {
        const isSelected = n.uid === activeNode?.uid;
        return {
          id: n.uid,
          position: n.position,
          data: {
            label: (
              <div style={{ textAlign: 'left', minWidth: 185 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, opacity: 0.9, marginBottom: 4 }}>
                  <span style={{ color: isDark ? '#d4a65a' : '#6a5f53', fontWeight: 600 }}>{NODE_KIND_LABEL[n.kind]}</span>
                  <span style={{ color: isDark ? '#7fd6be' : CANON_COLORS[n.canonLevel], fontWeight: 700 }}>{n.canonLevel}</span>
                </div>
                <div style={{ fontWeight: 700, fontSize: 12.5, lineHeight: 1.38, color: isDark ? '#f6f0e4' : '#241e19' }}>{n.title}</div>
                <div style={{ fontSize: 10, color: isDark ? '#a99f8f' : '#6a5f53', marginTop: 4 }}>{n.storyTimeLabel}</div>
              </div>
            ),
          },
          style: {
            background: isDark
              ? isSelected
                ? 'linear-gradient(145deg, #272b3a 0%, #1a1d28 100%)'
                : 'linear-gradient(145deg, #1b1e29 0%, #13151e 100%)'
              : isSelected
                ? '#fffdf8'
                : '#f7f2e8',
            border: `${isSelected ? 2 : 1.5}px solid ${isSelected ? '#de5b4a' : isDark ? 'rgba(212, 166, 90, 0.55)' : CANON_COLORS[n.canonLevel]}`,
            borderRadius: 11,
            padding: '9px 11px',
            boxShadow: isSelected
              ? isDark
                ? '0 10px 26px rgba(222, 91, 74, 0.28), 0 0 0 1px rgba(222, 91, 74, 0.4)'
                : '0 8px 20px rgba(179,59,44,0.18)'
              : isDark
                ? '0 6px 18px rgba(0, 0, 0, 0.45)'
                : '0 3px 10px rgba(0,0,0,0.06)',
            color: isDark ? '#f6f0e4' : '#241e19',
            width: 222,
          },
        };
      }),
    [project.narrativeGraph.nodes, activeNode?.uid, isDark],
  );

  const flowEdges: FlowEdge[] = useMemo(
    () =>
      project.narrativeGraph.edges.map((e) => ({
        id: e.uid,
        source: e.from,
        target: e.to,
        label: e.label,
        animated: e.canonLevel !== 'canonical' || isDark,
        style: { stroke: isDark ? '#d4a65a' : CANON_COLORS[e.canonLevel], strokeWidth: 2 },
        labelStyle: { fontSize: 11, fill: isDark ? '#f2e6cf' : '#4f453a', fontWeight: 600 },
        labelBgStyle: { fill: isDark ? '#181b25' : '#fbf8f2', fillOpacity: 0.92, stroke: isDark ? 'rgba(212,166,90,0.35)' : '#dfd5c3' },
        labelBgPadding: [6, 3] as [number, number],
        labelBgBorderRadius: 6,
      })),
    [project.narrativeGraph.edges, isDark],
  );

  const handleAddNode = (kind: NarrativeNodeKind) => {
    const newUid = createUid('node');
    const count = project.narrativeGraph.nodes.length;
    updateProject((prev) => {
      const node: NarrativeNode = {
        uid: newUid,
        work: prev.work.uid,
        title: `${NODE_KIND_LABEL[kind]} #${count + 1}`,
        kind,
        format: 'interactive-choices',
        canonLevel: kind === 'virtual' ? 'hypothetical' : 'canonical',
        summary: '新建分支节点，可运行四引擎拉出平行 N 稿。',
        body: '',
        participantUids: prev.personas.slice(0, 2).map((p) => p.uid),
        loreUids: [],
        storyTimeLabel: `第 ${count + 1} 幕`,
        storyTimestamp: count + 1,
        discourseOrder: count,
        position: { x: 120 + (count % 4) * 260, y: 120 + Math.floor(count / 4) * 180 },
        tags: [NODE_KIND_LABEL[kind]],
      };
      prev.narrativeGraph.nodes.push(node);
      if (activeNode) {
        prev.narrativeGraph.edges.push({
          uid: createUid('edge'),
          from: activeNode.uid,
          to: newUid,
          label: '新分支方向',
          weight: 1,
          canonLevel: node.canonLevel,
        });
      }
      return prev;
    }, `新增叙事节点：${NODE_KIND_LABEL[kind]}`);
    setSelectedUid(newUid);
  };

  const handleAutoLayout = async () => {
    const laidOut = await autoLayoutNarrativeGraph(project.narrativeGraph);
    updateProject((prev) => {
      prev.narrativeGraph = laidOut;
      return prev;
    });
    Toast.success('已通过 elkjs 完成树形自动排版');
  };

  const handleGenerate = async () => {
    if (!activeNode) return;
    setGenerating(true);
    try {
      const pool = await generateCandidatesForNode(activeNode.uid, parallelN, (polisherUid || undefined) as UID | undefined);
      const draftMap: Record<string, string> = {};
      for (const c of pool.candidates) draftMap[c.id] = c.text;
      setEditingDraftText(draftMap);
      markGoldenStep('narrative');
      Toast.success(`四引擎管线完成：已生成平行 ${pool.candidates.length} 稿候选并全部留档！`);
    } finally {
      setGenerating(false);
    }
  };

  const handleAddEdge = () => {
    if (!activeNode || !newEdgeTarget || newEdgeTarget === activeNode.uid) return;
    updateProject((prev) => {
      prev.narrativeGraph.edges.push({
        uid: createUid('edge'),
        from: activeNode.uid,
        to: newEdgeTarget as UID,
        label: newEdgeLabel || '继续',
        weight: 1,
        canonLevel: activeNode.canonLevel,
      });
      return prev;
    }, `新增叙事连线：${newEdgeLabel}`);
  };

  const handleImportFountain = () => {
    if (!fountainText.trim()) return;
    const imported = importFountainToNarrativeGraph(project.work.uid, fountainText);
    updateProject((prev) => {
      prev.narrativeGraph = imported;
      return prev;
    }, '导入 Fountain 剧本');
    setFountainModalOpen(false);
    Toast.success(`已导入 ${imported.nodes.length} 场 Fountain 剧本节点`);
  };

  const handleAdaptNovel = () => {
    if (!novelInput.trim()) return;
    const { nodes, edges } = adaptTextToInteractiveSlices(project.work.uid, novelInput);
    updateProject((prev) => {
      prev.narrativeGraph.nodes.push(...nodes);
      prev.narrativeGraph.edges.push(...edges);
      return prev;
    }, `长文改编互动切片 (+${nodes.length} 节点)`);
    setAdaptModalOpen(false);
    setNovelInput('');
    Toast.success(`已将长文拆解为 ${nodes.length} 个互动分支切片`);
  };

  const polisherOptions = assistantMarket.listAssistants().map((a) => ({
    label: `${a.name} (${a.role})`,
    value: a.uid,
  }));

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      {/* Top Action Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 className="ip-serif" style={{ margin: 0, fontSize: 22 }}>
            分支叙事树 & 四引擎平行 N 稿创作回路（§2 核心初心）
          </h2>
          <div style={{ fontSize: 12, color: 'var(--ip-text-muted)' }}>
            挑选即创作：人物引擎×N → 叙事引擎 → 世界观校验 → 润色扫描 → 平行 N 稿全留档可回溯
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button size="small" icon={<Plus size={14} />} onClick={() => handleAddNode('real')}>
            + 实在节点
          </Button>
          <Button size="small" icon={<GitBranch size={14} />} onClick={() => handleAddNode('virtual')}>
            + 虚拟/梦境
          </Button>
          <Button size="small" onClick={() => handleAddNode('snapshot')}>
            + 快照分岔
          </Button>
          <Button size="small" icon={<LayoutGrid size={14} />} onClick={handleAutoLayout}>
            elkjs 自动布局
          </Button>
          <Button size="small" icon={<Scissors size={14} />} onClick={() => setAdaptModalOpen(true)}>
            小说→互动切片
          </Button>
          <Button
            size="small"
            icon={<Download size={14} />}
            onClick={() => {
              setFountainText(exportNarrativeToFountain(project.work.title, project.narrativeGraph));
              setFountainModalOpen(true);
            }}
          >
            Fountain 剧本互通
          </Button>
        </div>
      </div>

      {/* Interactive ReactFlow Graph Canvas */}
      <PaperCard tilt={false} padding={0} style={{ height: 370, overflow: 'hidden', position: 'relative' }}>
        <div style={{ width: '100%', height: 370, background: isDark ? '#0e1017' : '#f7f2e8' }}>
          <ReactFlow
            nodes={flowNodes}
            edges={flowEdges}
            fitView
            onNodeClick={(_, n) => setSelectedUid(n.id as UID)}
          >
            <Background gap={22} color={isDark ? 'rgba(212, 166, 90, 0.22)' : '#cfc2ab'} />
            <Controls />
            <MiniMap
              nodeStrokeWidth={3}
              nodeColor={isDark ? '#d4a65a' : '#a5793a'}
              maskColor={isDark ? 'rgba(10, 12, 18, 0.72)' : 'rgba(245, 240, 229, 0.65)'}
              style={{ background: isDark ? '#141722' : '#fbf8f2', border: '1px solid var(--ip-border-strong)' }}
              zoomable
              pannable
            />
          </ReactFlow>
        </div>
        {diagnostics.length > 0 && (
          <div
            style={{
              position: 'absolute',
              top: 10,
              right: 10,
              maxWidth: 320,
              background: isDark ? 'rgba(24, 27, 37, 0.94)' : 'rgba(251, 248, 242, 0.95)',
              color: 'var(--ip-text-primary)',
              border: '1px solid var(--ip-border-strong)',
              borderRadius: 10,
              padding: '9px 12px',
              fontSize: 11,
              boxShadow: '0 8px 24px rgba(0, 0, 0, 0.24)',
              backdropFilter: 'blur(8px)',
              zIndex: 5,
            }}
          >
            <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 5, marginBottom: 4, color: 'var(--ip-accent-brass)' }}>
              <AlertTriangle size={13} style={{ color: 'var(--ip-accent-brass)' }} />
              结构程序性校验（0 Token · {diagnostics.length} 条提示）
            </div>
            {diagnostics.slice(0, 3).map((d, idx) => (
              <div key={idx} style={{ color: 'var(--ip-text-secondary)', marginTop: 2, lineHeight: 1.45 }}>
                • {d.message}
              </div>
            ))}
          </div>
        )}
      </PaperCard>

      {/* Active Node Workbench + §2 Core Loop */}
      {activeNode && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: 16 }}>
          {/* Left: Node Editor + AI-Flavor Zero-Token Scanner */}
          <PaperCard tilt={false} padding={18}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <Tag color="amber">{NODE_KIND_LABEL[activeNode.kind]}</Tag>
                <UidChip uid={activeNode.uid} label="当前节点" onJump={jumpToUid} compact />
                {activeNode.locationUid && (
                  <UidChip
                    uid={activeNode.locationUid}
                    label={project.mapDoc.pois.find((p) => p.uid === activeNode.locationUid)?.name ?? '绑定地点'}
                    onJump={jumpToUid}
                    compact
                  />
                )}
              </div>
              <Button size="small" icon={<Maximize2 size={14} />} onClick={() => setFocusVisible(true)}>
                沉浸聚焦
              </Button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 10 }}>
              <Input
                value={activeNode.title}
                onChange={(val) =>
                  updateProject((p) => {
                    const nd = p.narrativeGraph.nodes.find((x) => x.uid === activeNode.uid);
                    if (nd) nd.title = val;
                    return p;
                  })
                }
                prefix="标题"
              />
              <Select
                value={activeNode.canonLevel}
                onChange={(v) =>
                  updateProject((p) => {
                    const nd = p.narrativeGraph.nodes.find((x) => x.uid === activeNode.uid);
                    if (nd) nd.canonLevel = v as CanonLevel;
                    return p;
                  })
                }
                optionList={[
                  { label: '正史 canonical', value: 'canonical' },
                  { label: '支线 side', value: 'side' },
                  { label: '预言 prophecy', value: 'prophecy' },
                  { label: '梦境 dream', value: 'dream' },
                  { label: '平行 parallel', value: 'parallel' },
                  { label: '假想 hypothetical', value: 'hypothetical' },
                ]}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 10 }}>
              <Select
                value={activeNode.format}
                onChange={(v) =>
                  updateProject((p) => {
                    const nd = p.narrativeGraph.nodes.find((x) => x.uid === activeNode.uid);
                    if (nd) nd.format = v as NarrativeFormat;
                    return p;
                  })
                }
                optionList={[
                  { label: '互动选择剧本', value: 'interactive-choices' },
                  { label: '标准文学正文', value: 'prose' },
                  { label: '标准电影/短剧剧本', value: 'screenplay' },
                  { label: '酒馆角色对话体', value: 'tavern-dialogue' },
                  { label: '剧本杀线索幕', value: 'murder-mystery' },
                ]}
              />
              <Select
                placeholder="绑定地图地点"
                value={activeNode.locationUid ?? ''}
                onChange={(v) =>
                  updateProject((p) => {
                    const nd = p.narrativeGraph.nodes.find((x) => x.uid === activeNode.uid);
                    if (nd) nd.locationUid = v ? (v as UID) : undefined;
                    return p;
                  })
                }
                optionList={[
                  { label: '（未绑定地点）', value: '' },
                  ...project.mapDoc.pois.map((poi) => ({ label: `📍 ${poi.name}`, value: poi.uid })),
                ]}
              />
            </div>

            <div style={{ marginBottom: 8 }}>
              <div style={{ fontSize: 12, color: 'var(--ip-text-muted)', marginBottom: 4 }}>节点细纲/意图</div>
              <Input
                value={activeNode.summary}
                onChange={(val) =>
                  updateProject((p) => {
                    const nd = p.narrativeGraph.nodes.find((x) => x.uid === activeNode.uid);
                    if (nd) nd.summary = val;
                    return p;
                  })
                }
              />
            </div>

            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 12, color: 'var(--ip-text-muted)', marginBottom: 4 }}>
                当前定稿正文（直接手改或从右侧平行 N 稿拍板填入）
              </div>
              <TextArea
                className="ip-serif"
                value={activeNode.body}
                autosize={{ minRows: 7, maxRows: 14 }}
                onChange={(val) =>
                  updateProject((p) => {
                    const nd = p.narrativeGraph.nodes.find((x) => x.uid === activeNode.uid);
                    if (nd) nd.body = val;
                    return p;
                  })
                }
              />
            </div>

            {/* Branch edge quick builder */}
            <div style={{ display: 'flex', gap: 6, marginBottom: 12, alignItems: 'center' }}>
              <Select
                placeholder="连向目标节点"
                value={newEdgeTarget}
                onChange={(v) => setNewEdgeTarget(String(v))}
                style={{ width: 170 }}
                optionList={project.narrativeGraph.nodes
                  .filter((n) => n.uid !== activeNode.uid)
                  .map((n) => ({ label: n.title, value: n.uid }))}
              />
              <Input value={newEdgeLabel} onChange={setNewEdgeLabel} placeholder="分支选项文案" style={{ flex: 1 }} />
              <Button size="small" onClick={handleAddEdge}>
                连接分支
              </Button>
            </div>

            {/* 确定性 AI 味扫描面板（零 Token，带行号与建议 D56） */}
            <div
              style={{
                padding: 12,
                borderRadius: 10,
                background: 'var(--ip-bg-surface-raised)',
                border: '1px solid var(--ip-border-subtle)',
                fontSize: 12,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span style={{ fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <ScanSearch size={14} style={{ color: 'var(--ip-accent-jade)' }} />
                  文笔引擎 · 程序性 AI 味扫描（0 Token 零模型调用）
                </span>
                <Tag color={aiFlavorReport.score < 20 ? 'green' : aiFlavorReport.score < 50 ? 'amber' : 'red'}>
                  AI 味指数 {aiFlavorReport.score}/100 · {aiFlavorReport.grade}
                </Tag>
              </div>
              <div style={{ color: 'var(--ip-text-muted)' }}>
                字数 {aiFlavorReport.totalChars} · 句数 {aiFlavorReport.sentenceCount} · 平均句长 {aiFlavorReport.avgSentenceLength} · 句长标准差 {aiFlavorReport.sentenceLengthStdDev} · 基线匹配 {aiFlavorReport.baseline.alignmentScore}%
              </div>
              {aiFlavorReport.hits.length > 0 ? (
                <div style={{ marginTop: 6, display: 'grid', gap: 4 }}>
                  {aiFlavorReport.hits.slice(0, 5).map((h, i) => (
                    <div key={i} style={{ color: 'var(--ip-accent-cinnabar)' }}>
                      L{h.line}:C{h.column} 命中「{h.matched}」→ {h.suggestion}
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ marginTop: 6, color: 'var(--ip-accent-jade)' }}>
                  ✓ 未检出常见 AI 翻译腔或模板套话，纸感表达自然。
                </div>
              )}
            </div>
          </PaperCard>

          {/* Right: §2.1 & §2.2 Four-Engine Parallel N-Draft Candidate Pool */}
          <PaperCard tilt={false} accent="cinnabar" padding={18}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15 }}>四引擎管线 · 平行 N 稿候选池（全留档不丢弃）</div>
                <div style={{ fontSize: 11, color: 'var(--ip-text-muted)' }}>
                  ①人物×N → ②叙事编织 → ③世界书校验 → ④润色扫描 → 人挑/改/缝合落 ProcessArchive
                </div>
              </div>
              <Tag color="red">历史候选池 {activePools.length} 批</Tag>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '140px 1fr auto',
                gap: 10,
                alignItems: 'center',
                padding: 10,
                borderRadius: 10,
                background: 'var(--ip-bg-surface-raised)',
                border: '1px solid var(--ip-border-subtle)',
                marginBottom: 14,
              }}
            >
              <div>
                <div style={{ fontSize: 11, color: 'var(--ip-text-muted)' }}>平行稿数 N = {parallelN}</div>
                <Slider min={1} max={5} step={1} value={parallelN} onChange={(v) => setParallelN(Number(v))} />
              </div>
              <Select
                size="small"
                value={polisherUid}
                onChange={(v) => setPolisherUid(String(v))}
                optionList={polisherOptions}
                placeholder="选择润色助手"
              />
              <Button type="primary" theme="solid" icon={<Sparkles size={15} />} loading={generating} onClick={handleGenerate}>
                生成平行 {parallelN} 稿
              </Button>
            </div>

            {!latestPool ? (
              <div
                style={{
                  padding: 32,
                  textAlign: 'center',
                  border: '1px dashed var(--ip-border-strong)',
                  borderRadius: 12,
                  color: 'var(--ip-text-muted)',
                  fontSize: 13,
                }}
              >
                点击上方「生成平行 {parallelN} 稿」，立即驱动四引擎管线拉出 {parallelN} 条不同情绪与节奏切入点的正文候选。<br />
                离线/未配 API Key 时自动走状态机程序性通道（0 Token），配好 BYOK 后无缝切大模型！
              </div>
            ) : (
              <div style={{ display: 'grid', gap: 12, maxHeight: 580, overflowY: 'auto' }} className="ip-scroll">
                {latestPool.candidates.map((cand) => {
                  const isPicked = latestPool.pickedId === cand.id;
                  const draftVal = editingDraftText[cand.id] ?? cand.text;
                  return (
                    <div
                      key={cand.id}
                      style={{
                        padding: 12,
                        borderRadius: 10,
                        border: `1.5px solid ${isPicked ? 'var(--ip-accent-jade)' : 'var(--ip-border-subtle)'}`,
                        background: isPicked ? 'rgba(44, 107, 91, 0.06)' : 'var(--ip-bg-surface-raised)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, flexWrap: 'wrap', gap: 6 }}>
                        <div style={{ fontWeight: 700, fontSize: 13, display: 'flex', alignItems: 'center', gap: 7 }}>
                          {isPicked && <span className="ip-wax-seal">已拍板</span>}
                          <span>{cand.title}</span>
                        </div>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <Tag size="small" color={cand.worldCheckPassed ? 'green' : 'red'}>
                            世界观{cand.worldCheckPassed ? '通过' : '告警'}
                          </Tag>
                          <Tag size="small" color={cand.aiFlavorScore < 25 ? 'green' : 'amber'}>
                            AI味 {cand.aiFlavorScore}
                          </Tag>
                          <Tag size="small">seed:{cand.seed}</Tag>
                        </div>
                      </div>

                      <TextArea
                        className="ip-serif"
                        value={draftVal}
                        autosize={{ minRows: 3, maxRows: 8 }}
                        onChange={(v) => setEditingDraftText((prev) => ({ ...prev, [cand.id]: v }))}
                      />

                      {/* Four-engine trace summary */}
                      <div style={{ marginTop: 6, fontSize: 11, color: 'var(--ip-text-muted)', display: 'grid', gap: 2 }}>
                        {cand.engineTrace.map((st, idx) => (
                          <div key={idx}>
                            [{st.engine} · {st.mode}] {st.summary}
                          </div>
                        ))}
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
                        <span style={{ fontSize: 11, fontFamily: 'var(--ip-font-mono)', color: 'var(--ip-text-muted)' }}>
                          {cand.id}
                        </span>
                        <Button
                          size="small"
                          type={isPicked ? 'tertiary' : 'primary'}
                          theme="solid"
                          icon={<Check size={14} />}
                          onClick={() => pickCandidateInPool(latestPool.uid, cand.id, draftVal)}
                        >
                          {isPicked ? '重新以此改写定稿' : '挑选此稿拍板（其余自动留档）'}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </PaperCard>
        </div>
      )}

      {/* Scrivener Composition Focus Mode */}
      {activeNode && (
        <FocusStageModal
          visible={focusVisible}
          title={activeNode.title}
          subtitle={`${activeNode.storyTimeLabel} · Canon: ${activeNode.canonLevel}`}
          value={activeNode.body}
          onChange={(val) =>
            updateProject((p) => {
              const nd = p.narrativeGraph.nodes.find((x) => x.uid === activeNode.uid);
              if (nd) nd.body = val;
              return p;
            })
          }
          onClose={() => setFocusVisible(false)}
          onGenerateCandidates={handleGenerate}
          aiFlavorScore={aiFlavorReport.score}
        />
      )}

      {/* Fountain Import/Export Modal */}
      <Modal
        title="Fountain 标准剧本双向导入 / 导出（§6.1）"
        visible={fountainModalOpen}
        onCancel={() => setFountainModalOpen(false)}
        width={680}
        footer={
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button
              icon={<Download size={14} />}
              onClick={() => {
                const blob = new Blob([fountainText], { type: 'text/plain;charset=utf-8' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${project.work.title}.fountain`;
                a.click();
                URL.revokeObjectURL(url);
              }}
            >
              下载 .fountain 文件
            </Button>
            <div style={{ display: 'flex', gap: 8 }}>
              <Button onClick={() => setFountainModalOpen(false)}>关闭</Button>
              <Button type="primary" theme="solid" icon={<Upload size={14} />} onClick={handleImportFountain}>
                反向解析覆盖当前叙事树
              </Button>
            </div>
          </div>
        }
      >
        <TextArea
          className="ip-mono"
          value={fountainText}
          onChange={setFountainText}
          autosize={{ minRows: 12, maxRows: 20 }}
        />
      </Modal>

      {/* Novel -> Interactive Slices Modal */}
      <Modal
        title="长文 / 小说 → 互动分支切片改编器（§6.1）"
        visible={adaptModalOpen}
        onCancel={() => setAdaptModalOpen(false)}
        onOk={handleAdaptNovel}
        okText="立即切片并并入叙事树"
        width={640}
      >
        <div style={{ fontSize: 12, color: 'var(--ip-text-muted)', marginBottom: 8 }}>
          粘贴任意网文/剧本草稿（用空行分段），系统将自动拆解为多个带分支连线的互动节点并保留完整文本。
        </div>
        <TextArea
          value={novelInput}
          onChange={setNovelInput}
          autosize={{ minRows: 8, maxRows: 16 }}
          placeholder="第一段……&#10;&#10;第二段……"
        />
      </Modal>
    </div>
  );
};
