import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Background,
  Controls,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Connection,
  type Edge as FlowEdge,
  type Node as FlowNode,
  type NodeChange,
} from '@xyflow/react';
import { Button, Input, Modal, Select, Slider, Switch, Tag, TextArea, Toast } from '@douyinfe/semi-ui';
import {
  AlertTriangle,
  BookOpenCheck,
  Check,
  Download,
  FileUp,
  Film,
  Flag,
  GitBranch,
  GitFork,
  Layers,
  LayoutGrid,
  ListTree,
  Lock,
  Maximize2,
  Network,
  Plus,
  ScanSearch,
  Scissors,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import type { CanonLevel, NarrativeEdge, NarrativeFormat, NarrativeNode, NarrativeNodeKind, UID } from '@ip-hua/contracts';
import {
  JOURNEY_TO_THE_WEST_SAMPLE,
  captureNodeEntitySnapshots,
  createUid,
  decomposeNovelToWorldTree,
  narrativeGraphToScreenplayIR,
  runSolvabilitySolver,
  scanAiFlavor,
  screenplayToFdxXml,
  screenplayToFountain,
  scrubAiFlavorProcedural,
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
  virtual: '虚拟/假想',
  snapshot: '快照分岔点',
  ending: '终幕节点',
};

/** Helper component inside ReactFlowProvider to auto-fit camera when graph topology changes */
const FitViewOnTopologyChange: React.FC<{ triggerKey: string }> = ({ triggerKey }) => {
  const { fitView } = useReactFlow();
  useEffect(() => {
    const t = window.setTimeout(() => {
      fitView({ padding: 0.18, duration: 260 });
    }, 60);
    return () => window.clearTimeout(t);
  }, [triggerKey, fitView]);
  return null;
};

const NarrativeStudioInner: React.FC = () => {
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
    engineSlotUids,
    setEngineSlotUid,
    offlineTestLock,
    setOfflineTestLock,
  } = useStudio();
  const isDark = activeSkinId !== 'pack-female-modern-orthodox-premium';

  const novelFileRef = useRef<HTMLInputElement>(null);

  const [viewMode, setViewMode] = useState<'graph' | 'outline' | 'screenplay'>('graph');
  const [solverExpanded, setSolverExpanded] = useState(false);
  const [expandedChainIds, setExpandedChainIds] = useState<Record<string, boolean>>({});
  const [chapterFilter, setChapterFilter] = useState<string>('ALL');
  const [layoutDir, setLayoutDir] = useState<'RIGHT' | 'DOWN'>('RIGHT');
  const [selectedEdgeUid, setSelectedEdgeUid] = useState<UID | null>(null);
  const [fitTrigger, setFitTrigger] = useState<string>('init');
  const [diagExpanded, setDiagExpanded] = useState<boolean>(false);

  const [parallelN, setParallelN] = useState(3);
  const [selectedPoolIndex, setSelectedPoolIndex] = useState(0);
  const [stitchSelectedIds, setStitchSelectedIds] = useState<string[]>([]);
  const [polisherUid, setPolisherUid] = useState<string>(
    () => assistantMarket.listAssistants().find((a) => a.role === 'style-polisher')?.uid ?? '',
  );
  const [generating, setGenerating] = useState(false);
  const [editingDraftText, setEditingDraftText] = useState<Record<string, string>>({});
  const [focusVisible, setFocusVisible] = useState(false);

  // Novel Decomposer modal state
  const [adaptModalOpen, setAdaptModalOpen] = useState(false);
  const [novelInput, setNovelInput] = useState('');
  const [novelWorkTitle, setNovelWorkTitle] = useState('');
  const [decomposeMode, setDecomposeMode] = useState<'replace-worldtree' | 'append-branches'>('replace-worldtree');
  const [enableWhatIf, setEnableWhatIf] = useState(true);
  const [maxSceneChars, setMaxSceneChars] = useState(420);

  const [fountainModalOpen, setFountainModalOpen] = useState(false);
  const [fountainText, setFountainText] = useState('');
  const [newEdgeTarget, setNewEdgeTarget] = useState<string>('');
  const [newEdgeLabel, setNewEdgeLabel] = useState('继续探索');

  // Detect chapter/arc tags across all nodes for scalable epic navigation (e.g. 西游记 第一回..第一百回)
  const chapterTags = useMemo(() => {
    const tags = new Set<string>();
    for (const n of project.narrativeGraph.nodes) {
      const chapTag = n.tags.find((t) => /^第[零一二三四五六七八九十百千万0-9]+[回章节卷幕]|^楔子|^序/.test(t));
      if (chapTag) tags.add(chapTag);
    }
    return Array.from(tags);
  }, [project.narrativeGraph.nodes]);

  const visibleNodes = useMemo(() => {
    if (chapterFilter === 'ALL') return project.narrativeGraph.nodes;
    return project.narrativeGraph.nodes.filter((n) => n.tags.includes(chapterFilter));
  }, [project.narrativeGraph.nodes, chapterFilter]);

  const visibleNodeIds = useMemo(() => new Set(visibleNodes.map((n) => n.uid)), [visibleNodes]);

  const visibleEdges = useMemo(
    () => project.narrativeGraph.edges.filter((e) => visibleNodeIds.has(e.from) && visibleNodeIds.has(e.to)),
    [project.narrativeGraph.edges, visibleNodeIds],
  );

  const activeNode: NarrativeNode | undefined = useMemo(() => {
    const bySel = project.narrativeGraph.nodes.find((n) => n.uid === selectedUid);
    return bySel ?? visibleNodes[0] ?? project.narrativeGraph.nodes[0];
  }, [project.narrativeGraph.nodes, visibleNodes, selectedUid]);

  const activeEdge: NarrativeEdge | undefined = useMemo(
    () => project.narrativeGraph.edges.find((e) => e.uid === selectedEdgeUid),
    [project.narrativeGraph.edges, selectedEdgeUid],
  );

  const diagnostics = useMemo(
    () => validateNarrativeAndTimeline(project.narrativeGraph, project.timeline),
    [project.narrativeGraph, project.timeline],
  );

  const solvability = useMemo(
    () =>
      runSolvabilitySolver({
        workUid: project.work.uid,
        graph: project.narrativeGraph,
        personas: project.personas,
        loreEntries: project.loreEntries,
        timeline: project.timeline,
      }),
    [project.work.uid, project.narrativeGraph, project.personas, project.loreEntries, project.timeline],
  );

  const liveScreenplayIR = useMemo(
    () =>
      narrativeGraphToScreenplayIR({
        workUid: project.work.uid,
        title: project.work.title,
        graph: project.narrativeGraph,
        personas: project.personas,
        pois: project.mapDoc.pois,
      }),
    [project.work.uid, project.work.title, project.narrativeGraph, project.personas, project.mapDoc.pois],
  );

  const aiFlavorReport = useMemo(() => scanAiFlavor(activeNode?.body ?? ''), [activeNode?.body]);

  const activePools = useMemo(
    () => project.candidatePools.filter((p) => p.nodeUid === activeNode?.uid),
    [project.candidatePools, activeNode?.uid],
  );
  const latestPool = activePools[Math.min(selectedPoolIndex, Math.max(0, activePools.length - 1))];

  useEffect(() => {
    setSelectedPoolIndex(0);
    setStitchSelectedIds([]);
  }, [activeNode?.uid, activePools.length]);

  // Live preview of novel decomposition inside the modal
  const novelPreview = useMemo(() => {
    if (!novelInput.trim()) return null;
    return decomposeNovelToWorldTree({
      workUid: project.work.uid,
      rawText: novelInput,
      workTitle: novelWorkTitle || undefined,
      generateWhatIfBranches: enableWhatIf,
      maxSceneChars,
    });
  }, [novelInput, novelWorkTitle, enableWhatIf, maxSceneChars, project.work.uid]);

  const flowNodes: FlowNode[] = useMemo(
    () =>
      visibleNodes.map((n) => {
        const isSelected = n.uid === activeNode?.uid;
        const isEntry = n.uid === project.narrativeGraph.entryNodeUid;
        return {
          id: n.uid,
          position: n.position,
          draggable: true,
          data: {
            label: (
              <div style={{ textAlign: 'left', minWidth: 185 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 4, fontSize: 10, opacity: 0.92, marginBottom: 4 }}>
                  <span style={{ color: isDark ? '#eab958' : '#6a5f53', fontWeight: 700 }}>
                    {isEntry ? '🚩 起点 · ' : ''}
                    {NODE_KIND_LABEL[n.kind]}
                  </span>
                  <span style={{ color: isDark ? '#7fd6be' : CANON_COLORS[n.canonLevel], fontWeight: 700 }}>{n.canonLevel}</span>
                </div>
                <div style={{ fontWeight: 700, fontSize: 12.5, lineHeight: 1.38, color: isDark ? '#f6f0e4' : '#241e19' }}>
                  {n.title}
                </div>
                <div style={{ fontSize: 10, color: isDark ? '#a99f8f' : '#6a5f53', marginTop: 4, display: 'flex', justifyContent: 'space-between' }}>
                  <span>{n.storyTimeLabel}</span>
                  <span>{n.body.length} 字</span>
                </div>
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
            border: `${isSelected ? 2.2 : 1.5}px solid ${isSelected ? '#de5b4a' : isDark ? 'rgba(212, 166, 90, 0.55)' : CANON_COLORS[n.canonLevel]}`,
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
            width: 226,
          },
        };
      }),
    [visibleNodes, activeNode?.uid, project.narrativeGraph.entryNodeUid, isDark],
  );

  const flowEdges: FlowEdge[] = useMemo(
    () =>
      visibleEdges.map((e) => {
        const isEdgeSel = e.uid === selectedEdgeUid;
        return {
          id: e.uid,
          source: e.from,
          target: e.to,
          label: e.label,
          animated: e.canonLevel !== 'canonical' || isEdgeSel,
          style: {
            stroke: isEdgeSel ? '#de5b4a' : isDark ? (e.canonLevel === 'hypothetical' ? '#38c7a3' : '#d4a65a') : CANON_COLORS[e.canonLevel],
            strokeWidth: isEdgeSel ? 3 : 2,
            strokeDasharray: e.canonLevel === 'hypothetical' || e.canonLevel === 'dream' ? '6 4' : undefined,
          },
          labelStyle: { fontSize: 11, fill: isDark ? '#f2e6cf' : '#4f453a', fontWeight: 600 },
          labelBgStyle: {
            fill: isDark ? '#181b25' : '#fbf8f2',
            fillOpacity: 0.94,
            stroke: isEdgeSel ? '#de5b4a' : isDark ? 'rgba(212,166,90,0.38)' : '#dfd5c3',
          },
          labelBgPadding: [6, 3] as [number, number],
          labelBgBorderRadius: 6,
        };
      }),
    [visibleEdges, selectedEdgeUid, isDark],
  );

  // Drag nodes interactively and persist new coordinates into project state
  const handleNodesChange = (changes: NodeChange[]) => {
    const posUpdates = changes.filter(
      (c): c is Extract<NodeChange, { type: 'position' }> => c.type === 'position' && Boolean(c.position),
    );
    if (posUpdates.length === 0) return;
    updateProject((prev) => {
      for (const upd of posUpdates) {
        const nd = prev.narrativeGraph.nodes.find((n) => n.uid === upd.id);
        if (nd && upd.position) {
          nd.position = { x: Math.round(upd.position.x), y: Math.round(upd.position.y) };
        }
      }
      return prev;
    });
  };

  // Drag wire from one node handle to another to create a branch edge directly on canvas!
  const handleConnect = (conn: Connection) => {
    if (!conn.source || !conn.target || conn.source === conn.target) return;
    const newEdgeUid = createUid('edge');
    updateProject((prev) => {
      const exists = prev.narrativeGraph.edges.some((e) => e.from === conn.source && e.to === conn.target);
      if (exists) return prev;
      prev.narrativeGraph.edges.push({
        uid: newEdgeUid,
        from: conn.source as UID,
        to: conn.target as UID,
        label: '新连线分支',
        weight: 1,
        canonLevel: 'canonical',
      });
      return prev;
    }, '画布拖拽连线新增分支');
    setSelectedEdgeUid(newEdgeUid);
    Toast.success('已拖拽建立分支连线，点击连线可编辑选项文案与骰子权重');
  };

  const handleAddNode = (kind: NarrativeNodeKind) => {
    const newUid = createUid('node');
    const count = project.narrativeGraph.nodes.length;
    updateProject((prev) => {
      const basePos = activeNode ? activeNode.position : { x: 100, y: 120 };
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
        position: { x: basePos.x + 290, y: basePos.y + (kind === 'virtual' ? 155 : 0) },
        tags: chapterFilter !== 'ALL' ? [chapterFilter, NODE_KIND_LABEL[kind]] : [NODE_KIND_LABEL[kind]],
      };
      prev.narrativeGraph.nodes.push(node);
      if (activeNode) {
        prev.narrativeGraph.edges.push({
          uid: createUid('edge'),
          from: activeNode.uid,
          to: newUid,
          label: kind === 'virtual' ? '假想分岔路线' : '主线继续推进',
          weight: 1,
          canonLevel: node.canonLevel,
        });
      }
      return prev;
    }, `新增叙事节点：${NODE_KIND_LABEL[kind]}`);
    setSelectedUid(newUid);
    setFitTrigger(`add-${Date.now()}`);
  };

  /** 一键双分支分岔（正史主线 + 假想平行线） */
  const handleQuickDualFork = () => {
    if (!activeNode) return;
    const canonUid = createUid('node');
    const altUid = createUid('node');
    const basePos = activeNode.position;
    updateProject((prev) => {
      const target = prev.narrativeGraph.nodes.find((n) => n.uid === activeNode.uid);
      if (target) target.kind = 'snapshot';
      const chapterTag = activeNode.tags.find((t) => /^第/.test(t));
      prev.narrativeGraph.nodes.push(
        {
          uid: canonUid,
          work: prev.work.uid,
          title: `正史分支 · 承接「${activeNode.title.slice(0, 10)}」`,
          kind: 'real',
          format: activeNode.format,
          canonLevel: 'canonical',
          summary: '按原定逻辑推进的主线分支',
          body: '',
          participantUids: [...activeNode.participantUids],
          loreUids: [...activeNode.loreUids],
          storyTimeLabel: `${activeNode.storyTimeLabel} · 正史后续`,
          storyTimestamp: activeNode.storyTimestamp + 1,
          discourseOrder: prev.narrativeGraph.nodes.length,
          position: { x: basePos.x + 300, y: Math.max(40, basePos.y - 90) },
          tags: chapterTag ? [chapterTag, '正史分支'] : ['正史分支'],
        },
        {
          uid: altUid,
          work: prev.work.uid,
          title: `假想分支 · 反转「${activeNode.title.slice(0, 10)}」`,
          kind: 'virtual',
          format: activeNode.format,
          canonLevel: 'hypothetical',
          summary: '打破常规套路的 What-If 平行世界线',
          body: '',
          participantUids: [...activeNode.participantUids],
          loreUids: [...activeNode.loreUids],
          storyTimeLabel: `${activeNode.storyTimeLabel} · 平行变格`,
          storyTimestamp: activeNode.storyTimestamp + 1,
          discourseOrder: prev.narrativeGraph.nodes.length + 1,
          position: { x: basePos.x + 300, y: basePos.y + 120 },
          tags: chapterTag ? [chapterTag, '假想分支', 'What-If'] : ['假想分支', 'What-If'],
        },
      );
      prev.narrativeGraph.edges.push(
        { uid: createUid('edge'), from: activeNode.uid, to: canonUid, label: '顺应局势（正史）', weight: 1.5, canonLevel: 'canonical' },
        { uid: createUid('edge'), from: activeNode.uid, to: altUid, label: '反套路破局（假想）', weight: 1.0, canonLevel: 'hypothetical' },
      );
      return prev;
    }, `从「${activeNode.title}」一键双分支分岔`);
    setFitTrigger(`fork-${Date.now()}`);
    Toast.success('已从当前节点分岔出「正史主线 + 假想支线」并自动设为快照分岔点！');
  };

  const handleDeleteNode = (uid: UID) => {
    if (project.narrativeGraph.nodes.length <= 1) {
      Toast.warning('至少保留一个叙事节点');
      return;
    }
    updateProject((prev) => {
      prev.narrativeGraph.nodes = prev.narrativeGraph.nodes.filter((n) => n.uid !== uid);
      prev.narrativeGraph.edges = prev.narrativeGraph.edges.filter((e) => e.from !== uid && e.to !== uid);
      if (prev.narrativeGraph.entryNodeUid === uid) {
        prev.narrativeGraph.entryNodeUid = prev.narrativeGraph.nodes[0]?.uid;
      }
      return prev;
    }, '删除叙事节点');
    setSelectedUid(project.narrativeGraph.nodes.find((n) => n.uid !== uid)?.uid ?? null);
    Toast.success('已删除节点及相关断链');
  };

  const handleDeleteEdge = (uid: UID) => {
    updateProject((prev) => {
      prev.narrativeGraph.edges = prev.narrativeGraph.edges.filter((e) => e.uid !== uid);
      return prev;
    }, '删除分支连线');
    setSelectedEdgeUid(null);
  };

  const handleAutoLayout = async (dir: 'RIGHT' | 'DOWN' = layoutDir) => {
    setLayoutDir(dir);
    const laidOut = await autoLayoutNarrativeGraph(project.narrativeGraph, dir);
    updateProject((prev) => {
      prev.narrativeGraph = laidOut;
      return prev;
    });
    setFitTrigger(`layout-${dir}-${Date.now()}`);
    Toast.success(`已通过 elkjs 完成${dir === 'RIGHT' ? '横向时间树' : '纵向世界树'}自动排版`);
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
    setFitTrigger(`fountain-${Date.now()}`);
    Toast.success(`已导入 ${imported.nodes.length} 场 Fountain 剧本节点`);
  };

  /** Upload local .txt/.md novel file with automatic UTF-8 / GB18030 Chinese encoding fallback */
  const handleUploadNovelFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const buf = await file.arrayBuffer();
    let decoded = new TextDecoder('utf-8', { fatal: false }).decode(buf);
    // If garbled replacement chars appear heavily, retry GB18030 (standard Windows Chinese TXT encoding!)
    const badChars = (decoded.match(/\uFFFD/g) ?? []).length;
    if (badChars > 8) {
      try {
        decoded = new TextDecoder('gb18030').decode(buf);
      } catch {
        // keep utf-8 fallback
      }
    }
    setNovelInput(decoded);
    setNovelWorkTitle(file.name.replace(/\.(txt|md)$/i, ''));
    Toast.success(`已载入《${file.name}》（${decoded.length.toLocaleString()} 字），实时拆解预览已就绪`);
    e.target.value = '';
  };

  const handleApplyNovelDecomposition = async () => {
    if (!novelPreview) return;
    const laidOutGraph = await autoLayoutNarrativeGraph(novelPreview.narrativeGraph, layoutDir);

    if (decomposeMode === 'replace-worldtree') {
      updateProject((prev) => {
        prev.work.title = novelPreview.workTitle;
        prev.work.logline = `由长文整书拆解生成：共 ${novelPreview.stats.chaptersCount} 章回、${novelPreview.stats.nodesCount} 叙事节点（含 ${novelPreview.stats.whatIfBranchesCount} 条假想分岔）、${novelPreview.stats.personasCount} 位核心角色与 ${novelPreview.stats.poisCount} 处地点。`;
        prev.narrativeGraph = laidOutGraph;
        if (novelPreview.personas.length > 0) prev.personas = novelPreview.personas;
        if (novelPreview.loreEntries.length > 0) prev.loreEntries = novelPreview.loreEntries;
        if (novelPreview.pois.length > 0) {
          prev.mapDoc.title = `${novelPreview.workTitle} · 舆图`;
          prev.mapDoc.pois = novelPreview.pois;
          prev.mapDoc.bindings = novelPreview.bindings;
          // Refresh map regions to match the decomposed novel's geography instead of keeping prior template's districts
          const regUid = createUid('region');
          prev.mapDoc.regions = [
            {
              uid: regUid,
              name: `${novelPreview.workTitle.slice(0, 8)} · 主境舆图`,
              color: '#d4c3a3',
              polygon: [
                { x: 90, y: 80 },
                { x: 910, y: 80 },
                { x: 910, y: 540 },
                { x: 90, y: 540 },
              ],
              biome: '原著地貌域',
              climateZone: '拆书自动生成疆域',
              monsoonPattern: '可在地理学深度模式补充该书季风气候',
              oceanCurrent: '可在地理学深度模式补充水系洋流',
              urbanRuralMix: `含 ${novelPreview.pois.map((p) => p.name).slice(0, 4).join('、')} 等核心地标`,
              architectureNotes: '自动与叙事树章回节点双向绑定',
            },
          ];
          prev.mapDoc.pois.forEach((poi) => {
            poi.regionUid = regUid;
          });
          prev.mapDoc.features = [];
        }
        if (novelPreview.relations.length > 0) prev.relations = novelPreview.relations;
        if (novelPreview.timeline.length > 0) prev.timeline = novelPreview.timeline;
        return prev;
      }, `整书拆解重建世界树：《${novelPreview.workTitle}》（${novelPreview.stats.chaptersCount}回 / ${novelPreview.stats.nodesCount}节点）`);
      setChapterFilter('ALL');
      setSelectedUid(laidOutGraph.entryNodeUid ?? laidOutGraph.nodes[0]?.uid ?? null);
    } else {
      updateProject((prev) => {
        const offsetX = activeNode ? activeNode.position.x + 320 : 200;
        const shiftedNodes = laidOutGraph.nodes.map((n) => ({
          ...n,
          position: { x: n.position.x + offsetX, y: n.position.y },
        }));
        prev.narrativeGraph.nodes.push(...shiftedNodes);
        prev.narrativeGraph.edges.push(...laidOutGraph.edges);
        const anchorUid = activeNode?.uid ?? prev.narrativeGraph.entryNodeUid ?? prev.narrativeGraph.nodes[0]?.uid;
        if (anchorUid && shiftedNodes[0]) {
          prev.narrativeGraph.edges.push({
            uid: createUid('edge'),
            from: anchorUid,
            to: shiftedNodes[0].uid,
            label: `接入拆解篇章：${novelPreview.chapters[0]?.chapterTag ?? '新篇章'}`,
            weight: 1,
            canonLevel: 'canonical',
          });
        }
        return prev;
      }, `追加小说拆解分支 (+${laidOutGraph.nodes.length} 节点)`);
      setSelectedUid(laidOutGraph.nodes[0]?.uid ?? null);
    }

    setAdaptModalOpen(false);
    setFitTrigger(`novel-${Date.now()}`);
    markGoldenStep('narrative');
    Toast.success(
      `拆解成功！生成 ${novelPreview.stats.chaptersCount} 回、${novelPreview.stats.nodesCount} 个节点（含 ${novelPreview.stats.whatIfBranchesCount} 条假想分岔）、${novelPreview.stats.personasCount} 角色、${novelPreview.stats.poisCount} 地点！`,
    );
  };

  const polisherOptions = assistantMarket.listAssistants().map((a) => ({
    label: `${a.name} (${a.role})`,
    value: a.uid,
  }));

  // Group nodes by chapter tag for the Outline Tree view
  const outlineGroups = useMemo(() => {
    const groups = new Map<string, NarrativeNode[]>();
    for (const n of visibleNodes) {
      const chap = n.tags.find((t) => /^第[零一二三四五六七八九十百千万0-9]+[回章节卷幕]|^楔子|^序/.test(t)) ?? '未分章节点';
      const arr = groups.get(chap) ?? [];
      arr.push(n);
      groups.set(chap, arr);
    }
    return Array.from(groups.entries());
  }, [visibleNodes]);

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      {/* Top Action Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 className="ip-serif" style={{ margin: 0, fontSize: 22 }}>
            分支叙事树 & 四引擎平行 N 稿创作回路（§2 核心初心）
          </h2>
          <div style={{ fontSize: 12, color: 'var(--ip-text-muted)' }}>
            支持拖拽排布/拉线建枝/章回大纲折叠/长篇小说整书拆解（如《西游记》TXT UTF-8/GBK 一键拆出章回+分岔+人物+地图）
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <Button
            size="small"
            type="primary"
            theme="solid"
            icon={<Scissors size={14} />}
            onClick={() => setAdaptModalOpen(true)}
          >
            整书/小说拆解（支持《西游记》TXT）
          </Button>
          <Button size="small" icon={<GitFork size={14} />} onClick={handleQuickDualFork}>
            一键双分支分岔
          </Button>
          <Button size="small" icon={<Plus size={14} />} onClick={() => handleAddNode('real')}>
            + 实在节点
          </Button>
          <Button size="small" icon={<GitBranch size={14} />} onClick={() => handleAddNode('virtual')}>
            + 虚拟/假想
          </Button>
          <Button size="small" onClick={() => handleAddNode('snapshot')}>
            + 快照分岔
          </Button>
          <Button size="small" icon={<LayoutGrid size={14} />} onClick={() => handleAutoLayout(layoutDir === 'RIGHT' ? 'DOWN' : 'RIGHT')}>
            切换{layoutDir === 'RIGHT' ? '纵向' : '横向'}树布局
          </Button>
          <Button
            size="small"
            icon={<Download size={14} />}
            onClick={() => {
              setFountainText(exportNarrativeToFountain(project.work.title, project.narrativeGraph));
              setFountainModalOpen(true);
            }}
          >
            Fountain 剧本
          </Button>
        </div>
      </div>

      {/* View Switcher (Graph <-> Outline Tree) + Chapter/Arc Filter Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          <Button
            size="small"
            type={viewMode === 'graph' ? 'primary' : 'tertiary'}
            icon={<Network size={13} />}
            onClick={() => setViewMode('graph')}
          >
            分支节点画布 ({visibleNodes.length})
          </Button>
          <Button
            size="small"
            type={viewMode === 'outline' ? 'primary' : 'tertiary'}
            icon={<ListTree size={13} />}
            onClick={() => setViewMode('outline')}
          >
            分回大纲树视图
          </Button>
          <Button
            size="small"
            type={viewMode === 'screenplay' ? 'primary' : 'tertiary'}
            icon={<Film size={13} />}
            onClick={() => setViewMode('screenplay')}
          >
            标准剧本视图 ({liveScreenplayIR.estimatedPages}页)
          </Button>
          <Tag
            color={solvability.passed ? 'green' : 'red'}
            style={{ cursor: 'pointer' }}
            onClick={() => setSolverExpanded((v) => !v)}
          >
            <ShieldCheck size={11} style={{ verticalAlign: -1, marginRight: 3 }} />
            求解器 {solvability.score}/100 ({solvability.reachableNodes}/{solvability.totalNodes}可达)
          </Tag>

          {chapterTags.length > 0 && (
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginLeft: 6 }}>
              <Tag
                color={chapterFilter === 'ALL' ? 'red' : 'white'}
                style={{ cursor: 'pointer' }}
                onClick={() => {
                  setChapterFilter('ALL');
                  setFitTrigger(`ch-all-${Date.now()}`);
                }}
              >
                全书总览 ({project.narrativeGraph.nodes.length})
              </Tag>
              {chapterTags.map((ch) => (
                <Tag
                  key={ch}
                  color={chapterFilter === ch ? 'amber' : 'white'}
                  style={{ cursor: 'pointer' }}
                  onClick={() => {
                    setChapterFilter(ch);
                    setFitTrigger(`ch-${ch}-${Date.now()}`);
                  }}
                >
                  {ch}
                </Tag>
              ))}
            </div>
          )}
        </div>
        <span style={{ fontSize: 11, color: 'var(--ip-text-muted)' }}>
          提示：节点可直接拖拽；拖住节点边缘小圆点连到另一节点即可创建分支；点击连线可改选项文案/条件/骰子权重
        </span>
      </div>

      {/* Solvability Solver Expandable Report (D69 / §12) */}
      {solverExpanded && (
        <PaperCard tilt={false} accent={solvability.passed ? 'jade' : 'cinnabar'} padding={14}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 6 }}>
            <div style={{ fontWeight: 700, fontSize: 13 }}>
              零 Token 可解性求解器报告（D69）：可达 {solvability.reachableNodes}/{solvability.totalNodes} 节点 · 结局可达 {solvability.reachableEndingUids.length}/{solvability.endingNodeUids.length} · 证人路径 {solvability.witnessPath.length} 步
            </div>
            <Button size="small" onClick={() => setSolverExpanded(false)}>收起</Button>
          </div>
          {solvability.issues.length === 0 ? (
            <div style={{ fontSize: 12, color: 'var(--ip-accent-jade)' }}>✓ 全图拓扑连通、无不可达孤儿、无知识边界矛盾，可直接发布试玩！</div>
          ) : (
            <div style={{ display: 'grid', gap: 4, fontSize: 12 }}>
              {solvability.issues.map((iss, idx) => (
                <div key={idx} style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                  <Tag size="small" color={iss.severity === 'error' ? 'red' : iss.severity === 'warning' ? 'amber' : 'blue'}>
                    {iss.code}
                  </Tag>
                  <span>{iss.message}</span>
                  {iss.nodeUid && <UidChip uid={iss.nodeUid} label="定位节点" onJump={jumpToUid} compact />}
                </div>
              ))}
            </div>
          )}
        </PaperCard>
      )}

      {/* Main Canvas OR Chapter Outline Tree OR Live Standard Screenplay View */}
      {viewMode === 'screenplay' ? (
        <PaperCard tilt={false} accent="brass" padding={18}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
            <div>
              <div className="ip-serif" style={{ fontWeight: 700, fontSize: 16 }}>
                标准剧本实时视图（ScreenplayIR · 主线 {liveScreenplayIR.elements.filter((e) => e.kind === 'slug').length} 场 + 平行分支 {liveScreenplayIR.altScenes.length} 场 · 约 {liveScreenplayIR.estimatedPages} 页）
              </div>
              <div style={{ fontSize: 11, color: 'var(--ip-text-muted)' }}>
                分支叙事树自动编译为标准电影/短剧剧本格式，未选支线以 ALT 分支场次完整保留（D76）
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <Button
                size="small"
                type="primary"
                icon={<Download size={13} />}
                onClick={() => {
                  const blob = new Blob([screenplayToFountain(liveScreenplayIR)], { type: 'text/plain;charset=utf-8' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `${project.work.title}.fountain`;
                  a.click();
                  URL.revokeObjectURL(url);
                  Toast.success('已导出标准 Fountain (.fountain) 剧本！');
                }}
              >
                导出 .fountain
              </Button>
              <Button
                size="small"
                icon={<Download size={13} />}
                onClick={() => {
                  const blob = new Blob([screenplayToFdxXml(liveScreenplayIR)], { type: 'application/xml;charset=utf-8' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `${project.work.title}.fdx`;
                  a.click();
                  URL.revokeObjectURL(url);
                  Toast.success('已导出 Final Draft (.fdx) 标准剧本！');
                }}
              >
                导出 .fdx
              </Button>
            </div>
          </div>
          <div
            className="ip-scroll"
            style={{
              maxHeight: 440,
              overflowY: 'auto',
              padding: '20px 28px',
              borderRadius: 10,
              background: 'var(--ip-bg-surface-raised)',
              border: '1px solid var(--ip-border-subtle)',
              fontFamily: 'var(--ip-font-mono)',
              fontSize: 13,
              lineHeight: 1.75,
            }}
          >
            {liveScreenplayIR.elements.map((el) => {
              if (el.kind === 'slug') {
                return (
                  <div key={el.id} style={{ fontWeight: 700, marginTop: 16, marginBottom: 6, color: 'var(--ip-accent-cinnabar)', borderBottom: '1px dashed var(--ip-border-subtle)', paddingBottom: 3 }}>
                    {el.text}
                  </div>
                );
              }
              if (el.kind === 'character') {
                return <div key={el.id} style={{ textAlign: 'center', fontWeight: 700, marginTop: 10, color: 'var(--ip-accent-brass)' }}>{el.text}</div>;
              }
              if (el.kind === 'paren') {
                return <div key={el.id} style={{ textAlign: 'center', fontSize: 11, color: 'var(--ip-text-muted)' }}>{el.text}</div>;
              }
              if (el.kind === 'dialogue') {
                return <div key={el.id} style={{ maxWidth: 480, margin: '0 auto 8px', textAlign: 'left' }}>{el.text}</div>;
              }
              if (el.kind === 'transition') {
                return <div key={el.id} style={{ textAlign: 'right', fontWeight: 700, fontSize: 12, color: 'var(--ip-text-muted)', margin: '8px 0' }}>{el.text}</div>;
              }
              if (el.kind === 'beat') {
                return <div key={el.id} style={{ padding: '4px 10px', borderRadius: 6, background: 'rgba(165,121,58,0.12)', fontSize: 11, margin: '6px 0' }}>{el.text}</div>;
              }
              return <div key={el.id} style={{ marginBottom: 6 }}>{el.text}</div>;
            })}
            {liveScreenplayIR.altScenes.length > 0 && (
              <div style={{ marginTop: 18, paddingTop: 12, borderTop: '2px solid var(--ip-border-strong)' }}>
                <div style={{ fontWeight: 700, color: 'var(--ip-accent-jade)', marginBottom: 8 }}>
                  === 平行分支备选场次 (ALT SCENES · {liveScreenplayIR.altScenes.length} 场) ===
                </div>
                {liveScreenplayIR.altScenes.map((alt) => (
                  <div key={alt.sourceNodeUid} style={{ marginBottom: 12, padding: 10, borderRadius: 8, background: 'var(--ip-bg-surface)', border: '1px dashed var(--ip-border-strong)' }}>
                    <div style={{ fontWeight: 700, fontSize: 12, color: 'var(--ip-accent-brass)', marginBottom: 4 }}>
                      [ALT] {alt.branchLabel}
                    </div>
                    {alt.elements.slice(0, 6).map((e) => (
                      <div key={e.id} style={{ fontSize: 12 }}>{e.text}</div>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        </PaperCard>
      ) : viewMode === 'graph' ? (
        <PaperCard tilt={false} padding={0} style={{ height: 400, overflow: 'hidden', position: 'relative' }}>
          <div style={{ width: '100%', height: 400, background: isDark ? '#0e1017' : '#f7f2e8' }}>
            <ReactFlow
              nodes={flowNodes}
              edges={flowEdges}
              fitView
              onNodesChange={handleNodesChange}
              onConnect={handleConnect}
              onNodeClick={(_, n) => {
                setSelectedUid(n.id as UID);
                setSelectedEdgeUid(null);
              }}
              onEdgeClick={(_, e) => setSelectedEdgeUid(e.id as UID)}
            >
              <FitViewOnTopologyChange triggerKey={fitTrigger} />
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
              onClick={() => setDiagExpanded((v) => !v)}
              title="点击展开/收起结构校验提示"
              style={{
                position: 'absolute',
                top: 10,
                right: 10,
                maxWidth: diagExpanded ? 330 : 210,
                cursor: 'pointer',
                background: isDark ? 'rgba(24, 27, 37, 0.92)' : 'rgba(251, 248, 242, 0.94)',
                color: 'var(--ip-text-primary)',
                border: '1px solid var(--ip-border-strong)',
                borderRadius: 10,
                padding: diagExpanded ? '9px 12px' : '5px 10px',
                fontSize: 11,
                boxShadow: '0 6px 20px rgba(0, 0, 0, 0.22)',
                backdropFilter: 'blur(8px)',
                zIndex: 5,
              }}
            >
              <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 5, color: 'var(--ip-accent-brass)' }}>
                <AlertTriangle size={13} style={{ color: 'var(--ip-accent-brass)', flexShrink: 0 }} />
                <span>结构校验 ({diagnostics.length}) {diagExpanded ? '▾' : '▸'}</span>
              </div>
              {diagExpanded &&
                diagnostics.slice(0, 4).map((d, idx) => (
                  <div key={idx} style={{ color: 'var(--ip-text-secondary)', marginTop: 4, lineHeight: 1.45 }}>
                    • {d.message}
                  </div>
                ))}
            </div>
          )}
        </PaperCard>
      ) : (
        /* Scalable Chapter/Arc Outline Tree View (ideal for 100-chapter novels like 西游记) */
        <PaperCard tilt={false} padding={16}>
          <div style={{ display: 'grid', gap: 14, maxHeight: 420, overflowY: 'auto' }} className="ip-scroll">
            {outlineGroups.map(([chapName, chapNodes]) => (
              <div
                key={chapName}
                style={{
                  padding: 12,
                  borderRadius: 10,
                  border: '1px solid var(--ip-border-subtle)',
                  background: 'var(--ip-bg-surface-raised)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <span className="ip-serif" style={{ fontWeight: 700, fontSize: 15, color: 'var(--ip-accent-brass)' }}>
                    📖 {chapName}
                  </span>
                  <Tag size="small">{chapNodes.length} 个节拍节点</Tag>
                </div>
                <div style={{ display: 'grid', gap: 6 }}>
                  {chapNodes.map((nd) => {
                    const outEdges = project.narrativeGraph.edges.filter((e) => e.from === nd.uid);
                    const isSel = nd.uid === activeNode?.uid;
                    return (
                      <div
                        key={nd.uid}
                        onClick={() => setSelectedUid(nd.uid)}
                        style={{
                          cursor: 'pointer',
                          padding: '8px 10px',
                          borderRadius: 8,
                          border: `1px solid ${isSel ? 'var(--ip-accent-cinnabar)' : 'var(--ip-border-subtle)'}`,
                          background: isSel ? 'rgba(179,59,44,0.08)' : 'var(--ip-bg-surface)',
                          marginLeft: nd.canonLevel === 'hypothetical' || nd.kind === 'virtual' ? 24 : 0,
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                          <div style={{ fontWeight: 700, fontSize: 13 }}>
                            {nd.kind === 'virtual' ? '↳ 🌿 ' : '● '}
                            {nd.title}
                          </div>
                          <div style={{ display: 'flex', gap: 5 }}>
                            <Tag size="small" color={nd.canonLevel === 'canonical' ? 'green' : 'amber'}>
                              {nd.canonLevel}
                            </Tag>
                            <Tag size="small">{nd.body.length} 字</Tag>
                          </div>
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--ip-text-muted)', marginTop: 3 }}>
                          {nd.summary}
                        </div>
                        {outEdges.length > 0 && (
                          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 5 }}>
                            {outEdges.map((e) => (
                              <Tag key={e.uid} size="small" color="white">
                                ➔ {e.label}
                              </Tag>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </PaperCard>
      )}

      {/* Selected Edge Inline Editor (Click any branch edge to edit choice label / condition / weight / delete) */}
      {activeEdge && (
        <PaperCard tilt={false} accent="brass" padding={14}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--ip-accent-brass)' }}>
              正在编辑分支连线（点击画布空白或节点退出）：
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', flex: 1, justifyContent: 'flex-end' }}>
              <Input
                size="small"
                prefix="分支选项"
                style={{ width: 220 }}
                value={activeEdge.label}
                onChange={(v) =>
                  updateProject((p) => {
                    const edge = p.narrativeGraph.edges.find((x) => x.uid === activeEdge.uid);
                    if (edge) edge.label = v;
                    return p;
                  })
                }
              />
              <Input
                size="small"
                prefix="触发条件"
                placeholder="如 anger >= 15"
                style={{ width: 170 }}
                value={activeEdge.conditionExpr ?? ''}
                onChange={(v) =>
                  updateProject((p) => {
                    const edge = p.narrativeGraph.edges.find((x) => x.uid === activeEdge.uid);
                    if (edge) edge.conditionExpr = v;
                    return p;
                  })
                }
              />
              <Input
                size="small"
                type="number"
                prefix="骰权重"
                style={{ width: 110 }}
                value={String(activeEdge.weight)}
                onChange={(v) =>
                  updateProject((p) => {
                    const edge = p.narrativeGraph.edges.find((x) => x.uid === activeEdge.uid);
                    if (edge) edge.weight = Math.max(0.1, Number(v) || 1);
                    return p;
                  })
                }
              />
              <Button size="small" type="danger" icon={<Trash2 size={13} />} onClick={() => handleDeleteEdge(activeEdge.uid)}>
                删除连线
              </Button>
            </div>
          </div>
        </PaperCard>
      )}

      {/* Active Node Workbench + §2 Core Loop */}
      {activeNode && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: 16 }}>
          {/* Left: Node Editor + AI-Flavor Zero-Token Scanner */}
          <PaperCard tilt={false} padding={18}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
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
              <div style={{ display: 'flex', gap: 6 }}>
                <Button
                  size="small"
                  icon={<Flag size={13} />}
                  disabled={project.narrativeGraph.entryNodeUid === activeNode.uid}
                  onClick={() => {
                    updateProject((p) => {
                      p.narrativeGraph.entryNodeUid = activeNode.uid;
                      return p;
                    }, `设置起点节点：${activeNode.title}`);
                    Toast.success('已设为故事开篇起点');
                  }}
                >
                  设为起点
                </Button>
                <Button size="small" icon={<Maximize2 size={13} />} onClick={() => setFocusVisible(true)}>
                  沉浸聚焦
                </Button>
                <Button size="small" type="danger" icon={<Trash2 size={13} />} onClick={() => handleDeleteNode(activeNode.uid)} />
              </div>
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

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 10 }}>
              <Select
                multiple
                placeholder="出场人物（驱动人物引擎×N）"
                value={activeNode.participantUids}
                onChange={(vals) =>
                  updateProject((p) => {
                    const nd = p.narrativeGraph.nodes.find((x) => x.uid === activeNode.uid);
                    if (nd) nd.participantUids = (Array.isArray(vals) ? vals : []) as UID[];
                    return p;
                  })
                }
                optionList={project.personas.map((per) => ({ label: `👤 ${per.deep.identity.name}`, value: per.uid }))}
              />
              <Input
                prefix="时序标签"
                value={activeNode.storyTimeLabel}
                onChange={(val) =>
                  updateProject((p) => {
                    const nd = p.narrativeGraph.nodes.find((x) => x.uid === activeNode.uid);
                    if (nd) nd.storyTimeLabel = val;
                    return p;
                  })
                }
              />
            </div>

            <div style={{ marginBottom: 10 }}>
              <Select
                multiple
                style={{ width: '100%' }}
                placeholder="显式关联世界书词条（与关键字触发叠加生效）"
                value={activeNode.loreUids}
                onChange={(vals) =>
                  updateProject((p) => {
                    const nd = p.narrativeGraph.nodes.find((x) => x.uid === activeNode.uid);
                    if (nd) nd.loreUids = (Array.isArray(vals) ? vals : []) as UID[];
                    return p;
                  })
                }
                optionList={project.loreEntries.map((l) => ({ label: `📖 ${l.title}`, value: l.uid }))}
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
            <div style={{ display: 'flex', gap: 6, marginBottom: 12, alignItems: 'center', flexWrap: 'wrap' }}>
              <Select
                placeholder="连向目标节点"
                value={newEdgeTarget}
                onChange={(v) => setNewEdgeTarget(String(v))}
                style={{ width: 170 }}
                optionList={project.narrativeGraph.nodes
                  .filter((n) => n.uid !== activeNode.uid)
                  .map((n) => ({ label: n.title, value: n.uid }))}
              />
              <Input value={newEdgeLabel} onChange={setNewEdgeLabel} placeholder="分支选项文案" style={{ flex: 1, minWidth: 120 }} />
              <Button size="small" onClick={handleAddEdge}>
                连接分支
              </Button>
            </div>

            {/* D70: Node Entity Snapshot Collection */}
            <div
              style={{
                marginBottom: 12,
                padding: 10,
                borderRadius: 10,
                background: 'var(--ip-bg-surface-raised)',
                border: '1px solid var(--ip-border-subtle)',
                fontSize: 11,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, flexWrap: 'wrap', gap: 6 }}>
                <span style={{ fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Layers size={13} style={{ color: 'var(--ip-accent-brass)' }} />
                  节点独立实体快照集（D70 · {activeNode.entitySnapshots?.length ?? 0} 个实体）
                </span>
                <Button
                  size="small"
                  onClick={() => {
                    const snaps = captureNodeEntitySnapshots({
                      node: activeNode,
                      personas: project.personas,
                      loreEntries: project.loreEntries,
                      factions: project.factions,
                      mapDoc: project.mapDoc,
                      previousSnapshots: activeNode.entitySnapshots,
                    });
                    updateProject((p) => {
                      const nd = p.narrativeGraph.nodes.find((x) => x.uid === activeNode.uid);
                      if (nd) nd.entitySnapshots = snaps;
                      return p;
                    }, `采集节点实体快照集（${snaps.length} 实体）`);
                    Toast.success(`已为「${activeNode.title}」采集 ${snaps.length} 份独立实体快照`);
                  }}
                >
                  刷新实体快照
                </Button>
              </div>
              {activeNode.entitySnapshots && activeNode.entitySnapshots.length > 0 ? (
                <div style={{ display: 'grid', gap: 4 }}>
                  {activeNode.entitySnapshots.map((sn) => (
                    <div key={sn.uid} style={{ display: 'flex', justifyContent: 'space-between', gap: 6, padding: '4px 7px', borderRadius: 6, background: 'var(--ip-bg-surface)' }}>
                      <span>
                        <Tag size="small" color={sn.kind === 'character' ? 'amber' : sn.kind === 'place' ? 'green' : 'blue'}>{sn.kind}</Tag>{' '}
                        <b>{sn.entityName}</b> · {sn.stateSummary}
                      </span>
                      <span className="ip-mono" style={{ color: 'var(--ip-text-muted)' }}>
                        {sn.deltaNotes.join(' / ')}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ color: 'var(--ip-text-muted)' }}>
                  点击「刷新实体快照」或在右侧生成/拍板分支时自动记录本节点全部相关人物、地点、事物与势力的独立快照。
                </div>
              )}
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
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, flexWrap: 'wrap', gap: 6 }}>
                <span style={{ fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <ScanSearch size={14} style={{ color: 'var(--ip-accent-jade)' }} />
                  文笔引擎 · 程序性 AI 味扫描（0 Token 零模型调用）
                </span>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <Tag color={aiFlavorReport.score < 20 ? 'green' : aiFlavorReport.score < 50 ? 'amber' : 'red'}>
                    AI 味指数 {aiFlavorReport.score}/100 · {aiFlavorReport.grade}
                  </Tag>
                  {aiFlavorReport.hits.length > 0 && (
                    <Button
                      size="small"
                      type="primary"
                      onClick={() => {
                        const res = scrubAiFlavorProcedural(activeNode.body);
                        if (res.replacementsApplied === 0) {
                          Toast.info('当前命中项建议人工结合语境微调或走润色助手');
                          return;
                        }
                        updateProject((p) => {
                          const nd = p.narrativeGraph.nodes.find((x) => x.uid === activeNode.uid);
                          if (nd) nd.body = res.cleanedText;
                          return p;
                        }, `程序性一键去 AI 味（${res.beforeScore} → ${res.afterScore}）`);
                        Toast.success(`已程序性清理 ${res.replacementsApplied} 处 AI 套话（指数 ${res.beforeScore} → ${res.afterScore}，0 Token）`);
                      }}
                    >
                      一键去 AI 味
                    </Button>
                  )}
                </div>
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
              <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                {activePools.length > 1 && (
                  <Select
                    size="small"
                    value={selectedPoolIndex}
                    onChange={(v) => setSelectedPoolIndex(Number(v))}
                    style={{ width: 132 }}
                    optionList={activePools.map((pl, idx) => ({
                      label: `第 ${activePools.length - idx} 批 (${pl.candidates.length}稿)`,
                      value: idx,
                    }))}
                  />
                )}
                <Tag color="red">留档 {activePools.length} 批</Tag>
              </div>
            </div>

            {latestPool && stitchSelectedIds.length >= 2 && (
              <div
                style={{
                  marginBottom: 10,
                  padding: '8px 12px',
                  borderRadius: 8,
                  background: 'rgba(165, 121, 58, 0.14)',
                  border: '1px solid var(--ip-accent-brass)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: 12,
                }}
              >
                <span>已勾选 {stitchSelectedIds.length} 稿准备缝合（挑选即创作 · 保留全部原候选与人工缝合 diff）</span>
                <Button
                  size="small"
                  type="primary"
                  theme="solid"
                  onClick={() => {
                    const chosenList = latestPool.candidates.filter((c) => stitchSelectedIds.includes(c.id));
                    const stitched = chosenList.map((c) => editingDraftText[c.id] ?? c.text).join('\n\n');
                    pickCandidateInPool(
                      latestPool.uid,
                      chosenList[0].id,
                      stitched,
                      `人工缝合 ${chosenList.map((c) => c.title).join(' + ')}`,
                    );
                    setStitchSelectedIds([]);
                  }}
                >
                  缝合并拍板定稿
                </Button>
              </div>
            )}

            {/* D72 Four-Engine Slot Mounting + D77 Offline Deduction Lock */}
            <div
              style={{
                display: 'grid',
                gap: 8,
                padding: 10,
                borderRadius: 10,
                background: 'var(--ip-bg-surface-raised)',
                border: '1px solid var(--ip-border-subtle)',
                marginBottom: 14,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6, fontSize: 11 }}>
                <span style={{ fontWeight: 700, color: 'var(--ip-accent-brass)' }}>
                  D72 四引擎助手挂载槽（挂载即替换该引擎风格/策略）
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Lock size={11} style={{ color: offlineTestLock ? 'var(--ip-accent-cinnabar)' : 'var(--ip-text-muted)' }} />
                  独立推演禁搜锁（D77 测二）
                  <Switch size="small" checked={offlineTestLock} onChange={setOfflineTestLock} />
                </span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(135px, 1fr))', gap: 6 }}>
                {(
                  [
                    ['persona', '①人物槽'],
                    ['narrative', '②叙事槽'],
                    ['worldview', '③世界观槽'],
                    ['polish', '④文笔槽'],
                  ] as const
                ).map(([slotKey, label]) => (
                  <Select
                    key={slotKey}
                    size="small"
                    placeholder={label}
                    value={engineSlotUids[slotKey] ?? ''}
                    onChange={(v) => {
                      const val = v ? (String(v) as UID) : undefined;
                      setEngineSlotUid(slotKey, val);
                      if (slotKey === 'polish') setPolisherUid(val ?? '');
                    }}
                    optionList={[
                      { label: `${label}：默认内置`, value: '' },
                      ...polisherOptions,
                    ]}
                  />
                ))}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '140px 1fr auto', gap: 10, alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--ip-text-muted)' }}>平行分支数 N = {parallelN}</div>
                  <Slider min={1} max={5} step={1} value={parallelN} onChange={(v) => setParallelN(Number(v))} />
                </div>
                <div style={{ fontSize: 11, color: 'var(--ip-text-muted)' }}>
                  体量标尺：300–2500 字/支 · 多轮变化链 + 实体快照差分
                </div>
                <Button type="primary" theme="solid" icon={<Sparkles size={15} />} loading={generating} onClick={handleGenerate}>
                  生成平行 {parallelN} 支
                </Button>
              </div>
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
                        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                          {cand.wordCount !== undefined && (
                            <Tag size="small" color={cand.lenCheck ? 'green' : 'amber'}>
                              {cand.wordCount}字{cand.lenCheck ? ' ✓' : ''}
                            </Tag>
                          )}
                          {cand.changeChain && (
                            <Tag size="small" color="blue">{cand.changeChain.genre}</Tag>
                          )}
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
                        autosize={{ minRows: 4, maxRows: 10 }}
                        onChange={(v) => setEditingDraftText((prev) => ({ ...prev, [cand.id]: v }))}
                      />

                      {/* Collapsible ChangeChain Dual-Track Trace (Inner Monologue + Overt + StateEffects) */}
                      {cand.changeChain && cand.changeChain.beats.length > 0 && (
                        <div style={{ marginTop: 6 }}>
                          <Button
                            size="small"
                            theme="borderless"
                            onClick={() =>
                              setExpandedChainIds((prev) => ({ ...prev, [cand.id]: !prev[cand.id] }))
                            }
                          >
                            {expandedChainIds[cand.id]
                              ? '▾ 收起多轮实体变化链（ChangeChain）'
                              : `▸ 展开多轮实体变化链（${cand.changeChain.beats.length} 拍 · 含内心独白与快照差分）`}
                          </Button>
                          {expandedChainIds[cand.id] && (
                            <div style={{ marginTop: 4, padding: 8, borderRadius: 8, background: 'var(--ip-bg-surface)', fontSize: 11, display: 'grid', gap: 6 }}>
                              {cand.changeChain.beats.map((b, bi) => (
                                <div key={bi} style={{ paddingBottom: 5, borderBottom: '1px dashed var(--ip-border-subtle)' }}>
                                  <div>
                                    <b>R{b.round} · {b.actorName}</b> [{b.emotionBefore}→{b.emotionAfter}] · {b.intentLabel}
                                  </div>
                                  <div style={{ color: 'var(--ip-accent-brass)', fontStyle: 'italic' }}>{b.innerMonologue}</div>
                                  {b.stateEffects.length > 0 && (
                                    <div className="ip-mono" style={{ color: 'var(--ip-accent-jade)' }}>
                                      状态差分：{b.stateEffects.map((e) => `${e.field}: ${e.before}→${e.after}`).join('；')}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      <div style={{ marginTop: 6, fontSize: 11, color: 'var(--ip-text-muted)', display: 'grid', gap: 2 }}>
                        {cand.engineTrace.map((st, idx) => (
                          <div key={idx}>
                            [{st.engine} · {st.mode}] {st.summary}
                          </div>
                        ))}
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, flexWrap: 'wrap', gap: 6 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <Button
                            size="small"
                            type={stitchSelectedIds.includes(cand.id) ? 'warning' : 'tertiary'}
                            onClick={() =>
                              setStitchSelectedIds((prev) =>
                                prev.includes(cand.id) ? prev.filter((id) => id !== cand.id) : [...prev, cand.id],
                              )
                            }
                          >
                            {stitchSelectedIds.includes(cand.id) ? '✓ 已加入缝合' : '+ 勾选缝合'}
                          </Button>
                        </div>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          <Button
                            size="small"
                            onClick={() =>
                              pickCandidateInPool(latestPool.uid, cand.id, draftVal, undefined, {
                                spawnNextSnapshotNode: true,
                              })
                            }
                          >
                            选此支并派生下节点快照
                          </Button>
                          <Button
                            size="small"
                            type={isPicked ? 'tertiary' : 'primary'}
                            theme="solid"
                            icon={<Check size={14} />}
                            onClick={() => pickCandidateInPool(latestPool.uid, cand.id, draftVal)}
                          >
                            {isPicked ? '重新以此定稿' : '拍板写入本节点'}
                          </Button>
                        </div>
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
        <TextArea className="ip-mono" value={fountainText} onChange={setFountainText} autosize={{ minRows: 12, maxRows: 20 }} />
      </Modal>

      {/* Pro Long-Form Novel -> World Tree Decomposer Modal (Supports 西游记 TXT / UTF-8 & GBK / Chapters / What-If Forks) */}
      <Modal
        title="整书 / 长篇小说 → 世界树叙事树全要素拆解引擎（0 Token 离线极速）"
        visible={adaptModalOpen}
        onCancel={() => setAdaptModalOpen(false)}
        onOk={handleApplyNovelDecomposition}
        okText={decomposeMode === 'replace-worldtree' ? '一键拆解并重建世界树' : '追加分支到当前节点'}
        okButtonProps={{ disabled: !novelPreview }}
        width={760}
      >
        <div style={{ display: 'grid', gap: 12 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <input ref={novelFileRef} type="file" accept=".txt,.md" style={{ display: 'none' }} onChange={handleUploadNovelFile} />
            <Button size="small" icon={<FileUp size={14} />} onClick={() => novelFileRef.current?.click()}>
              上传本地 .txt / .md 小说（自动兼容 UTF-8 / GBK）
            </Button>
            <Button
              size="small"
              type="primary"
              icon={<BookOpenCheck size={14} />}
              onClick={() => {
                setNovelInput(JOURNEY_TO_THE_WEST_SAMPLE);
                setNovelWorkTitle('西游记 · 世界树互动改编版');
              }}
            >
              一键载入《西游记 · 前五回》实测样本
            </Button>
            <Input
              size="small"
              style={{ flex: 1, minWidth: 160 }}
              prefix="作品名"
              placeholder="留空自动识别"
              value={novelWorkTitle}
              onChange={setNovelWorkTitle}
            />
          </div>

          <div
            style={{
              display: 'flex',
              gap: 14,
              flexWrap: 'wrap',
              alignItems: 'center',
              padding: '8px 12px',
              borderRadius: 8,
              background: 'var(--ip-bg-surface-raised)',
              fontSize: 12,
            }}
          >
            <Select
              size="small"
              value={decomposeMode}
              onChange={(v) => setDecomposeMode(v as typeof decomposeMode)}
              style={{ width: 250 }}
              optionList={[
                { label: '重建整棵世界树（覆盖叙事+抽取人物/地图/世界书）', value: 'replace-worldtree' },
                { label: '仅追加叙事节点到当前选中节点后方', value: 'append-branches' },
              ]}
            />
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              自动生成假想互动分岔（What-If）
              <Switch size="small" checked={enableWhatIf} onChange={setEnableWhatIf} />
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              单节拍字数上限
              <Select
                size="small"
                value={maxSceneChars}
                onChange={(v) => setMaxSceneChars(Number(v))}
                style={{ width: 96 }}
                optionList={[
                  { label: '280字', value: 280 },
                  { label: '420字', value: 420 },
                  { label: '700字', value: 700 },
                ]}
              />
            </span>
          </div>

          <TextArea
            value={novelInput}
            onChange={setNovelInput}
            autosize={{ minRows: 7, maxRows: 12 }}
            placeholder="支持单换行古典章回体（如「第一回 灵根育孕源流出…」「第二回…」）或现代网文（第1章…），直接粘贴或点上方按钮上传 .txt 文件…"
          />

          {/* Real-time Decomposition Preview Panel */}
          {novelPreview && (
            <div
              style={{
                padding: 12,
                borderRadius: 10,
                border: '1px solid var(--ip-accent-jade)',
                background: 'rgba(44, 107, 91, 0.08)',
                fontSize: 12,
                display: 'grid',
                gap: 6,
              }}
            >
              <div style={{ fontWeight: 700, color: 'var(--ip-accent-jade)' }}>
                ✓ 实时拆解预览：《{novelPreview.workTitle}》（{novelPreview.stats.totalChars.toLocaleString()} 字 · 0 Token）
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <Tag color="amber">章回 {novelPreview.stats.chaptersCount} 回</Tag>
                <Tag color="green">叙事节点 {novelPreview.stats.nodesCount} 个</Tag>
                <Tag color="red">假想分岔 {novelPreview.stats.whatIfBranchesCount} 条</Tag>
                <Tag color="blue">人物 {novelPreview.stats.personasCount} 位</Tag>
                <Tag color="violet">地图地标 {novelPreview.stats.poisCount} 处</Tag>
                <Tag>世界书法宝/设定 {novelPreview.stats.loreCount} 条</Tag>
              </div>
              <div style={{ color: 'var(--ip-text-secondary)' }}>
                <b>识别章回：</b>
                {novelPreview.chapters.map((c) => `${c.chapterTag}(${c.sceneCount}场/${c.branchCount}分岔)`).join(' → ')}
              </div>
              {novelPreview.personas.length > 0 && (
                <div style={{ color: 'var(--ip-text-secondary)' }}>
                  <b>抽取人物：</b>
                  {novelPreview.personas.map((p) => p.deep.identity.name).join('、')}
                </div>
              )}
              {novelPreview.pois.length > 0 && (
                <div style={{ color: 'var(--ip-text-secondary)' }}>
                  <b>抽取地标（自动绑地图）：</b>
                  {novelPreview.pois.map((p) => p.name).join('、')}
                </div>
              )}
              {novelPreview.loreEntries.length > 0 && (
                <div style={{ color: 'var(--ip-text-secondary)' }}>
                  <b>抽取世界书：</b>
                  {novelPreview.loreEntries.map((l) => l.title).join('、')}
                </div>
              )}
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};

export const NarrativeStudioView: React.FC = () => (
  <ReactFlowProvider>
    <NarrativeStudioInner />
  </ReactFlowProvider>
);
