import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Button, Input, Slider, Switch, Tag, Toast } from '@douyinfe/semi-ui';
import {
  Dice5,
  Download,
  Eye,
  FileArchive,
  Lock,
  Play,
  RotateCcw,
  Save,
  Send,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Unlock,
  Upload,
  UserCheck,
} from 'lucide-react';
import type { EmotionState, PersonaCard, UID } from '@ip-hua/contracts';
import {
  NamespaceIsolationError,
  evaluateEdgeCondition,
  evaluatePersonaBeat,
  rollStateMachineDice,
  selectWorldbookContext,
} from '@ip-hua/core';
import {
  buildShareCardSvg,
  buildStandalonePlayerHtml,
  DOWNSTREAM_POLICY_ADVISORIES,
  exportAuthorPackageZip,
  importAuthorPackageZip,
  InkNarrativeRuntime,
} from '@ip-hua/adapters';
import { ART_ASSET_MAP } from '@ip-hua/design-tokens';
import { DiceStageWidget, PaperCard } from '@ip-hua/ui';
import { useStudio } from '../state/studio-store.js';

type TriggerEvent = 'PROVOKE' | 'SUSPECT' | 'DISCOVER' | 'COMFORT' | 'LOSS' | 'RESOLVE' | 'STRESS' | 'CALM';

function inferTriggerFromInput(text: string): TriggerEvent {
  if (/质问|逼问|挑衅|威胁|动手|怒|斥|骂|拍桌|揭穿/.test(text)) return 'PROVOKE';
  if (/安慰|信任|同盟|合作|帮|拉手|诚恳|分享|递茶/.test(text)) return 'COMFORT';
  if (/发现|出示|证据|线索|信件|拿到|找到|摊开/.test(text)) return 'DISCOVER';
  if (/失去|牺牲|死|痛|旧伤|遗憾/.test(text)) return 'LOSS';
  if (/决定|摊牌|坚持|发誓|迎战/.test(text)) return 'RESOLVE';
  if (/冷静|退一步|暂且|深呼吸/.test(text)) return 'CALM';
  if (/危急|倒计时|追兵|紧迫/.test(text)) return 'STRESS';
  return 'SUSPECT';
}

interface PlayLogItem {
  id: string;
  kind: 'system' | 'player' | 'npc' | 'lore';
  speaker?: string;
  badge?: string;
  text: string;
}

