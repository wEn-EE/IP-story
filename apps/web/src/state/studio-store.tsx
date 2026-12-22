import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Toast } from '@douyinfe/semi-ui';
import type {
  CandidatePool,
  DualTimelineEvent,
  FactionPoliticalEconomy,
  LoreEntry,
  MapDocument,
  MountablePack,
  NarrativeEdge,
  NarrativeNode,
  PersonaCard,
  RelationEdge,
  UID,
} from '@ip-hua/contracts';
import {
  AssistantMarketEngine,
  CapabilitySandbox,
  CommerceEngine,
  ContentAddressedStore,
  EventBus,
  MountSystem,
  SummaryEngine,
  TokenMeter,
  VersionDagEngine,
  commitCandidatePick,
  createUid,
  plantWorldTree,
  runFourEnginePipeline,
  type ProjectWorkspaceData,
} from '@ip-hua/core';
import {
  AiGatewayAdapter,
  CommunityForumAdapter,
  IdbStorageAdapter,
  MultiFacetSearchAdapter,
  type AiGatewayConfig,
} from '@ip-hua/adapters';
import { BUILTIN_MOUNTABLE_PACKS, THEME_TOKEN_MAP, tokensToCssVars } from '@ip-hua/design-tokens';

export type StudioTab =
  | 'tree'
  | 'narrative'
  | 'persona'
  | 'world'
  | 'map'
  | 'relation-timeline'
  | 'history-ledger'
  | 'player-export'
  | 'assistants'
  | 'ecosystem';

export interface StudioContextValue {
  project: ProjectWorkspaceData;
  activeTab: StudioTab;
  setActiveTab: (tab: StudioTab) => void;
  selectedUid: UID | null;
  setSelectedUid: (uid: UID | null) => void;
  jumpToUid: (uid: UID) => void;
  leftRailCollapsed: boolean;
  setLeftRailCollapsed: (v: boolean) => void;

  // Core engines (single source of truth across entire app)
  store: ContentAddressedStore;
  dag: VersionDagEngine;
  meter: TokenMeter;
  bus: EventBus;
  sandbox: CapabilitySandbox;
  search: MultiFacetSearchAdapter;
  summaryEngine: SummaryEngine;
  assistantMarket: AssistantMarketEngine;
  commerce: CommerceEngine;
  mountSystem: MountSystem;
  forum: CommunityForumAdapter;
  aiGateway: AiGatewayAdapter;

  // Reactivity version tick for engine state updates
  rev: number;
  bumpRev: () => void;

  // Project library (IndexedDB true local-first persistence across page reloads!)
  savedProjects: Array<{ uid: string; title: string; updatedAt: string }>;
  switchProject: (workUid: string) => Promise<void>;
  deleteSavedProject: (workUid: string) => Promise<void>;

  // Project mutations (all auto-commit & sync CAS/search/idb)
  updateProject: (updater: (prev: ProjectWorkspaceData) => ProjectWorkspaceData, commitMessage?: string) => void;
  plantNewProject: (params: { templateId: string; title?: string; logline?: string; stylePackId?: string }) => void;
  replaceProject: (next: ProjectWorkspaceData, commitMessage?: string) => void;
  rollbackToVersion: (versionUid: UID) => void;
  manualCheckpoint: (message: string, branch?: string) => void;

  // Core loop: Four-Engine Pipeline -> Parallel N Drafts -> Pick & ProcessArchive
  generateCandidatesForNode: (nodeUid: UID, n?: number, polisherUid?: UID) => Promise<CandidatePool>;
  pickCandidateInPool: (poolUid: UID, candidateId: UID, editedText?: string, reason?: string) => void;

  // Mountable skins & packs
  activeSkinId: string;
  mountPack: (packId: string) => void;
  updateAiGatewayConfig: (patch: Partial<AiGatewayConfig>) => void;

  // Golden path progress tracker (§15 10 steps)
  goldenStepsDone: Set<string>;
  markGoldenStep: (stepKey: string) => void;
  syncStatus: 'saved' | 'saving';
}

const StudioContext = createContext<StudioContextValue | null>(null);

