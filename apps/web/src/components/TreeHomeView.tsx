import React, { useState } from 'react';
import { Button, Input, Switch, Tag, Toast } from '@douyinfe/semi-ui';
import {
  CheckCircle2,
  Circle,
  Compass,
  Database,
  Edit3,
  FolderOpen,
  GitBranch,
  Layers,
  Sparkles,
  Sprout,
  Trash2,
  Users,
  Wand2,
} from 'lucide-react';
import { TREE_TEMPLATES } from '@ip-hua/core';
import { ART_ASSET_MAP } from '@ip-hua/design-tokens';
import { PaperCard, UidChip } from '@ip-hua/ui';
import { useStudio, type StudioTab } from '../state/studio-store.js';

const GOLDEN_PATH_STEPS: Array<{ key: string; label: string; tab: StudioTab }> = [
  { key: 'plant', label: '1. 种树开档', tab: 'tree' },
  { key: 'style', label: '2. 挂载风格包', tab: 'ecosystem' },
  { key: 'persona', label: '3. 深度人设卡', tab: 'persona' },
  { key: 'lore', label: '4. 世界书/设定', tab: 'world' },
  { key: 'map', label: '5. 生成世界地图', tab: 'map' },
  { key: 'bind', label: '6. 地点绑节点', tab: 'map' },
  { key: 'narrative', label: '7. 叙事树与平行N稿', tab: 'narrative' },
  { key: 'play', label: '8. 试玩状态机骰子', tab: 'player-export' },
  { key: 'rollback', label: '9. 历史树回滚', tab: 'history-ledger' },
  { key: 'export', label: '10. 单文件导出+分享卡', tab: 'player-export' },
];

