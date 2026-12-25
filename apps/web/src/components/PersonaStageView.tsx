import React, { useMemo, useRef, useState } from 'react';
import { Button, Input, Select, Slider, Switch, Tag, TextArea, Toast } from '@douyinfe/semi-ui';
import { PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer } from 'recharts';
import { Brain, Download, Eye, ImagePlus, Mic, Plus, Shield, Sparkles, Trash2, Upload, UserPlus, Zap } from 'lucide-react';
import type { EmotionState, PersonaCard, UID, UniverseDiceRoll } from '@ip-hua/contracts';
import {
  UNIVERSE_DICE_AXES,
  computePersonaIntentDistribution,
  createUid,
  evaluatePersonaBeat,
  extractPersonaFromText,
  formatDiceSpace,
  mergeExtractedIntoPersona,
  personaCardCompleteness,
  personaDimensionScores,
  rollUniverseDice,
  universeDiceSpace,
  type ExtractedFieldCandidate,
  type PersonaBeatOutcome,
} from '@ip-hua/core';
import {
  encodePersonaToTavernPng,
  importTavernCardToPersona,
  parseTavernPngCharaChunk,
} from '@ip-hua/adapters';
import { ART_ASSET_MAP } from '@ip-hua/design-tokens';
import { DiceStageWidget, DualChannelInput, PaperCard, UidChip } from '@ip-hua/ui';
import { useStudio } from '../state/studio-store.js';

const MALE_QUICK_TAGS = ['天降猛男', '屌丝', '废柴逆袭', '稳健流', '幕后黑手', '铁血硬汉', '反套路算盘精'];
const FEMALE_QUICK_TAGS = ['清冷', '白切黑', '钓系', '温柔刀', '破碎感', '大女主', '事业批', '忠犬', '理智派'];

