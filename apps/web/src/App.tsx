import React, { useEffect, useMemo, useState } from 'react';
import { Button, Tag } from '@douyinfe/semi-ui';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  Bot,
  Command,
  GitBranch,
  History,
  Map as MapIcon,
  Network,
  PanelLeftClose,
  PanelLeftOpen,
  PlayCircle,
  ShieldCheck,
  Sprout,
  Store,
  TreePine,
  Users,
} from 'lucide-react';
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

const NAV_ITEMS: Array<{ key: StudioTab; label: string; group: string; icon: React.ReactNode }> = [
  { key: 'tree', label: '种树 · 开档总览', group: '枝干创作域', icon: <Sprout size={15} /> },
  { key: 'narrative', label: '叙事树 · 平行N稿', group: '枝干创作域', icon: <GitBranch size={15} /> },
  { key: 'persona', label: '人设卡舞台', group: '枝干创作域', icon: <Users size={15} /> },
  { key: 'world', label: '世界观 · 世界书', group: '枝干创作域', icon: <BookOpen size={15} /> },
  { key: 'map', label: '星盘堪舆地图', group: '枝干创作域', icon: <MapIcon size={15} /> },
  { key: 'relation-timeline', label: '关系网 · 双时序年表', group: '枝干创作域', icon: <Network size={15} /> },
  { key: 'history-ledger', label: '历史树 · 存档与台账', group: '主干韧皮部', icon: <History size={15} /> },
  { key: 'player-export', label: '玩家试玩 · 发布导出', group: '果实与生态', icon: <PlayCircle size={15} /> },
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
  const [rightRailCollapsed, setRightRailCollapsed] = useState(false);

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

    return query.trim() ? [...hits, ...quickCmds.slice(0, 4)] : [...quickCmds, ...hits.slice(0, 8)];
  };

  const selectedEntry = useMemo(
    () => (selectedUid ? store.registry.get(selectedUid) : undefined),
    [store, selectedUid],
  );
  const backlinks = selectedUid ? store.registry.getBacklinks(selectedUid) : [];
  const outbound = selectedUid ? store.registry.getOutboundLinks(selectedUid) : [];
  const budget = meter.getBudgetStatus(project.work.uid);
  const points = commerce.getPointsBalance('local-author');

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

  return (
    <div
      className="ip-workbench-bg"
      style={{
        display: 'grid',
        gridTemplateRows: '48px 1fr 30px',
        height: '100vh',
        overflow: 'hidden',
      }}
    >
      {/* Top Bar */}
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 16px',
          background: 'var(--ip-bg-rail)',
          borderBottom: '1px solid var(--ip-border-subtle)',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Button
            size="small"
            theme="borderless"
            icon={leftRailCollapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
            onClick={() => setLeftRailCollapsed(!leftRailCollapsed)}
          />
          <TreePine size={18} style={{ color: 'var(--ip-accent-cinnabar)' }} />
          <span className="ip-serif" style={{ fontWeight: 700, fontSize: 16, letterSpacing: 0.5 }}>
            创世新作
          </span>
          <Tag size="small" color="amber">世界树 · IP化</Tag>
          <span style={{ fontSize: 13, color: 'var(--ip-text-secondary)', fontWeight: 600 }}>
            《{project.work.title}》
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {/* 1-Click Live Skin Switcher (纸上造物 / 墨玉夜剧场 / 玄铁竹简) */}
          <div
            style={{
              display: 'inline-flex',
              padding: 2,
              borderRadius: 999,
              background: 'var(--ip-bg-surface)',
              border: '1px solid var(--ip-border-strong)',
              gap: 2,
            }}
          >
            {[
              { id: 'pack-female-modern-orthodox-premium', label: '宣笺', dot: '#efe4cf' },
              { id: 'pack-dark-ink-theater', label: '墨玉夜', dot: '#d4a65a' },
              { id: 'pack-male-eastern-xuanhuan', label: '玄铁青岚', dot: '#38c7a3' },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => mountPack(s.id)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  border: 'none',
                  borderRadius: 999,
                  padding: '3px 10px',
                  fontSize: 11,
                  fontWeight: activeSkinId === s.id ? 700 : 500,
                  cursor: 'pointer',
                  background: activeSkinId === s.id ? 'var(--ip-accent-cinnabar)' : 'transparent',
                  color: activeSkinId === s.id ? '#fffdf8' : 'var(--ip-text-secondary)',
                  transition: 'all 0.18s ease',
                }}
              >
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: '50%',
                    background: s.dot,
                    border: '1px solid rgba(0,0,0,0.25)',
                  }}
                />
                {s.label}
              </button>
            ))}
          </div>
          <Button
            size="small"
            icon={<Command size={13} />}
            onClick={() => setPaletteOpen(true)}
            style={{ background: 'var(--ip-bg-surface-raised)' }}
          >
            检索 / 跳转 (Ctrl+K)
          </Button>
          <Tag color="green" size="small">
            点数 {points.total}
          </Tag>
          <Tag color="amber" size="small">
            黄金路径 {goldenStepsDone.size}/10
          </Tag>
          <Button
            size="small"
            theme="borderless"
            onClick={() => setRightRailCollapsed((v) => !v)}
            title="折叠/展开右侧 UID 检视器"
          >
            {rightRailCollapsed ? '显示检视器' : '收起检视器'}
          </Button>
        </div>
      </header>

      {/* Main 3-Column Paper Workbench */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `${leftRailCollapsed ? '0px' : '212px'} minmax(0, 1fr) ${rightRailCollapsed ? '0px' : '236px'}`,
          overflow: 'hidden',
          transition: 'grid-template-columns 0.2s ease',
        }}
      >
        {/* Left Rail: World Tree Navigation & Quick Assets */}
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
          {['枝干创作域', '主干韧皮部', '果实与生态'].map((group) => (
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
                {NAV_ITEMS.filter((i) => i.group === group).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    className={`ip-nav-item ${activeTab === item.key ? 'active' : ''}`}
                    onClick={() => setActiveTab(item.key)}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}

          {/* Quick Asset Tree Shortcuts */}
          <div style={{ borderTop: '1px solid var(--ip-border-subtle)', paddingTop: 10 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--ip-text-muted)', padding: '0 8px 6px' }}>
              当前作品世界树资产
            </div>
            <div style={{ display: 'grid', gap: 4, padding: '0 4px' }}>
              {project.personas.map((p) => (
                <UidChip key={p.uid} uid={p.uid} label={p.deep.identity.name} onJump={jumpToUid} compact />
              ))}
              {project.mapDoc.pois.slice(0, 4).map((poi) => (
                <UidChip key={poi.uid} uid={poi.uid} label={poi.name} onJump={jumpToUid} compact />
              ))}
            </div>
          </div>
        </aside>

        {/* Center Stage */}
        <main className="ip-scroll" style={{ padding: '18px 20px', overflowY: 'auto', overflowX: 'hidden', minWidth: 0 }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              style={{ maxWidth: 1240, margin: '0 auto', minWidth: 0 }}
            >
              {renderMainView()}
            </motion.div>
          </AnimatePresence>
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
            <div>角色卡：{project.personas.length} 位</div>
            <div>世界书词条：{project.loreEntries.length} 条</div>
            <div>国家/势力：{project.factions.length} 个</div>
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
        }}
      >
        <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#53b89c' }}>
            <ShieldCheck size={12} /> author:// 权威隔离就绪
          </span>
          <span>存储：{syncStatus === 'saved' ? 'IndexedDB 已落盘' : '同步中…'}</span>
          <span>检索索引：{search.size} 对象 (&lt;100ms)</span>
        </div>
        <div style={{ display: 'flex', gap: 14 }}>
          <span>本次会话耗费：¥{budget.spentCny.toFixed(4)}</span>
          <span>预算熔断：{budget.status}</span>
          <span>按 Ctrl+K 呼出命令面板</span>
        </div>
      </footer>

      <CommandPalette visible={paletteOpen} onClose={() => setPaletteOpen(false)} onSearch={searchPalette} />
    </div>
  );
};

export const App: React.FC = () => (
  <StudioProvider>
    <StudioShell />
  </StudioProvider>
);
