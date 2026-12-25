import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Toast } from '@douyinfe/semi-ui';
import type {
  CandidatePool,
  DlcBundle,
  MountablePack,
  SceneProfileId,
  UID,
  UiAnimTier,
  UiDensity,
  UiProfile,
} from '@ip-hua/contracts';
import {
  AssistantMarketEngine,
  BUILTIN_DLC_BUNDLES,
  CapabilitySandbox,
  CommerceEngine,
  ContentAddressedStore,
  EventBus,
  MountSystem,
  SummaryEngine,
  TokenMeter,
  VersionDagEngine,
  buildDlcAssistantArtifact,
  captureNodeEntitySnapshots,
  commitCandidatePick,
  createBuiltinAssistants,
  createUid,
  getDlcBundle,
  getUiProfile,
  instantiateDlcMapSkeleton,
  instantiateDlcPersonaEmbryo,
  plantWorldTree,
  runFourEnginePipeline,
  runHiddenTropeOneSentenceStudio,
  type EngineSlotMounts,
  type OneSentenceTropeOutput,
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

export interface EngineSlotUidMap {
  persona?: UID;
  narrative?: UID;
  worldview?: UID;
  polish?: UID;
}

export interface StudioContextValue {
  project: ProjectWorkspaceData;
  activeTab: StudioTab;
  setActiveTab: (tab: StudioTab) => void;
  selectedUid: UID | null;
  setSelectedUid: (uid: UID | null) => void;
  jumpToUid: (uid: UID) => void;
  leftRailCollapsed: boolean;
  setLeftRailCollapsed: (v: boolean) => void;

  // D73: UI Profile Grading + L1/L2/L3 Appearance Controls
  activeProfileId: SceneProfileId;
  activeProfile: UiProfile;
  setActiveProfileId: (id: SceneProfileId) => void;
  uiDensity: UiDensity;
  setUiDensity: (d: UiDensity) => void;
  uiAnimTier: UiAnimTier;
  setUiAnimTier: (t: UiAnimTier) => void;

  // D75: Global First-Class Port Center Modal
  portCenterOpen: boolean;
  setPortCenterOpen: (v: boolean) => void;

  // D72: Four-Engine Slot Mounting + D77 Offline Deduction Lock
  engineSlotUids: EngineSlotUidMap;
  setEngineSlotUid: (slot: keyof EngineSlotUidMap, uid?: UID) => void;
  offlineTestLock: boolean;
  setOfflineTestLock: (v: boolean) => void;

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
  forkCurrentProject: (customTitle?: string) => void;

  // Project mutations (all auto-commit & sync CAS/search/idb)
  updateProject: (updater: (prev: ProjectWorkspaceData) => ProjectWorkspaceData, commitMessage?: string) => void;
  plantNewProject: (params: { templateId: string; title?: string; logline?: string; stylePackId?: string }) => void;
  replaceProject: (next: ProjectWorkspaceData, commitMessage?: string) => void;
  rollbackToVersion: (versionUid: UID) => void;
  manualCheckpoint: (message: string, branch?: string) => void;

  // Core loop: Four-Engine Pipeline -> Parallel N Drafts (300-2500w) -> Pick -> EntitySnapshot Chain
  generateCandidatesForNode: (nodeUid: UID, n?: number, polisherUid?: UID) => Promise<CandidatePool>;
  pickCandidateInPool: (
    poolUid: UID,
    candidateId: UID,
    editedText?: string,
    reason?: string,
    options?: { spawnNextSnapshotNode?: boolean },
  ) => void;

  // Mountable skins, packs & 4-Layer DLC system
  activeSkinId: string;
  mountPack: (packId: string) => void;
  activeDlcId: string;
  activeDlc: DlcBundle;
  mountDlcBundle: (dlcId: string) => void;
  applyDlcMapSkeleton: (skeletonId: string, dlcId?: string) => void;
  spawnPersonaFromDlcEmbryo: (embryoId: string, customName?: string, dlcId?: string) => void;
  createNodeFromOneSentenceTrope: (params: {
    dlcId?: string;
    oneSentence: string;
    selections: { 定人?: string; 定场?: string; 定局?: string; 定钩?: string };
    seed?: number;
  }) => { output: OneSentenceTropeOutput; nodeUid: UID; poolUid: UID };
  updateAiGatewayConfig: (patch: Partial<AiGatewayConfig>) => void;

  // Golden path progress tracker (§15 10 steps — persisted in IndexedDB KV!)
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
  const assistantRef = useRef(
    new AssistantMarketEngine([
      ...createBuiltinAssistants(),
      ...BUILTIN_DLC_BUNDLES.map((b) => buildDlcAssistantArtifact(b)),
    ]),
  );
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
  const [activeDlcId, setActiveDlcId] = useState('dlc-00-origin');
  const [useDlcPaletteOverride, setUseDlcPaletteOverride] = useState(false);
  const [activeProfileId, setActiveProfileIdState] = useState<SceneProfileId>('all');
  const [uiDensity, setUiDensityState] = useState<UiDensity>('standard');
  const [uiAnimTier, setUiAnimTierState] = useState<UiAnimTier>('lite');
  const [portCenterOpen, setPortCenterOpen] = useState(false);
  const [offlineTestLock, setOfflineTestLock] = useState(false);
  const [engineSlotUids, setEngineSlotUids] = useState<EngineSlotUidMap>(() => {
    const list = assistantRef.current.listAssistants();
    return {
      narrative: list.find((a) => a.role === 'narrative-director')?.uid,
      polish: list.find((a) => a.role === 'style-polisher')?.uid,
    };
  });

  const [rev, setRev] = useState(0);
  const [syncStatus, setSyncStatus] = useState<'saved' | 'saving'>('saved');
  const [goldenStepsDone, setGoldenStepsDone] = useState<Set<string>>(() => new Set(['plant', 'style']));
  const [savedProjects, setSavedProjects] = useState<Array<{ uid: string; title: string; updatedAt: string }>>([]);

  const activeProfile = useMemo(() => getUiProfile(activeProfileId), [activeProfileId]);
  const activeDlc = useMemo(
    () => getDlcBundle(activeDlcId) ?? BUILTIN_DLC_BUNDLES[0]!,
    [activeDlcId],
  );
  const bumpRev = useCallback(() => setRev((r) => r + 1), []);

  const setActiveProfileId = useCallback((id: SceneProfileId) => {
    setActiveProfileIdState(id);
    const prof = getUiProfile(id);
    setUiDensityState(prof.density);
    setUiAnimTierState(prof.animTier);
    void idbRef.current.setKv('ui-profile-id', id);
    void idbRef.current.setKv('ui-density', prof.density);
    void idbRef.current.setKv('ui-anim-tier', prof.animTier);
    Toast.info(`已切换创作场景分级：「${prof.name}」`);
  }, []);

  const setUiDensity = useCallback((d: UiDensity) => {
    setUiDensityState(d);
    void idbRef.current.setKv('ui-density', d);
  }, []);

  const setUiAnimTier = useCallback((t: UiAnimTier) => {
    setUiAnimTierState(t);
    void idbRef.current.setKv('ui-anim-tier', t);
  }, []);

  const setEngineSlotUid = useCallback((slot: keyof EngineSlotUidMap, uid?: UID) => {
    setEngineSlotUids((prev) => ({ ...prev, [slot]: uid }));
  }, []);

  const markGoldenStep = useCallback((stepKey: string) => {
    setGoldenStepsDone((prev) => {
      if (prev.has(stepKey)) return prev;
      const next = new Set(prev);
      next.add(stepKey);
      void idbRef.current.setKv('golden-steps-done', Array.from(next));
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
    if (commerceRef.current.listMarketListings().length === 0 && project.personas[0] && project.loreEntries[0]) {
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

  // Apply mounted skin tokens (or active 4-Layer DLC color lock) onto document root
  useEffect(() => {
    const baseTokens =
      useDlcPaletteOverride && activeDlc.manifest.paletteLock.workbenchMode === 'dark'
        ? THEME_TOKEN_MAP['pack-dark-ink-theater']
        : (THEME_TOKEN_MAP[activeSkinId] ?? THEME_TOKEN_MAP['pack-female-modern-orthodox-premium']);
    const vars = {
      ...tokensToCssVars(baseTokens),
      ...(useDlcPaletteOverride ? activeDlc.manifest.paletteLock.cssVars : {}),
    };
    const mode = useDlcPaletteOverride ? activeDlc.manifest.paletteLock.workbenchMode : baseTokens.mode;
    const root = document.documentElement;
    for (const [k, v] of Object.entries(vars)) {
      root.style.setProperty(k, v);
    }
    document.body.setAttribute('data-ip-mode', mode);
    document.body.setAttribute('data-ip-skin', useDlcPaletteOverride ? activeDlc.manifest.dlcId : baseTokens.id);
    document.body.setAttribute('data-ip-dlc', activeDlc.manifest.dlcId);
    if (mode === 'dark') {
      document.body.setAttribute('theme-mode', 'dark');
    } else {
      document.body.removeAttribute('theme-mode');
    }
  }, [activeSkinId, activeDlc, useDlcPaletteOverride]);

  useEffect(() => {
    document.body.setAttribute('data-ip-density', uiDensity);
    document.body.setAttribute('data-ip-anim', uiAnimTier);
  }, [uiDensity, uiAnimTier]);

  // Auto-hydrate last active project + UI profile + golden steps from IndexedDB on startup (Eval D1 & D12!)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [lastUid, savedProf, savedDen, savedAnim, savedGolden, savedSkin, savedDlc, metas] = await Promise.all([
          idbRef.current.getKv<string>('active-work-uid'),
          idbRef.current.getKv<SceneProfileId>('ui-profile-id'),
          idbRef.current.getKv<UiDensity>('ui-density'),
          idbRef.current.getKv<UiAnimTier>('ui-anim-tier'),
          idbRef.current.getKv<string[]>('golden-steps-done'),
          idbRef.current.getKv<string>('active-skin-id'),
          idbRef.current.getKv<string>('active-dlc-id'),
          idbRef.current.listProjectMetas(),
        ]);
        if (cancelled) return;
        if (savedProf) setActiveProfileIdState(savedProf);
        if (savedDen) setUiDensityState(savedDen);
        if (savedAnim) setUiAnimTierState(savedAnim);
        if (Array.isArray(savedGolden) && savedGolden.length > 0) setGoldenStepsDone(new Set(savedGolden));
        if (savedSkin && THEME_TOKEN_MAP[savedSkin]) setActiveSkinId(savedSkin);
        if (savedDlc && getDlcBundle(savedDlc)) setActiveDlcId(savedDlc);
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
        await idbRef.current.saveProject(project);
        await idbRef.current.setKv('active-work-uid', project.work.uid);
        if (!cancelled) {
          setSavedProjects(await idbRef.current.listProjectMetas());
        }
      } catch {
        // Fallback gracefully in environments without IndexedDB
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

  const replaceProject = useCallback(
    (next: ProjectWorkspaceData, commitMessage = '导入/恢复项目状态') => {
      setProject(structuredClone(next));
      persistProject(next);
      dagRef.current.commit({
        work: next.work.uid,
        message: commitMessage,
        stateData: next as unknown as Record<string, unknown>,
      });
      setSelectedUid(next.narrativeGraph.entryNodeUid ?? next.narrativeGraph.nodes[0]?.uid ?? null);
      bumpRev();
    },
    [persistProject, bumpRev],
  );

  /** D75 端口⑤：基于当前世界树派生独立 Fork 新工程（绝不破坏原工程） */
  const forkCurrentProject = useCallback(
    (customTitle?: string) => {
      const cloned = structuredClone(project);
      const newWorkUid = createUid('work');
      const now = new Date().toISOString();
      cloned.work.uid = newWorkUid;
      cloned.work.title = customTitle?.trim() || `${project.work.title}（Fork 派生）`;
      cloned.work.createdAt = now;
      cloned.work.updatedAt = now;
      cloned.narrativeGraph.work = newWorkUid;
      cloned.personas.forEach((p) => { p.work = newWorkUid; });
      cloned.loreEntries.forEach((l) => { l.work = newWorkUid; });
      cloned.factions.forEach((f) => { f.work = newWorkUid; });
      cloned.relations.forEach((r) => { r.work = newWorkUid; });
      cloned.timeline.forEach((t) => { t.work = newWorkUid; });
      replaceProject(cloned, `Fork 派生新世界树：${cloned.work.title}`);
      Toast.success(`已从当前工程 Fork 派生新树《${cloned.work.title}》`);
    },
    [project, replaceProject],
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

  const plantNewProject = useCallback(
    (params: { templateId: string; title?: string; logline?: string; stylePackId?: string }) => {
      const fresh = plantWorldTree(params);
      // Seed initial EntitySnapshots on entry node (D70)
      if (fresh.narrativeGraph.nodes[0]) {
        fresh.narrativeGraph.nodes[0].entitySnapshots = captureNodeEntitySnapshots({
          node: fresh.narrativeGraph.nodes[0],
          personas: fresh.personas,
          loreEntries: fresh.loreEntries,
          factions: fresh.factions,
          mapDoc: fresh.mapDoc,
        });
      }
      replaceProject(fresh, `种树开档：${fresh.work.title}`);
      if (params.stylePackId && THEME_TOKEN_MAP[params.stylePackId]) {
        setActiveSkinId(params.stylePackId);
        void idbRef.current.setKv('active-skin-id', params.stylePackId);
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
  const jumpToUid = useCallback((uid: UID) => {
    setSelectedUid(uid);
    const kind = uid.split(':')[1];
    if (kind === 'persona') setActiveTab('persona');
    else if (kind === 'lore' || kind === 'faction') setActiveTab('world');
    else if (kind === 'poi' || kind === 'region' || kind === 'map') setActiveTab('map');
    else if (kind === 'node' || kind === 'pool' || kind === 'candidate' || kind === 'chain' || kind === 'screenplay') {
      setActiveTab('narrative');
    } else if (kind === 'timeline' || kind === 'relation') setActiveTab('relation-timeline');
    else if (kind === 'assistant') setActiveTab('assistants');
    else if (kind === 'save' || kind === 'snapshot') setActiveTab('history-ledger');
    busRef.current.emit('uid:jumped', { uid });
  }, []);

  /** §2 & D70–D72 核心创作回路：四引擎（槽位可挂助手）→ 变化链 ×N → 300–2500 字平行 N 支候选池 */
  const generateCandidatesForNode = useCallback(
    async (nodeUid: UID, n = 3, polisherUid?: UID): Promise<CandidatePool> => {
      const node = project.narrativeGraph.nodes.find((nd) => nd.uid === nodeUid);
      if (!node) throw new Error('节点不存在');

      const slotAssistants: EngineSlotMounts = {
        persona: engineSlotUids.persona ? assistantRef.current.getAssistant(engineSlotUids.persona) ?? undefined : undefined,
        narrative: engineSlotUids.narrative ? assistantRef.current.getAssistant(engineSlotUids.narrative) ?? undefined : undefined,
        worldview: engineSlotUids.worldview ? assistantRef.current.getAssistant(engineSlotUids.worldview) ?? undefined : undefined,
        polish: polisherUid
          ? assistantRef.current.getAssistant(polisherUid) ?? undefined
          : engineSlotUids.polish
            ? assistantRef.current.getAssistant(engineSlotUids.polish) ?? undefined
            : assistantRef.current.listAssistants().find((a) => a.role === 'style-polisher'),
      };

      const gwConfig = aiGatewayRef.current.getConfig();
      const useOnlineLlm = !offlineTestLock && gwConfig.mode !== 'procedural-offline' && Boolean(gwConfig.apiKey.trim());

      const pool = await runFourEnginePipeline({
        workUid: project.work.uid,
        node,
        personas: project.personas,
        loreEntries: project.loreEntries,
        factions: project.factions,
        mapDoc: project.mapDoc,
        workGenreTags: project.work.genreTags,
        slotAssistants,
        polisherAssistant: slotAssistants.polish,
        n,
        baseSeed: Math.floor(Date.now() % 100000),
        offlineOnly: offlineTestLock,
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
        if (target) {
          target.activePoolUid = pool.uid;
          if (!target.entitySnapshots || target.entitySnapshots.length === 0) {
            target.entitySnapshots = captureNodeEntitySnapshots({
              node: target,
              personas: prev.personas,
              loreEntries: prev.loreEntries,
              factions: prev.factions,
              mapDoc: prev.mapDoc,
            });
          }
        }
        return prev;
      });
      meterRef.current.recordCreation({
        work: project.work.uid,
        action: 'generate_candidates',
        targetUid: pool.uid,
        summary: `四引擎管线生成平行 ${pool.candidates.length} 支变化链分支（${node.title}${offlineTestLock ? ' · 离线禁搜考核' : ''}）`,
        wordDelta: 0,
        actorKind: useOnlineLlm ? 'model' : 'system',
      });
      bumpRev();
      return pool;
    },
    [project, engineSlotUids, offlineTestLock, updateProject, bumpRev],
  );

  /** §2.1 & D70–D71 挑选即创作：拍板/缝合分支并产生下一张实体快照节点，全部候选永久留档 */
  const pickCandidateInPool = useCallback(
    (
      poolUid: UID,
      candidateId: UID,
      editedText?: string,
      reason?: string,
      options?: { spawnNextSnapshotNode?: boolean },
    ) => {
      const pool = project.candidatePools.find((p) => p.uid === poolUid);
      if (!pool) return;
      const chosen = pool.candidates.find((c) => c.id === candidateId);
      const res = commitCandidatePick({
        pool,
        chosenCandidateId: candidateId,
        editedText,
        reason,
        archive: project.processArchive,
        versionDag: dagRef.current,
        workStateSnapshot: project as unknown as Record<string, unknown>,
      });

      let spawnedNodeUid: UID | null = null;
      updateProject((prev) => {
        prev.candidatePools = prev.candidatePools.map((p) => (p.uid === poolUid ? res.updatedPool : p));
        prev.processArchive = res.updatedArchive;
        const targetNode = prev.narrativeGraph.nodes.find((n) => n.uid === pool.nodeUid);
        if (targetNode) {
          if (options?.spawnNextSnapshotNode) {
            // D70/D71: Keep source node snapshot intact, spawn downstream node with new EntitySnapshots!
            const nextUid = createUid('node');
            spawnedNodeUid = nextUid;
            const branchSnapshots = res.entitySnapshotsAfter.map((s) => ({ ...s, nodeUid: nextUid }));
            prev.narrativeGraph.nodes.push({
              uid: nextUid,
              work: prev.work.uid,
              title: `${targetNode.title.slice(0, 12)} → ${chosen?.title.split('·')[1]?.trim() ?? '演进快照'}`,
              kind: 'snapshot',
              format: targetNode.format,
              canonLevel: targetNode.canonLevel,
              summary: `由「${chosen?.title ?? '选中分支'}」变化链推演产生的新实体快照节点`,
              body: res.finalText,
              locationUid: targetNode.locationUid,
              participantUids: [...targetNode.participantUids],
              loreUids: [...targetNode.loreUids],
              storyTimeLabel: `${targetNode.storyTimeLabel} · 续`,
              storyTimestamp: targetNode.storyTimestamp + 1,
              discourseOrder: prev.narrativeGraph.nodes.length,
              snapshotUid: res.snapshot?.uid,
              entitySnapshots: branchSnapshots,
              position: { x: targetNode.position.x + 290, y: targetNode.position.y + 40 },
              tags: [...targetNode.tags, '实体快照演进'],
            });
            prev.narrativeGraph.edges.push({
              uid: createUid('edge'),
              from: targetNode.uid,
              to: nextUid,
              label: chosen?.title ?? '推进至新快照',
              weight: 1.5,
              canonLevel: targetNode.canonLevel,
            });
          } else {
            targetNode.body = res.finalText;
            targetNode.snapshotUid = res.snapshot?.uid;
            if (res.entitySnapshotsAfter.length > 0) {
              targetNode.entitySnapshots = res.entitySnapshotsAfter;
            }
          }
        }
        return prev;
      });

      if (spawnedNodeUid) setSelectedUid(spawnedNodeUid);

      meterRef.current.recordCreation({
        work: project.work.uid,
        action: 'pick_candidate',
        targetUid: candidateId,
        summary: options?.spawnNextSnapshotNode
          ? `拍板分支并派生下一实体快照节点（共 ${res.entitySnapshotsAfter.length} 个实体快照）`
          : `从 ${pool.candidates.length} 支中拍板定稿并写入过程档案`,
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
      Toast.success(
        options?.spawnNextSnapshotNode
          ? '已拍板分支并生成下游实体快照节点！'
          : '已拍板定稿，全部候选保留在档案池中随时可回滚！',
      );
    },
    [project, updateProject, markGoldenStep],
  );

  const mountPack = useCallback(
    (packId: string) => {
      const pack: MountablePack = mountRef.current.mountPack(packId);
      if (pack.packKind === 'skin' && THEME_TOKEN_MAP[pack.id]) {
        setUseDlcPaletteOverride(false);
        setActiveSkinId(pack.id);
        void idbRef.current.setKv('active-skin-id', pack.id);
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

  /** 一键挂载整套 4-Layer DLC（色彩锁皮肤 + 风格助手入槽 + 隐藏套路卡激活 + 地图/人物资源就绪） */
  const mountDlcBundle = useCallback(
    (dlcId: string) => {
      const bundle = getDlcBundle(dlcId);
      if (!bundle) {
        Toast.error(`未找到 DLC：${dlcId}`);
        return;
      }
      setActiveDlcId(dlcId);
      setUseDlcPaletteOverride(true);
      void idbRef.current.setKv('active-dlc-id', dlcId);

      // 将该 DLC 专属风格助手挂入对应四引擎槽位
      const assistantUid = createUid('assistant', `dlc:${bundle.assistant.assistantId}`);
      setEngineSlotUids((prev) => {
        const next = { ...prev };
        for (const slot of bundle.assistant.engineSlots) {
          next[slot] = assistantUid;
        }
        return next;
      });
      markGoldenStep('style');
      bumpRev();
      Toast.success(
        `已挂载四层 DLC「${bundle.manifest.name}」：色彩锁已换肤、风格助手「${bundle.assistant.name}」已入槽、地图骨架(${bundle.mapSkeletons.length})与人物胚子(${bundle.personaEmbryos.length})就绪！`,
      );
    },
    [markGoldenStep, bumpRev],
  );

  /** 从指定或当前 DLC 套用可编辑地图骨架（保留手绘层） */
  const applyDlcMapSkeleton = useCallback(
    (skeletonId: string, dlcId?: string) => {
      const bundle = (dlcId ? getDlcBundle(dlcId) : activeDlc) ?? BUILTIN_DLC_BUNDLES[0]!;
      const skel = bundle.mapSkeletons.find((s) => s.skeletonId === skeletonId) ?? bundle.mapSkeletons[0];
      if (!skel) return;
      const freshDoc = instantiateDlcMapSkeleton(skel, project.work.uid);
      updateProject((prev) => {
        prev.mapDoc = freshDoc;
        return prev;
      }, `套用 DLC「${bundle.manifest.name}」地图骨架：${skel.title}`);
      markGoldenStep('map');
      Toast.success(`已载入地图骨架「${skel.title}」（支持自由手绘、拖拽 POI 与节点双向绑定）`);
    },
    [activeDlc, project.work.uid, updateProject, markGoldenStep],
  );

  /** 从指定或当前 DLC 孵化完整 26 项 + 14 维人物胚子 */
  const spawnPersonaFromDlcEmbryo = useCallback(
    (embryoId: string, customName?: string, dlcId?: string) => {
      const bundle = (dlcId ? getDlcBundle(dlcId) : activeDlc) ?? BUILTIN_DLC_BUNDLES[0]!;
      const embryo = bundle.personaEmbryos.find((e) => e.embryoId === embryoId) ?? bundle.personaEmbryos[0];
      if (!embryo) return;
      const card = instantiateDlcPersonaEmbryo(embryo, project.work.uid, customName);
      updateProject((prev) => {
        prev.personas.push(card);
        return prev;
      }, `从 DLC「${bundle.manifest.name}」孵化人物胚子：${card.deep.identity.name}`);
      setSelectedUid(card.uid);
      markGoldenStep('persona');
      Toast.success(`已孵化完整 26 字段 / 14 维角色「${card.deep.identity.name}」`);
    },
    [activeDlc, project.work.uid, updateProject, markGoldenStep],
  );

  /** 一句话快速成稿（内置隐藏套路卡四模块驱动，0 Token 离线可跑，绝不暴露配方原文） */
  const createNodeFromOneSentenceTrope = useCallback(
    (params: {
      dlcId?: string;
      oneSentence: string;
      selections: { 定人?: string; 定场?: string; 定局?: string; 定钩?: string };
      seed?: number;
    }) => {
      const bundle = (params.dlcId ? getDlcBundle(params.dlcId) : activeDlc) ?? BUILTIN_DLC_BUNDLES[0]!;
      const output = runHiddenTropeOneSentenceStudio({
        bundle,
        oneSentence: params.oneSentence,
        selections: params.selections,
        seed: params.seed ?? Math.floor(Date.now() % 900000) + 1000,
        offlineOnly: offlineTestLock || aiGatewayRef.current.getConfig().mode === 'procedural-offline',
      });
      const nodeUid = createUid('node');
      const poolUid = createUid('pool');
      const now = new Date().toISOString();
      const firstCand = output.candidates[0]!;
      const pool: CandidatePool = {
        uid: poolUid,
        work: project.work.uid,
        nodeUid,
        n: output.candidates.length,
        candidates: output.candidates,
        createdAt: now,
      };

      updateProject((prev) => {
        const lastNode = prev.narrativeGraph.nodes[prev.narrativeGraph.nodes.length - 1];
        const newNode = {
          uid: nodeUid,
          work: prev.work.uid,
          title: output.nodeTitle,
          kind: 'real' as const,
          format: 'prose' as const,
          canonLevel: 'canonical' as const,
          summary: `${bundle.manifest.name} · 一句话成稿（${output.selectedModulesSummary.定人} / ${output.selectedModulesSummary.定局}）`,
          body: firstCand.text,
          locationUid: prev.mapDoc.pois[0]?.uid,
          participantUids: prev.personas.slice(0, 2).map((p) => p.uid),
          loreUids: prev.loreEntries.slice(0, 2).map((l) => l.uid),
          storyTimeLabel: `第 ${prev.narrativeGraph.nodes.length + 1} 幕`,
          storyTimestamp: prev.narrativeGraph.nodes.length + 1,
          discourseOrder: prev.narrativeGraph.nodes.length,
          activePoolUid: poolUid,
          position: {
            x: lastNode ? lastNode.position.x + 280 : 120,
            y: lastNode ? lastNode.position.y + 40 : 140,
          },
          tags: [bundle.manifest.name, output.selectedModulesSummary.定人, output.selectedModulesSummary.定钩],
        };
        prev.narrativeGraph.nodes.push(newNode);
        if (lastNode) {
          prev.narrativeGraph.edges.push({
            uid: createUid('edge'),
            from: lastNode.uid,
            to: nodeUid,
            label: output.selectedModulesSummary.定钩,
            weight: 1.2,
            canonLevel: 'canonical',
          });
        }
        prev.candidatePools = [pool, ...prev.candidatePools];
        return prev;
      }, `一句话快速成稿：${output.nodeTitle}（${bundle.manifest.name}）`);

      setSelectedUid(nodeUid);
      markGoldenStep('narrative');
      meterRef.current.recordCreation({
        work: project.work.uid,
        action: 'generate_candidates',
        targetUid: poolUid,
        summary: `DLC「${bundle.manifest.name}」一句话四模块生成 3 支候选`,
        wordDelta: firstCand.text.length,
        actorKind: 'system',
      });
      return { output, nodeUid, poolUid };
    },
    [activeDlc, offlineTestLock, project.work.uid, updateProject, markGoldenStep],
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
      activeProfileId,
      activeProfile,
      setActiveProfileId,
      uiDensity,
      setUiDensity,
      uiAnimTier,
      setUiAnimTier,
      portCenterOpen,
      setPortCenterOpen,
      engineSlotUids,
      setEngineSlotUid,
      offlineTestLock,
      setOfflineTestLock,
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
      forkCurrentProject,
      updateProject,
      plantNewProject,
      replaceProject,
      rollbackToVersion,
      manualCheckpoint,
      generateCandidatesForNode,
      pickCandidateInPool,
      activeSkinId,
      mountPack,
      activeDlcId,
      activeDlc,
      mountDlcBundle,
      applyDlcMapSkeleton,
      spawnPersonaFromDlcEmbryo,
      createNodeFromOneSentenceTrope,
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
      activeProfileId,
      activeProfile,
      setActiveProfileId,
      uiDensity,
      setUiDensity,
      uiAnimTier,
      setUiAnimTier,
      portCenterOpen,
      engineSlotUids,
      setEngineSlotUid,
      offlineTestLock,
      rev,
      bumpRev,
      savedProjects,
      switchProject,
      deleteSavedProject,
      forkCurrentProject,
      updateProject,
      plantNewProject,
      replaceProject,
      rollbackToVersion,
      manualCheckpoint,
      generateCandidatesForNode,
      pickCandidateInPool,
      activeSkinId,
      mountPack,
      activeDlcId,
      activeDlc,
      mountDlcBundle,
      applyDlcMapSkeleton,
      spawnPersonaFromDlcEmbryo,
      createNodeFromOneSentenceTrope,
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