const EMOTION_AURA: Record<EmotionState, { color: string; label: string }> = {
  calm: { color: '#4ca68d', label: '沉静' },
  curious: { color: '#58a6d8', label: '试探' },
  guarded: { color: '#d4a65a', label: '戒备' },
  warm: { color: '#e69b5c', label: '温煦' },
  anxious: { color: '#9c7cd8', label: '焦灼' },
  angry: { color: '#de5b4a', label: '暴怒' },
  grieving: { color: '#7c8ea6', label: '哀恸' },
  determined: { color: '#c74433', label: '决意' },
};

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
    mountSystem,
    markGoldenStep,
    bumpRev,
    activeDlc,
    spawnPersonaFromDlcEmbryo,
  } = useStudio();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const portraitUploadRef = useRef<HTMLInputElement>(null);
  const [selectedEmbryoId, setSelectedEmbryoId] = useState<string>(activeDlc.personaEmbryos[0]?.embryoId ?? '');
  const [universeSeed, setUniverseSeed] = useState<number>(20261226);
  const [lastUniverseRoll, setLastUniverseRoll] = useState<UniverseDiceRoll | null>(null);
  const [humanTouched, setHumanTouched] = useState<Set<string>>(() => new Set());
  const [rehearsalSeed, setRehearsalSeed] = useState(101);
  const [lastBeat, setLastBeat] = useState<PersonaBeatOutcome | null>(null);
  const [customTagInput, setCustomTagInput] = useState('');
  const [customPortraits, setCustomPortraits] = useState<Record<string, string>>({});
  const [newTriggerEvent, setNewTriggerEvent] = useState('BETRAYED');
  const [newTriggerTo, setNewTriggerTo] = useState<EmotionState>('angry');
  const [newTriggerDelta, setNewTriggerDelta] = useState(5);
  const [beliefProbeInput, setBeliefProbeInput] = useState('');
  const [newMemoryText, setNewMemoryText] = useState('');

  const activePersona: PersonaCard | undefined = useMemo(() => {
    const found = project.personas.find((p) => p.uid === selectedUid);
    return found ?? project.personas[0];
  }, [project.personas, selectedUid]);

  const boundSummary = useMemo(
    () => (activePersona ? summaryEngine.summarizePersona(activePersona) : null),
    [activePersona, summaryEngine],
  );

  const defaultPack = mountSystem.listPacks({ packKind: 'skin' }).find((p) => p.id === 'pack-female-modern-orthodox-premium');

  const getPortraitUrl = (p: PersonaCard, idx: number): string => {
    if (customPortraits[p.uid]) return customPortraits[p.uid];
    const slot = defaultPack?.artSlots.find((s) => s.slotId === p.deep.identity.avatarSlot);
    if (slot?.mountedUrl) return slot.mountedUrl;
    const fallbacks = [ART_ASSET_MAP.portraitProtagonist, ART_ASSET_MAP.portraitFoil, ART_ASSET_MAP.portraitAlly];
    return fallbacks[idx % fallbacks.length];
  };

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
        depthMode: 'deep',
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

  const runRehearsal = (trigger?: 'PROVOKE' | 'SUSPECT' | 'DISCOVER' | 'COMFORT', customContext?: string) => {
    if (!activePersona) return;
    const nextSeed = rehearsalSeed + 29;
    setRehearsalSeed(nextSeed);
    const beat = evaluatePersonaBeat({
      persona: activePersona,
      nodeUid: project.narrativeGraph.nodes[0]?.uid ?? activePersona.uid,
      sceneContext: customContext || activePersona.deep.situation || '舞台即兴试演',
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

  const handleUploadCustomPortrait = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activePersona) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      setCustomPortraits((prev) => ({ ...prev, [activePersona.uid]: dataUrl }));
      if (activePersona.deep.identity.avatarSlot && defaultPack) {
        try {
          mountSystem.mountArtAsset(defaultPack.id, activePersona.deep.identity.avatarSlot, dataUrl);
          bumpRev();
        } catch {
          // ignore if custom slot id not in default pack
        }
      }
      Toast.success(`已将本地立绘热挂载到角色「${activePersona.deep.identity.name}」！`);
    };
    reader.readAsDataURL(file);
  };

  const deleteActivePersona = () => {
    if (!activePersona) return;
    if (project.personas.length <= 1) {
      Toast.warning('至少保留一位角色');
      return;
    }
    const uid = activePersona.uid;
    updateProject((prev) => {
      prev.personas = prev.personas.filter((p) => p.uid !== uid);
      prev.relations = prev.relations.filter((r) => r.fromUid !== uid && r.toUid !== uid);
      prev.narrativeGraph.nodes.forEach((n) => {
        n.participantUids = n.participantUids.filter((id) => id !== uid);
      });
      return prev;
    }, `删除角色「${activePersona.deep.identity.name}」`);
    setSelectedUid(project.personas.find((p) => p.uid !== uid)?.uid ?? null);
    Toast.success(`已删除角色「${activePersona.deep.identity.name}」`);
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

  const activeIdx = activePersona ? Math.max(0, project.personas.findIndex((p) => p.uid === activePersona.uid)) : 0;
  const activeAura = activePersona ? EMOTION_AURA[activePersona.deep.emotion.current] ?? EMOTION_AURA.calm : EMOTION_AURA.calm;
  const bigFiveRadar = activePersona
    ? [
        { dim: '开放 O', score: activePersona.deep.bigFive.O },
        { dim: '尽责 C', score: activePersona.deep.bigFive.C },
        { dim: '外向 E', score: activePersona.deep.bigFive.E },
        { dim: '宜人 A', score: activePersona.deep.bigFive.A },
        { dim: '神经 N', score: activePersona.deep.bigFive.N },
      ]
    : [];

  const intentDistribution = useMemo(
    () => (activePersona ? computePersonaIntentDistribution(activePersona) : []),
    [activePersona],
  );
  const sheetCompleteness = useMemo(
    () => (activePersona ? personaCardCompleteness(activePersona) : null),
    [activePersona],
  );
  const dimScores14 = useMemo(
    () => (activePersona ? personaDimensionScores(activePersona) : null),
    [activePersona],
  );
  const totalUniverseSpaceLabel = useMemo(() => formatDiceSpace(universeDiceSpace(UNIVERSE_DICE_AXES)), []);

  const handleRollUniverse = () => {
    const nextSeed = universeSeed + 137;
    setUniverseSeed(nextSeed);
    setLastUniverseRoll(rollUniverseDice({ seed: nextSeed }));
  };

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 className="ip-serif" style={{ margin: 0, fontSize: 22 }}>
            人设卡聚光灯舞台（伪 3D 收藏卡 · 大五雷达 · XState 黄铜骰试演 · 立绘热挂载）
          </h2>
          <div style={{ fontSize: 12, color: 'var(--ip-text-muted)' }}>
            男频粗粝词与女频 MBTI/星座/塔罗并存，支持一键上传自定义 PNG/WebP 立绘热替换
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <input ref={fileInputRef} type="file" accept=".png" style={{ display: 'none' }} onChange={handleImportTavernPng} />
          <input ref={portraitUploadRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleUploadCustomPortrait} />
          <Button size="small" icon={<ImagePlus size={14} />} onClick={() => portraitUploadRef.current?.click()}>
            替换当前角色立绘
          </Button>
          <Button size="small" icon={<Upload size={14} />} onClick={() => fileInputRef.current?.click()}>
            导入酒馆 PNG 卡
          </Button>
          <Button size="small" icon={<Download size={14} />} onClick={handleExportTavernPng}>
            导出酒馆 PNG 卡
          </Button>
          <Select
            size="small"
            style={{ width: 170 }}
            value={
              activeDlc.personaEmbryos.some((e) => e.embryoId === selectedEmbryoId)
                ? selectedEmbryoId
                : (activeDlc.personaEmbryos[0]?.embryoId ?? '')
            }
            onChange={(v) => setSelectedEmbryoId(String(v))}
            optionList={activeDlc.personaEmbryos.map((e) => ({
              label: `[DLC胚子] ${e.label}`,
              value: e.embryoId,
            }))}
          />
          <Button
            size="small"
            type="secondary"
            icon={<Sparkles size={14} />}
            onClick={() =>
              spawnPersonaFromDlcEmbryo(
                activeDlc.personaEmbryos.some((e) => e.embryoId === selectedEmbryoId)
                  ? selectedEmbryoId
                  : (activeDlc.personaEmbryos[0]?.embryoId ?? ''),
              )
            }
          >
            从 DLC 孵化胚子
          </Button>
          <Button size="small" type="primary" theme="solid" icon={<UserPlus size={14} />} onClick={addPersona}>
            新建角色
          </Button>
        </div>
      </div>

      {/* Stage Roster: Collector-Grade Full-Bleed Pseudo-3D Portrait Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: 14 }}>
        {project.personas.map((p, idx) => {
          const selected = p.uid === activePersona?.uid;
          const aura = EMOTION_AURA[p.deep.emotion.current] ?? EMOTION_AURA.calm;
          return (
            <PaperCard
              key={p.uid}
              tilt
              darkStage
              ornate
              accent={selected ? 'cinnabar' : 'none'}
              padding={9}
              style={{
                cursor: 'pointer',
                boxShadow: selected ? `0 12px 32px rgba(0,0,0,0.45), 0 0 0 2px ${aura.color}` : undefined,
              }}
              onClick={() => setSelectedUid(p.uid)}
            >
              <div className="ip-portrait-frame" style={{ aspectRatio: '3 / 4', marginBottom: 8 }}>
                <img src={getPortraitUrl(p, idx)} alt={p.deep.identity.name} />
                <div
                  style={{
                    position: 'absolute',
                    top: 8,
                    left: 8,
                    right: 8,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: 999,
                      background: 'rgba(14,15,21,0.78)',
                      border: `1px solid ${aura.color}`,
                      color: aura.color,
                    }}
                  >
                    ● {aura.label} · {p.deep.emotion.current}
                  </span>
                  {p.expressive.mbti && (
                    <span
                      style={{
                        fontSize: 10,
                        fontWeight: 700,
                        padding: '2px 7px',
                        borderRadius: 999,
                        background: 'rgba(212,166,90,0.28)',
                        color: '#fae3b0',
                      }}
                    >
                      {p.expressive.mbti}
                    </span>
                  )}
                </div>
                <div
                  style={{
                    position: 'absolute',
                    inset: 'auto 0 0 0',
                    padding: '26px 10px 8px',
                    background: 'linear-gradient(180deg, transparent 0%, rgba(12,13,19,0.92) 72%)',
                  }}
                >
                  <div className="ip-serif" style={{ fontSize: 18, fontWeight: 700, color: '#fbf5ea' }}>
                    {p.deep.identity.name}
                  </div>
                  <div style={{ fontSize: 11, color: '#cabfa9' }}>
                    {p.deep.identity.role} · {p.deep.identity.occupation || p.deep.identity.age}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                {p.expressive.archetypeTags.slice(0, 3).map((t) => (
                  <span
                    key={t}
                    style={{
                      fontSize: 10,
                      padding: '1px 7px',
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
          );
        })}
      </div>

      {/* D74 Full-Stage Character Big Card (人物大卡：大立绘 + 五维雷达 + 全属性 12 维概率场 + 内心/外显双轨试演) */}
      {activePersona && (
        <PaperCard tilt={false} darkStage ornate padding={22}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 20, alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
              <div
                className="ip-portrait-frame"
                style={{
                  width: 148,
                  height: 198,
                  flexShrink: 0,
                  border: `2px solid ${activeAura.color}`,
                  boxShadow: `0 0 28px ${activeAura.color}44`,
                }}
              >
                <img src={getPortraitUrl(activePersona, activeIdx)} alt={activePersona.deep.identity.name} />
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span className="ip-serif" style={{ fontSize: 26, fontWeight: 700, color: '#faf3e6' }}>
                    {activePersona.deep.identity.name}
                  </span>
                  <span className="ip-wax-seal">{activeAura.label}</span>
                  {activePersona.expressive.mbti && (
                    <Tag size="small" color="amber">{activePersona.expressive.mbti}</Tag>
                  )}
                </div>
                <div style={{ fontSize: 12, color: '#d8cbb4', margin: '6px 0 8px', lineHeight: 1.55 }}>
                  {activePersona.deep.temperamentBase || activePersona.expressive.freeformBio.slice(0, 60)}
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8, fontSize: 11, color: '#b7ac9a' }}>
                  <span>🎙 自称：{activePersona.deep.voiceFingerprint?.selfAddress || '我'}</span>
                  <span>· 🧠 已知 {activePersona.deep.beliefs?.knows.length ?? 0} / 未知 {activePersona.deep.beliefs?.unknown.length ?? 0}</span>
                  <span>· 📜 记忆 {activePersona.deep.memories?.length ?? 0} 条</span>
                  {sheetCompleteness && (
                    <span>· 📋 26项卡面 {sheetCompleteness.filled}/{sheetCompleteness.total}</span>
                  )}
                  {dimScores14 && <span>· 🎛 14维倾向已激活</span>}
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                  <UidChip uid={activePersona.uid} label="角色 UID" onJump={jumpToUid} compact />
                  {activePersona.deep.identity.factionUid && (
                    <UidChip
                      uid={activePersona.deep.identity.factionUid}
                      label={project.factions.find((f) => f.uid === activePersona.deep.identity.factionUid)?.name ?? '所属势力'}
                      onJump={jumpToUid}
                      compact
                    />
                  )}
                  <Button size="small" type="danger" icon={<Trash2 size={12} />} onClick={deleteActivePersona}>
                    删除角色
                  </Button>
                </div>
              </div>
            </div>

            {/* Live Big-Five Radar + Real-Time 12-Intent Full-Attribute Probability Field */}
            <div style={{ display: 'grid', gap: 8 }}>
              <div style={{ height: 145 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={bigFiveRadar}>
                    <PolarGrid stroke="rgba(212, 166, 90, 0.25)" />
                    <PolarAngleAxis dataKey="dim" tick={{ fill: '#e8dcc6', fontSize: 11 }} />
                    <Radar dataKey="score" stroke="#d4a65a" fill="#d4a65a" fillOpacity={0.35} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
              <div style={{ padding: '8px 10px', borderRadius: 8, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(212,166,90,0.2)' }}>
                <div style={{ fontSize: 10, color: '#d4a65a', fontWeight: 700, marginBottom: 5 }}>
                  全属性综合状态机 12 维意图概率场（实时响应大五/滑杆/MBTI/标签/能力）
                </div>
                <div style={{ display: 'grid', gap: 4 }}>
                  {intentDistribution.slice(0, 5).map((item) => (
                    <div key={item.intent} style={{ fontSize: 10, color: '#e8dfd0' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>{item.label}</span>
                        <span className="ip-mono">{Math.round(item.probability * 100)}%</span>
                      </div>
                      <div style={{ height: 4, borderRadius: 99, background: 'rgba(255,255,255,0.1)', overflow: 'hidden', marginTop: 2 }}>
                        <div style={{ height: '100%', width: `${Math.min(100, item.probability * 260)}%`, background: 'linear-gradient(90deg, #d4a65a, #de5b4a)' }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 3D Brass State-Machine Dice Theatre */}
            <div style={{ display: 'grid', gap: 8 }}>
              <DiceStageWidget
                seed={rehearsalSeed}
                rollValue={lastBeat?.diceEvent.rollValue}
                label={lastBeat ? `命中：${lastBeat.intentLabel} (${lastBeat.emotionState})` : '点击黄铜骰试演全属性状态机'}
                onRoll={() => runRehearsal()}
              />
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <Button size="small" type="primary" theme="solid" onClick={() => runRehearsal()}>
                  全属性掷骰试演
                </Button>
                <Button
                  size="small"
                  style={{ background: 'rgba(255,255,255,0.1)', color: '#f5efe4', border: '1px solid rgba(212,166,90,0.35)' }}
                  onClick={() => runRehearsal('PROVOKE')}
                >
                  激怒 PROVOKE
                </Button>
                <Button
                  size="small"
                  style={{ background: 'rgba(255,255,255,0.1)', color: '#f5efe4', border: '1px solid rgba(212,166,90,0.35)' }}
                  onClick={() => runRehearsal('DISCOVER')}
                >
                  线索 DISCOVER
                </Button>
                <Button
                  size="small"
                  style={{ background: 'rgba(212,166,90,0.2)', color: '#f5d99d', border: '1px solid rgba(212,166,90,0.45)' }}
                  onClick={handleRollUniverse}
                >
                  万象骰 ({totalUniverseSpaceLabel}态)
                </Button>
              </div>
              {lastUniverseRoll && (
                <div
                  style={{
                    padding: '7px 9px',
                    borderRadius: 8,
                    background: 'rgba(212,166,90,0.1)',
                    border: '1px solid rgba(212,166,90,0.32)',
                    fontSize: 11,
                    color: '#f3e5c8',
                    lineHeight: 1.55,
                  }}
                >
                  <div className="ip-mono" style={{ fontSize: 10, color: '#d4a65a', marginBottom: 3 }}>
                    万象骰 · 种子 #{lastUniverseRoll.seed} · 第 {(lastUniverseRoll.index + 1).toLocaleString('en-US')} / {totalUniverseSpaceLabel} 态（可精确回放）
                  </div>
                  <div>{lastUniverseRoll.sentence}</div>
                </div>
              )}
              <div style={{ display: 'flex', gap: 6 }}>
                <Input
                  size="small"
                  style={{
                    background: 'rgba(255, 253, 248, 0.94)',
                    borderRadius: 6,
                  }}
                  placeholder="知识边界实测：输入角色不知情的秘密发问…"
                  value={beliefProbeInput}
                  onChange={setBeliefProbeInput}
                />
                <Button
                  size="small"
                  style={{ background: 'rgba(76,166,141,0.22)', color: '#a5edd6', border: '1px solid rgba(76,166,141,0.45)' }}
                  onClick={() => runRehearsal('SUSPECT', beliefProbeInput || activePersona.deep.beliefs?.unknown?.[0] || '试探未知秘密')}
                >
                  测边界
                </Button>
              </div>
            </div>
          </div>

          {lastBeat && (
            <div
              style={{
                marginTop: 14,
                padding: '12px 14px',
                borderRadius: 10,
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(212, 166, 90, 0.28)',
                fontSize: 13,
              }}
            >
              <div style={{ fontSize: 11, color: '#bfb4a2', marginBottom: 5, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <span>情绪: <b style={{ color: '#f5d696' }}>{lastBeat.emotionBefore} → {lastBeat.emotionState}</b></span>
                <span>· 意图: <b style={{ color: '#f5d696' }}>{lastBeat.intentLabel}</b></span>
                <span>· 题材域: <b style={{ color: '#8ee0c8' }}>{lastBeat.genre}</b></span>
                <span>· seed={lastBeat.diceEvent.seed} · roll={lastBeat.diceEvent.rollValue.toFixed(3)}（12 维全属性 0 Token）</span>
              </div>
              {lastBeat.beliefNotes.length > 0 && (
                <div style={{ padding: '5px 8px', borderRadius: 6, background: 'rgba(76,166,141,0.18)', color: '#8ee0c8', fontSize: 11, marginBottom: 6 }}>
                  🛡 {lastBeat.beliefNotes.join('；')}
                </div>
              )}
              <div style={{ fontSize: 12, color: '#e6c88a', fontStyle: 'italic', marginBottom: 6 }}>
                <Eye size={12} style={{ verticalAlign: -2, marginRight: 4 }} />
                {lastBeat.innerMonologue}
              </div>
              <div className="ip-serif" style={{ lineHeight: 1.75, color: '#f4ede1' }}>
                <div>{lastBeat.actionLine}</div>
                <div style={{ color: '#f18c7d', marginTop: 4 }}>{lastBeat.dialogueLine}</div>
              </div>
              {lastBeat.stateEffects.length > 0 && (
                <div className="ip-mono" style={{ marginTop: 6, fontSize: 11, color: '#8ee0c8' }}>
                  触发实体快照差分：{lastBeat.stateEffects.map((e) => `${e.field} (${e.before} → ${e.after})`).join(' · ')}
                </div>
              )}
            </div>
          )}
        </PaperCard>
      )}

      {/* Active Character Detail Stage */}
      {activePersona && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 16 }}>
          {/* Left: Procedural + Deep/Normal Inspector */}
          <PaperCard tilt={false} padding={20}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
              <span className="ip-serif" style={{ fontSize: 18, fontWeight: 700 }}>
                属性精调 · {activePersona.deep.identity.name}
              </span>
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
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 10 }}>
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

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
              <Input
                prefix="别称(逗号)"
                value={activePersona.deep.identity.aliases.join(', ')}
                onChange={(v) =>
                  patchPersona((p) => {
                    p.deep.identity.aliases = v.split(/[,，]/).map((s) => s.trim()).filter(Boolean);
                  })
                }
              />
              <Select
                placeholder="绑定所属势力"
                value={activePersona.deep.identity.factionUid ?? ''}
                onChange={(v) =>
                  patchPersona((p) => {
                    p.deep.identity.factionUid = v ? (v as UID) : undefined;
                  })
                }
                optionList={[
                  { label: '（无归属势力）', value: '' },
                  ...project.factions.map((f) => ({ label: `🏛 ${f.name}`, value: f.uid })),
                ]}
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

            {/* 0-20 Sliders */}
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

            {/* Deep Mode Section */}
            {activePersona.depthMode === 'deep' && (
              <div style={{ borderTop: '1px dashed var(--ip-border-strong)', paddingTop: 14, display: 'grid', gap: 10 }}>
                <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--ip-accent-brass)' }}>
                  深度人设侧面与底面（大五人格实时联动上方雷达图）
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
                  {(
                    [
                      ['O', '开放 O'],
                      ['C', '尽责 C'],
                      ['E', '外向 E'],
                      ['A', '宜人 A'],
                      ['N', '神经 N'],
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
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <Input
                    prefix="掌握资源(逗号)"
                    placeholder="如 档案室钥匙, 资本通道"
                    value={activePersona.deep.resources.join(', ')}
                    onChange={(v) =>
                      patchPersona((p) => {
                        p.deep.resources = v.split(/[,，]/).map((s) => s.trim()).filter(Boolean);
                      })
                    }
                  />
                  <Input
                    prefix="核心能力(逗号)"
                    placeholder="如 笔迹辨伪, 危机谈判"
                    value={activePersona.deep.abilities.join(', ')}
                    onChange={(v) =>
                      patchPersona((p) => {
                        p.deep.abilities = v.split(/[,，]/).map((s) => s.trim()).filter(Boolean);
                      })
                    }
                  />
                </div>
                <TextArea
                  placeholder="角色代表台词样例（每行一句）"
                  value={activePersona.deep.samples.join('\n')}
                  autosize={{ minRows: 2, maxRows: 4 }}
                  onChange={(v) => patchPersona((p) => { p.deep.samples = v.split('\n').filter(Boolean); })}
                />

                {/* §4 人物活化机制：①语言指纹 + ④知识边界三本账 + ②记忆层 */}
                <div style={{ padding: 12, borderRadius: 10, background: 'var(--ip-bg-surface-raised)', border: '1px solid var(--ip-accent-brass)', display: 'grid', gap: 10 }}>
                  <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--ip-accent-brass)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Brain size={14} /> 人物活化机制 v2：语言指纹 · 知识边界三本账 · 记忆层（防 OOC 闭环）
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
                    <Input
                      size="small"
                      prefix={<Mic size={11} />}
                      placeholder="自称（如 俺老孙 / 本座 / 我）"
                      value={activePersona.deep.voiceFingerprint?.selfAddress ?? ''}
                      onChange={(v) =>
                        patchPersona((p) => {
                          p.deep.voiceFingerprint = {
                            selfAddress: v,
                            catchphrases: p.deep.voiceFingerprint?.catchphrases ?? [],
                            tabooWords: p.deep.voiceFingerprint?.tabooWords ?? [],
                            rhythm: p.deep.voiceFingerprint?.rhythm ?? 'measured',
                          };
                        })
                      }
                    />
                    <Input
                      size="small"
                      prefix="口头禅"
                      placeholder="逗号分隔"
                      value={(activePersona.deep.voiceFingerprint?.catchphrases ?? []).join(', ')}
                      onChange={(v) =>
                        patchPersona((p) => {
                          p.deep.voiceFingerprint = {
                            selfAddress: p.deep.voiceFingerprint?.selfAddress ?? '我',
                            catchphrases: v.split(/[,，]/).map((s) => s.trim()).filter(Boolean),
                            tabooWords: p.deep.voiceFingerprint?.tabooWords ?? [],
                            rhythm: p.deep.voiceFingerprint?.rhythm ?? 'measured',
                          };
                        })
                      }
                    />
                    <Input
                      size="small"
                      prefix="禁说词"
                      placeholder="台词自动过滤"
                      value={(activePersona.deep.voiceFingerprint?.tabooWords ?? []).join(', ')}
                      onChange={(v) =>
                        patchPersona((p) => {
                          p.deep.voiceFingerprint = {
                            selfAddress: p.deep.voiceFingerprint?.selfAddress ?? '我',
                            catchphrases: p.deep.voiceFingerprint?.catchphrases ?? [],
                            tabooWords: v.split(/[,，]/).map((s) => s.trim()).filter(Boolean),
                            rhythm: p.deep.voiceFingerprint?.rhythm ?? 'measured',
                          };
                        })
                      }
                    />
                  </div>

                  {/* Knowledge Boundary 3-Ledger */}
                  <div style={{ display: 'grid', gap: 6 }}>
                    <div style={{ fontSize: 11, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Shield size={12} style={{ color: 'var(--ip-accent-jade)' }} />
                      知识边界三本账（角色「不知道」的秘密严禁进其台词，问起时自动拒答不泄密！）
                    </div>
                    <Input
                      size="small"
                      prefix="已知真相"
                      placeholder="角色明确知道的情报（逗号分隔）"
                      value={(activePersona.deep.beliefs?.knows ?? []).join(', ')}
                      onChange={(v) =>
                        patchPersona((p) => {
                          p.deep.beliefs = {
                            knows: v.split(/[,，]/).map((s) => s.trim()).filter(Boolean),
                            unknown: p.deep.beliefs?.unknown ?? [],
                            falseBeliefs: p.deep.beliefs?.falseBeliefs ?? [],
                          };
                        })
                      }
                    />
                    <Input
                      size="small"
                      prefix="绝不知情"
                      placeholder="角色不知道的秘密（如：紧箍咒咒语, 真正凶手）"
                      value={(activePersona.deep.beliefs?.unknown ?? []).join(', ')}
                      onChange={(v) =>
                        patchPersona((p) => {
                          p.deep.beliefs = {
                            knows: p.deep.beliefs?.knows ?? [],
                            unknown: v.split(/[,，]/).map((s) => s.trim()).filter(Boolean),
                            falseBeliefs: p.deep.beliefs?.falseBeliefs ?? [],
                          };
                        })
                      }
                    />
                    <Input
                      size="small"
                      prefix="主观误信"
                      placeholder="角色信以为真但实际错误的认知（制造戏剧反讽）"
                      value={(activePersona.deep.beliefs?.falseBeliefs ?? []).join(', ')}
                      onChange={(v) =>
                        patchPersona((p) => {
                          p.deep.beliefs = {
                            knows: p.deep.beliefs?.knows ?? [],
                            unknown: p.deep.beliefs?.unknown ?? [],
                            falseBeliefs: v.split(/[,，]/).map((s) => s.trim()).filter(Boolean),
                          };
                        })
                      }
                    />
                  </div>

                  {/* Memory Bank */}
                  <div style={{ display: 'grid', gap: 6 }}>
                    <div style={{ fontSize: 11, fontWeight: 600 }}>角色记忆库（{activePersona.deep.memories?.length ?? 0} 条）</div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <Input size="small" placeholder="新增角色核心记忆事件…" value={newMemoryText} onChange={setNewMemoryText} />
                      <Button
                        size="small"
                        onClick={() => {
                          if (!newMemoryText.trim()) return;
                          patchPersona((p) => {
                            const prev = p.deep.memories ?? [];
                            p.deep.memories = [...prev, { id: `mem_${Date.now()}`, summary: newMemoryText.trim(), salience: 8 }];
                          });
                          setNewMemoryText('');
                        }}
                      >
                        + 记入
                      </Button>
                    </div>
                    {(activePersona.deep.memories ?? []).map((m, mi) => (
                      <div key={m.id} style={{ fontSize: 11, padding: '4px 8px', borderRadius: 6, background: 'var(--ip-bg-surface)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span>• {m.summary}（显著度 {m.salience}/10）</span>
                        <Button
                          size="small"
                          theme="borderless"
                          type="danger"
                          icon={<Trash2 size={11} />}
                          onClick={() =>
                            patchPersona((p) => {
                              p.deep.memories = (p.deep.memories ?? []).filter((_, idx) => idx !== mi);
                            })
                          }
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Custom XState Emotion Trigger Builder */}
                <div style={{ padding: 10, borderRadius: 10, background: 'var(--ip-bg-surface-raised)', border: '1px solid var(--ip-border-subtle)' }}>
                  <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Zap size={13} style={{ color: 'var(--ip-accent-brass)' }} />
                    自定义 XState 情绪状态机触发器（点击触发直接切换状态并加减烈度）
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                    <Input size="small" style={{ width: 120 }} placeholder="触发事件名" value={newTriggerEvent} onChange={setNewTriggerEvent} />
                    <Select
                      size="small"
                      style={{ width: 120 }}
                      value={newTriggerTo}
                      onChange={(v) => setNewTriggerTo(v as EmotionState)}
                      optionList={Object.entries(EMOTION_AURA).map(([k, val]) => ({ label: `→ ${val.label}`, value: k }))}
                    />
                    <Input
                      size="small"
                      type="number"
                      style={{ width: 96 }}
                      prefix="怒±"
                      value={String(newTriggerDelta)}
                      onChange={(v) => setNewTriggerDelta(Number(v) || 0)}
                    />
                    <Button
                      size="small"
                      type="primary"
                      onClick={() => {
                        if (!newTriggerEvent.trim()) return;
                        patchPersona((p) => {
                          p.deep.emotion.triggers.push({
                            event: newTriggerEvent.trim().toUpperCase(),
                            from: '*',
                            to: newTriggerTo,
                            intensityDelta: newTriggerDelta,
                          });
                        });
                        Toast.success(`已添加状态机触发器：${newTriggerEvent.trim().toUpperCase()}`);
                      }}
                    >
                      + 添加规则
                    </Button>
                  </div>
                  <div style={{ display: 'grid', gap: 5 }}>
                    {activePersona.deep.emotion.triggers.map((tr, i) => (
                      <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11, padding: '4px 8px', borderRadius: 6, background: 'var(--ip-bg-surface)' }}>
                        <span>
                          <b>{tr.event}</b> ({tr.from} → <b style={{ color: EMOTION_AURA[tr.to]?.color }}>{tr.to}</b>, 怒意 {tr.intensityDelta >= 0 ? `+${tr.intensityDelta}` : tr.intensityDelta})
                        </span>
                        <div style={{ display: 'flex', gap: 4 }}>
                          <Button
                            size="small"
                            onClick={() => {
                              patchPersona((p) => {
                                p.deep.emotion.current = tr.to;
                                const nextAnger = Math.max(0, Math.min(20, (p.expressive.sliders.anger ?? 5) + tr.intensityDelta));
                                p.expressive.sliders.anger = nextAnger;
                                p.deep.emotion.intensity = nextAnger;
                              });
                              Toast.info(`触发 ${tr.event} → 情绪切换为 ${tr.to}`);
                            }}
                          >
                            实测触发
                          </Button>
                          <Button
                            size="small"
                            type="danger"
                            icon={<Trash2 size={11} />}
                            onClick={() =>
                              patchPersona((p) => {
                                p.deep.emotion.triggers.splice(i, 1);
                              })
                            }
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </PaperCard>

          {/* Right: Dual-Channel Extractor + Mounted AI Assistant + Summary */}
          <div style={{ display: 'grid', gap: 14, alignContent: 'start' }}>
            <DualChannelInput
              title="人设双通道拆解（输入小传 → 自动抽取结构化属性）"
              onExtract={(text, useLlm) => extractPersonaFromText({ text, llm: aiGateway, useLlm })}
              onApplyCandidates={handleApplyExtracted}
            />

            <PaperCard tilt={false} padding={16}>
              <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Sparkles size={14} style={{ color: 'var(--ip-accent-brass)' }} />
                为角色挂载 AI 扮演助手 & 情绪预设
              </div>
              <div style={{ display: 'grid', gap: 8, marginBottom: 12 }}>
                <Select
                  style={{ width: '100%' }}
                  placeholder="选择助手增强角色扮演…"
                  value={activePersona.mountedAssistantUid ?? ''}
                  onChange={(v) => patchPersona((p) => { p.mountedAssistantUid = v ? (v as UID) : undefined; })}
                  optionList={[
                    { label: '（仅使用状态机 0 Token 驱动）', value: '' },
                    ...assistantMarket.listAssistants().map((a) => ({ label: `${a.name} · v${a.version}`, value: a.uid })),
                  ]}
                />
                <Select
                  style={{ width: '100%' }}
                  prefix="情绪态"
                  value={activePersona.deep.emotion.current}
                  onChange={(v) => patchPersona((p) => { p.deep.emotion.current = v as EmotionState; })}
                  optionList={Object.entries(EMOTION_AURA).map(([k, val]) => ({ label: `${val.label} (${k})`, value: k }))}
                />
              </div>

              {boundSummary && (
                <div style={{ padding: 10, borderRadius: 8, background: 'var(--ip-bg-surface-raised)', fontSize: 12, marginBottom: 10 }}>
                  <div style={{ fontWeight: 600, marginBottom: 4 }}>版本绑定自动概括（编辑后自动重算）</div>
                  <div style={{ color: 'var(--ip-text-secondary)', lineHeight: 1.6 }}>{boundSummary.summary}</div>
                </div>
              )}

              {/* Appearances & Relations Quick Jump */}
              <div style={{ fontSize: 12 }}>
                <div style={{ fontWeight: 600, marginBottom: 5 }}>出场叙事节点与关系直达</div>
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                  {project.narrativeGraph.nodes
                    .filter((n) => n.participantUids.includes(activePersona.uid))
                    .map((n) => (
                      <UidChip key={n.uid} uid={n.uid} label={n.title.slice(0, 14)} onJump={jumpToUid} compact />
                    ))}
                  {project.relations
                    .filter((r) => r.fromUid === activePersona.uid || r.toUid === activePersona.uid)
                    .map((r) => {
                      const otherUid = r.fromUid === activePersona.uid ? r.toUid : r.fromUid;
                      const otherName = project.personas.find((p) => p.uid === otherUid)?.deep.identity.name ?? otherUid;
                      return (
                        <UidChip key={r.uid} uid={otherUid} label={`${otherName}(${r.relationType.slice(0, 6)})`} onJump={jumpToUid} compact />
                      );
                    })}
                </div>
              </div>
            </PaperCard>
          </div>
        </div>
      )}
    </div>
  );
};