export const TreeHomeView: React.FC = () => {
  const {
    project,
    updateProject,
    plantNewProject,
    savedProjects,
    switchProject,
    deleteSavedProject,
    setActiveTab,
    jumpToUid,
    goldenStepsDone,
    mountSystem,
    activeSkinId,
    mountPack,
  } = useStudio();

  const [customTitle, setCustomTitle] = useState('');
  const [customLogline, setCustomLogline] = useState('');
  const [editingMeta, setEditingMeta] = useState(false);
  const [newGenreTag, setNewGenreTag] = useState('');

  const skins = mountSystem.listPacks({ packKind: 'skin' });
  const defaultPack = mountSystem.listPacks({ packKind: 'skin' }).find((p) => p.id === 'pack-female-modern-orthodox-premium');

  const resolvePersonaArt = (slotId?: string, idx = 0): string => {
    const slot = defaultPack?.artSlots.find((s) => s.slotId === slotId);
    if (slot?.mountedUrl) return slot.mountedUrl;
    const fallbacks = [ART_ASSET_MAP.portraitProtagonist, ART_ASSET_MAP.portraitFoil, ART_ASSET_MAP.portraitAlly];
    return fallbacks[idx % fallbacks.length];
  };

  return (
    <div style={{ display: 'grid', gap: 22 }}>
      {/* Cinematic Illuminated World Tree Hero Stage */}
      <PaperCard
        tilt={false}
        darkStage
        ornate
        padding={0}
        style={{
          minHeight: 320,
          borderRadius: 16,
          border: '1px solid rgba(212, 166, 90, 0.42)',
          boxShadow: '0 22px 54px rgba(10, 11, 16, 0.36)',
        }}
      >
        <div
          style={{
            position: 'relative',
            minHeight: 320,
            backgroundImage: `linear-gradient(102deg, rgba(11, 14, 19, 0.9) 0%, rgba(14, 18, 24, 0.68) 52%, rgba(14, 18, 24, 0.32) 100%), url(${activeSkinId === 'pack-male-eastern-xuanhuan' ? ART_ASSET_MAP.bannerXuanhuan : ART_ASSET_MAP.worldTreeHero})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center 35%',
            padding: '28px 30px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 20,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 18 }}>
            <div style={{ maxWidth: 640 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '4px 12px',
                    borderRadius: 999,
                    background: 'rgba(212, 166, 90, 0.16)',
                    border: '1px solid rgba(212, 166, 90, 0.4)',
                    color: '#f5d696',
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: 1.4,
                  }}
                >
                  <Sprout size={14} className="ip-vein-pulse" />
                  WORLD TREE ENGINE · 创世新作沉浸创作舞台
                </div>
                <Button
                  size="small"
                  icon={<Edit3 size={12} />}
                  style={{ background: 'rgba(255,255,255,0.1)', color: '#f5efe4', border: '1px solid rgba(212,166,90,0.35)' }}
                  onClick={() => setEditingMeta((v) => !v)}
                >
                  {editingMeta ? '完成编辑' : '编辑作品信息'}
                </Button>
              </div>

              {editingMeta ? (
                <div
                  style={{
                    marginTop: 12,
                    padding: 12,
                    borderRadius: 10,
                    background: 'var(--ip-bg-surface)',
                    color: 'var(--ip-text-primary)',
                    border: '1px solid rgba(212, 166, 90, 0.55)',
                    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.35)',
                    display: 'grid',
                    gap: 8,
                  }}
                >
                  <Input
                    size="small"
                    prefix="作品标题"
                    value={project.work.title}
                    onChange={(v) =>
                      updateProject((p) => {
                        p.work.title = v;
                        return p;
                      })
                    }
                  />
                  <Input
                    size="small"
                    prefix="核心故事线"
                    value={project.work.logline}
                    onChange={(v) =>
                      updateProject((p) => {
                        p.work.logline = v;
                        return p;
                      })
                    }
                  />
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                    {project.work.genreTags.map((t) => (
                      <Tag
                        key={t}
                        size="small"
                        color="amber"
                        closable
                        onClose={() =>
                          updateProject((p) => {
                            p.work.genreTags = p.work.genreTags.filter((x) => x !== t);
                            return p;
                          })
                        }
                      >
                        #{t}
                      </Tag>
                    ))}
                    <Input
                      size="small"
                      style={{ width: 130 }}
                      placeholder="+ 添加题材标签"
                      value={newGenreTag}
                      onChange={setNewGenreTag}
                      onEnterPress={() => {
                        const tag = newGenreTag.trim();
                        if (!tag) return;
                        updateProject((p) => {
                          if (!p.work.genreTags.includes(tag)) p.work.genreTags.push(tag);
                          return p;
                        });
                        setNewGenreTag('');
                      }}
                    />
                    <Button
                      size="small"
                      onClick={() => {
                        const tag = newGenreTag.trim();
                        if (!tag) return;
                        updateProject((p) => {
                          if (!p.work.genreTags.includes(tag)) p.work.genreTags.push(tag);
                          return p;
                        });
                        setNewGenreTag('');
                        Toast.success(`已添加标签 #${tag}`);
                      }}
                    >
                      添加
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <h1
                    className="ip-serif"
                    style={{
                      margin: '12px 0 8px',
                      fontSize: 32,
                      color: '#faf4e8',
                      textShadow: '0 4px 20px rgba(0, 0, 0, 0.6)',
                      lineHeight: 1.22,
                    }}
                  >
                    {project.work.title}
                  </h1>
                  <p style={{ margin: '0 0 14px', color: '#dfd4c1', lineHeight: 1.75, fontSize: 14 }}>
                    {project.work.logline || '以世界树为骨，以平行 N 稿与挑选为创作。'}
                  </p>
                </>
              )}

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginTop: editingMeta ? 10 : 0 }}>
                <span className="ip-wax-seal">UID 万物互联</span>
                <UidChip uid={project.work.uid} label="当前作品根" onJump={jumpToUid} compact />
                {project.work.genreTags.map((t) => (
                  <span
                    key={t}
                    style={{
                      fontSize: 11,
                      padding: '2px 9px',
                      borderRadius: 999,
                      background: 'rgba(255, 255, 255, 0.1)',
                      border: '1px solid rgba(255, 255, 255, 0.18)',
                      color: '#f3eadc',
                    }}
                  >
                    #{t}
                  </span>
                ))}
              </div>
            </div>

            {/* Floating 3D Glass-Brass Quick Entry Portal */}
            <div style={{ display: 'grid', gap: 9, minWidth: 224 }}>
              <Button
                type="primary"
                theme="solid"
                size="large"
                icon={<Sparkles size={16} />}
                style={{
                  background: 'linear-gradient(135deg, #c74433 0%, #9b2b1e 100%)',
                  border: '1px solid rgba(247, 213, 152, 0.45)',
                  boxShadow: '0 8px 24px rgba(179, 59, 44, 0.45)',
                }}
                onClick={() => setActiveTab('narrative')}
              >
                进入叙事树 · 平行 N 稿
              </Button>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <Button
                  size="small"
                  icon={<Users size={14} />}
                  style={{ background: 'rgba(255,255,255,0.1)', color: '#f5efe4', border: '1px solid rgba(212,166,90,0.35)' }}
                  onClick={() => setActiveTab('persona')}
                >
                  角色舞台
                </Button>
                <Button
                  size="small"
                  icon={<Compass size={14} />}
                  style={{ background: 'rgba(255,255,255,0.1)', color: '#f5efe4', border: '1px solid rgba(212,166,90,0.35)' }}
                  onClick={() => setActiveTab('map')}
                >
                  星盘地图
                </Button>
              </div>
              <Button
                size="small"
                icon={<Layers size={14} />}
                style={{ background: 'rgba(212,166,90,0.16)', color: '#f5d99d', border: '1px solid rgba(212,166,90,0.4)' }}
                onClick={() => mountPack(activeSkinId === 'pack-dark-ink-theater' ? 'pack-female-modern-orthodox-premium' : 'pack-dark-ink-theater')}
              >
                一键体验「{activeSkinId === 'pack-dark-ink-theater' ? '宣笺暖纸' : '墨玉夜剧场'}」换肤
              </Button>
            </div>
          </div>

          {/* Floating Glass-Brass World Tree Telemetry Bar */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
              gap: 10,
              paddingTop: 14,
              borderTop: '1px solid rgba(212, 166, 90, 0.24)',
            }}
          >
            {[
              { label: '舞台角色', val: `${project.personas.length} 位`, tab: 'persona' as StudioTab },
              { label: '世界书词条', val: `${project.loreEntries.length} 条`, tab: 'world' as StudioTab },
              { label: '地图信标 POI', val: `${project.mapDoc.pois.length} 处`, tab: 'map' as StudioTab },
              { label: '叙事树节点', val: `${project.narrativeGraph.nodes.length} 幕`, tab: 'narrative' as StudioTab },
              { label: '平行候选留档', val: `${project.candidatePools.length} 批`, tab: 'narrative' as StudioTab },
              { label: '黄金路径进度', val: `${goldenStepsDone.size} / 10`, tab: 'player-export' as StudioTab },
            ].map((stat) => (
              <div
                key={stat.label}
                onClick={() => setActiveTab(stat.tab)}
                style={{
                  cursor: 'pointer',
                  padding: '8px 12px',
                  borderRadius: 10,
                  background: 'rgba(16, 18, 26, 0.68)',
                  border: '1px solid rgba(212, 166, 90, 0.22)',
                  backdropFilter: 'blur(8px)',
                }}
              >
                <div style={{ fontSize: 11, color: '#b9ae9c' }}>{stat.label}</div>
                <div className="ip-serif" style={{ fontSize: 18, fontWeight: 700, color: '#f5d99d', marginTop: 2 }}>
                  {stat.val}
                </div>
              </div>
            ))}
          </div>
        </div>
      </PaperCard>

      {/* Local-First IndexedDB Multi-Project Library (Survives F5 Reloads!) */}
      <PaperCard tilt={false} accent="jade" padding={18}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
          <div style={{ fontWeight: 700, fontSize: 15, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Database size={16} style={{ color: 'var(--ip-accent-jade)' }} />
            我的本地世界树工程库（IndexedDB 离线防丢 · 刷新页面自动恢复）
          </div>
          <Tag size="small" color="green">已持久存档 {savedProjects.length} 个工程</Tag>
        </div>
        {savedProjects.length === 0 ? (
          <div style={{ fontSize: 12, color: 'var(--ip-text-muted)' }}>
            正在同步当前作品到本地 IndexedDB 仓库…
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 10 }}>
            {savedProjects.map((item) => {
              const isCurrent = item.uid === project.work.uid;
              return (
                <div
                  key={item.uid}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 10,
                    border: `1.5px solid ${isCurrent ? 'var(--ip-accent-jade)' : 'var(--ip-border-subtle)'}`,
                    background: isCurrent ? 'rgba(44, 107, 91, 0.08)' : 'var(--ip-bg-surface-raised)',
                    display: 'grid',
                    gap: 6,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                    <span className="ip-serif" style={{ fontWeight: 700, fontSize: 14 }}>
                      {item.title || '未命名作品'}
                    </span>
                    {isCurrent && <Tag size="small" color="green">当前开启</Tag>}
                  </div>
                  <div className="ip-mono" style={{ fontSize: 10, color: 'var(--ip-text-muted)' }}>
                    {item.uid} · 更新 {item.updatedAt.slice(0, 19).replace('T', ' ')}
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <Button
                      size="small"
                      type={isCurrent ? 'tertiary' : 'primary'}
                      disabled={isCurrent}
                      icon={<FolderOpen size={12} />}
                      onClick={() => void switchProject(item.uid)}
                    >
                      {isCurrent ? '使用中' : '切换工程'}
                    </Button>
                    {!isCurrent && (
                      <Button
                        size="small"
                        type="danger"
                        icon={<Trash2 size={12} />}
                        onClick={() => void deleteSavedProject(item.uid)}
                      >
                        移除
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </PaperCard>

      {/* 3D Collector Character Deck Preview right on Home */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <div>
            <h2 className="ip-serif" style={{ margin: 0, fontSize: 19 }}>
              核心角色收藏卡舞台（鼠标悬停体验伪 3D 箔金倾斜 · 点击直达深度人设）
            </h2>
          </div>
          <Button size="small" icon={<GitBranch size={13} />} onClick={() => setActiveTab('persona')}>
            进入完整人设舞台 →
          </Button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
          {project.personas.map((p, idx) => (
            <PaperCard
              key={p.uid}
              tilt
              darkStage
              ornate
              padding={10}
              style={{ cursor: 'pointer' }}
              onClick={() => jumpToUid(p.uid)}
            >
              <div className="ip-portrait-frame" style={{ aspectRatio: '3 / 4', marginBottom: 10 }}>
                <img src={resolvePersonaArt(p.deep.identity.avatarSlot, idx)} alt={p.deep.identity.name} />
                <div
                  style={{
                    position: 'absolute',
                    inset: 'auto 0 0 0',
                    padding: '28px 12px 10px',
                    background: 'linear-gradient(180deg, transparent 0%, rgba(12, 13, 19, 0.92) 72%)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="ip-serif" style={{ fontSize: 19, fontWeight: 700, color: '#faf3e6' }}>
                      {p.deep.identity.name}
                    </span>
                    {p.expressive.mbti && (
                      <span
                        style={{
                          fontSize: 10,
                          fontWeight: 700,
                          padding: '2px 7px',
                          borderRadius: 99,
                          background: 'rgba(212, 166, 90, 0.25)',
                          color: '#f5d696',
                          border: '1px solid rgba(212, 166, 90, 0.45)',
                        }}
                      >
                        {p.expressive.mbti}
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 11, color: '#cfc4b2', marginTop: 2 }}>
                    {p.deep.identity.role} · {p.deep.identity.occupation || p.deep.identity.age}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', padding: '0 2px 2px' }}>
                {p.expressive.archetypeTags.slice(0, 3).map((t) => (
                  <span
                    key={t}
                    style={{
                      fontSize: 10,
                      padding: '2px 7px',
                      borderRadius: 99,
                      background: 'rgba(255,255,255,0.08)',
                      color: '#dfd5c3',
                    }}
                  >
                    {t}
                  </span>
                ))}
              </div>
            </PaperCard>
          ))}
        </div>
      </div>

      {/* 黄金路径 10 步闭环导览 (§15) */}
      <PaperCard tilt={false} padding={18}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div style={{ fontWeight: 600, fontSize: 14 }}>§15 黄金路径 10 步闭环验收进度（点击直达）</div>
          <Tag color="amber">
            已完成 {goldenStepsDone.size} / {GOLDEN_PATH_STEPS.length}
          </Tag>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(168px, 1fr))', gap: 8 }}>
          {GOLDEN_PATH_STEPS.map((s) => {
            const done = goldenStepsDone.has(s.key);
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => setActiveTab(s.tab)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '8px 10px',
                  borderRadius: 8,
                  border: `1px solid ${done ? 'var(--ip-accent-jade)' : 'var(--ip-border-subtle)'}`,
                  background: done ? 'rgba(44, 107, 91, 0.1)' : 'var(--ip-bg-surface-raised)',
                  color: 'var(--ip-text-primary)',
                  fontSize: 12,
                  cursor: 'pointer',
                }}
              >
                {done ? (
                  <CheckCircle2 size={14} style={{ color: 'var(--ip-accent-jade)', flexShrink: 0 }} />
                ) : (
                  <Circle size={14} style={{ color: 'var(--ip-text-muted)', flexShrink: 0 }} />
                )}
                <span>{s.label}</span>
              </button>
            );
          })}
        </div>
      </PaperCard>

      {/* 分模块 AI 开关（纯写模式 D64） + 快捷皮肤切换 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: 16 }}>
        <PaperCard tilt={false} padding={18}>
          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 6 }}>模块级 AI 开关（纯写模式 / 双通道省 Token）</div>
          <div style={{ fontSize: 12, color: 'var(--ip-text-muted)', marginBottom: 12 }}>
            AI 是开关而非门槛（D64）。全部关闭即进入零 Token 离线纯写 + 状态机程序性模式。
          </div>
          <div style={{ display: 'grid', gap: 10 }}>
            {(
              [
                ['persona', '人物引擎 AI 增强'],
                ['lore', '世界观/拆解 AI 辅助'],
                ['narrative', '叙事引擎 AI 编织'],
                ['polish', '文笔润色助手（扫描始终 0 Token）'],
              ] as const
            ).map(([key, label]) => (
              <div key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13 }}>
                <span>{label}</span>
                <Switch
                  size="small"
                  checked={Boolean(project.work.aiEnabledByModule[key])}
                  onChange={(checked) =>
                    updateProject((p) => {
                      p.work.aiEnabledByModule[key] = checked;
                      return p;
                    })
                  }
                />
              </div>
            ))}
          </div>
        </PaperCard>

        <PaperCard tilt={false} padding={18}>
          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 6 }}>工作台可挂载皮肤（零代码热切换）</div>
          <div style={{ fontSize: 12, color: 'var(--ip-text-muted)', marginBottom: 12 }}>
            支持暖纸宣笺、深色墨玉剧场（禁纯黑）、东方男频玄铁竹简，切换即刻重塑全局氛围。
          </div>
          <div style={{ display: 'grid', gap: 8 }}>
            {skins.map((skin) => (
              <div
                key={skin.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '8px 10px',
                  borderRadius: 8,
                  border: `1px solid ${activeSkinId === skin.id ? 'var(--ip-accent-cinnabar)' : 'var(--ip-border-subtle)'}`,
                  background: 'var(--ip-bg-surface-raised)',
                }}
              >
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{skin.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--ip-text-muted)' }}>
                    {skin.matrix.subGenres.join(' / ')}
                  </div>
                </div>
                <Button
                  size="small"
                  type={activeSkinId === skin.id ? 'primary' : 'tertiary'}
                  onClick={() => mountPack(skin.id)}
                >
                  {activeSkinId === skin.id ? '已挂载' : '热挂载'}
                </Button>
              </div>
            ))}
          </div>
        </PaperCard>
      </div>

      {/* 种树开档：套路模板 & 反套路模板 */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h2 className="ip-serif" style={{ margin: 0, fontSize: 20 }}>
              种下一棵新世界树（套路模板 / 反套路模板 / 空白开档）
            </h2>
            <div style={{ fontSize: 12, color: 'var(--ip-text-muted)' }}>
              一步开档且自动落版本 DAG 与本地 IndexedDB 工程库，随时切换或回滚。
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Input
              value={customTitle}
              onChange={setCustomTitle}
              placeholder="可选：自定义作品标题"
              style={{ width: 200 }}
            />
            <Input
              value={customLogline}
              onChange={setCustomLogline}
              placeholder="可选：一句话核心故事线"
              style={{ width: 260 }}
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: 14 }}>
          {TREE_TEMPLATES.map((tpl) => {
            const cover =
              tpl.id === 'tpl-male-antitrope-system'
                ? ART_ASSET_MAP.bannerXuanhuan
                : tpl.id === 'tpl-murder-mystery-tavern'
                  ? ART_ASSET_MAP.stageLinjiang
                  : ART_ASSET_MAP.worldTreeHero;
            return (
              <PaperCard key={tpl.id} tilt ornate accent={tpl.kind === 'anti-trope' ? 'cinnabar' : 'none'} padding={14}>
                <div style={{ height: 104, borderRadius: 9, overflow: 'hidden', marginBottom: 10, position: 'relative' }}>
                  <img src={cover} alt={tpl.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <div style={{ position: 'absolute', top: 8, left: 8 }}>
                    <Tag color={tpl.kind === 'anti-trope' ? 'red' : tpl.kind === 'blank' ? 'grey' : 'amber'} size="small">
                      {tpl.kind === 'anti-trope' ? '反套路模板' : tpl.kind === 'blank' ? '空白画布' : '经典套路模板'}
                    </Tag>
                  </div>
                </div>
                <div className="ip-serif" style={{ fontSize: 15, fontWeight: 700, marginBottom: 5 }}>
                  {tpl.name}
                </div>
                <div style={{ fontSize: 12, color: 'var(--ip-text-secondary)', lineHeight: 1.55, minHeight: 38 }}>
                  {tpl.subtitle}
                </div>
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', margin: '8px 0 12px' }}>
                  {tpl.tags.slice(0, 4).map((t) => (
                    <Tag key={t} size="small" color="white">
                      {t}
                    </Tag>
                  ))}
                </div>
                <Button
                  block
                  type="primary"
                  theme={tpl.kind === 'anti-trope' ? 'solid' : 'light'}
                  icon={<Wand2 size={14} />}
                  onClick={() =>
                    plantNewProject({
                      templateId: tpl.id,
                      title: customTitle || undefined,
                      logline: customLogline || undefined,
                      stylePackId: tpl.stylePackId,
                    })
                  }
                >
                  以此模板种树开档
                </Button>
              </PaperCard>
            );
          })}
        </div>
      </div>
    </div>
  );
};
