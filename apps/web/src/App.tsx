import React, { useEffect, useMemo, useState } from 'react';
import { Button, Popover, Select, Tag, Toast } from '@douyinfe/semi-ui';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  Bot,
  Command,
  FolderPlus,
  GitBranch,
  History,
  Map as MapIcon,
  Network,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  PlayCircle,
  ShieldCheck,
  SlidersHorizontal,
  Sprout,
  Store,
  TreePine,
  Users,
} from 'lucide-react';
import type { SceneProfileId, UiAnimTier, UiDensity } from '@ip-hua/contracts';
import { listUiProfiles } from '@ip-hua/core';
import { CommandPalette, UidChip, type PaletteItem } from '@ip-hua/ui';
import { StudioProvider, useStudio, type StudioTab } from './state/studio-store.js';
import { TreeHomeView } from './components/TreeHomeView.js';
import { NarrativeStudioView } from './components/NarrativeStudioView.js';
import { PersonaStageView } from './components/PersonaStageView.js';
import { WorldLoreView } from './components/WorldLoreView.js';
import { MapEditorView } from './components/MapEditorView.js';
import { RelationTimelineView } from './components/RelationTimelineView.js';
import { HistoryLedgerView } from './components/HistoryLedgerView.js';
import { PlayerSandboxView } from './components/PlayerSandboxView.js';
import { AssistantMarketView } from './components/AssistantMarketView.js';
import { EcosystemHubView } from './components/EcosystemHubView.js';
import { PortCenterModal } from './components/PortCenterModal.js';

const NAV_ITEMS: Array<{ key: StudioTab; label: string; group: string; icon: React.ReactNode }> = [
  { key: 'tree', label: '种树 · 开档总览', group: '枝干创作域', icon: <Sprout size={15} /> },
  { key: 'narrative', label: '叙事树 · 平行分支', group: '枝干创作域', icon: <GitBranch size={15} /> },
  { key: 'persona', label: '人设大卡舞台', group: '枝干创作域', icon: <Users size={15} /> },
  { key: 'world', label: '世界观 · 世界书', group: '枝干创作域', icon: <BookOpen size={15} /> },
  { key: 'map', label: '星盘堪舆地图', group: '枝干创作域', icon: <MapIcon size={15} /> },
  { key: 'relation-timeline', label: '关系网 · 双时序年表', group: '枝干创作域', icon: <Network size={15} /> },
  { key: 'history-ledger', label: '历史树 · 存档与台账', group: '主干韧皮部', icon: <History size={15} /> },
  { key: 'player-export', label: '八场景试玩 · 发布', group: '果实与生态', icon: <PlayCircle size={15} /> },
  { key: 'assistants', label: 'AI助手人才市场', group: '果实与生态', icon: <Bot size={15} /> },
  { key: 'ecosystem', label: '工坊 · 市场 · 商业社区', group: '果实与生态', icon: <Store size={15} /> },
];