export const StudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const storeRef = useRef(new ContentAddressedStore());
  const dagRef = useRef(new VersionDagEngine());
  const meterRef = useRef(new TokenMeter());
  const busRef = useRef(new EventBus());
  const sandboxRef = useRef(new CapabilitySandbox({ tier: 'readonly', writableRoot: 'play://' }));
  const searchRef = useRef(new MultiFacetSearchAdapter());
  const summaryRef = useRef(new SummaryEngine());
  const assistantRef = useRef(new AssistantMarketEngine());
  const commerceRef = useRef(new CommerceEngine('local-author'));
  const mountRef = useRef(new MountSystem(BUILTIN_MOUNTABLE_PACKS));
  const forumRef = useRef(new CommunityForumAdapter());
  const idbRef = useRef(new IdbStorageAdapter());

  const [project, setProject] = useState<ProjectWorkspaceData>(() =>
    plantWorldTree({ templateId: 'tpl-female-modern-orthodox' }),
  );
  const aiGatewayRef = useRef(
    new AiGatewayAdapter({}, { tokenMeter: meterRef.current, workUid: project.work.uid }),
  );

  const [activeTab, setActiveTab] = useState<StudioTab>('tree');
  const [selectedUid, setSelectedUid] = useState<UID | null>(project.narrativeGraph.nodes[0]?.uid ?? null);
  const [leftRailCollapsed, setLeftRailCollapsed] = useState(false);
  const [activeSkinId, setActiveSkinId] = useState('pack-female-modern-orthodox-premium');
  const [rev, setRev] = useState(0);
  const [syncStatus, setSyncStatus] = useState<'saved' | 'saving'>('saved');
  const [goldenStepsDone, setGoldenStepsDone] = useState<Set<string>>(() => new Set(['plant', 'style']));
  const [savedProjects, setSavedProjects] = useState<Array<{ uid: string; title: string; updatedAt: string }>>([]);

  const bumpRev = useCallback(() => setRev((r) => r + 1), []);

  const markGoldenStep = useCallback((stepKey: string) => {
    setGoldenStepsDone((prev) => {
      if (prev.has(stepKey)) return prev;
      const next = new Set(prev);
      next.add(stepKey);
      return next;
    });
  }, []);

  // Index CAS + Search whenever project changes
  const syncEngines = useCallback((proj: ProjectWorkspaceData) => {
    const store = storeRef.current;
    store.put({ uid: proj.work.uid, type: 'work', title: proj.work.title, payload: proj.work, namespace: 'author://' }, 'author://');
    for (const p of proj.personas) {
      store.put({ uid: p.uid, type: 'persona', title: p.deep.identity.name, payload: p, tags: p.tags, namespace: 'author://' }, 'author://');
    }
    for (const l of proj.loreEntries) {
      store.put({ uid: l.uid, type: 'lore', title: l.title, payload: l, tags: l.keys, canonLevel: l.canonLevel, namespace: 'author://' }, 'author://');
    }
    for (const f of proj.factions) {
      store.put({ uid: f.uid, type: 'faction', title: f.name, payload: f, namespace: 'author://' }, 'author://');
    }
    for (const poi of proj.mapDoc.pois) {
      store.put({ uid: poi.uid, type: 'poi', title: poi.name, payload: poi, namespace: 'author://' }, 'author://');
    }
    for (const n of proj.narrativeGraph.nodes) {
      store.put({ uid: n.uid, type: 'node', title: n.title, payload: n, tags: n.tags, canonLevel: n.canonLevel, namespace: 'author://' }, 'author://');
    }
    searchRef.current.indexProject(proj);
  }, []);

  // Initial commit & seed market listing
  useEffect(() => {
    syncEngines(project);
    if (dagRef.current.listVersions(project.work.uid).length === 0) {
      dagRef.current.commit({
        work: project.work.uid,
        message: `种树开档：${project.work.title}`,
        stateData: project as unknown as Record<string, unknown>,
      });
      meterRef.current.recordCreation({
        work: project.work.uid,
        action: 'plant_tree',
        targetUid: project.work.uid,
        summary: `开档《${project.work.title}》`,
        wordDelta: project.narrativeGraph.nodes.reduce((s, n) => s + n.body.length, 0),
        actorKind: 'human',
      });
    }
    if (commerceRef.current.listMarketListings().length === 0) {
      commerceRef.current.listAssetOnMarket({
        assetUid: project.personas[0].uid,
        assetType: 'persona',
        title: '沈知微 · 深度人设卡模板（含大五/状态机）',
        description: '精品女频现代悬疑女主骨架，含双通道滑杆与情绪触发器，支持一键派生复用。',
        sellerId: 'official',
        pricePoints: 40,
        priceCny: 6,
        aiDisclosure: { usesAi: false, models: [], humanContributionNote: '100% 人工设计骨架' },
        derivedFrom: [],
        tags: ['人设卡', '女频精品', 'UID商品'],
      });
      commerceRef.current.listAssetOnMarket({
        assetUid: project.loreEntries[0].uid,
        assetType: 'lore',
        title: '梅雨旧城世界书词条包（兼容酒馆 JSON）',
        description: '含程序性规则约束与 Lost-in-the-Middle 优先级标注。',
        sellerId: 'creator-zhiwei',
        pricePoints: 30,
        priceCny: 4,
        aiDisclosure: { usesAi: true, models: ['qwen4-max'], humanContributionNote: '人工设定主干，AI 辅助润色描述' },
        derivedFrom: [],
        tags: ['世界书', '酒馆互通'],
      });
    }
    bumpRev();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Apply mounted skin tokens onto document root (零改代码热换肤)
  useEffect(() => {
    const tokens = THEME_TOKEN_MAP[activeSkinId] ?? THEME_TOKEN_MAP['pack-female-modern-orthodox-premium'];
    const vars = tokensToCssVars(tokens);
    const root = document.documentElement;
    for (const [k, v] of Object.entries(vars)) {
      root.style.setProperty(k, v);
    }
    document.body.setAttribute('data-ip-mode', tokens.mode);
    document.body.setAttribute('data-ip-skin', tokens.id);
    if (tokens.mode === 'dark') {
      document.body.setAttribute('theme-mode', 'dark');
    } else {
      document.body.removeAttribute('theme-mode');
    }
  }, [activeSkinId]);

  // Auto-hydrate last active project + project library from IndexedDB on startup (存档绝不丢失!)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const lastUid = await idbRef.current.getKv<string>('active-work-uid');
        const metas = await idbRef.current.listProjectMetas();
        if (cancelled) return;
        setSavedProjects(metas);
        if (lastUid) {
          const restored = await idbRef.current.loadProject(lastUid);
          if (!cancelled && restored?.work?.uid) {
            setProject(restored);
            syncEngines(restored);
            setSelectedUid(restored.narrativeGraph.entryNodeUid ?? restored.narrativeGraph.nodes[0]?.uid ?? null);
            if (dagRef.current.listVersions(restored.work.uid).length === 0) {
              dagRef.current.commit({
                work: restored.work.uid,
                message: `从 IndexedDB 恢复：《${restored.work.title}》`,
                stateData: restored as unknown as Record<string, unknown>,
              });
            }
            bumpRev();
            return;
          }
        }
        // First visit: persist initial flagship project to IndexedDB
        await idbRef.current.saveProject(project);
        await idbRef.current.setKv('active-work-uid', project.work.uid);
        if (!cancelled) {
          setSavedProjects(await idbRef.current.listProjectMetas());
        }
      } catch {
        // Fallback to in-memory gracefully
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const persistProject = useCallback(
    (next: ProjectWorkspaceData) => {
      setSyncStatus('saving');
      syncEngines(next);
      void idbRef.current
        .saveProject(next)
        .then(() => idbRef.current.setKv('active-work-uid', next.work.uid))
        .then(() => idbRef.current.listProjectMetas())
        .then((metas) => setSavedProjects(metas))
        .finally(() => setSyncStatus('saved'));
    },
    [syncEngines],
  );

  const switchProject = useCallback(
    async (workUid: string) => {
      const loaded = await idbRef.current.loadProject(workUid);
      if (!loaded) {
        Toast.error('未在本地库中找到该工程');
        return;
      }
      setProject(loaded);
      syncEngines(loaded);
      await idbRef.current.setKv('active-work-uid', loaded.work.uid);
      setSelectedUid(loaded.narrativeGraph.entryNodeUid ?? loaded.narrativeGraph.nodes[0]?.uid ?? null);
      if (dagRef.current.listVersions(loaded.work.uid).length === 0) {
        dagRef.current.commit({
          work: loaded.work.uid,
          message: `切换工程：《${loaded.work.title}》`,
          stateData: loaded as unknown as Record<string, unknown>,
        });
      }
      bumpRev();
      Toast.success(`已切换至世界树工程《${loaded.work.title}》`);
    },
    [syncEngines, bumpRev],
  );

  const deleteSavedProject = useCallback(
    async (workUid: string) => {
      if (workUid === project.work.uid) {
        Toast.warning('请先切换到其他工程后再删除当前工程');
        return;
      }
      await idbRef.current.deleteProject(workUid);
      setSavedProjects(await idbRef.current.listProjectMetas());
      Toast.success('已从本地库移除该工程');
    },
    [project.work.uid],
  );

  const manualCheckpoint = useCallback(
    (message: string, branch = 'main') => {
      dagRef.current.commit({
        work: project.work.uid,
        branch,
        message: message.trim() || '手动快照里程碑',
        stateData: project as unknown as Record<string, unknown>,
      });
      meterRef.current.recordCreation({
        work: project.work.uid,
        action: 'human_edit',
        summary: `手动里程碑 [${branch}]：${message.trim() || '快照'}`,
        wordDelta: 0,
        actorKind: 'human',
      });
      bumpRev();
      Toast.success(`已创建历史树快照「${message.trim() || '手动里程碑'}」(${branch})`);
    },
    [project, bumpRev],
  );

  const updateProject = useCallback(
    (updater: (prev: ProjectWorkspaceData) => ProjectWorkspaceData, commitMessage?: string) => {
      setProject((prev) => {
        const next = updater(structuredClone(prev));
        next.work.updatedAt = new Date().toISOString();
        persistProject(next);
        if (commitMessage) {
          dagRef.current.commit({
            work: next.work.uid,
            message: commitMessage,
            stateData: next as unknown as Record<string, unknown>,
          });
          meterRef.current.recordCreation({
            work: next.work.uid,
            action: 'human_edit',
            summary: commitMessage,
            wordDelta: 0,
            actorKind: 'human',
          });
          busRef.current.emit('project:committed', { message: commitMessage, workUid: next.work.uid });
        }
        return next;
      });
      bumpRev();
    },
    [persistProject, bumpRev],
  );

  const replaceProject = useCallback(
    (next: ProjectWorkspaceData, commitMessage = '导入/恢复项目状态') => {
      setProject(structuredClone(next));
      persistProject(next);
      dagRef.current.commit({
        work: next.work.uid,
        message: commitMessage,
        stateData: next as unknown as Record<string, unknown>,
      });
      setSelectedUid(next.narrativeGraph.nodes[0]?.uid ?? null);
      bumpRev();
    },
    [persistProject, bumpRev],
  );

  const plantNewProject = useCallback(
    (params: { templateId: string; title?: string; logline?: string; stylePackId?: string }) => {
      const fresh = plantWorldTree(params);
      replaceProject(fresh, `种树开档：${fresh.work.title}`);
      if (params.stylePackId && THEME_TOKEN_MAP[params.stylePackId]) {
        setActiveSkinId(params.stylePackId);
      }
      markGoldenStep('plant');
      forumRef.current.trackFunnelEvent({
        eventName: 'tree_planted',
        channel: 'web-demo',
        workUid: fresh.work.uid,
        properties: { templateId: params.templateId },
      });
      Toast.success(`已种下新世界树《${fresh.work.title}》`);
    },
    [replaceProject, markGoldenStep],
  );

  const rollbackToVersion = useCallback(
    (versionUid: UID) => {
      const res = dagRef.current.rollbackToVersion(versionUid);
      const restored = res.restoredState as unknown as ProjectWorkspaceData;
      if (restored?.work?.uid) {
        setProject(structuredClone(restored));
        persistProject(restored);
        markGoldenStep('rollback');
        meterRef.current.recordCreation({
          work: restored.work.uid,
          action: 'rollback',
          summary: res.rollbackVersion.message,
          wordDelta: 0,
          actorKind: 'human',
        });
        bumpRev();
        Toast.success(`已回滚：${res.rollbackVersion.message}`);
      }
    },
    [persistProject, markGoldenStep, bumpRev],
  );

  /** 一键超链跳转：任何 UID 都能直达对应域并选中该对象（§6.1 / §18） */
  const jumpToUid = useCallback(
    (uid: UID) => {
      setSelectedUid(uid);
      const kind = uid.split(':')[1];
      if (kind === 'persona') setActiveTab('persona');
      else if (kind === 'lore' || kind === 'faction') setActiveTab('world');
      else if (kind === 'poi' || kind === 'region' || kind === 'map') setActiveTab('map');
      else if (kind === 'node' || kind === 'pool' || kind === 'candidate') setActiveTab('narrative');
      else if (kind === 'timeline' || kind === 'relation') setActiveTab('relation-timeline');
      else if (kind === 'assistant') setActiveTab('assistants');
      else if (kind === 'save' || kind === 'snapshot') setActiveTab('history-ledger');
      busRef.current.emit('uid:jumped', { uid });
    },
    [],
  );

  /** §2 核心创作回路：四引擎生成平行 N 稿候选池（默认 3，1-5 可调） */
  const generateCandidatesForNode = useCallback(
    async (nodeUid: UID, n = 3, polisherUid?: UID): Promise<CandidatePool> => {
      const node = project.narrativeGraph.nodes.find((nd) => nd.uid === nodeUid);
      if (!node) throw new Error('节点不存在');
      const polisher = polisherUid
        ? assistantRef.current.getAssistant(polisherUid) ?? undefined
        : assistantRef.current.listAssistants().find((a) => a.role === 'style-polisher');

      const gwConfig = aiGatewayRef.current.getConfig();
      const useOnlineLlm = gwConfig.mode !== 'procedural-offline' && Boolean(gwConfig.apiKey.trim());

      const pool = await runFourEnginePipeline({
        workUid: project.work.uid,
        node,
        personas: project.personas,
        loreEntries: project.loreEntries,
        mapDoc: project.mapDoc,
        polisherAssistant: polisher,
        n,
        baseSeed: Math.floor(Date.now() % 100000),
        useLlm: {
          persona: useOnlineLlm && Boolean(project.work.aiEnabledByModule.persona),
          narrative: useOnlineLlm && Boolean(project.work.aiEnabledByModule.narrative),
          polish: useOnlineLlm && Boolean(project.work.aiEnabledByModule.polish),
        },
        llm: aiGatewayRef.current,
        tokenMeter: meterRef.current,
      });

      updateProject((prev) => {
        prev.candidatePools = [pool, ...prev.candidatePools];
        const target = prev.narrativeGraph.nodes.find((x) => x.uid === nodeUid);
        if (target) target.activePoolUid = pool.uid;
        return prev;
      });
      meterRef.current.recordCreation({
        work: project.work.uid,
        action: 'generate_candidates',
        targetUid: pool.uid,
        summary: `四引擎管线生成平行 ${pool.candidates.length} 稿（${node.title}）`,
        wordDelta: 0,
        actorKind: useOnlineLlm ? 'model' : 'system',
      });
      bumpRev();
      return pool;
    },
    [project, updateProject, bumpRev],
  );

  /** §2.1 挑选即创作：拍板/缝合候选并写入 ProcessArchive + VersionDAG，全部候选永久留档 */
  const pickCandidateInPool = useCallback(
    (poolUid: UID, candidateId: UID, editedText?: string, reason?: string) => {
      const pool = project.candidatePools.find((p) => p.uid === poolUid);
      if (!pool) return;
      const res = commitCandidatePick({
        pool,
        chosenCandidateId: candidateId,
        editedText,
        reason,
        archive: project.processArchive,
        versionDag: dagRef.current,
        workStateSnapshot: project as unknown as Record<string, unknown>,
      });

      updateProject((prev) => {
        prev.candidatePools = prev.candidatePools.map((p) => (p.uid === poolUid ? res.updatedPool : p));
        prev.processArchive = res.updatedArchive;
        const targetNode = prev.narrativeGraph.nodes.find((n) => n.uid === pool.nodeUid);
        if (targetNode) {
          targetNode.body = res.finalText;
          targetNode.snapshotUid = res.snapshot?.uid;
        }
        return prev;
      });

      meterRef.current.recordCreation({
        work: project.work.uid,
        action: 'pick_candidate',
        targetUid: candidateId,
        summary: `从 ${pool.candidates.length} 稿中拍板定稿并写入过程档案`,
        wordDelta: res.finalText.length,
        actorKind: 'human',
      });
      forumRef.current.trackFunnelEvent({
        eventName: 'candidate_picked',
        channel: 'web-demo',
        workUid: project.work.uid,
        properties: { poolSize: pool.candidates.length },
      });
      markGoldenStep('narrative');
      Toast.success('已拍板定稿，全部候选保留在档案池中随时可回滚！');
    },
    [project, updateProject, markGoldenStep],
  );

  const mountPack = useCallback(
    (packId: string) => {
      const pack: MountablePack = mountRef.current.mountPack(packId);
      if (pack.packKind === 'skin' && THEME_TOKEN_MAP[pack.id]) {
        setActiveSkinId(pack.id);
      }
      if (pack.operationLayout?.leftRailCollapsed !== undefined) {
        setLeftRailCollapsed(pack.operationLayout.leftRailCollapsed);
      }
      markGoldenStep('style');
      bumpRev();
      Toast.success(`已热挂载「${pack.name}」（零代码改动即刻生效）`);
    },
    [markGoldenStep, bumpRev],
  );

  const updateAiGatewayConfig = useCallback(
    (patch: Partial<AiGatewayConfig>) => {
      aiGatewayRef.current.updateConfig(patch);
      bumpRev();
    },
    [bumpRev],
  );

  const value = useMemo<StudioContextValue>(
    () => ({
      project,
      activeTab,
      setActiveTab,
      selectedUid,
      setSelectedUid,
      jumpToUid,
      leftRailCollapsed,
      setLeftRailCollapsed,
      store: storeRef.current,
      dag: dagRef.current,
      meter: meterRef.current,
      bus: busRef.current,
      sandbox: sandboxRef.current,
      search: searchRef.current,
      summaryEngine: summaryRef.current,
      assistantMarket: assistantRef.current,
      commerce: commerceRef.current,
      mountSystem: mountRef.current,
      forum: forumRef.current,
      aiGateway: aiGatewayRef.current,
      rev,
      bumpRev,
      savedProjects,
      switchProject,
      deleteSavedProject,
      updateProject,
      plantNewProject,
      replaceProject,
      rollbackToVersion,
      manualCheckpoint,
      generateCandidatesForNode,
      pickCandidateInPool,
      activeSkinId,
      mountPack,
      updateAiGatewayConfig,
      goldenStepsDone,
      markGoldenStep,
      syncStatus,
    }),
    [
      project,
      activeTab,
      selectedUid,
      jumpToUid,
      leftRailCollapsed,
      rev,
      bumpRev,
      savedProjects,
      switchProject,
      deleteSavedProject,
      updateProject,
      plantNewProject,
      replaceProject,
      rollbackToVersion,
      manualCheckpoint,
      generateCandidatesForNode,
      pickCandidateInPool,
      activeSkinId,
      mountPack,
      updateAiGatewayConfig,
      goldenStepsDone,
      markGoldenStep,
      syncStatus,
    ],
  );

  return <StudioContext.Provider value={value}>{children}</StudioContext.Provider>;
};

export function useStudio(): StudioContextValue {
  const ctx = useContext(StudioContext);
  if (!ctx) throw new Error('useStudio must be used within StudioProvider');
  return ctx;
}
