import React, { useMemo, useRef, useState } from 'react';
import { Button, Input, Select, Slider, Switch, Tag, TextArea, Toast } from '@douyinfe/semi-ui';
import { Dice5, Download, Plus, Sparkles, Upload, UserPlus } from 'lucide-react';
import type { EmotionState, PersonaCard, UID } from '@ip-hua/contracts';
import {
  createUid,
  evaluatePersonaBeat,
  extractPersonaFromText,
  mergeExtractedIntoPersona,
  type ExtractedFieldCandidate,
  type PersonaBeatOutcome,
} from '@ip-hua/core';
import {
  encodePersonaToTavernPng,
  importTavernCardToPersona,
  parseTavernPngCharaChunk,
} from '@ip-hua/adapters';
import { DualChannelInput, PaperCard, UidChip } from '@ip-hua/ui';
import { useStudio } from '../state/studio-store.js';

const MALE_QUICK_TAGS = ['天降猛男', '屌丝', '废柴逆袭', '稳健流', '幕后黑手', '铁血硬汉', '反套路算盘精'];
const FEMALE_QUICK_TAGS = ['清冷', '白切黑', '钓系', '温柔刀', '破碎感', '大女主', '事业批', '忠犬', '理智派'];

export const PersonaStageView: React.FC = () => {
  const {
    project,
    selectedUid,
    setSelectedUid,
    jumpToUid,
    updateProject,
    assistantMarket,
    summaryEngine,
    aiGateway,
    markGoldenStep,
  } = useStudio();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [humanTouched, setHumanTouched] = useState<Set<string>>(() => new Set());
  const [rehearsalSeed, setRehearsalSeed] = useState(101);
  const [lastBeat, setLastBeat] = useState<PersonaBeatOutcome | null>(null);
  const [customTagInput, setCustomTagInput] = useState('');

  const activePersona: PersonaCard | undefined = useMemo(() => {
    const found = project.personas.find((p) => p.uid === selectedUid);
    return found ?? project.personas[0];
  }, [project.personas, selectedUid]);

  const boundSummary = useMemo(
    () => (activePersona ? summaryEngine.summarizePersona(activePersona) : null),
    [activePersona, summaryEngine],
  );

  const patchPersona = (fn: (p: PersonaCard) => void, touchedPath?: string) => {
    if (!activePersona) return;
    if (touchedPath) {
      setHumanTouched((prev) => new Set(prev).add(touchedPath));
    }
    updateProject((prev) => {
      const target = prev.personas.find((x) => x.uid === activePersona.uid);
      if (target) fn(target);
      return prev;
    });
    markGoldenStep('persona');
  };

  const addPersona = () => {
    const newUid = createUid('persona');
    updateProject((prev) => {
      prev.personas.push({
        uid: newUid,
        work: prev.work.uid,
        depthMode: 'normal',
        expressive: {
          archetypeTags: ['待定原型'],
          sliders: { anger: 5, trust: 10, ambition: 10, caution: 10, empathy: 10 },
          freeformBio: '',
        },
        deep: {
          identity: { name: `新角色 #${prev.personas.length + 1}`, aliases: [], role: '重要配角', age: '24岁', occupation: '' },
          bigFive: { O: 60, C: 60, E: 50, A: 55, N: 45 },
          temperamentBase: '',
          traits: [],
          trauma: '',
          motivation: '',
          resources: [],
          abilities: [],
          situation: '',
          emotion: { initial: 'calm', current: 'calm', intensity: 5, triggers: [] },
          language: '',
          speechStyle: '',
          samples: [],
        },
        aiControlledInPlay: true,
        tags: ['角色'],
      });
      return prev;
    }, '新增角色人设卡');
    setSelectedUid(newUid);
  };

  const runRehearsal = (trigger?: 'PROVOKE' | 'SUSPECT' | 'DISCOVER' | 'COMFORT') => {
    if (!activePersona) return;
    const nextSeed = rehearsalSeed + 29;
    setRehearsalSeed(nextSeed);
    const beat = evaluatePersonaBeat({
      persona: activePersona,
      nodeUid: project.narrativeGraph.nodes[0]?.uid ?? activePersona.uid,
      sceneContext: activePersona.deep.situation || '舞台即兴试演',
      seed: nextSeed,
      triggerEvent: trigger,
    });
    setLastBeat(beat);
    patchPersona((p) => {
      p.deep.emotion.current = beat.emotionState;
    });
  };

  const handleApplyExtracted = (approved: ExtractedFieldCandidate[]) => {
    if (!activePersona) return;
    const res = mergeExtractedIntoPersona({
      persona: activePersona,
      approvedCandidates: approved,
      humanTouchedPaths: humanTouched,
    });
    updateProject((prev) => {
      prev.personas = prev.personas.map((x) => (x.uid === activePersona.uid ? res.merged : x));
      return prev;
    }, `双通道拆解写入角色「${res.merged.deep.identity.name}」`);

    if (res.conflicts.length > 0) {
      Toast.warning(`已写入 ${res.appliedPaths.length} 项；${res.conflicts.length} 项因存在人工手写内容已保护未覆盖！`);
    } else {
      Toast.success(`已写入 ${res.appliedPaths.length} 项结构化属性`);
    }
  };

  const handleExportTavernPng = () => {
    if (!activePersona) return;
    const bytes = encodePersonaToTavernPng(activePersona);
    const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'image/png' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activePersona.deep.identity.name}-tavern-card.png`;
    a.click();
    URL.revokeObjectURL(url);
    Toast.success('已导出兼容酒馆 V2 协议的 PNG 角色卡！');
  };

  const handleImportTavernPng = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const buf = new Uint8Array(await file.arrayBuffer());
    const card = parseTavernPngCharaChunk(buf);
    if (!card) {
      Toast.error('未在该 PNG 中检出酒馆 chara 数据块');
      return;
    }
    const persona = importTavernCardToPersona(project.work.uid, card);
    updateProject((prev) => {
      prev.personas.push(persona);
      return prev;
    }, `导入酒馆 PNG 角色卡：${persona.deep.identity.name}`);
    setSelectedUid(persona.uid);
    Toast.success(`已无损导入酒馆角色「${persona.deep.identity.name}」`);
  };

  const toggleArchetypeTag = (tag: string) => {
    if (!activePersona) return;
    patchPersona((p) => {
      const exists = p.expressive.archetypeTags.includes(tag);
      p.expressive.archetypeTags = exists
        ? p.expressive.archetypeTags.filter((x) => x !== tag)
        : [...p.expressive.archetypeTags, tag];
    }, 'expressive.archetypeTags');
  };

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 className="ip-serif" style={{ margin: 0, fontSize: 22 }}>
            人设卡舞台（伪 3D 展示 · 男频/女频自由标签共存 · XState 情绪状态机）
          </h2>
          <div style={{ fontSize: 12, color: 'var(--ip-text-muted)' }}>
            不强制创作者表达方式：滑杆/常用 Tag/MBTI/星座/塔罗/男频粗粝词与深度大五人格共用同一 Schema
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <input ref={fileInputRef} type="file" accept=".png" style={{ display: 'none' }} onChange={handleImportTavernPng} />
          <Button size="small" icon={<Upload size={14} />} onClick={() => fileInputRef.current?.click()}>
            导入酒馆 PNG 卡
          </Button>
          <Button size="small" icon={<Download size={14} />} onClick={handleExportTavernPng}>
            导出酒馆 PNG 卡
          </Button>
          <Button size="small" type="primary" theme="solid" icon={<UserPlus size={14} />} onClick={addPersona}>
            新建角色
          </Button>
        </div>
      </div>

      {/* Stage Roster (Pseudo-3D Paper Cards) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: 14 }}>
        {project.personas.map((p) => {
          const selected = p.uid === activePersona?.uid;
          return (
            <PaperCard
              key={p.uid}
              tilt
              elevated={selected}
              accent={selected ? 'cinnabar' : 'none'}
              padding={14}
              style={{ cursor: 'pointer' }}
              onClick={() => setSelectedUid(p.uid)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <Tag size="small" color={p.depthMode === 'deep' ? 'amber' : 'grey'}>
                  {p.depthMode === 'deep' ? '深度人设' : '普通模式'}
                </Tag>
                <span style={{ fontSize: 11, color: 'var(--ip-accent-jade)' }}>情绪: {p.deep.emotion.current}</span>
              </div>
              <div className="ip-serif" style={{ fontSize: 18, fontWeight: 700 }}>
                {p.deep.identity.name}
              </div>
              <div style={{ fontSize: 12, color: 'var(--ip-text-muted)', margin: '2px 0 8px' }}>
                {p.deep.identity.role} · {p.deep.identity.occupation || p.deep.identity.age}
              </div>
              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                {p.expressive.mbti && <Tag size="small" color="violet">{p.expressive.mbti}</Tag>}
                {p.expressive.zodiac && <Tag size="small" color="blue">{p.expressive.zodiac}</Tag>}
                {p.expressive.archetypeTags.slice(0, 3).map((t) => (
                  <Tag key={t} size="small" color="white">
                    {t}
                  </Tag>
                ))}
              </div>
            </PaperCard>
          );
        })}
      </div>

      {/* Active Character Detail Stage */}
      {activePersona && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 16 }}>
          {/* Left: Procedural + Deep/Normal Inspector */}
          <PaperCard tilt={false} padding={20}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="ip-serif" style={{ fontSize: 20, fontWeight: 700 }}>
                  {activePersona.deep.identity.name}
                </span>
                <UidChip uid={activePersona.uid} label="角色 UID" onJump={jumpToUid} compact />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                <span>普通</span>
                <Switch
                  checked={activePersona.depthMode === 'deep'}
                  onChange={(deep) => patchPersona((p) => { p.depthMode = deep ? 'deep' : 'normal'; })}
                />
                <span style={{ fontWeight: 600, color: 'var(--ip-accent-brass)' }}>深度模式（免费）</span>
              </div>
            </div>

            {/* Basic Identity */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 12 }}>
              <Input
                prefix="姓名"
                value={activePersona.deep.identity.name}
                onChange={(v) => patchPersona((p) => { p.deep.identity.name = v; }, 'deep.identity.name')}
              />
              <Input
                prefix="身份"
                value={activePersona.deep.identity.occupation}
                onChange={(v) => patchPersona((p) => { p.deep.identity.occupation = v; }, 'deep.identity.occupation')}
              />
              <Input
                prefix="年龄"
                value={activePersona.deep.identity.age}
                onChange={(v) => patchPersona((p) => { p.deep.identity.age = v; }, 'deep.identity.age')}
              />
            </div>

            {/* Male & Female Expressive Tags Co-exist */}
            <div style={{ marginBottom: 12, padding: 12, borderRadius: 10, background: 'var(--ip-bg-surface-raised)', border: '1px solid var(--ip-border-subtle)' }}>
              <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8 }}>
                自由风格标签（男频粗粝词 / 女频 MBTI·星座·塔罗 共存不互斥）
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 10 }}>
                <Input
                  prefix="MBTI"
                  placeholder="如 INTJ"
                  value={activePersona.expressive.mbti ?? ''}
                  onChange={(v) => patchPersona((p) => { p.expressive.mbti = v; }, 'expressive.mbti')}
                />
                <Input
                  prefix="星座"
                  placeholder="如 天蝎座"
                  value={activePersona.expressive.zodiac ?? ''}
                  onChange={(v) => patchPersona((p) => { p.expressive.zodiac = v; }, 'expressive.zodiac')}
                />
                <Input
                  prefix="塔罗"
                  placeholder="如 女祭司"
                  value={activePersona.expressive.tarot ?? ''}
                  onChange={(v) => patchPersona((p) => { p.expressive.tarot = v; }, 'expressive.tarot')}
                />
              </div>

              <div style={{ fontSize: 11, color: 'var(--ip-text-muted)', marginBottom: 4 }}>男频快捷词：</div>
              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 8 }}>
                {MALE_QUICK_TAGS.map((t) => {
                  const active = activePersona.expressive.archetypeTags.includes(t);
                  return (
                    <Tag key={t} size="small" color={active ? 'red' : 'white'} style={{ cursor: 'pointer' }} onClick={() => toggleArchetypeTag(t)}>
                      {active ? '✓ ' : '+ '}
                      {t}
                    </Tag>
                  );
                })}
              </div>

              <div style={{ fontSize: 11, color: 'var(--ip-text-muted)', marginBottom: 4 }}>女频/精品快捷词：</div>
              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 8 }}>
                {FEMALE_QUICK_TAGS.map((t) => {
                  const active = activePersona.expressive.archetypeTags.includes(t);
                  return (
                    <Tag key={t} size="small" color={active ? 'amber' : 'white'} style={{ cursor: 'pointer' }} onClick={() => toggleArchetypeTag(t)}>
                      {active ? '✓ ' : '+ '}
                      {t}
                    </Tag>
                  );
                })}
              </div>

              <div style={{ display: 'flex', gap: 6 }}>
                <Input size="small" value={customTagInput} onChange={setCustomTagInput} placeholder="添加任意自定义标签…" />
                <Button
                  size="small"
                  icon={<Plus size={13} />}
                  onClick={() => {
                    if (!customTagInput.trim()) return;
                    toggleArchetypeTag(customTagInput.trim());
                    setCustomTagInput('');
                  }}
                >
                  添加
                </Button>
              </div>
            </div>

            {/* 0-20 Sliders (explicitly matches user prompt: 把人物愤怒调到20最高档) */}
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>程序性性格与情绪滑杆（0–20 档，实时驱动状态机骰子权重）</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
                {(
                  [
                    ['anger', '愤怒值'],
                    ['caution', '谨慎度'],
                    ['trust', '信任倾向'],
                    ['ambition', '野心值'],
                    ['empathy', '共情度'],
                  ] as const
                ).map(([k, label]) => (
                  <div key={k} style={{ fontSize: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>{label}</span>
                      <span className="ip-mono" style={{ fontWeight: 700, color: k === 'anger' && (activePersona.expressive.sliders[k] ?? 0) >= 16 ? 'var(--ip-accent-cinnabar)' : undefined }}>
                        {activePersona.expressive.sliders[k] ?? 10} / 20
                      </span>
                    </div>
                    <Slider
                      min={0}
                      max={20}
                      value={activePersona.expressive.sliders[k] ?? 10}
                      onChange={(v) =>
                        patchPersona((p) => {
                          p.expressive.sliders[k] = Number(v);
                          if (k === 'anger') p.deep.emotion.intensity = Number(v);
                        }, `expressive.sliders.${k}`)
                      }
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Deep Mode Section: Big Five + Trauma + Motivation + Resources + Speech */}
            {activePersona.depthMode === 'deep' && (
              <div style={{ borderTop: '1px dashed var(--ip-border-strong)', paddingTop: 14, display: 'grid', gap: 10 }}>
                <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--ip-accent-brass)' }}>
                  深度人设侧面与底面（大五人格 · 性格底色 · 创伤动机 · 资源处境 · 语言风格）
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
                  {(
                    [
                      ['O', '开放性 O'],
                      ['C', '尽责性 C'],
                      ['E', '外向性 E'],
                      ['A', '宜人性 A'],
                      ['N', '神经质 N'],
                    ] as const
                  ).map(([dim, label]) => (
                    <div key={dim} style={{ fontSize: 11 }}>
                      <div>
                        {label}: <b>{activePersona.deep.bigFive[dim]}</b>
                      </div>
                      <Slider
                        min={0}
                        max={100}
                        value={activePersona.deep.bigFive[dim]}
                        onChange={(v) => patchPersona((p) => { p.deep.bigFive[dim] = Number(v); })}
                      />
                    </div>
                  ))}
                </div>
                <Input
                  prefix="性格底色"
                  value={activePersona.deep.temperamentBase}
                  onChange={(v) => patchPersona((p) => { p.deep.temperamentBase = v; }, 'deep.temperamentBase')}
                />
                <Input
                  prefix="核心创伤"
                  value={activePersona.deep.trauma}
                  onChange={(v) => patchPersona((p) => { p.deep.trauma = v; }, 'deep.trauma')}
                />
                <Input
                  prefix="核心动机"
                  value={activePersona.deep.motivation}
                  onChange={(v) => patchPersona((p) => { p.deep.motivation = v; }, 'deep.motivation')}
                />
                <Input
                  prefix="当前处境"
                  value={activePersona.deep.situation}
                  onChange={(v) => patchPersona((p) => { p.deep.situation = v; }, 'deep.situation')}
                />
                <Input
                  prefix="语言风格"
                  value={activePersona.deep.speechStyle}
                  onChange={(v) => patchPersona((p) => { p.deep.speechStyle = v; }, 'deep.speechStyle')}
                />
                <TextArea
                  placeholder="角色代表台词样例（每行一句）"
                  value={activePersona.deep.samples.join('\n')}
                  autosize={{ minRows: 2, maxRows: 4 }}
                  onChange={(v) => patchPersona((p) => { p.deep.samples = v.split('\n').filter(Boolean); })}
                />
              </div>
            )}
          </PaperCard>

          {/* Right: Dual-Channel Extractor + XState Rehearsal + Mounted AI Assistant */}
          <div style={{ display: 'grid', gap: 14, alignContent: 'start' }}>
            {/* Dual-Channel Input */}
            <DualChannelInput
              title="人设双通道拆解（输入小传 → 自动抽取结构化属性）"
              onExtract={(text, useLlm) => extractPersonaFromText({ text, llm: aiGateway, useLlm })}
              onApplyCandidates={handleApplyExtracted}
            />

            {/* XState Emotion & State-Machine Dice Rehearsal */}
            <PaperCard tilt={false} accent="jade" padding={16}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <div style={{ fontWeight: 700, fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Dice5 size={16} style={{ color: 'var(--ip-accent-jade)' }} />
                  XState 状态机行为随机试演（0 Token）
                </div>
                <Select
                  size="small"
                  value={activePersona.deep.emotion.current}
                  onChange={(v) => patchPersona((p) => { p.deep.emotion.current = v as EmotionState; })}
                  optionList={['calm', 'curious', 'guarded', 'warm', 'anxious', 'angry', 'grieving', 'determined'].map((e) => ({
                    label: e,
                    value: e,
                  }))}
                />
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                <Button size="small" type="primary" theme="solid" onClick={() => runRehearsal()}>
                  掷骰试演（同输入不同种子）
                </Button>
                <Button size="small" onClick={() => runRehearsal('PROVOKE')}>
                  触发激怒 PROVOKE
                </Button>
                <Button size="small" onClick={() => runRehearsal('DISCOVER')}>
                  发现线索 DISCOVER
                </Button>
                <Button size="small" onClick={() => runRehearsal('COMFORT')}>
                  安抚缓和 COMFORT
                </Button>
              </div>
              {lastBeat && (
                <div style={{ padding: 12, borderRadius: 10, background: 'var(--ip-bg-surface-raised)', fontSize: 13 }}>
                  <div style={{ fontSize: 11, color: 'var(--ip-text-muted)', marginBottom: 4 }}>
                    状态: <b>{lastBeat.emotionState}</b> · 意图: <b>{lastBeat.intent}</b> · seed={lastBeat.diceEvent.seed} · roll={lastBeat.diceEvent.rollValue.toFixed(3)}
                  </div>
                  <div className="ip-serif" style={{ lineHeight: 1.75 }}>
                    <div>{lastBeat.actionLine}</div>
                    <div style={{ color: 'var(--ip-accent-cinnabar)', marginTop: 4 }}>{lastBeat.dialogueLine}</div>
                  </div>
                  <div style={{ marginTop: 8, fontSize: 11, color: 'var(--ip-text-muted)' }}>
                    全部候选权重（可溯源）：
                    {lastBeat.diceEvent.candidates.map((c) => `${c.label}(${c.weight.toFixed(1)})`).join(' · ')}
                  </div>
                </div>
              )}
            </PaperCard>

            {/* Mount AI Assistant + Version-bound Summary */}
            <PaperCard tilt={false} padding={16}>
              <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Sparkles size={14} style={{ color: 'var(--ip-accent-brass)' }} />
                为角色挂载 AI 扮演助手
              </div>
              <Select
                style={{ width: '100%', marginBottom: 12 }}
                placeholder="选择助手增强角色扮演…"
                value={activePersona.mountedAssistantUid ?? ''}
                onChange={(v) => patchPersona((p) => { p.mountedAssistantUid = v ? (v as UID) : undefined; })}
                optionList={[
                  { label: '（仅使用状态机 0 Token 驱动）', value: '' },
                  ...assistantMarket.listAssistants().map((a) => ({ label: `${a.name} · v${a.version}`, value: a.uid })),
                ]}
              />

              {boundSummary && (
                <div style={{ padding: 10, borderRadius: 8, background: 'var(--ip-bg-surface-raised)', fontSize: 12 }}>
                  <div style={{ fontWeight: 600, marginBottom: 4 }}>版本绑定自动概括（编辑后自动重算）</div>
                  <div style={{ color: 'var(--ip-text-secondary)', lineHeight: 1.6 }}>{boundSummary.summary}</div>
                </div>
              )}
            </PaperCard>
          </div>
        </div>
      )}
    </div>
  );
};