const StudioShell: React.FC = () => {
  const {
    project,
    activeTab,
    setActiveTab,
    selectedUid,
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
    setPortCenterOpen,
    offlineTestLock,
    store,
    meter,
    search,
    commerce,
    syncStatus,
    goldenStepsDone,
    activeSkinId,
    mountPack,
  } = useStudio();

  const [paletteOpen, setPaletteOpen] = useState(false);
  const [rightRailCollapsed, setRightRailCollapsed] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 1180 : false,
  );
  const [showHiddenNav, setShowHiddenNav] = useState(false);

  // Eval D6: Responsive auto-collapse rails on narrower viewports (<=1180px right rail, <=860px left rail)
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth <= 1180) setRightRailCollapsed(true);
      if (window.innerWidth <= 860) setLeftRailCollapsed(true);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [setLeftRailCollapsed]);

  // Global ⌘K / Ctrl+K shortcut for single unified Command Palette
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const searchPalette = (query: string): PaletteItem[] => {
    const portCmd: PaletteItem = {
      id: 'cmd-port-center',
      category: '端口中心',
      title: '打开端口中心（建新树六端口 / 导入导出全矩阵 / 文笔转剧本）',
      subtitle: 'D75 一等公民入口',
      onSelect: () => setPortCenterOpen(true),
    };
    const quickCmds: PaletteItem[] = NAV_ITEMS.filter(
      (n) => !query.trim() || n.label.toLowerCase().includes(query.toLowerCase()),
    ).map((n) => ({
      id: `cmd-${n.key}`,
      category: '导航',
      title: n.label,
      subtitle: n.group,
      onSelect: () => setActiveTab(n.key),
    }));

    const hits = search.search(query, { limit: 16 }).map((h) => ({
      id: `uid-${h.uid}`,
      uid: h.uid,
      category: h.type,
      title: h.title,
      subtitle: h.snippet,
      tags: h.tags,
      onSelect: () => jumpToUid(h.uid),
    }));

    return query.trim() ? [...hits, portCmd, ...quickCmds.slice(0, 4)] : [portCmd, ...quickCmds, ...hits.slice(0, 8)];
  };

  const selectedEntry = useMemo(
    () => (selectedUid ? store.registry.get(selectedUid) : undefined),
    [store, selectedUid],
  );
  const backlinks = selectedUid ? store.registry.getBacklinks(selectedUid) : [];
  const outbound = selectedUid ? store.registry.getOutboundLinks(selectedUid) : [];
  const budget = meter.getBudgetStatus(project.work.uid);
  const points = commerce.getPointsBalance('local-author');
  const allProfiles = useMemo(() => listUiProfiles(), []);

  const exportUiProfileJson = () => {
    const payload = {
      ...activeProfile,
      density: uiDensity,
      animTier: uiAnimTier,
      skinId: activeSkinId,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ui-profile-${activeProfile.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
    Toast.success('已导出当前 L3 自定义 UI Profile 操作包 JSON！');
  };

  const renderMainView = () => {
    switch (activeTab) {
      case 'tree':
        return <TreeHomeView />;
      case 'narrative':
        return <NarrativeStudioView />;
      case 'persona':
        return <PersonaStageView />;
      case 'world':
        return <WorldLoreView />;
      case 'map':
        return <MapEditorView />;
      case 'relation-timeline':
        return <RelationTimelineView />;
      case 'history-ledger':
        return <HistoryLedgerView />;
      case 'player-export':
        return <PlayerSandboxView />;
      case 'assistants':
        return <AssistantMarketView />;
      case 'ecosystem':
        return <EcosystemHubView />;
    }
  };

  const mainPadding =
    uiDensity === 'compact' ? '12px 14px' : uiDensity === 'spacious' ? '22px 28px' : '18px 20px';

  return (
    <div
      className="ip-workbench-bg"
      style={{
        display: 'grid',
        gridTemplateRows: '50px 1fr 30px',
        height: '100vh',
        overflow: 'hidden',
      }}
    >
      {/* Clean, Graded Top Bar (D73: 1 Primary Action + Scene Profile + L1/L2/L3 Appearance Popover) */}
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 14px',
          background: 'var(--ip-bg-rail)',
          borderBottom: '1px solid var(--ip-border-subtle)',
          gap: 10,
          minWidth: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
          <Button
            size="small"
            theme="borderless"
            icon={leftRailCollapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
            onClick={() => setLeftRailCollapsed(!leftRailCollapsed)}
            title="折叠/展开左侧导航"
          />
          <TreePine size={18} style={{ color: 'var(--ip-accent-cinnabar)', flexShrink: 0 }} />
          <span className="ip-serif" style={{ fontWeight: 700, fontSize: 15, letterSpacing: 0.5, whiteSpace: 'nowrap' }}>
            创世新作
          </span>

          {/* D73 Scene UI Profile Switcher */}
          <Select
            size="small"
            style={{ width: 156 }}
            value={activeProfileId}
            onChange={(v) => setActiveProfileId(v as SceneProfileId)}
            optionList={allProfiles.map((p) => ({
              label: `场景：${p.badge} · ${p.name.slice(0, 6)}`,
              value: p.id,
            }))}
          />

          <span
            style={{
              fontSize: 13,
              color: 'var(--ip-text-secondary)',
              fontWeight: 600,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              maxWidth: 260,
            }}
            title={project.work.title}
          >
            《{project.work.title}》
          </span>
          {offlineTestLock && (
            <Tag size="small" color="red">离线禁搜考核中</Tag>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexShrink: 0 }}>
          {/* Single Primary CTA in Top Bar: D75 Global Port Center */}
          <Button
            size="small"
            type="primary"
            theme="solid"
            icon={<FolderPlus size={14} />}
            onClick={() => setPortCenterOpen(true)}
          >
            端口中心 · 建树/导入导出
          </Button>

          <Button
            size="small"
            icon={<Command size={13} />}
            onClick={() => setPaletteOpen(true)}
            style={{ background: 'var(--ip-bg-surface-raised)' }}
          >
            Ctrl+K
          </Button>

          {/* L1/L2/L3 Appearance & UI Grading Popover (keeps header clean!) */}
          <Popover
            trigger="click"
            position="bottomRight"
            getPopupContainer={() => document.body}
            content={
              <div style={{ width: 276, padding: 12, display: 'grid', gap: 10, fontSize: 12 }}>
                <div style={{ fontWeight: 700, fontSize: 13 }}>UI 分级与 L1–L3 外观定制（D73）</div>
                <div>
                  <div style={{ color: 'var(--ip-text-muted)', marginBottom: 4 }}>工作台皮肤（零代码热挂载）</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 5 }}>
                    {[
                      { id: 'pack-female-modern-orthodox-premium', label: '宣笺' },
                      { id: 'pack-dark-ink-theater', label: '墨玉夜' },
                      { id: 'pack-male-eastern-xuanhuan', label: '玄铁青岚' },
                    ].map((s) => (
                      <Button
                        key={s.id}
                        size="small"
                        type={activeSkinId === s.id ? 'primary' : 'tertiary'}
                        theme={activeSkinId === s.id ? 'solid' : 'light'}
                        onClick={() => mountPack(s.id)}
                      >
                        {s.label}
                      </Button>
                    ))}
                  </div>
                </div>

                <div>
                  <div style={{ color: 'var(--ip-text-muted)', marginBottom: 4 }}>L1 界面密度</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 5 }}>
                    {(
                      [
                        ['compact', '紧凑'],
                        ['standard', '标准'],
                        ['spacious', '疏朗'],
                      ] as Array<[UiDensity, string]>
                    ).map(([k, lbl]) => (
                      <Button
                        key={k}
                        size="small"
                        type={uiDensity === k ? 'primary' : 'tertiary'}
                        onClick={() => setUiDensity(k)}
                      >
                        {lbl}
                      </Button>
                    ))}
                  </div>
                </div>

                <div>
                  <div style={{ color: 'var(--ip-text-muted)', marginBottom: 4 }}>L1 动效分级（禁廉价干扰动效）</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 5 }}>
                    {(
                      [
                        ['full', '精品全开'],
                        ['lite', '简约静谧'],
                        ['off', '关闭动效'],
                      ] as Array<[UiAnimTier, string]>
                    ).map(([k, lbl]) => (
                      <Button
                        key={k}
                        size="small"
                        type={uiAnimTier === k ? 'primary' : 'tertiary'}
                        onClick={() => setUiAnimTier(k)}
                      >
                        {lbl}
                      </Button>
                    ))}
                  </div>
                </div>

                <div style={{ paddingTop: 6, borderTop: '1px solid var(--ip-border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--ip-text-muted)', fontSize: 11 }}>
                    当前场景：{activeProfile.badge} · 黄金 {goldenStepsDone.size}/10
                  </span>
                  <Button size="small" onClick={exportUiProfileJson}>
                    L3 导出配置
                  </Button>
                </div>
              </div>
            }
          >
            <Button size="small" icon={<SlidersHorizontal size={13} />}>
              外观/分级
            </Button>
          </Popover>

          <Button
            size="small"
            theme="borderless"
            icon={rightRailCollapsed ? <PanelRightOpen size={15} /> : <PanelRightClose size={15} />}
            onClick={() => setRightRailCollapsed((v) => !v)}
            title="折叠/展开右侧 UID 检视器"
          />
        </div>
      </header>

      {/* Main 3-Column Paper Workbench */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `${leftRailCollapsed ? '0px' : '212px'} minmax(0, 1fr) ${rightRailCollapsed ? '0px' : '236px'}`,
          overflow: 'hidden',
          transition: uiAnimTier === 'off' ? 'none' : 'grid-template-columns 0.2s ease',
        }}
      >
        {/* Left Rail: Scene-Graded World Tree Navigation */}
        <aside
          className="ip-scroll"
          style={{
            background: 'var(--ip-bg-rail)',
            borderRight: leftRailCollapsed ? 'none' : '1px solid var(--ip-border-subtle)',
            padding: leftRailCollapsed ? 0 : '12px 10px',
            overflowY: 'auto',
            overflowX: 'hidden',
          }}
        >
          {['枝干创作域', '主干韧皮部', '果实与生态'].map((group) => {
            const visibleItems = NAV_ITEMS.filter(
              (i) => i.group === group && (showHiddenNav || !activeProfile.hiddenTabs.includes(i.key)),
            );
            if (visibleItems.length === 0) return null;
            return (
              <div key={group} style={{ marginBottom: 14 }}>
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: 'var(--ip-text-muted)',
                    padding: '0 8px 6px',
                    letterSpacing: 1,
                  }}
                >
                  {group}
                </div>
                <div style={{ display: 'grid', gap: 3 }}>
                  {visibleItems.map((item) => {
                    const isFeatured =
                      activeProfileId !== 'all' && activeProfile.featuredTabs.includes(item.key);
                    return (
                      <button
                        key={item.key}
                        type="button"
                        className={`ip-nav-item ${activeTab === item.key ? 'active' : ''}`}
                        onClick={() => setActiveTab(item.key)}
                      >
                        {item.icon}
                        <span style={{ flex: 1 }}>{item.label}</span>
                        {isFeatured && (
                          <span
                            title="当前场景核心域"
                            style={{
                              width: 6,
                              height: 6,
                              borderRadius: '50%',
                              background: 'var(--ip-accent-brass)',
                            }}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {activeProfile.hiddenTabs.length > 0 && (
            <div style={{ marginBottom: 10, padding: '0 4px' }}>
              <Button
                block
                size="small"
                theme="borderless"
                onClick={() => setShowHiddenNav((v) => !v)}
              >
                {showHiddenNav ? '收起非本场景域' : `显示已隐藏的 ${activeProfile.hiddenTabs.length} 个域`}
              </Button>
            </div>
          )}

          {/* Quick Asset Tree Shortcuts */}
          <div style={{ borderTop: '1px solid var(--ip-border-subtle)', paddingTop: 10 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--ip-text-muted)', padding: '0 8px 6px' }}>
              当前作品世界树资产
            </div>
            <div style={{ display: 'grid', gap: 4, padding: '0 4px' }}>
              {project.personas.slice(0, 6).map((p) => (
                <UidChip key={p.uid} uid={p.uid} label={p.deep.identity.name} onJump={jumpToUid} compact />
              ))}
              {project.mapDoc.pois.slice(0, 4).map((poi) => (
                <UidChip key={poi.uid} uid={poi.uid} label={poi.name} onJump={jumpToUid} compact />
              ))}
            </div>
          </div>
        </aside>

        {/* Center Stage */}
        <main className="ip-scroll" style={{ padding: mainPadding, overflowY: 'auto', overflowX: 'hidden', minWidth: 0 }}>
          {uiAnimTier === 'off' ? (
            <div style={{ maxWidth: 1240, margin: '0 auto', minWidth: 0 }}>{renderMainView()}</div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -3 }}
                transition={{ duration: 0.15 }}
                style={{ maxWidth: 1240, margin: '0 auto', minWidth: 0 }}
              >
                {renderMainView()}
              </motion.div>
            </AnimatePresence>
          )}
        </main>

        {/* Right Inspector: Universal UID Hyperlink & Backlink Graph */}
        <aside
          className="ip-scroll"
          style={{
            background: 'var(--ip-bg-rail)',
            borderLeft: rightRailCollapsed ? 'none' : '1px solid var(--ip-border-subtle)',
            padding: rightRailCollapsed ? 0 : 12,
            overflowY: 'auto',
            overflowX: 'hidden',
            fontSize: 12,
            display: 'grid',
            gap: 14,
            alignContent: 'start',
          }}
        >
          <div>
            <div style={{ fontWeight: 700, fontSize: 12, color: 'var(--ip-accent-brass)', marginBottom: 6 }}>
              UID 检视器与反链图谱
            </div>
            {selectedEntry ? (
              <div
                style={{
                  padding: 10,
                  borderRadius: 10,
                  background: 'var(--ip-bg-surface)',
                  border: '1px solid var(--ip-border-subtle)',
                }}
              >
                <div style={{ fontWeight: 700, fontSize: 14 }}>{selectedEntry.title}</div>
                <div className="ip-mono" style={{ fontSize: 10, color: 'var(--ip-text-muted)', margin: '4px 0 8px', wordBreak: 'break-all' }}>
                  {selectedEntry.uid}
                </div>
                <Tag size="small" color="amber">类型: {selectedEntry.type}</Tag>
              </div>
            ) : (
              <div style={{ color: 'var(--ip-text-muted)' }}>选中任意对象以检视其 UID 与反链</div>
            )}
          </div>

          <div>
            <div style={{ fontWeight: 600, marginBottom: 6 }}>反链（被谁引用 · {backlinks.length}）</div>
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
              {backlinks.length === 0 ? (
                <span style={{ color: 'var(--ip-text-muted)', fontSize: 11 }}>暂无反链</span>
              ) : (
                backlinks.map((u) => (
                  <UidChip key={u} uid={u} label={store.registry.get(u)?.title} onJump={jumpToUid} compact />
                ))
              )}
            </div>
          </div>

          <div>
            <div style={{ fontWeight: 600, marginBottom: 6 }}>正向引用（指向 · {outbound.length}）</div>
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
              {outbound.length === 0 ? (
                <span style={{ color: 'var(--ip-text-muted)', fontSize: 11 }}>暂无出链</span>
              ) : (
                outbound.map((u) => (
                  <UidChip key={u} uid={u} label={store.registry.get(u)?.title} onJump={jumpToUid} compact />
                ))
              )}
            </div>
          </div>

          <div
            style={{
              padding: 10,
              borderRadius: 10,
              background: 'var(--ip-bg-surface)',
              border: '1px solid var(--ip-border-subtle)',
              fontSize: 11,
              color: 'var(--ip-text-secondary)',
              lineHeight: 1.65,
            }}
          >
            <div style={{ fontWeight: 700, color: 'var(--ip-text-primary)', marginBottom: 4 }}>当前作品指标</div>
            <div>场景分级：{activeProfile.name}</div>
            <div>角色卡：{project.personas.length} 位</div>
            <div>世界书词条：{project.loreEntries.length} 条</div>
            <div>地图 POI：{project.mapDoc.pois.length} 处（绑定 {project.mapDoc.bindings.length}）</div>
            <div>叙事节点：{project.narrativeGraph.nodes.length} 个</div>
            <div>平行候选留档：{project.candidatePools.length} 批</div>
            <div>过程档案挑选：{project.processArchive.picks.length} 次</div>
          </div>
        </aside>
      </div>

      {/* Bottom Status Bar */}
      <footer
        className="ip-mono"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 14px',
          background: 'var(--ip-stage-bg)',
          color: '#d6cbb8',
          fontSize: 11,
          gap: 10,
          overflow: 'hidden',
        }}
      >
        <div style={{ display: 'flex', gap: 14, alignItems: 'center', whiteSpace: 'nowrap' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#53b89c' }}>
            <ShieldCheck size={12} /> author:// 隔离就绪
          </span>
          <span>存储：{syncStatus === 'saved' ? 'IndexedDB 已落盘' : '同步中…'}</span>
          <span>点数：{points.total}</span>
          <span>索引：{search.size}</span>
        </div>
        <div style={{ display: 'flex', gap: 14, whiteSpace: 'nowrap' }}>
          <span>会话耗费：¥{budget.spentCny.toFixed(4)}</span>
          <span>熔断：{budget.status}</span>
          <span>黄金 {goldenStepsDone.size}/10</span>
        </div>
      </footer>

      <PortCenterModal />
      <CommandPalette visible={paletteOpen} onClose={() => setPaletteOpen(false)} onSearch={searchPalette} />
    </div>
  );
};

export const App: React.FC = () => (
  <StudioProvider>
    <StudioShell />
  </StudioProvider>
);
