import React, { useMemo, useState } from 'react';
import { Button, Input, Modal, Select, Switch, Tag, TextArea, Toast } from '@douyinfe/semi-ui';
import { BookOpen, Download, Landmark, Plus, Search, Upload } from 'lucide-react';
import type { CanonLevel, FactionPoliticalEconomy, LoreEntry, UID } from '@ip-hua/contracts';
import { createUid, selectWorldbookContext } from '@ip-hua/core';
import { exportLorebookToTavernJson, importTavernJsonToLorebook } from '@ip-hua/adapters';
import { PaperCard, UidChip } from '@ip-hua/ui';
import { useStudio } from '../state/studio-store.js';

export const WorldLoreView: React.FC = () => {
  const { project, selectedUid, setSelectedUid, jumpToUid, updateProject, markGoldenStep } = useStudio();

  const [probeText, setProbeText] = useState('沈知微在梅雨夜拆开第九封火漆信，想起九年前旧书楼的失火案。');
  const [tavernModalOpen, setTavernModalOpen] = useState(false);
  const [tavernJsonText, setTavernJsonText] = useState('');
  const [activeFactionUid, setActiveFactionUid] = useState<UID | null>(project.factions[0]?.uid ?? null);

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

              <Input
                prefix="触发关键词(逗号隔开)"
                style={{ marginBottom: 10 }}
                value={activeLore.keys.join(', ')}
                onChange={(v) =>
                  updateProject((p) => {
                    const t = p.loreEntries.find((x) => x.uid === activeLore.uid);
                    if (t) t.keys = v.split(/[,，]/).map((s) => s.trim()).filter(Boolean);
                    return p;
                  })
                }
              />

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

              {/* Procedural Constraint Rule Preview */}
              <div style={{ marginTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <div style={{ fontSize: 12, color: 'var(--ip-text-muted)' }}>
                  程序性规则约束：{activeLore.constraints.length === 0 ? '暂无' : activeLore.constraints.map((c) => `${c.kind}:${c.value}`).join('；')}
                </div>
                <Button
                  size="small"
                  onClick={() =>
                    updateProject((p) => {
                      const t = p.loreEntries.find((x) => x.uid === activeLore.uid);
                      if (t) {
                        t.constraints.push({
                          id: `rule-${Date.now()}`,
                          kind: 'forbid_keyword',
                          value: '魔法',
                          message: '世界观禁忌词拦截',
                        });
                      }
                      return p;
                    })
                  }
                >
                  + 添加禁用词程序性约束
                </Button>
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
                  [{m.position}] {m.title}
                </Tag>
              ))}
              {injectionPreview.matched.length === 0 && (
                <span style={{ fontSize: 12, color: 'var(--ip-text-muted)' }}>当前片段未触发任何词条</span>
              )}
            </div>
          </PaperCard>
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
