import React, { useMemo, useState } from 'react';
import { Button, Input, Select, Slider, Switch, Tag, Toast } from '@douyinfe/semi-ui';
import { Clock, GitCompareArrows, Network, Plus } from 'lucide-react';
import type { UID } from '@ip-hua/contracts';
import { createUid } from '@ip-hua/core';
import { PaperCard, UidChip } from '@ip-hua/ui';
import { useStudio } from '../state/studio-store.js';

export const RelationTimelineView: React.FC = () => {
  const { project, jumpToUid, updateProject, activeSkinId } = useStudio();
  const isDark = activeSkinId !== 'pack-female-modern-orthodox-premium';

  const [fromUid, setFromUid] = useState<string>(project.personas[0]?.uid ?? '');
  const [toUid, setToUid] = useState<string>(project.personas[1]?.uid ?? '');
  const [relType, setRelType] = useState('利益同盟');
  const [relIntensity, setRelIntensity] = useState(6);
  const [relSecret, setRelSecret] = useState(false);

  const [evTitle, setEvTitle] = useState('');
  const [evStoryTime, setEvStoryTime] = useState('2026-06-15 06:00');
  const [evSortKey, setEvSortKey] = useState(202606150600);
  const [evDiscourseIdx, setEvDiscourseIdx] = useState(project.timeline.length);
  const [activeEventUid, setActiveEventUid] = useState<UID | null>(project.timeline[0]?.uid ?? null);

  const byStoryAxis = useMemo(
    () => [...project.timeline].sort((a, b) => a.storySortKey - b.storySortKey),
    [project.timeline],
  );
  const byDiscourseAxis = useMemo(
    () => [...project.timeline].sort((a, b) => a.discourseIndex - b.discourseIndex),
    [project.timeline],
  );

  // Compute circular layout for characters in relation SVG
  const nodePositions = useMemo(() => {
    const cx = 270;
    const cy = 155;
    const r = 105;
    return project.personas.map((p, i) => {
      const ang = (i / Math.max(1, project.personas.length)) * Math.PI * 2 - Math.PI / 2;
      return {
        persona: p,
        x: Math.round(cx + Math.cos(ang) * r),
        y: Math.round(cy + Math.sin(ang) * r),
      };
    });
  }, [project.personas]);

  const posByUid = new Map(nodePositions.map((p) => [p.persona.uid, p]));

  const addRelation = () => {
    if (!fromUid || !toUid || fromUid === toUid) {
      Toast.warning('请选择两个不同的角色');
      return;
    }
    updateProject((prev) => {
      prev.relations.push({
        uid: createUid('relation'),
        work: prev.work.uid,
        fromUid: fromUid as UID,
        toUid: toUid as UID,
        relationType: relType || '关联',
        intensity: relIntensity,
        secret: relSecret,
        notes: '',
        evidenceNodeUids: [],
      });
      return prev;
    }, `新增人物关系：${relType}`);
    Toast.success('已添加关系网连线');
  };

  const addTimelineEvent = () => {
    if (!evTitle.trim()) return;
    const uid = createUid('timeline');
    updateProject((prev) => {
      prev.timeline.push({
        uid,
        work: prev.work.uid,
        title: evTitle.trim(),
        description: '双时序联动事件',
        storyTime: evStoryTime,
        storySortKey: Number(evSortKey) || Date.now(),
        discourseIndex: Number(evDiscourseIdx) || prev.timeline.length,
        canonLevel: 'canonical',
        linkedNodeUid: prev.narrativeGraph.nodes[0]?.uid,
        participantUids: [],
      });
      return prev;
    }, `新增年表事件：${evTitle}`);
    setActiveEventUid(uid);
    setEvTitle('');
    setEvDiscourseIdx((i) => i + 1);
  };

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <div>
        <h2 className="ip-serif" style={{ margin: 0, fontSize: 22 }}>
          人物关系网（点击一键跳人设）& 年表双时序联动（主轴时序 ↔ 叙事时序）
        </h2>
        <div style={{ fontSize: 12, color: 'var(--ip-text-muted)' }}>
          直观区分“世界内发生顺序（主轴）”与“读者/玩家看到的呈现顺序（叙事序）”，倒叙/插叙一眼可见。
        </div>
      </div>

      {/* Relation Network Graph */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 }}>
        <PaperCard tilt={false} padding={16}>
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Network size={15} style={{ color: 'var(--ip-accent-cinnabar)' }} />
            互动关系图谱（点击任意人物节点直接跳转人设卡）
          </div>
          <svg
            viewBox="0 0 540 310"
            style={{ width: '100%', height: 300, borderRadius: 10, background: 'var(--ip-bg-surface-raised)', border: '1px solid var(--ip-border-subtle)' }}
          >
            {project.relations.map((rel) => {
              const a = posByUid.get(rel.fromUid);
              const b = posByUid.get(rel.toUid);
              if (!a || !b) return null;
              const mx = (a.x + b.x) / 2;
              const my = (a.y + b.y) / 2;
              return (
                <g key={rel.uid}>
                  <line
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke={rel.intensity >= 0 ? '#2c6b5b' : '#b33b2c'}
                    strokeWidth={Math.max(1.5, Math.abs(rel.intensity) / 3)}
                    strokeDasharray={rel.secret ? '6 4' : undefined}
                  />
                  <rect
                    x={mx - 58}
                    y={my - 11}
                    width={116}
                    height={20}
                    rx={6}
                    fill={isDark ? '#1a1e2a' : '#fbf8f2'}
                    stroke={isDark ? 'rgba(212,166,90,0.45)' : '#d5c6ad'}
                  />
                  <text x={mx} y={my + 3} textAnchor="middle" fontSize="10" fill={isDark ? '#efe6d5' : '#3c3329'}>
                    {rel.secret ? '🔒 ' : ''}
                    {rel.relationType.slice(0, 9)}
                  </text>
                </g>
              );
            })}
            {nodePositions.map(({ persona, x, y }) => (
              <g key={persona.uid} style={{ cursor: 'pointer' }} onClick={() => jumpToUid(persona.uid)}>
                <circle
                  cx={x}
                  cy={y}
                  r={32}
                  fill={isDark ? '#1e2230' : '#fbf8f2'}
                  stroke={isDark ? '#d4a65a' : '#a5793a'}
                  strokeWidth={2.5}
                />
                <text x={x} y={y - 2} textAnchor="middle" fontSize="13" fontWeight="700" fill={isDark ? '#f8f1e4' : '#241e19'}>
                  {persona.deep.identity.name}
                </text>
                <text x={x} y={y + 13} textAnchor="middle" fontSize="9" fill={isDark ? '#b5a996' : '#7a6f62'}>
                  {persona.deep.identity.role.slice(0, 5)}
                </text>
              </g>
            ))}
          </svg>
        </PaperCard>

        <PaperCard tilt={false} padding={16} style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
          <div style={{ fontWeight: 700, fontSize: 14 }}>添加关系边（超链关联人设）</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <Select
              value={fromUid}
              onChange={(v) => setFromUid(String(v))}
              optionList={project.personas.map((p) => ({ label: p.deep.identity.name, value: p.uid }))}
            />
            <Select
              value={toUid}
              onChange={(v) => setToUid(String(v))}
              optionList={project.personas.map((p) => ({ label: p.deep.identity.name, value: p.uid }))}
            />
          </div>
          <Input prefix="关系称谓" value={relType} onChange={setRelType} />
          <div style={{ fontSize: 12 }}>
            羁绊/敌对强度：<b>{relIntensity}</b>（负数为敌对，正数为羁绊）
            <Slider min={-10} max={10} value={relIntensity} onChange={(v) => setRelIntensity(Number(v))} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12 }}>
            <span>隐秘关系（虚线显示）</span>
            <Switch size="small" checked={relSecret} onChange={setRelSecret} />
          </div>
          <Button type="primary" theme="solid" size="small" icon={<Plus size={14} />} onClick={addRelation}>
            建立关系超链
          </Button>
          <div style={{ display: 'grid', gap: 6, marginTop: 6 }}>
            {project.relations.map((r) => {
              const a = project.personas.find((p) => p.uid === r.fromUid)?.deep.identity.name ?? r.fromUid;
              const b = project.personas.find((p) => p.uid === r.toUid)?.deep.identity.name ?? r.toUid;
              return (
                <div key={r.uid} style={{ fontSize: 12, display: 'flex', justifyContent: 'space-between', padding: '6px 8px', borderRadius: 6, background: 'var(--ip-bg-surface-raised)' }}>
                  <span>
                    <b>{a}</b> ↔ <b>{b}</b> · {r.relationType}
                  </span>
                  <Tag size="small" color={r.intensity >= 0 ? 'green' : 'red'}>
                    {r.intensity > 0 ? `+${r.intensity}` : r.intensity}
                  </Tag>
                </div>
              );
            })}
          </div>
        </PaperCard>
      </div>

      {/* Dual-Axis Timeline */}
      <PaperCard tilt={false} accent="brass" padding={18}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
          <div style={{ fontWeight: 700, fontSize: 15, display: 'flex', alignItems: 'center', gap: 6 }}>
            <GitCompareArrows size={16} style={{ color: 'var(--ip-accent-brass)' }} />
            年表双时序联动视图（点击任意事件高亮双轴对应位置）
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <Input size="small" style={{ width: 150 }} placeholder="新事件标题" value={evTitle} onChange={setEvTitle} />
            <Input size="small" style={{ width: 140 }} placeholder="世界内纪年" value={evStoryTime} onChange={setEvStoryTime} />
            <Button size="small" type="primary" onClick={addTimelineEvent}>
              + 添加双轴事件
            </Button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 18 }}>
          {/* Axis 1: Story-world Chronology */}
          <div>
            <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 5, color: 'var(--ip-accent-jade)' }}>
              <Clock size={14} /> 轴一：主轴时序（世界内客观发生编年）
            </div>
            <div style={{ display: 'grid', gap: 8 }}>
              {byStoryAxis.map((ev, idx) => {
                const selected = ev.uid === activeEventUid;
                return (
                  <div
                    key={ev.uid}
                    onClick={() => setActiveEventUid(ev.uid)}
                    style={{
                      padding: 10,
                      borderRadius: 9,
                      cursor: 'pointer',
                      border: `1.5px solid ${selected ? 'var(--ip-accent-cinnabar)' : 'var(--ip-border-subtle)'}`,
                      background: selected ? 'rgba(179,59,44,0.06)' : 'var(--ip-bg-surface-raised)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--ip-text-muted)' }}>
                      <span>主轴 #{idx + 1} · {ev.storyTime}</span>
                      <Tag size="small" color="amber">叙事呈现序 #{ev.discourseIndex + 1}</Tag>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 13, margin: '4px 0' }}>{ev.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--ip-text-secondary)', marginBottom: 6 }}>{ev.description}</div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {ev.linkedNodeUid && <UidChip uid={ev.linkedNodeUid} label="跳至叙事节点" onJump={jumpToUid} compact />}
                      {ev.linkedLocationUid && <UidChip uid={ev.linkedLocationUid} label="跳至地图地点" onJump={jumpToUid} compact />}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Axis 2: Narrative Discourse Order */}
          <div>
            <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 5, color: 'var(--ip-accent-cinnabar)' }}>
              <Clock size={14} /> 轴二：叙事时序（读者/玩家实际体验顺序）
            </div>
            <div style={{ display: 'grid', gap: 8 }}>
              {byDiscourseAxis.map((ev, idx) => {
                const selected = ev.uid === activeEventUid;
                const isFlashback = idx > 0 && ev.storySortKey < byDiscourseAxis[idx - 1].storySortKey;
                return (
                  <div
                    key={ev.uid}
                    onClick={() => setActiveEventUid(ev.uid)}
                    style={{
                      padding: 10,
                      borderRadius: 9,
                      cursor: 'pointer',
                      border: `1.5px solid ${selected ? 'var(--ip-accent-cinnabar)' : 'var(--ip-border-subtle)'}`,
                      background: selected ? 'rgba(179,59,44,0.06)' : 'var(--ip-bg-surface-raised)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--ip-text-muted)' }}>
                      <span>呈现幕 #{ev.discourseIndex + 1}</span>
                      <div style={{ display: 'flex', gap: 4 }}>
                        {isFlashback && <Tag size="small" color="red">倒叙/插叙</Tag>}
                        <Tag size="small">{ev.storyTime}</Tag>
                      </div>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 13, margin: '4px 0' }}>{ev.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--ip-text-secondary)' }}>{ev.description}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </PaperCard>
    </div>
  );
};
