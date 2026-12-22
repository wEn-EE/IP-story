import React, { useEffect, useMemo, useState } from 'react';
import { Button, Input, Select, Slider, Switch, Tag, TextArea, Toast } from '@douyinfe/semi-ui';
import { ArrowDown, ArrowUp, Clock, GitCompareArrows, Network, Plus, Trash2 } from 'lucide-react';
import type { CanonLevel, UID } from '@ip-hua/contracts';
import { createUid } from '@ip-hua/core';
import { PaperCard, UidChip } from '@ip-hua/ui';
import { useStudio } from '../state/studio-store.js';

function inferSortKeyFromLabel(label: string, fallback: number): number {
  const digits = label.replace(/\D/g, '');
  if (digits.length >= 4) {
    const parsed = Number(digits.slice(0, 12));
    if (!Number.isNaN(parsed) && parsed > 0) return parsed;
  }
  return fallback;
}

export const RelationTimelineView: React.FC = () => {
  const { project, selectedUid, jumpToUid, updateProject, activeSkinId } = useStudio();
  const isDark = activeSkinId !== 'pack-female-modern-orthodox-premium';

  const [fromUid, setFromUid] = useState<string>(project.personas[0]?.uid ?? '');
  const [toUid, setToUid] = useState<string>(project.personas[1]?.uid ?? project.personas[0]?.uid ?? '');
  const [relType, setRelType] = useState('利益同盟');
  const [relIntensity, setRelIntensity] = useState(6);
  const [relSecret, setRelSecret] = useState(false);
  const [relNotes, setRelNotes] = useState('');
  const [selectedRelUid, setSelectedRelUid] = useState<UID | null>(project.relations[0]?.uid ?? null);

  const [evTitle, setEvTitle] = useState('');
  const [evStoryTime, setEvStoryTime] = useState('2026-06-15 06:00');
  const [activeEventUid, setActiveEventUid] = useState<UID | null>(project.timeline[0]?.uid ?? null);

  // Keep selections valid when switching projects or jumping via UID
  useEffect(() => {
    if (project.personas.length > 0 && !project.personas.some((p) => p.uid === fromUid)) {
      setFromUid(project.personas[0].uid);
    }
    if (project.personas.length > 1 && !project.personas.some((p) => p.uid === toUid)) {
      setToUid(project.personas[1].uid);
    } else if (project.personas.length === 1 && !project.personas.some((p) => p.uid === toUid)) {
      setToUid(project.personas[0].uid);
    }
  }, [project.personas, fromUid, toUid]);

  useEffect(() => {
    if (selectedUid) {
      if (project.relations.some((r) => r.uid === selectedUid)) {
        setSelectedRelUid(selectedUid);
      } else if (project.timeline.some((t) => t.uid === selectedUid)) {
        setActiveEventUid(selectedUid);
      }
    }
  }, [selectedUid, project.relations, project.timeline]);

  useEffect(() => {
    if (selectedRelUid && !project.relations.some((r) => r.uid === selectedRelUid)) {
      setSelectedRelUid(project.relations[0]?.uid ?? null);
    }
  }, [project.relations, selectedRelUid]);

  useEffect(() => {
    if (activeEventUid && !project.timeline.some((t) => t.uid === activeEventUid)) {
      setActiveEventUid(project.timeline[0]?.uid ?? null);
    }
  }, [project.timeline, activeEventUid]);

  const selectedRelation = useMemo(
    () => project.relations.find((r) => r.uid === selectedRelUid) ?? null,
    [project.relations, selectedRelUid],
  );

  const activeEvent = useMemo(
    () => project.timeline.find((e) => e.uid === activeEventUid) ?? project.timeline[0] ?? null,
    [project.timeline, activeEventUid],
  );

  const byStoryAxis = useMemo(
    () => [...project.timeline].sort((a, b) => a.storySortKey - b.storySortKey),
    [project.timeline],
  );
  const byDiscourseAxis = useMemo(
    () => [...project.timeline].sort((a, b) => a.discourseIndex - b.discourseIndex),
    [project.timeline],
  );

  const flashbackCount = useMemo(() => {
    let count = 0;
    for (let i = 1; i < byDiscourseAxis.length; i += 1) {
      if (byDiscourseAxis[i].storySortKey < byDiscourseAxis[i - 1].storySortKey) {
        count += 1;
      }
    }
    return count;
  }, [byDiscourseAxis]);

  // Compute circular layout for characters in relation SVG
  const nodePositions = useMemo(() => {
    const cx = 270;
    const cy = 155;
    const r = project.personas.length > 6 ? 118 : 105;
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
    const uid = createUid('relation');
    updateProject((prev) => {
      prev.relations.push({
        uid,
        work: prev.work.uid,
        fromUid: fromUid as UID,
        toUid: toUid as UID,
        relationType: relType.trim() || '关联',
        intensity: relIntensity,
        secret: relSecret,
        notes: relNotes.trim(),
        evidenceNodeUids: [],
      });
      return prev;
    }, `新增人物关系：${relType.trim() || '关联'}`);
    setSelectedRelUid(uid);
    setRelNotes('');
    Toast.success('已建立关系超链并选中');
  };

  const patchRelation = (
    uid: UID,
    updater: (rel: (typeof project.relations)[number]) => void,
    commitMsg?: string,
  ) => {
    updateProject((prev) => {
      const target = prev.relations.find((r) => r.uid === uid);
      if (target) updater(target);
      return prev;
    }, commitMsg);
  };

  const deleteRelation = (uid: UID) => {
    const target = project.relations.find((r) => r.uid === uid);
    updateProject((prev) => {
      prev.relations = prev.relations.filter((r) => r.uid !== uid);
      return prev;
    }, `删除人物关系：${target?.relationType ?? uid}`);
    Toast.info('已移除该条人物关系');
  };

  const addTimelineEvent = () => {
    if (!evTitle.trim()) {
      Toast.warning('请输入事件标题');
      return;
    }
    const uid = createUid('timeline');
    const maxSortKey = project.timeline.reduce((m, e) => Math.max(m, e.storySortKey), 202600000000);
    const maxDiscourse = project.timeline.reduce((m, e) => Math.max(m, e.discourseIndex), -1);
    const sortKey = inferSortKeyFromLabel(evStoryTime, maxSortKey + 100);
    updateProject((prev) => {
      prev.timeline.push({
        uid,
        work: prev.work.uid,
        title: evTitle.trim(),
        description: '双时序联动事件（点击可在下方编辑详情与绑定节点）',
        storyTime: evStoryTime.trim() || `第 ${prev.timeline.length + 1} 时点`,
        storySortKey: sortKey,
        discourseIndex: maxDiscourse + 1,
        canonLevel: 'canonical',
        linkedNodeUid: prev.narrativeGraph.nodes[0]?.uid,
        participantUids: [],
      });
      return prev;
    }, `新增年表事件：${evTitle.trim()}`);
    setActiveEventUid(uid);
    setEvTitle('');
    Toast.success('已添加双轴年表事件');
  };

  const patchEvent = (
    uid: UID,
    updater: (ev: (typeof project.timeline)[number]) => void,
    commitMsg?: string,
  ) => {
    updateProject((prev) => {
      const target = prev.timeline.find((e) => e.uid === uid);
      if (target) updater(target);
      return prev;
    }, commitMsg);
  };

  const moveDiscourseOrder = (uid: UID, direction: -1 | 1) => {
    const ordered = [...project.timeline].sort((a, b) => a.discourseIndex - b.discourseIndex);
    const idx = ordered.findIndex((e) => e.uid === uid);
    const swapIdx = idx + direction;
    if (idx < 0 || swapIdx < 0 || swapIdx >= ordered.length) return;
    const movingTitle = ordered[idx].title;
    const reorderedUids = ordered.map((e) => e.uid);
    const [removed] = reorderedUids.splice(idx, 1);
    reorderedUids.splice(swapIdx, 0, removed);

    updateProject((prev) => {
      reorderedUids.forEach((eventUid, newIdx) => {
        const item = prev.timeline.find((e) => e.uid === eventUid);
        if (item) item.discourseIndex = newIdx;
      });
      return prev;
    }, `调整叙事呈现序：${movingTitle} (${direction < 0 ? '前移' : '后移'})`);
  };

  const deleteTimelineEvent = (uid: UID) => {
    const target = project.timeline.find((e) => e.uid === uid);
    updateProject((prev) => {
      const remaining = prev.timeline
        .filter((e) => e.uid !== uid)
        .sort((a, b) => a.discourseIndex - b.discourseIndex);
      remaining.forEach((e, i) => {
        e.discourseIndex = i;
      });
      prev.timeline = remaining;
      return prev;
    }, `删除年表事件：${target?.title ?? uid}`);
    Toast.info('已删除该年表事件');
  };

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <div>
        <h2 className="ip-serif" style={{ margin: 0, fontSize: 22 }}>
          人物关系网（点击节点跳人设 · 点击连线可编辑）& 年表双时序联动
        </h2>
        <div style={{ fontSize: 12, color: 'var(--ip-text-muted)' }}>
          直观区分“世界内发生顺序（主轴）”与“读者/玩家看到的呈现顺序（叙事序）”，上下调序即刻触发倒叙/插叙识别。
        </div>
      </div>

      {/* Relation Network Graph + Interactive Relation Editor */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(330px, 1fr))', gap: 16 }}>
        <PaperCard tilt={false} padding={16}>
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 8, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Network size={15} style={{ color: 'var(--ip-accent-cinnabar)' }} />
              互动关系图谱（点圆跳人设 · 点连线标签改关系）
            </span>
            <Tag size="small" color="amber">{project.relations.length} 条关系边</Tag>
          </div>
          <svg
            viewBox="0 0 540 310"
            style={{ width: '100%', height: 300, borderRadius: 10, background: 'var(--ip-bg-surface-raised)', border: '1px solid var(--ip-border-subtle)' }}
          >
            {project.relations.map((rel, idx) => {
              const a = posByUid.get(rel.fromUid);
              const b = posByUid.get(rel.toUid);
              if (!a || !b) return null;
              const isSelected = rel.uid === selectedRelUid;
              // Slight curve offset if multiple relations share same pair
              const offset = ((idx % 3) - 1) * 10;
              const mx = (a.x + b.x) / 2;
              const my = (a.y + b.y) / 2 + offset;
              return (
                <g
                  key={rel.uid}
                  style={{ cursor: 'pointer' }}
                  onClick={() => setSelectedRelUid(rel.uid)}
                >
                  <line
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke={isSelected ? '#d4a65a' : rel.intensity >= 0 ? '#2c6b5b' : '#b33b2c'}
                    strokeWidth={isSelected ? 4 : Math.max(1.5, Math.abs(rel.intensity) / 3)}
                    strokeDasharray={rel.secret ? '6 4' : undefined}
                  />
                  <rect
                    x={mx - 62}
                    y={my - 11}
                    width={124}
                    height={22}
                    rx={6}
                    fill={isSelected ? (isDark ? '#2c2416' : '#f8ecd4') : isDark ? '#1a1e2a' : '#fbf8f2'}
                    stroke={isSelected ? '#c44a38' : isDark ? 'rgba(212,166,90,0.45)' : '#d5c6ad'}
                    strokeWidth={isSelected ? 1.8 : 1}
                  />
                  <text x={mx} y={my + 3.5} textAnchor="middle" fontSize="10" fontWeight={isSelected ? '700' : '500'} fill={isDark ? '#efe6d5' : '#3c3329'}>
                    {rel.secret ? '🔒 ' : ''}
                    {rel.relationType.slice(0, 9)} ({rel.intensity > 0 ? `+${rel.intensity}` : rel.intensity})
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
                  {persona.deep.identity.name.slice(0, 4)}
                </text>
                <text x={x} y={y + 13} textAnchor="middle" fontSize="9" fill={isDark ? '#b5a996' : '#7a6f62'}>
                  {persona.deep.identity.role.slice(0, 5)}
                </text>
              </g>
            ))}
          </svg>

          {/* Selected Relation Live Inspector */}
          {selectedRelation && (
            <div
              style={{
                marginTop: 12,
                padding: 12,
                borderRadius: 10,
                background: 'var(--ip-bg-surface-raised)',
                border: '1px solid var(--ip-accent-brass)',
                display: 'grid',
                gap: 8,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                <div style={{ fontWeight: 700, fontSize: 13 }}>
                  编辑选中关系：
                  {project.personas.find((p) => p.uid === selectedRelation.fromUid)?.deep.identity.name ?? selectedRelation.fromUid}
                  {' ↔ '}
                  {project.personas.find((p) => p.uid === selectedRelation.toUid)?.deep.identity.name ?? selectedRelation.toUid}
                </div>
                <Button
                  size="small"
                  type="danger"
                  icon={<Trash2 size={12} />}
                  onClick={() => deleteRelation(selectedRelation.uid)}
                >
                  删除关系
                </Button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 8, alignItems: 'center' }}>
                <Input
                  size="small"
                  prefix="关系称谓"
                  value={selectedRelation.relationType}
                  onChange={(v) => patchRelation(selectedRelation.uid, (r) => { r.relationType = v; })}
                />
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
                  <span>隐秘</span>
                  <Switch
                    size="small"
                    checked={selectedRelation.secret}
                    onChange={(v) => patchRelation(selectedRelation.uid, (r) => { r.secret = v; })}
                  />
                </div>
              </div>
              <div style={{ fontSize: 12 }}>
                羁绊/敌对强度：<b>{selectedRelation.intensity > 0 ? `+${selectedRelation.intensity}` : selectedRelation.intensity}</b>
                <Slider
                  min={-10}
                  max={10}
                  value={selectedRelation.intensity}
                  onChange={(v) => patchRelation(selectedRelation.uid, (r) => { r.intensity = Number(v); })}
                />
              </div>
              <Input
                size="small"
                prefix="暗线备注"
                placeholder="记录这段关系的隐情、转折或剧透条件…"
                value={selectedRelation.notes}
                onChange={(v) => patchRelation(selectedRelation.uid, (r) => { r.notes = v; })}
              />
            </div>
          )}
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
          <Input prefix="关系备注" placeholder="可选：触发条件或利益筹码" value={relNotes} onChange={setRelNotes} />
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
          <div style={{ display: 'grid', gap: 6, marginTop: 6, maxHeight: 240, overflowY: 'auto' }} className="ip-scroll">
            {project.relations.map((r) => {
              const a = project.personas.find((p) => p.uid === r.fromUid)?.deep.identity.name ?? r.fromUid;
              const b = project.personas.find((p) => p.uid === r.toUid)?.deep.identity.name ?? r.toUid;
              const isSel = r.uid === selectedRelUid;
              return (
                <div
                  key={r.uid}
                  onClick={() => setSelectedRelUid(r.uid)}
                  style={{
                    fontSize: 12,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 6,
                    padding: '6px 8px',
                    borderRadius: 6,
                    cursor: 'pointer',
                    border: `1px solid ${isSel ? 'var(--ip-accent-cinnabar)' : 'transparent'}`,
                    background: isSel ? 'rgba(179,59,44,0.08)' : 'var(--ip-bg-surface-raised)',
                  }}
                >
                  <span>
                    {r.secret ? '🔒 ' : ''}
                    <b>{a}</b> ↔ <b>{b}</b> · {r.relationType}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Tag size="small" color={r.intensity >= 0 ? 'green' : 'red'}>
                      {r.intensity > 0 ? `+${r.intensity}` : r.intensity}
                    </Tag>
                    <Button
                      size="small"
                      theme="borderless"
                      type="danger"
                      icon={<Trash2 size={12} />}
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteRelation(r.uid);
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </PaperCard>
      </div>

      {/* Dual-Axis Timeline with Live Reordering & Event Editor */}
      <PaperCard tilt={false} accent="brass" padding={18}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
          <div style={{ fontWeight: 700, fontSize: 15, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <GitCompareArrows size={16} style={{ color: 'var(--ip-accent-brass)' }} />
            年表双时序联动视图（点击任意事件可联动高亮与编辑）
            <Tag size="small" color={flashbackCount > 0 ? 'red' : 'green'}>
              {flashbackCount > 0 ? `已检测到 ${flashbackCount} 处倒叙/插叙` : '当前为顺叙结构'}
            </Tag>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <Input size="small" style={{ width: 150 }} placeholder="新事件标题" value={evTitle} onChange={setEvTitle} />
            <Input size="small" style={{ width: 145 }} placeholder="世界内纪年" value={evStoryTime} onChange={setEvStoryTime} />
            <Button size="small" type="primary" theme="solid" onClick={addTimelineEvent}>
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
                const selected = ev.uid === activeEvent?.uid;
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
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--ip-text-muted)', gap: 6 }}>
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

          {/* Axis 2: Narrative Discourse Order (Reorderable!) */}
          <div>
            <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 5, color: 'var(--ip-accent-cinnabar)' }}>
              <Clock size={14} /> 轴二：叙事时序（点击 ↑ / ↓ 实时重排体验顺序）
            </div>
            <div style={{ display: 'grid', gap: 8 }}>
              {byDiscourseAxis.map((ev, idx) => {
                const selected = ev.uid === activeEvent?.uid;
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
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11, color: 'var(--ip-text-muted)', gap: 6 }}>
                      <span>呈现幕 #{idx + 1}</span>
                      <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                        {isFlashback && <Tag size="small" color="red">倒叙/插叙</Tag>}
                        <Tag size="small">{ev.storyTime}</Tag>
                        <Button
                          size="small"
                          theme="borderless"
                          disabled={idx === 0}
                          icon={<ArrowUp size={12} />}
                          onClick={(e) => {
                            e.stopPropagation();
                            moveDiscourseOrder(ev.uid, -1);
                          }}
                        />
                        <Button
                          size="small"
                          theme="borderless"
                          disabled={idx === byDiscourseAxis.length - 1}
                          icon={<ArrowDown size={12} />}
                          onClick={(e) => {
                            e.stopPropagation();
                            moveDiscourseOrder(ev.uid, 1);
                          }}
                        />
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

        {/* Selected Dual-Axis Event Full Inspector */}
        {activeEvent && (
          <div
            style={{
              marginTop: 16,
              padding: 14,
              borderRadius: 10,
              background: 'var(--ip-bg-surface-raised)',
              border: '1px solid var(--ip-accent-brass)',
              display: 'grid',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <div style={{ fontWeight: 700, fontSize: 13 }}>
                编辑当前选中事件 · <code>{activeEvent.uid}</code>
              </div>
              <Button
                size="small"
                type="danger"
                icon={<Trash2 size={12} />}
                onClick={() => deleteTimelineEvent(activeEvent.uid)}
              >
                删除此年表事件
              </Button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 8 }}>
              <Input
                size="small"
                prefix="事件标题"
                value={activeEvent.title}
                onChange={(v) => patchEvent(activeEvent.uid, (e) => { e.title = v; })}
              />
              <Input
                size="small"
                prefix="世界纪年"
                value={activeEvent.storyTime}
                onChange={(v) =>
                  patchEvent(activeEvent.uid, (e) => {
                    e.storyTime = v;
                    e.storySortKey = inferSortKeyFromLabel(v, e.storySortKey);
                  })
                }
              />
              <Input
                size="small"
                type="number"
                prefix="主轴排序键"
                value={String(activeEvent.storySortKey)}
                onChange={(v) => patchEvent(activeEvent.uid, (e) => { e.storySortKey = Number(v) || 0; })}
              />
              <Select
                size="small"
                prefix="Canon"
                value={activeEvent.canonLevel}
                onChange={(v) => patchEvent(activeEvent.uid, (e) => { e.canonLevel = v as CanonLevel; })}
                optionList={[
                  { label: '正史 (canonical)', value: 'canonical' },
                  { label: '如果分支 (what-if)', value: 'what-if' },
                  { label: '草稿 (draft)', value: 'draft' },
                  { label: '实验 (experimental)', value: 'experimental' },
                ]}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 8 }}>
              <Select
                size="small"
                prefix="绑定叙事节点"
                value={activeEvent.linkedNodeUid ?? '__none__'}
                onChange={(v) =>
                  patchEvent(activeEvent.uid, (e) => {
                    e.linkedNodeUid = v === '__none__' ? undefined : (String(v) as UID);
                  })
                }
                optionList={[
                  { label: '（不绑定节点）', value: '__none__' },
                  ...project.narrativeGraph.nodes.map((n) => ({ label: `${n.title} (${n.storyTimeLabel})`, value: n.uid })),
                ]}
              />
              <Select
                size="small"
                prefix="绑定地图地点"
                value={activeEvent.linkedLocationUid ?? '__none__'}
                onChange={(v) =>
                  patchEvent(activeEvent.uid, (e) => {
                    e.linkedLocationUid = v === '__none__' ? undefined : (String(v) as UID);
                  })
                }
                optionList={[
                  { label: '（不绑定地点）', value: '__none__' },
                  ...project.mapDoc.pois.map((poi) => ({ label: `${poi.name} (${poi.kind})`, value: poi.uid })),
                ]}
              />
            </div>
            <TextArea
              value={activeEvent.description}
              autosize={{ minRows: 2, maxRows: 4 }}
              placeholder="输入事件摘要、伏笔或双时序视点差异…"
              onChange={(v) => patchEvent(activeEvent.uid, (e) => { e.description = v; })}
            />
          </div>
        )}
      </PaperCard>
    </div>
  );
};
