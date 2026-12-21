import React, { useState } from 'react';
import { Button, Input, Switch, Tag } from '@douyinfe/semi-ui';
import { CheckCircle2, Circle, Sparkles, Sprout, Layers, Wand2 } from 'lucide-react';
import { TREE_TEMPLATES } from '@ip-hua/core';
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
    setActiveTab,
    jumpToUid,
    goldenStepsDone,
    mountSystem,
    activeSkinId,
    mountPack,
  } = useStudio();

  const [customTitle, setCustomTitle] = useState('');
  const [customLogline, setCustomLogline] = useState('');

  const skins = mountSystem.listPacks({ packKind: 'skin' });

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      {/* Hero Banner */}
      <PaperCard tilt={false} elevated accent="brass" padding={24}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ maxWidth: 680 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--ip-accent-brass)', fontSize: 12, fontWeight: 600, letterSpacing: 1.2 }}>
              <Sprout size={15} />
              世界树架构 · 枝干叶创作工作台
            </div>
            <h1 className="ip-serif" style={{ margin: '8px 0 6px', fontSize: 28 }}>
              {project.work.title}
            </h1>
            <p style={{ margin: '0 0 12px', color: 'var(--ip-text-secondary)', lineHeight: 1.7 }}>
              {project.work.logline || '尚未填写一句话核心设定。'}
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <UidChip uid={project.work.uid} label="当前作品 UID" onJump={jumpToUid} />
              {project.work.genreTags.map((t) => (
                <Tag key={t} color="amber" size="small">
                  #{t}
                </Tag>
              ))}
              <Tag color="green" size="small">
                深度模式永久免费 (D17)
              </Tag>
            </div>
          </div>

          <div style={{ display: 'grid', gap: 8, minWidth: 220 }}>
            <Button type="primary" theme="solid" icon={<Sparkles size={15} />} onClick={() => setActiveTab('narrative')}>
              进入叙事树与平行 N 稿
            </Button>
            <Button icon={<Layers size={15} />} onClick={() => setActiveTab('map')}>
              打开世界地图编辑器
            </Button>
          </div>
        </div>
      </PaperCard>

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
                  background: done ? 'rgba(44, 107, 91, 0.08)' : 'var(--ip-bg-surface-raised)',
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
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 }}>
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
            支持暖纸工作台、深色墨玉剧场（禁纯黑 #000000）、东方男频竹简等 DLC 皮肤。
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
              一步开档且自动落版本 DAG，随时可在历史树中回滚。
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

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 14 }}>
          {TREE_TEMPLATES.map((tpl) => (
            <PaperCard key={tpl.id} tilt accent={tpl.kind === 'anti-trope' ? 'cinnabar' : 'none'} padding={18}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <Tag color={tpl.kind === 'anti-trope' ? 'red' : tpl.kind === 'blank' ? 'grey' : 'amber'} size="small">
                  {tpl.kind === 'anti-trope' ? '反套路模板' : tpl.kind === 'blank' ? '空白画布' : '经典套路模板'}
                </Tag>
                <Wand2 size={15} style={{ color: 'var(--ip-accent-brass)' }} />
              </div>
              <div className="ip-serif" style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>
                {tpl.name}
              </div>
              <div style={{ fontSize: 12, color: 'var(--ip-text-secondary)', lineHeight: 1.6, minHeight: 42 }}>
                {tpl.subtitle}
              </div>
              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', margin: '10px 0 14px' }}>
                {tpl.tags.map((t) => (
                  <Tag key={t} size="small" color="white">
                    {t}
                  </Tag>
                ))}
              </div>
              <Button
                block
                type="primary"
                theme={tpl.kind === 'anti-trope' ? 'solid' : 'light'}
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
          ))}
        </div>
      </div>
    </div>
  );
};