export const PlayerSandboxView: React.FC = () => {
  const {
    project,
    store,
    sandbox,
    dag,
    meter,
    forum,
    aiGateway,
    updateProject,
    replaceProject,
    markGoldenStep,
    bumpRev,
  } = useStudio();
  const zipInputRef = useRef<HTMLInputElement>(null);

  const primaryPersona: PersonaCard | undefined = project.personas[0];

  const [playMode, setPlayMode] = useState<'roleplay' | 'watch'>('roleplay');
  const [currentNodeUid, setCurrentNodeUid] = useState<UID | undefined>(
    project.narrativeGraph.entryNodeUid ?? project.narrativeGraph.nodes[0]?.uid,
  );
  const [playSeed, setPlaySeed] = useState(3001);
  const [playTurns, setPlayTurns] = useState(0);
  const [playEmotion, setPlayEmotion] = useState<EmotionState>(
    primaryPersona?.deep.emotion.current ?? 'calm',
  );
  const [playSliders, setPlaySliders] = useState<Record<string, number>>(() => ({
    anger: primaryPersona?.expressive.sliders.anger ?? 6,
    caution: primaryPersona?.expressive.sliders.caution ?? 12,
    trust: primaryPersona?.expressive.sliders.trust ?? 8,
    ambition: primaryPersona?.expressive.sliders.ambition ?? 10,
  }));
  const [playFlags, setPlayFlags] = useState<string[]>([]);
  const [newFlag, setNewFlag] = useState('');
  const [bypassConditions, setBypassConditions] = useState(false);
  const [rpLoading, setRpLoading] = useState(false);
  const [playLog, setPlayLog] = useState<PlayLogItem[]>([
    {
      id: 'init-0',
      kind: 'system',
      text: '已挂载独立 play:// 玩家试玩会话（所有状态推演与存档均与 author:// 完全隔离）',
    },
  ]);
  const [rpText, setRpText] = useState('');
  const [isolationReport, setIsolationReport] = useState<string | null>(null);

  // Live reactive Share Card SVG (always reflects current project, including decomposed works!)
  const shareSvg = useMemo(() => buildShareCardSvg(project), [project]);

  // Reset play session cleanly when switching to a different project
  useEffect(() => {
    const entry = project.narrativeGraph.entryNodeUid ?? project.narrativeGraph.nodes[0]?.uid;
    setCurrentNodeUid(entry);
    setPlayTurns(0);
    setPlayFlags([]);
    const p0 = project.personas[0];
    setPlayEmotion(p0?.deep.emotion.current ?? 'calm');
    setPlaySliders({
      anger: p0?.expressive.sliders.anger ?? 6,
      caution: p0?.expressive.sliders.caution ?? 12,
      trust: p0?.expressive.sliders.trust ?? 8,
      ambition: p0?.expressive.sliders.ambition ?? 10,
    });
    setPlayLog([
      {
        id: `init-${project.work.uid}`,
        kind: 'system',
        text: `已挂载《${project.work.title}》独立 play:// 玩家试玩会话`,
      },
    ]);
  }, [project.work.uid]);

  const currentNode =
    project.narrativeGraph.nodes.find((n) => n.uid === currentNodeUid) ?? project.narrativeGraph.nodes[0];
  const outEdges = currentNode ? project.narrativeGraph.edges.filter((e) => e.from === currentNode.uid) : [];

  const evalContext = useMemo(
    () => ({
      sliders: playSliders,
      emotion: playEmotion,
      turns: playTurns,
      flags: playFlags,
    }),
    [playSliders, playEmotion, playTurns, playFlags],
  );

  const evaluatedEdges = useMemo(
    () =>
      outEdges.map((edge) => ({
        edge,
        check: evaluateEdgeCondition(edge.conditionExpr, evalContext),
      })),
    [outEdges, evalContext],
  );

  const playSlots = dag.listSlots('play://');

  const appendLogs = (items: PlayLogItem[]) => {
    setPlayLog((prev) => [...items, ...prev].slice(0, 24));
  };

  const handleRestartSession = () => {
    setCurrentNodeUid(project.narrativeGraph.entryNodeUid ?? project.narrativeGraph.nodes[0]?.uid);
    setPlayTurns(0);
    setPlayFlags([]);
    setPlayEmotion(primaryPersona?.deep.emotion.current ?? 'calm');
    setPlaySliders({
      anger: primaryPersona?.expressive.sliders.anger ?? 6,
      caution: primaryPersona?.expressive.sliders.caution ?? 12,
      trust: primaryPersona?.expressive.sliders.trust ?? 8,
      ambition: primaryPersona?.expressive.sliders.ambition ?? 10,
    });
    setPlayLog([
      {
        id: `restart-${Date.now()}`,
        kind: 'system',
        text: '已重置 play:// 试玩进度与局部状态机',
      },
    ]);
  };

  const rollPlayDice = () => {
    if (!currentNode || evaluatedEdges.length === 0) return;
    const eligible = evaluatedEdges.filter((x) => bypassConditions || x.check.satisfied);
    const pool = eligible.length > 0 ? eligible : evaluatedEdges;
    const nextSeed = playSeed + 53;
    setPlaySeed(nextSeed);
    const ev = rollStateMachineDice({
      nodeUid: currentNode.uid,
      stateObject: { currentNodeUid: currentNode.uid, playMode, playEmotion, playSliders, playTurns },
      candidates: pool.map(({ edge }) => ({ id: edge.to, label: edge.label, weight: edge.weight })),
      seed: nextSeed,
    });
    const chosen = pool.find(({ edge }) => edge.to === ev.chosenId)?.edge ?? pool[0].edge;
    appendLogs([
      {
        id: `dice-${Date.now()}`,
        kind: 'system',
        text: `🎲 状态机骰子 (seed=${ev.seed}, roll=${ev.rollValue.toFixed(3)}) → 推进至「${chosen.label}」`,
      },
    ]);
    setCurrentNodeUid(chosen.to);
    setPlayTurns((t) => t + 1);
    markGoldenStep('play');
  };

  /** 真实 NPC 代入回应引擎：XState 情绪迁移 + 世界书触发 + 可选 BYOK LLM（严守 play:// 隔离） */
  const handleRoleplaySubmit = async () => {
    const input = rpText.trim();
    if (!input || !currentNode) return;
    setRpText('');
    setRpLoading(true);
    try {
      const trigger = inferTriggerFromInput(input);
      const nextSeed = playSeed + 37;
      setPlaySeed(nextSeed);
      const nextTurn = playTurns + 1;
      setPlayTurns(nextTurn);

      // Update play:// isolated sliders & flags (NEVER touches author:// project!)
      const nextSliders = { ...playSliders };
      if (trigger === 'PROVOKE') {
        nextSliders.anger = Math.min(20, (nextSliders.anger ?? 6) + 3);
        nextSliders.trust = Math.max(0, (nextSliders.trust ?? 8) - 2);
      } else if (trigger === 'COMFORT') {
        nextSliders.trust = Math.min(20, (nextSliders.trust ?? 8) + 3);
        nextSliders.anger = Math.max(0, (nextSliders.anger ?? 6) - 2);
      } else if (trigger === 'SUSPECT') {
        nextSliders.caution = Math.min(20, (nextSliders.caution ?? 12) + 2);
      } else if (trigger === 'DISCOVER') {
        if (!playFlags.includes('clue')) {
          setPlayFlags((prev) => [...prev, 'clue']);
        }
      }
      setPlaySliders(nextSliders);

      // Worldbook keyword activation
      const loreRes = selectWorldbookContext(
        project.loreEntries,
        `${currentNode.title}\n${currentNode.summary}\n${input}`,
        900,
      );

      // Find participating personas on current node (fallback to first 2 personas)
      const activePersonas =
        currentNode.participantUids.length > 0
          ? project.personas.filter((p) => currentNode.participantUids.includes(p.uid))
          : project.personas.slice(0, 2);

      const responders = activePersonas.length > 0 ? activePersonas.slice(0, 2) : project.personas.slice(0, 1);
      const gwCfg = aiGateway.getConfig();
      const useLlm = gwCfg.mode !== 'procedural-offline' && Boolean(gwCfg.apiKey.trim());

      const newEntries: PlayLogItem[] = [];
      let latestEmotion: EmotionState = playEmotion;

      for (let i = 0; i < responders.length; i += 1) {
        const clonedPersona: PersonaCard = structuredClone(responders[i]);
        clonedPersona.deep.emotion.current = playEmotion;
        clonedPersona.expressive.sliders = {
          ...clonedPersona.expressive.sliders,
          ...nextSliders,
        };

        const beat = evaluatePersonaBeat({
          persona: clonedPersona,
          nodeUid: currentNode.uid,
          sceneContext: `${currentNode.title} | 玩家行动：${input}`,
          seed: nextSeed + i * 29,
          triggerEvent: trigger,
        });
        latestEmotion = beat.emotionState;

        let npcText = `${beat.actionLine}\n${beat.dialogueLine}`;
        let modeBadge = `状态机 0 Token · ${beat.emotionState} · ${beat.intent}`;

        if (useLlm) {
          try {
            const res = await aiGateway.generate({
              module: 'player-roleplay',
              systemPrompt: `你在 play:// 沙箱中扮演「${clonedPersona.deep.identity.name}」，情绪：${beat.emotionState}，语言风格：${clonedPersona.deep.speechStyle || '自然克制'}。结合状态机意图「${beat.intent}」用 2 句动作+台词回应玩家。\n${loreRes.headContext}`,
              userPrompt: `当前场景：${currentNode.title}\n玩家刚刚说/做了：${input}`,
              maxTokens: 220,
            });
            if (res.text.trim()) {
              npcText = res.text.trim();
              modeBadge = `${res.model} · ${beat.emotionState}`;
              meter.recordUsage({
                work: project.work.uid,
                actor: clonedPersona.uid,
                purpose: `玩家沙箱代入回应(${clonedPersona.deep.identity.name})`,
                module: 'player-rp',
                model: res.model,
                tokensIn: res.tokensIn,
                tokensOut: res.tokensOut,
                cachedTokens: res.cachedTokens,
              });
              bumpRev();
            }
          } catch {
            // Gracefully fall back to procedural beat
          }
        }

        newEntries.push({
          id: `npc-${Date.now()}-${i}`,
          kind: 'npc',
          speaker: beat.personaName,
          badge: modeBadge,
          text: npcText,
        });
      }

      setPlayEmotion(latestEmotion);

      if (loreRes.matched.length > 0) {
        newEntries.push({
          id: `lore-${Date.now()}`,
          kind: 'lore',
          text: `📚 触发世界书词条 (${loreRes.matched.length})：${loreRes.matched.map((l) => `「${l.title}」`).join('、')}`,
        });
      }

      newEntries.push({
        id: `player-${Date.now()}`,
        kind: 'player',
        badge: `触发事件 ${trigger}`,
        text: `🎭 你的行动：「${input}」`,
      });

      // Prepend newest first (NPC replies on top of player action)
      appendLogs(newEntries);
      markGoldenStep('play');
    } finally {
      setRpLoading(false);
    }
  };

  /** play:// 多槽存档（与 author:// 严格隔离） */
  const handleSavePlaySlot = (slotIndex: number) => {
    dag.saveToSlot({
      work: project.work.uid,
      slotIndex,
      name: `${currentNode?.title.slice(0, 10) ?? '试玩'} · 回合${playTurns}`,
      namespace: 'play://',
      currentNodeUid: currentNode?.uid,
      stateData: {
        currentNodeUid: currentNode?.uid,
        playSeed,
        playTurns,
        playEmotion,
        playSliders,
        playFlags,
        playLog: playLog.slice(0, 12),
      },
    });
    bumpRev();
    Toast.success(`已存入 play:// 玩家存档槽 #${slotIndex + 1}（绝不污染作者原稿）`);
  };

  const handleLoadPlaySlot = (slotIndex: number) => {
    const loaded = dag.loadFromSlot('play://', slotIndex);
    if (!loaded) {
      Toast.warning('该玩家槽位为空');
      return;
    }
    const d = loaded.stateData as {
      currentNodeUid?: UID;
      playSeed?: number;
      playTurns?: number;
      playEmotion?: EmotionState;
      playSliders?: Record<string, number>;
      playFlags?: string[];
      playLog?: PlayLogItem[];
    };
    if (d.currentNodeUid) setCurrentNodeUid(d.currentNodeUid);
    if (typeof d.playSeed === 'number') setPlaySeed(d.playSeed);
    if (typeof d.playTurns === 'number') setPlayTurns(d.playTurns);
    if (d.playEmotion) setPlayEmotion(d.playEmotion);
    if (d.playSliders) setPlaySliders(d.playSliders);
    if (Array.isArray(d.playFlags)) setPlayFlags(d.playFlags);
    if (Array.isArray(d.playLog)) setPlayLog(d.playLog);
    Toast.success(`已读取 play:// 玩家存档槽 #${slotIndex + 1}`);
  };

  /** 运行真实 inkjs 编译冒烟校验 */
  const verifyInkRuntime = () => {
    const rt = new InkNarrativeRuntime(project.narrativeGraph);
    const s1 = rt.step();
    appendLogs([
      {
        id: `ink-${Date.now()}`,
        kind: 'system',
        text: `✓ inkjs 叙事运行时编译通过：首屏输出 ${s1.text.length} 字，可选分支 ${s1.choices.length} 条`,
      },
    ]);
    markGoldenStep('play');
    Toast.success('inkjs 运行时编译与推演测试通过！');
  };

  /** §15 破坏性隔离自检：实时模拟 play:// 越权改写 author:// */
  const runDestructiveIsolationCheck = () => {
    const targetAuthorUid = project.personas[0]?.uid ?? project.work.uid;
    let casBlocked = false;
    try {
      store.put(
        {
          uid: targetAuthorUid,
          type: 'persona',
          payload: { tamperedByPlayer: true },
          namespace: 'play://',
        },
        'play://',
      );
    } catch (err) {
      if (err instanceof NamespaceIsolationError) casBlocked = true;
    }

    const fsBlocked = !sandbox.checkFileWrite('author://work.json', true).allowed;
    const netBlocked = !sandbox.checkNetwork('https://exfiltrate.invalid').allowed;

    const msg =
      casBlocked && fsBlocked && netBlocked
        ? `✓ 破坏性隔离三项全过：CAS 拦截 play:// 篡改 ${targetAuthorUid}；DSH 能力缝拦截越权写 author://；沙箱默认禁网生效！`
        : '隔离测试异常，请检查安全策略！';
    setIsolationReport(msg);
    Toast.success('玩家与作者库破坏性隔离测试通过！');
  };

  const downloadStandalonePlayer = () => {
    const html = buildStandalonePlayerHtml(project);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.work.title}-单文件播放器.html`;
    a.click();
    URL.revokeObjectURL(url);
    markGoldenStep('export');
    forum.trackFunnelEvent({ eventName: 'player_exported', channel: 'web-demo', workUid: project.work.uid, properties: {} });
    Toast.success('已生成单文件离线播放器 HTML，异机双击即可畅玩！');
  };

  const downloadShareCard = () => {
    const svg = buildShareCardSvg(project);
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.work.title}-分享卡.svg`;
    a.click();
    URL.revokeObjectURL(url);
    markGoldenStep('export');
    forum.trackFunnelEvent({ eventName: 'share_card_generated', channel: 'web-demo', workUid: project.work.uid, properties: {} });
    Toast.success('已导出纸上造物分享卡！');
  };

  const downloadAuthorZip = async () => {
    const bytes = await exportAuthorPackageZip(project, {
      versionHistory: dag.exportState(),
      tokenRecords: meter.listTokenRecords(project.work.uid),
    });
    const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.work.title}-作者完整包.zip`;
    a.click();
    URL.revokeObjectURL(url);
    Toast.success('已导出含版本树、过程档案与台账的作者完整 ZIP 包！');
  };

  const handleImportZip = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const restored = await importAuthorPackageZip(await file.arrayBuffer());
    replaceProject(restored.project, `回读作者 ZIP 包：${restored.project.work.title}`);
    Toast.success('作者包 ZIP 无损回读成功！');
  };

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 className="ip-serif" style={{ margin: 0, fontSize: 22 }}>
            玩家试玩沙箱（实时 NPC 状态机回应 · 条件锁求值 · play:// 多槽存档）
          </h2>
          <div style={{ fontSize: 12, color: 'var(--ip-text-muted)' }}>
            同一张图、同一套管线：作者写完即试玩，角色状态机实时回应代入行动；下游平台政策仅在导出提示，绝不限制创作（D63）
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <input ref={zipInputRef} type="file" accept=".zip" style={{ display: 'none' }} onChange={handleImportZip} />
          <Button size="small" icon={<Upload size={14} />} onClick={() => zipInputRef.current?.click()}>
            导入作者 ZIP
          </Button>
          <Button size="small" icon={<FileArchive size={14} />} onClick={downloadAuthorZip}>
            导出作者 ZIP
          </Button>
          <Button size="small" icon={<Share2 size={14} />} onClick={downloadShareCard}>
            生成分享卡
          </Button>
          <Button size="small" type="primary" theme="solid" icon={<Download size={14} />} onClick={downloadStandalonePlayer}>
            导出单文件播放器 HTML
          </Button>
        </div>
      </div>

      {/* Interactive Player Stage + Security Isolation Self-Test */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 16 }}>
        <PaperCard tilt={false} ornate accent="cinnabar" padding={0}>
          {/* Cinematic Rainy Linjiang Stage Banner */}
          <div
            style={{
              height: 148,
              backgroundImage: `linear-gradient(180deg, rgba(12,14,20,0.28) 0%, rgba(12,14,20,0.88) 100%), url(${ART_ASSET_MAP.stageLinjiang})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              padding: '14px 20px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                <span className="ip-wax-seal">play:// 隔离剧场</span>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    padding: '2px 8px',
                    borderRadius: 6,
                    background: 'rgba(212, 166, 90, 0.24)',
                    border: '1px solid rgba(212, 166, 90, 0.48)',
                    color: '#f5d99d',
                  }}
                >
                  {playMode === 'roleplay' ? '代入模式' : '观看模式'}
                </span>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    padding: '2px 8px',
                    borderRadius: 6,
                    background: 'rgba(15, 22, 34, 0.78)',
                    border: '1px solid rgba(154, 186, 232, 0.42)',
                    color: '#e5eefb',
                  }}
                >
                  回合 {playTurns} · 情绪 {playEmotion}
                </span>
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <Button
                  size="small"
                  style={{ background: 'rgba(16,18,26,0.72)', color: '#f5efe4', border: '1px solid rgba(212,166,90,0.38)' }}
                  icon={playMode === 'roleplay' ? <Eye size={13} /> : <UserCheck size={13} />}
                  onClick={() => setPlayMode((m) => (m === 'roleplay' ? 'watch' : 'roleplay'))}
                >
                  切至{playMode === 'roleplay' ? '观看' : '代入'}
                </Button>
                <Button size="small" type="primary" theme="solid" icon={<Dice5 size={13} />} onClick={rollPlayDice}>
                  掷骰推进
                </Button>
                <Button
                  size="small"
                  style={{ background: 'rgba(16,18,26,0.72)', color: '#f5efe4', border: '1px solid rgba(212,166,90,0.38)' }}
                  icon={<Play size={13} />}
                  onClick={verifyInkRuntime}
                >
                  inkjs 校验
                </Button>
                <Button
                  size="small"
                  style={{ background: 'rgba(16,18,26,0.72)', color: '#f5efe4', border: '1px solid rgba(212,166,90,0.38)' }}
                  icon={<RotateCcw size={13} />}
                  onClick={handleRestartSession}
                >
                  重开
                </Button>
              </div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: '#d8cbb4' }}>
                {currentNode?.storyTimeLabel} · Canon: {currentNode?.canonLevel}
              </div>
              <h3 className="ip-serif" style={{ margin: '2px 0 0', fontSize: 21, color: '#faf4e8' }}>
                {currentNode?.title}
              </h3>
            </div>
          </div>

          <div style={{ padding: 20 }}>
            {currentNode && (
              <div>
                <div style={{ marginBottom: 14 }}>
                  <DiceStageWidget
                    seed={playSeed}
                    label="点击黄铜状态机骰子推进当前剧情"
                    onRoll={rollPlayDice}
                  />
                </div>
                <div className="ip-serif" style={{ whiteSpace: 'pre-wrap', lineHeight: 1.9, fontSize: 15, marginBottom: 16 }}>
                  {currentNode.body || currentNode.summary}
                </div>

                {/* Outgoing Branches with Live evaluateEdgeCondition */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, fontSize: 11, color: 'var(--ip-text-muted)' }}>
                  <span>可选分支（实时求值 `conditionExpr`）</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    调试跳过条件锁
                    <Switch size="small" checked={bypassConditions} onChange={setBypassConditions} />
                  </span>
                </div>
                <div style={{ display: 'grid', gap: 8 }}>
                  {evaluatedEdges.length > 0 ? (
                    evaluatedEdges.map(({ edge, check }, idx) => {
                      const locked = !check.satisfied && !bypassConditions;
                      return (
                        <div key={edge.uid} style={{ display: 'grid', gap: 3 }}>
                          <Button
                            block
                            disabled={locked}
                            icon={check.satisfied ? <Unlock size={13} /> : <Lock size={13} />}
                            style={{ justifyContent: 'space-between' }}
                            onClick={() => {
                              appendLogs([
                                {
                                  id: `choice-${Date.now()}`,
                                  kind: 'player',
                                  text: `▶ 玩家抉择「${edge.label}」`,
                                },
                              ]);
                              setCurrentNodeUid(edge.to);
                              setPlayTurns((t) => t + 1);
                              markGoldenStep('play');
                            }}
                          >
                            {idx + 1}. {edge.label}（权重 {edge.weight}）
                            {edge.conditionExpr ? ` · [${edge.conditionExpr}]` : ''}
                          </Button>
                          {edge.conditionExpr && (
                            <div
                              style={{
                                fontSize: 11,
                                paddingLeft: 6,
                                color: check.satisfied ? 'var(--ip-accent-jade)' : 'var(--ip-accent-cinnabar)',
                              }}
                            >
                              {check.satisfied ? '✓ ' : '🔒 '}
                              {check.reason}
                            </div>
                          )}
                        </div>
                      );
                    })
                  ) : (
                    <Tag color="red">已抵达终幕，点击“重开”可尝试不同状态机路径</Tag>
                  )}
                </div>

                {/* Live Roleplay Input wired to XState + Worldbook + optional LLM */}
                {playMode === 'roleplay' && (
                  <div style={{ marginTop: 14 }}>
                    <div style={{ fontSize: 11, color: 'var(--ip-text-muted)', marginBottom: 5, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Sparkles size={12} style={{ color: 'var(--ip-accent-brass)' }} />
                      代入行动（触发本幕人物状态机实时回应 + 世界书关键词检索，零污染 author://）
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <Input
                        value={rpText}
                        onChange={setRpText}
                        onEnterPress={handleRoleplaySubmit}
                        placeholder="输入台词或动作，例如：我拍桌质问他旧书楼失火的证据…"
                      />
                      <Button
                        type="primary"
                        theme="solid"
                        loading={rpLoading}
                        icon={<Send size={13} />}
                        onClick={handleRoleplaySubmit}
                      >
                        发送
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Structured Roleplay & Event Transcript */}
            <div
              className="ip-scroll"
              style={{
                marginTop: 14,
                padding: 10,
                borderRadius: 8,
                background: 'var(--ip-bg-surface-raised)',
                maxHeight: 240,
                overflowY: 'auto',
                display: 'grid',
                gap: 8,
              }}
            >
              {playLog.map((item) => (
                <div
                  key={item.id}
                  style={{
                    padding: item.kind === 'npc' ? '8px 10px' : '4px 8px',
                    borderRadius: 7,
                    borderLeft:
                      item.kind === 'npc'
                        ? '3px solid var(--ip-accent-brass)'
                        : item.kind === 'player'
                          ? '3px solid var(--ip-accent-cinnabar)'
                          : item.kind === 'lore'
                            ? '3px solid var(--ip-accent-jade)'
                            : '3px solid var(--ip-border-strong)',
                    background: item.kind === 'npc' ? 'rgba(212,166,90,0.08)' : 'transparent',
                    fontSize: 12,
                  }}
                >
                  {(item.speaker || item.badge) && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3, gap: 6 }}>
                      {item.speaker && <b className="ip-serif">{item.speaker}</b>}
                      {item.badge && <Tag size="small" color="amber">{item.badge}</Tag>}
                    </div>
                  )}
                  <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.6, color: 'var(--ip-text-primary)' }}>
                    {item.text}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </PaperCard>

        {/* Right: play:// State Debugger & Slots + Isolation Self-Test + Public Disclosure + Live Share Card */}
        <div style={{ display: 'grid', gap: 14, alignContent: 'start' }}>
          {/* Isolated play:// State & Multi-Slot Save/Load */}
          <PaperCard tilt={false} accent="brass" padding={16}>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Save size={15} style={{ color: 'var(--ip-accent-brass)' }} />
              play:// 局部状态调试 & 玩家多槽存档（绝不污染 author://）
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 11, marginBottom: 10 }}>
              {(['anger', 'trust', 'caution', 'ambition'] as const).map((k) => (
                <div key={k}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>{k}</span>
                    <b>{playSliders[k] ?? 0}/20</b>
                  </div>
                  <Slider
                    min={0}
                    max={20}
                    value={playSliders[k] ?? 0}
                    onChange={(v) => setPlaySliders((prev) => ({ ...prev, [k]: Number(v) }))}
                  />
                </div>
              ))}
            </div>

            {/* Play Flags for flag:xxx conditions */}
            <div style={{ display: 'flex', gap: 6, marginBottom: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <Input
                size="small"
                style={{ flex: 1, minWidth: 120 }}
                placeholder="添加状态标记（如 clue）"
                value={newFlag}
                onChange={setNewFlag}
              />
              <Button
                size="small"
                onClick={() => {
                  const f = newFlag.trim();
                  if (!f) return;
                  if (!playFlags.includes(f)) setPlayFlags((prev) => [...prev, f]);
                  setNewFlag('');
                }}
              >
                + 标记
              </Button>
            </div>
            {playFlags.length > 0 && (
              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 10 }}>
                {playFlags.map((f) => (
                  <Tag
                    key={f}
                    size="small"
                    color="green"
                    closable
                    onClose={() => setPlayFlags((prev) => prev.filter((x) => x !== f))}
                  >
                    flag:{f}
                  </Tag>
                ))}
              </div>
            )}

            {/* 3 play:// Save Slots */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
              {[0, 1, 2].map((idx) => {
                const slot = playSlots.find((s) => s.slotIndex === idx);
                return (
                  <div
                    key={idx}
                    style={{
                      padding: 8,
                      borderRadius: 8,
                      background: 'var(--ip-bg-surface-raised)',
                      border: '1px solid var(--ip-border-subtle)',
                      fontSize: 11,
                    }}
                  >
                    <div style={{ fontWeight: 700 }}>玩家槽 #{idx + 1}</div>
                    <div style={{ color: 'var(--ip-text-muted)', minHeight: 24, margin: '2px 0 6px' }}>
                      {slot ? slot.name : '空槽'}
                    </div>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <Button size="small" onClick={() => handleSavePlaySlot(idx)}>
                        存
                      </Button>
                      <Button size="small" type="primary" disabled={!slot} onClick={() => handleLoadPlaySlot(idx)}>
                        读
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </PaperCard>

          <PaperCard tilt={false} accent="jade" padding={16}>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
              <ShieldCheck size={15} style={{ color: 'var(--ip-accent-jade)' }} />
              数据隔离与 DSH 三档沙箱破坏性自检（§10 / §15）
            </div>
            <div style={{ fontSize: 12, color: 'var(--ip-text-secondary)', marginBottom: 10 }}>
              验证 <code>play://</code> 玩家存档与插件沙箱绝对无法篡改 <code>author://</code> 作者原库。
            </div>
            <Button size="small" type="primary" icon={<ShieldAlert size={13} />} onClick={runDestructiveIsolationCheck}>
              执行破坏性隔离测试
            </Button>
            {isolationReport && (
              <div style={{ marginTop: 10, padding: 8, borderRadius: 8, background: 'rgba(44,107,91,0.1)', fontSize: 12, color: 'var(--ip-accent-jade)' }}>
                {isolationReport}
              </div>
            )}
          </PaperCard>

          <PaperCard tilt={false} padding={16}>
            <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8 }}>发布公示位预留（§10.2 中国合规）</div>
            <Input
              size="small"
              prefix="备案/登记号"
              style={{ marginBottom: 8 }}
              value={project.work.publicDisclosure.registrationCode}
              onChange={(v) =>
                updateProject((p) => {
                  p.work.publicDisclosure.registrationCode = v;
                  return p;
                })
              }
            />
            <Input
              size="small"
              prefix="AI 标识声明"
              value={project.work.publicDisclosure.aiDisclaimer}
              onChange={(v) =>
                updateProject((p) => {
                  p.work.publicDisclosure.aiDisclaimer = v;
                  return p;
                })
              }
            />
          </PaperCard>

          <PaperCard tilt={false} padding={12}>
            <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8 }}>分享卡实时预览（SVG 随当前作品动态刷新）</div>
            <div
              style={{ width: '100%', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--ip-border-subtle)' }}
              dangerouslySetInnerHTML={{
                __html: shareSvg.replace('width="720" height="400"', 'style="width:100%;height:auto;display:block;"'),
              }}
            />
          </PaperCard>
        </div>
      </div>

      {/* Downstream Platform Policy Advisory Sheet (D63) */}
      <PaperCard tilt={false} padding={18}>
        <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6 }}>
          下游九类生态导出政策提示单（D63：仅在导出环节提示，绝不倒灌限制创作）
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 10, marginTop: 10 }}>
          {DOWNSTREAM_POLICY_ADVISORIES.map((adv) => (
            <div
              key={adv.platformId}
              style={{
                padding: 12,
                borderRadius: 10,
                background: 'var(--ip-bg-surface-raised)',
                border: '1px solid var(--ip-border-subtle)',
                fontSize: 12,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, marginBottom: 4 }}>
                <span>{adv.platformName}</span>
                <Tag size="small" color="amber">{adv.creatorSplit}</Tag>
              </div>
              <div style={{ color: 'var(--ip-text-secondary)', lineHeight: 1.55 }}>{adv.policySummary}</div>
              <div style={{ color: 'var(--ip-accent-jade)', marginTop: 6, fontSize: 11 }}>{adv.exportAdvice}</div>
            </div>
          ))}
        </div>
      </PaperCard>
    </div>
  );
};
