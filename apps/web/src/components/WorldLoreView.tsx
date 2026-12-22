import React, { useEffect, useMemo, useState } from 'react';
import { Button, Input, Modal, Select, Slider, Switch, Tag, TextArea, Toast } from '@douyinfe/semi-ui';
import { BookOpen, Download, Landmark, Plus, Search, ShieldAlert, Trash2, Upload } from 'lucide-react';
import type { CanonLevel, FactionPoliticalEconomy, LoreEntry, UID } from '@ip-hua/contracts';
import { createUid, extractLoreFromText, selectWorldbookContext, validateWorldviewProcedural, type ExtractedFieldCandidate } from '@ip-hua/core';
import { exportLorebookToTavernJson, importTavernJsonToLorebook } from '@ip-hua/adapters';
import { DualChannelInput, PaperCard, UidChip } from '@ip-hua/ui';
import { useStudio } from '../state/studio-store.js';

export const WorldLoreView: React.FC = () => {
  const { project, selectedUid, setSelectedUid, jumpToUid, updateProject, aiGateway, markGoldenStep } = useStudio();

  const [probeText, setProbeText] = useState(
    () => project.narrativeGraph.nodes[0]?.body?.slice(0, 80) || project.loreEntries[0]?.keys.join('、') || '输入任意剧情片段测试世界书触发与规则校验',
  );

  // Eval D10: Keep default worldbook probe text synchronized when switching projects (never stale across works!)
  useEffect(() => {
    const sample =
      project.narrativeGraph.nodes[0]?.body?.slice(0, 90) ||
      project.loreEntries.slice(0, 2).flatMap((l) => l.keys).join('、') ||
      project.work.title;
    setProbeText(sample);
  }, [project.work.uid]);
  const [tavernModalOpen, setTavernModalOpen] = useState(false);
  const [tavernJsonText, setTavernJsonText] = useState('');
  const [activeFactionUid, setActiveFactionUid] = useState<UID | null>(project.factions[0]?.uid ?? null);
  const [ruleKind, setRuleKind] = useState<'forbid_keyword' | 'require_keyword' | 'era_bound'>('forbid_keyword');
  const [ruleValue, setRuleValue] = useState('');
  const [ruleMessage, setRuleMessage] = useState('');
  const [dipTargetUid, setDipTargetUid] = useState<string>('');
  const [dipStance, setDipStance] = useState('暗中博弈');

  const activeLore: LoreEntry | undefined = useMemo(
    () => project.loreEntries.find((l) => l.uid === selectedUid) ?? project.loreEntries[0],
    [project.loreEntries, selectedUid],
  );

  const activeFaction: FactionPoliticalEconomy | undefined = useMemo(
    () => project.factions.find((f) => f.uid === (activeFactionUid ?? selectedUid)) ?? project.factions[0],
    [project.factions, activeFactionUid, selectedUid],
  );

  const injectionPreview = useMemo(
    () => selectWorldbookContext(project.loreEntries, probeText),
    [project.loreEntries, probeText],
  );

  const ruleCheckPreview = useMemo(
    () =>
      validateWorldviewProcedural({
        draftText: probeText,
        node: project.narrativeGraph.nodes[0] ?? {
          uid: project.work.uid,
          work: project.work.uid,
          title: '模拟器',
          kind: 'real',
          format: 'prose',
          canonLevel: 'canonical',
          summary: '',
          body: probeText,
          participantUids: [],
          loreUids: [],
          storyTimeLabel: '',
          storyTimestamp: 0,
          discourseOrder: 0,
          position: { x: 0, y: 0 },
          tags: [],
        },
        matchedLore: injectionPreview.matched,
        mapDoc: project.mapDoc,
      }),
    [probeText, injectionPreview.matched, project.narrativeGraph.nodes, project.work.uid, project.mapDoc],
  );

  const handleApplyExtractedLore = (approved: ExtractedFieldCandidate[]) => {
    const map = new Map(approved.map((c) => [c.fieldPath, c.value]));
    const uid = createUid('lore');
    const forbid = typeof map.get('forbidKeyword') === 'string' ? String(map.get('forbidKeyword')) : '';
    updateProject((prev) => {
      prev.loreEntries.push({
        uid,
        work: prev.work.uid,
        title: String(map.get('title') ?? '自然语言拆解词条'),
        category: (map.get('category') as LoreEntry['category']) || 'worldview',
        keys: Array.isArray(map.get('keys')) ? (map.get('keys') as string[]) : [],
        secondaryKeys: [],
        content: String(map.get('content') ?? ''),
        priority: 750,
        position: forbid ? 'tail' : 'head',
        canonLevel: 'canonical',
        enabled: true,
        linkedUids: [],
        constraints: forbid
          ? [{ id: `c-${Date.now()}`, kind: 'forbid_keyword', value: forbid, message: `双通道自动抽取禁忌词：${forbid}` }]
          : [],
      });
      return prev;
    }, '双通道拆解新建世界书词条');
    setSelectedUid(uid);
    markGoldenStep('lore');
    Toast.success('已从自然语言拆解并创建世界书词条！');
  };

  const addLoreEntry = () => {
    const uid = createUid('lore');
    updateProject((prev) => {
      prev.loreEntries.push({
        uid,
        work: prev.work.uid,
        title: `新世界书词条 #${prev.loreEntries.length + 1}`,
        category: 'worldview',
        keys: ['新关键词'],
        secondaryKeys: [],
        content: '在此补充世界观设定、规则或历史事件。',
        priority: 500,
        position: 'head',
        canonLevel: 'canonical',
        enabled: true,
        linkedUids: [],
        constraints: [],
      });
      return prev;
    }, '新增世界书词条');
    setSelectedUid(uid);
    markGoldenStep('lore');
  };

  const addFaction = () => {
    const uid = createUid('faction');
    updateProject((prev) => {
      prev.factions.push({
        uid,
        work: prev.work.uid,
        name: `新国家/势力 #${prev.factions.length + 1}`,
        depthMode: 'deep',
        summary: '简介与核心诉求',
        regimeType: '',
        fiscalSystem: '',
        economicBase: '',
        classStructure: '',
        legitimacySource: '',
        militaryDoctrine: '',
        externalRelations: [],
      });
      return prev;
    }, '新增势力政治经济学设定');
    setActiveFactionUid(uid);
    markGoldenStep('lore');
  };

  const openTavernExport = () => {
    const json = exportLorebookToTavernJson(project.work.title, project.loreEntries);
    setTavernJsonText(JSON.stringify(json, null, 2));
    setTavernModalOpen(true);
  };

  const handleImportTavernJson = () => {
    try {
      const entries = importTavernJsonToLorebook(project.work.uid, tavernJsonText);
      updateProject((prev) => {
        prev.loreEntries = entries;
        return prev;
      }, `导入酒馆世界书 JSON (${entries.length} 条)`);
      setTavernModalOpen(false);
      markGoldenStep('lore');
      Toast.success(`已无损导入 ${entries.length} 条酒馆世界书词条！`);
    } catch (err) {
      Toast.error(`JSON 解析失败：${String(err)}`);
    }
  };

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 className="ip-serif" style={{ margin: 0, fontSize: 22 }}>
            设定卡 · 世界书（酒馆 JSON 双向互通）· 国家势力政治经济学深度
          </h2>
          <div style={{ fontSize: 12, color: 'var(--ip-text-muted)' }}>
            关键字触发 + Lost-in-the-Middle 首尾排序注入 + 零 Token 程序性约束校验
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button size="small" icon={<Download size={14} />} onClick={openTavernExport}>
            酒馆 Lorebook JSON 互通
          </Button>
          <Button size="small" icon={<Landmark size={14} />} onClick={addFaction}>
            + 新建国家/势力
          </Button>
          <Button size="small" type="primary" theme="solid" icon={<Plus size={14} />} onClick={addLoreEntry}>
            + 新建世界书词条
          </Button>
        </div>
      </div>

      {/* Worldbook Section */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
        <PaperCard tilt={false} padding={12} style={{ display: 'grid', gap: 8, alignContent: 'start' }}>
          <div style={{ fontWeight: 700, fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
            <BookOpen size={14} style={{ color: 'var(--ip-accent-brass)' }} />
            世界书词条（{project.loreEntries.length}）
          </div>
          {project.loreEntries.map((l) => {
            const active = l.uid === activeLore?.uid;
            return (
              <div
                key={l.uid}
                onClick={() => setSelectedUid(l.uid)}
                style={{
                  padding: '9px 10px',
                  borderRadius: 8,
                  cursor: 'pointer',
                  border: `1px solid ${active ? 'var(--ip-accent-cinnabar)' : 'var(--ip-border-subtle)'}`,
                  background: active ? 'var(--ip-bg-surface-raised)' : 'transparent',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 600, fontSize: 13 }}>{l.title}</span>
                  <Tag size="small" color={l.enabled ? 'green' : 'grey'}>
                    {l.position === 'tail' ? '尾约束' : '首注入'}
                  </Tag>
                </div>
                <div style={{ fontSize: 11, color: 'var(--ip-text-muted)', marginTop: 3 }}>
                  触发词：{l.keys.join('、') || '常驻'} · 优先级 {l.priority}
                </div>
              </div>
            );
          })}
        </PaperCard>

        <div style={{ display: 'grid', gap: 14 }}>
          {activeLore && (
            <PaperCard tilt={false} padding={18}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <UidChip uid={activeLore.uid} label="词条 UID" onJump={jumpToUid} />
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                  <span>启用注入</span>
                  <Switch
                    size="small"
                    checked={activeLore.enabled}
                    onChange={(v) =>
                      updateProject((p) => {
                        const target = p.loreEntries.find((x) => x.uid === activeLore.uid);
                        if (target) target.enabled = v;
                        return p;
                      })
                    }
                  />
                  <Button
                    size="small"
                    type="danger"
                    icon={<Trash2 size={12} />}
                    onClick={() => {
                      updateProject((p) => {
                        p.loreEntries = p.loreEntries.filter((x) => x.uid !== activeLore.uid);
                        return p;
                      }, `删除世界书词条「${activeLore.title}」`);
                      Toast.success('已删除词条');
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 140px 140px', gap: 8, marginBottom: 10 }}>
                <Input
                  prefix="词条名"
                  value={activeLore.title}
                  onChange={(v) =>
                    updateProject((p) => {
                      const t = p.loreEntries.find((x) => x.uid === activeLore.uid);
                      if (t) t.title = v;
                      return p;
                    })
                  }
                />
                <Select
                  value={activeLore.position}
                  onChange={(v) =>
                    updateProject((p) => {
                      const t = p.loreEntries.find((x) => x.uid === activeLore.uid);
                      if (t) t.position = v as LoreEntry['position'];
                      return p;
                    })
                  }
                  optionList={[
                    { label: '上下文首部(head)', value: 'head' },
                    { label: '上下文尾部(tail)', value: 'tail' },
                  ]}
                />
                <Select
                  value={activeLore.canonLevel}
                  onChange={(v) =>
                    updateProject((p) => {
                      const t = p.loreEntries.find((x) => x.uid === activeLore.uid);
                      if (t) t.canonLevel = v as CanonLevel;
                      return p;
                    })
                  }
                  optionList={[
                    { label: 'canonical', value: 'canonical' },
                    { label: 'side', value: 'side' },
                    { label: 'prophecy', value: 'prophecy' },
                    { label: 'dream', value: 'dream' },
                  ]}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 160px 180px', gap: 8, alignItems: 'center', marginBottom: 10 }}>
                <Input
                  prefix="触发关键词"
                  value={activeLore.keys.join(', ')}
                  onChange={(v) =>
                    updateProject((p) => {
                      const t = p.loreEntries.find((x) => x.uid === activeLore.uid);
                      if (t) t.keys = v.split(/[,，]/).map((s) => s.trim()).filter(Boolean);
                      return p;
                    })
                  }
                />
                <Select
                  value={activeLore.category}
                  onChange={(v) =>
                    updateProject((p) => {
                      const t = p.loreEntries.find((x) => x.uid === activeLore.uid);
                      if (t) t.category = v as LoreEntry['category'];
                      return p;
                    })
                  }
                  optionList={[
                    { label: '世界观 worldview', value: 'worldview' },
                    { label: '规则体系 rule', value: 'rule' },
                    { label: '势力 faction', value: 'faction' },
                    { label: '器物法宝 item', value: 'item' },
                    { label: '地点 location', value: 'location' },
                    { label: '历史 history', value: 'history' },
                  ]}
                />
                <div style={{ fontSize: 11 }}>
                  <div>注入优先级：<b>{activeLore.priority}</b></div>
                  <Slider
                    min={0}
                    max={1000}
                    step={10}
                    value={activeLore.priority}
                    onChange={(v) =>
                      updateProject((p) => {
                        const t = p.loreEntries.find((x) => x.uid === activeLore.uid);
                        if (t) t.priority = Number(v);
                        return p;
                      })
                    }
                  />
                </div>
              </div>

              <TextArea
                value={activeLore.content}
                autosize={{ minRows: 4, maxRows: 8 }}
                onChange={(v) =>
                  updateProject((p) => {
                    const t = p.loreEntries.find((x) => x.uid === activeLore.uid);
                    if (t) t.content = v;
                    return p;
                  })
                }
              />

              {/* Real Procedural Constraint Rule Builder (0 Token Worldview Validator) */}
              <div style={{ marginTop: 12, padding: 10, borderRadius: 8, background: 'var(--ip-bg-surface-raised)', border: '1px solid var(--ip-border-subtle)' }}>
                <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
                  程序性世界观约束规则（四引擎校验零 Token 实时拦截）
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                  <Select
                    size="small"
                    style={{ width: 130 }}
                    value={ruleKind}
                    onChange={(v) => setRuleKind(v as typeof ruleKind)}
                    optionList={[
                      { label: '禁用词 forbid', value: 'forbid_keyword' },
                      { label: '必含词 require', value: 'require_keyword' },
                      { label: '时代边界 era', value: 'era_bound' },
                    ]}
                  />
                  <Input size="small" style={{ width: 130 }} placeholder="关键词（如 魔法）" value={ruleValue} onChange={setRuleValue} />
                  <Input size="small" style={{ flex: 1, minWidth: 140 }} placeholder="告警提示说明" value={ruleMessage} onChange={setRuleMessage} />
                  <Button
                    size="small"
                    type="primary"
                    onClick={() => {
                      if (!ruleValue.trim()) return;
                      updateProject((p) => {
                        const t = p.loreEntries.find((x) => x.uid === activeLore.uid);
                        if (t) {
                          t.constraints.push({
                            id: `rule-${Date.now()}`,
                            kind: ruleKind,
                            value: ruleValue.trim(),
                            message: ruleMessage.trim() || `触发规则 ${ruleKind}:${ruleValue.trim()}`,
                          });
                        }
                        return p;
                      });
                      setRuleValue('');
                      setRuleMessage('');
                      Toast.success('已添加世界观程序性约束');
                    }}
                  >
                    + 添加规则
                  </Button>
                </div>
                <div style={{ display: 'grid', gap: 4 }}>
                  {activeLore.constraints.length === 0 ? (
                    <span style={{ fontSize: 11, color: 'var(--ip-text-muted)' }}>暂无约束规则</span>
                  ) : (
                    activeLore.constraints.map((c) => (
                      <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11, padding: '4px 8px', borderRadius: 6, background: 'var(--ip-bg-surface)' }}>
                        <span>
                          <Tag size="small" color={c.kind === 'forbid_keyword' ? 'red' : 'blue'}>{c.kind}</Tag>{' '}
                          <b>{c.value}</b> — {c.message}
                        </span>
                        <Button
                          size="small"
                          type="danger"
                          icon={<Trash2 size={11} />}
                          onClick={() =>
                            updateProject((p) => {
                              const t = p.loreEntries.find((x) => x.uid === activeLore.uid);
                              if (t) t.constraints = t.constraints.filter((x) => x.id !== c.id);
                              return p;
                            })
                          }
                        />
                      </div>
                    ))
                  )}
                </div>
              </div>
            </PaperCard>
          )}

          {/* Worldbook Live Keyword Trigger Simulator */}
          <PaperCard tilt={false} accent="jade" padding={16}>
            <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Search size={14} style={{ color: 'var(--ip-accent-jade)' }} />
              世界书命中模拟器（Lost-in-the-Middle 首尾排序 · 命中可查）
            </div>
            <Input value={probeText} onChange={setProbeText} placeholder="输入一段剧情片段测试哪些世界书词条会被命中注入…" />
            <div style={{ marginTop: 8, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {injectionPreview.matched.map((m) => (
                <Tag key={m.uid} color={m.position === 'tail' ? 'red' : 'green'}>
                  [{m.position} · P{m.priority}] {m.title}
                </Tag>
              ))}
              {injectionPreview.matched.length === 0 && (
                <span style={{ fontSize: 12, color: 'var(--ip-text-muted)' }}>当前片段未触发任何词条</span>
              )}
            </div>
            {!ruleCheckPreview.passed && (
              <div style={{ marginTop: 8, padding: '6px 10px', borderRadius: 8, background: 'rgba(179,59,44,0.12)', color: 'var(--ip-accent-cinnabar)', fontSize: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                <ShieldAlert size={14} />
                <span>{ruleCheckPreview.warnings.join('；')}</span>
              </div>
            )}
          </PaperCard>

          {/* Worldbook Dual-Channel Extractor */}
          <DualChannelInput
            title="世界观双通道拆解（输入任意设定描述 → 自动抽词条、触发关键词与禁忌规则）"
            placeholder="例如：设定：灵石契约律。凡在黑市典当行以神魂画押之契约，受天道公证生效，严禁魔法干预，违约者由持有人承担天雷反噬。"
            onExtract={(text, useLlm) => extractLoreFromText({ text, llm: aiGateway, useLlm })}
            onApplyCandidates={handleApplyExtractedLore}
          />
        </div>
      </div>

      {/* Political-Economy Deep Mode for Nations / Factions (§6.2) */}
      <PaperCard tilt={false} padding={20}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div>
            <div className="ip-serif" style={{ fontSize: 18, fontWeight: 700 }}>
              国家与势力深度模式 · 政治经济学拆解（§6.2）
            </div>
            <div style={{ fontSize: 12, color: 'var(--ip-text-muted)' }}>
              从政体形态、财政税收、经济基础、阶层利益矛盾、合法性叙事到武装治理半径，让架空势力经得起推敲。
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            {project.factions.map((f) => (
              <Button
                key={f.uid}
                size="small"
                type={activeFaction?.uid === f.uid ? 'primary' : 'tertiary'}
                onClick={() => setActiveFactionUid(f.uid)}
              >
                {f.name}
              </Button>
            ))}
          </div>
        </div>

        {activeFaction ? (
          <div style={{ display: 'grid', gap: 12 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 10 }}>
              {(
                [
                  ['name', '势力名称'],
                  ['regimeType', '政体 / 组织形态'],
                  ['fiscalSystem', '财政税收与资金杠杆'],
                  ['economicBase', '生产方式 / 产业基础'],
                  ['classStructure', '阶层结构与内部矛盾'],
                  ['legitimacySource', '意识形态与合法性来源'],
                  ['militaryDoctrine', '武装力量与治理半径'],
                ] as const
              ).map(([field, label]) => (
                <div key={field}>
                  <div style={{ fontSize: 12, color: 'var(--ip-text-muted)', marginBottom: 4 }}>{label}</div>
                  <Input
                    value={activeFaction[field]}
                    onChange={(v) =>
                      updateProject((p) => {
                        const fac = p.factions.find((x) => x.uid === activeFaction.uid);
                        if (fac) fac[field] = v;
                        return p;
                      })
                    }
                  />
                </div>
              ))}
            </div>

            {/* Faction Diplomatic External Relations + Delete Faction */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, paddingTop: 10, borderTop: '1px dashed var(--ip-border-subtle)' }}>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                <Select
                  size="small"
                  style={{ width: 180 }}
                  placeholder="选择外交对象势力"
                  value={dipTargetUid}
                  onChange={(v) => setDipTargetUid(String(v))}
                  optionList={project.factions
                    .filter((f) => f.uid !== activeFaction.uid)
                    .map((f) => ({ label: f.name, value: f.uid }))}
                />
                <Input size="small" style={{ width: 160 }} placeholder="外交立场" value={dipStance} onChange={setDipStance} />
                <Button
                  size="small"
                  onClick={() => {
                    if (!dipTargetUid) return;
                    updateProject((p) => {
                      const fac = p.factions.find((x) => x.uid === activeFaction.uid);
                      if (fac) fac.externalRelations.push({ targetUid: dipTargetUid as UID, stance: dipStance || '博弈' });
                      return p;
                    });
                    Toast.success('已记录势力间外交关系');
                  }}
                >
                  + 添加势力外交
                </Button>
              </div>
              <Button
                size="small"
                type="danger"
                icon={<Trash2 size={12} />}
                onClick={() => {
                  updateProject((p) => {
                    p.factions = p.factions.filter((x) => x.uid !== activeFaction.uid);
                    return p;
                  }, `删除势力「${activeFaction.name}」`);
                  Toast.success('已删除该势力');
                }}
              >
                删除此势力
              </Button>
            </div>
            {activeFaction.externalRelations.length > 0 && (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {activeFaction.externalRelations.map((er, i) => {
                  const targetName = project.factions.find((f) => f.uid === er.targetUid)?.name ?? er.targetUid;
                  return (
                    <Tag key={i} color="amber">
                      对「{targetName}」：{er.stance}
                    </Tag>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div style={{ fontSize: 13, color: 'var(--ip-text-muted)' }}>暂无势力，点击右上角「+ 新建国家/势力」创建。</div>
        )}
      </PaperCard>

      {/* SillyTavern Lorebook JSON Modal */}
      <Modal
        title="SillyTavern 原生世界书（Lorebook JSON）双向互通"
        visible={tavernModalOpen}
        onCancel={() => setTavernModalOpen(false)}
        width={680}
        footer={
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button
              icon={<Download size={14} />}
              onClick={() => {
                const blob = new Blob([tavernJsonText], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${project.work.title}-lorebook.json`;
                a.click();
                URL.revokeObjectURL(url);
              }}
            >
              下载酒馆 .json
            </Button>
            <div style={{ display: 'flex', gap: 8 }}>
              <Button onClick={() => setTavernModalOpen(false)}>关闭</Button>
              <Button type="primary" theme="solid" icon={<Upload size={14} />} onClick={handleImportTavernJson}>
                回读导入到当前世界书
              </Button>
            </div>
          </div>
        }
      >
        <TextArea className="ip-mono" value={tavernJsonText} onChange={setTavernJsonText} autosize={{ minRows: 12, maxRows: 20 }} />
      </Modal>
    </div>
  );
};
