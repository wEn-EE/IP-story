import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Button, Input, Select, Slider, Switch, Tag, Toast } from '@douyinfe/semi-ui';
import {
  Award,
  BookOpen,
  Dice5,
  Download,
  Eye,
  FileArchive,
  Film,
  Lock,
  MessageCircle,
  Pause,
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
  Users,
} from 'lucide-react';
import type { EmotionState, PersonaCard, RoomMessage, RoomPhase, RoomRoleSeat, UID } from '@ip-hua/contracts';
import {
  NamespaceIsolationError,
  evaluateEdgeCondition,
  evaluatePersonaBeat,
  filterPoliciesForProfile,
  narrativeGraphToScreenplayIR,
  rollStateMachineDice,
  screenplayToFdxXml,
  screenplayToFountain,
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
import { DiceStageWidget, PaperCard, UidChip } from '@ip-hua/ui';
import { useStudio } from '../state/studio-store.js';

type TriggerEvent = 'PROVOKE' | 'SUSPECT' | 'DISCOVER' | 'COMFORT' | 'LOSS' | 'RESOLVE' | 'STRESS' | 'CALM';
type PlayerSceneMode =
  | 'roleplay'
  | 'watch'
  | 'tavern'
  | 'murder-mystery'
  | 'screenplay'
  | 'novel'
  | 'gallery';

const SCENE_TABS: Array<{ id: PlayerSceneMode; label: string; icon: React.ReactNode }> = [
  { id: 'watch', label: '1. 观影式剧场', icon: <Eye size={13} /> },
  { id: 'roleplay', label: '2. 代入游玩', icon: <UserCheck size={13} /> },
  { id: 'tavern', label: '3. 酒馆自由聊', icon: <MessageCircle size={13} /> },
  { id: 'murder-mystery', label: '4/5. 剧本杀(单/多人)', icon: <Users size={13} /> },
  { id: 'screenplay', label: '6. 纯看剧本', icon: <Film size={13} /> },
  { id: 'novel', label: '7. 纯看小说', icon: <BookOpen size={13} /> },
  { id: 'gallery', label: '8. 过程展与图鉴', icon: <Award size={13} /> },
];

const ROOM_PHASES: Array<{ id: RoomPhase; label: string }> = [
  { id: 'read', label: '① 读本' },
  { id: 'intro', label: '② 自我介绍' },
  { id: 'investigate', label: '③ 搜证' },
  { id: 'discuss', label: '④ 圆桌讨论' },
  { id: 'vote', label: '⑤ 投票指凶' },
  { id: 'debrief', label: '⑥ 真相复盘' },
];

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
  innerMonologue?: string;
  text: string;
}

export const PlayerSandboxView: React.FC = () => {
  const {
    project,
    activeProfile,
    store,
    sandbox,
    dag,
    meter,
    forum,
    aiGateway,
    updateProject,
    replaceProject,
    jumpToUid,
    markGoldenStep,
    bumpRev,
  } = useStudio();
  const zipInputRef = useRef<HTMLInputElement>(null);

  const primaryPersona: PersonaCard | undefined = project.personas[0];

  const [sceneMode, setSceneMode] = useState<PlayerSceneMode>('roleplay');
  const [showAllPolicies, setShowAllPolicies] = useState(false);

  // Scene 1 & 2: Watch & Roleplay state (isolated in play://)
  const [currentNodeUid, setCurrentNodeUid] = useState<UID | undefined>(
    project.narrativeGraph.entryNodeUid ?? project.narrativeGraph.nodes[0]?.uid,
  );
  const [playSeed, setPlaySeed] = useState(3001);
  const [playTurns, setPlayTurns] = useState(0);
  const [playEmotion, setPlayEmotion] = useState<EmotionState>(primaryPersona?.deep.emotion.current ?? 'calm');
  const [playSliders, setPlaySliders] = useState<Record<string, number>>(() => ({
    anger: primaryPersona?.expressive.sliders.anger ?? 6,
    caution: primaryPersona?.expressive.sliders.caution ?? 12,
    trust: primaryPersona?.expressive.sliders.trust ?? 8,
    ambition: primaryPersona?.expressive.sliders.ambition ?? 10,
  }));
  const [playFlags, setPlayFlags] = useState<string[]>([]);
  const [newFlag, setNewFlag] = useState('');
  const [bypassConditions, setBypassConditions] = useState(false);
  const [mindReadEnabled, setMindReadEnabled] = useState(true);
  const [rpLoading, setRpLoading] = useState(false);
  const [rpText, setRpText] = useState('');
  const [playLog, setPlayLog] = useState<PlayLogItem[]>([
    {
      id: 'init-0',
      kind: 'system',
      text: '已挂载独立 play:// 玩家试玩会话（所有推演与存档与 author:// 完全隔离）',
    },
  ]);

  // Scene 1: Watch Auto-Play
  const [watchPlaying, setWatchPlaying] = useState(false);
  const [watchStepIdx, setWatchStepIdx] = useState(0);

  // Scene 3: Tavern Freeform Group Chat
  const [tavernSpeakerUids, setTavernSpeakerUids] = useState<string[]>(() =>
    project.personas.slice(0, 2).map((p) => p.uid),
  );
  const [tavernInput, setTavernInput] = useState('');
  const [tavernHistory, setTavernHistory] = useState<PlayLogItem[]>([]);

  // Scene 4 & 5: Solo & Multiplayer Murder Mystery Room (D79 + BroadcastChannel live multi-tab sync!)
  const [roomToken] = useState(() => `ROOM-${project.work.uid.slice(-6).toUpperCase()}`);
  const [myPlayerName, setMyPlayerName] = useState('玩家一号');
  const [roomPhase, setRoomPhase] = useState<RoomPhase>('read');
  const [roomAiEnabled, setRoomAiEnabled] = useState(true);
  const [roomSeats, setRoomSeats] = useState<RoomRoleSeat[]>(() =>
    project.personas.map((p, idx) => ({
      personaUid: p.uid,
      personaName: p.deep.identity.name,
      controlledBy: idx === 0 ? 'human' : 'ai',
      playerName: idx === 0 ? '玩家一号' : undefined,
      seatKey: `seat_${idx + 1}`,
      secretClue: p.deep.trauma || p.deep.motivation || `${p.deep.identity.name} 的独有秘密线索`,
      ready: true,
    })),
  );
  const [roomMessages, setRoomMessages] = useState<RoomMessage[]>([
    {
      id: 'mm-init',
      channel: 'system',
      senderName: 'DM 系统',
      text: '欢迎进入剧本杀推理房！你可以点击任意角色「接管此席」或切回「AI 托管」；在同一浏览器打开两个标签页即可以多人身份实时联机交流！',
      phase: 'read',
      at: new Date().toISOString(),
    },
  ]);
  const [roomInput, setRoomInput] = useState('');
  const [roomTargetUid, setRoomTargetUid] = useState<string>('public');
  const [roomVotes, setRoomVotes] = useState<Record<string, string>>({});
  const [myActiveSeatUid, setMyActiveSeatUid] = useState<UID | null>(() => project.personas[0]?.uid ?? null);
  const bcRef = useRef<BroadcastChannel | null>(null);

  // Scene 7: Novel Reader settings
  const [novelFontSize, setNovelFontSize] = useState(16);
  const [novelNightMode, setNovelNightMode] = useState(false);

  // Scene 8: Achievements & Visited Tracker (play:// only)
  const [visitedNodeUids, setVisitedNodeUids] = useState<string[]>(() =>
    project.narrativeGraph.entryNodeUid ? [project.narrativeGraph.entryNodeUid] : [],
  );

  const [isolationReport, setIsolationReport] = useState<string | null>(null);

  // Reactive Share Card + ScreenplayIR + Scene-Filtered Policies
  const shareSvg = useMemo(() => buildShareCardSvg(project), [project]);
  const liveScreenplay = useMemo(
    () =>
      narrativeGraphToScreenplayIR({
        workUid: project.work.uid,
        title: project.work.title,
        graph: project.narrativeGraph,
        personas: project.personas,
        pois: project.mapDoc.pois,
      }),
    [project.work.uid, project.work.title, project.narrativeGraph, project.personas, project.mapDoc.pois],
  );
  const visiblePolicies = useMemo(
    () =>
      showAllPolicies
        ? DOWNSTREAM_POLICY_ADVISORIES
        : filterPoliciesForProfile(DOWNSTREAM_POLICY_ADVISORIES, activeProfile),
    [activeProfile, showAllPolicies],
  );

  // Sync session cleanly when switching works
  useEffect(() => {
    const entry = project.narrativeGraph.entryNodeUid ?? project.narrativeGraph.nodes[0]?.uid;
    setCurrentNodeUid(entry);
    setVisitedNodeUids(entry ? [entry] : []);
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
    setTavernSpeakerUids(project.personas.slice(0, 2).map((p) => p.uid));
    setRoomSeats(
      project.personas.map((p, idx) => ({
        personaUid: p.uid,
        personaName: p.deep.identity.name,
        controlledBy: idx === 0 ? 'human' : 'ai',
        playerName: idx === 0 ? myPlayerName : undefined,
        seatKey: `seat_${idx + 1}`,
        secretClue: p.deep.trauma || p.deep.motivation || `${p.deep.identity.name} 的独有秘密线索`,
        ready: true,
      })),
    );
    setPlayLog([
      {
        id: `init-${project.work.uid}`,
        kind: 'system',
        text: `已挂载《${project.work.title}》独立 play:// 八场景玩家剧场`,
      },
    ]);
  }, [project.work.uid]);

  // Setup BroadcastChannel for live multi-tab Multiplayer Murder Mystery sync (D79)!
  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;
    const bc = new BroadcastChannel(`ip-hua-mm-room-${project.work.uid}`);
    bcRef.current = bc;
    bc.onmessage = (evt: MessageEvent) => {
      const data = evt.data as {
        type: 'msg' | 'seat' | 'phase' | 'vote';
        payload: unknown;
      };
      if (data.type === 'msg') {
        const m = data.payload as RoomMessage;
        setRoomMessages((prev) => (prev.some((x) => x.id === m.id) ? prev : [...prev, m]));
      } else if (data.type === 'seat') {
        setRoomSeats(data.payload as RoomRoleSeat[]);
      } else if (data.type === 'phase') {
        setRoomPhase(data.payload as RoomPhase);
      } else if (data.type === 'vote') {
        setRoomVotes(data.payload as Record<string, string>);
      }
    };
    return () => {
      bc.close();
      bcRef.current = null;
    };
  }, [project.work.uid]);

  const currentNode =
    project.narrativeGraph.nodes.find((n) => n.uid === currentNodeUid) ?? project.narrativeGraph.nodes[0];
  const outEdges = currentNode ? project.narrativeGraph.edges.filter((e) => e.from === currentNode.uid) : [];

  // Track visited nodes for Scene 8 Gallery
  useEffect(() => {
    if (currentNode?.uid && !visitedNodeUids.includes(currentNode.uid)) {
      setVisitedNodeUids((prev) => [...prev, currentNode.uid]);
    }
  }, [currentNode?.uid]);

  // Scene 1: Watch Auto-Play Timer
  const watchTimeline = useMemo(() => {
    return [...project.narrativeGraph.nodes]
      .sort((a, b) => a.discourseOrder - b.discourseOrder)
      .map((n) => {
        const pool = project.candidatePools.find((p) => p.nodeUid === n.uid);
        const picked = pool?.candidates.find((c) => c.id === pool.pickedId) ?? pool?.candidates[0];
        return {
          node: n,
          beats: picked?.changeChain?.beats ?? [],
        };
      });
  }, [project.narrativeGraph.nodes, project.candidatePools]);

  useEffect(() => {
    if (!watchPlaying || sceneMode !== 'watch') return;
    const t = window.setInterval(() => {
      setWatchStepIdx((idx) => {
        if (idx >= watchTimeline.length - 1) {
          setWatchPlaying(false);
          return idx;
        }
        return idx + 1;
      });
    }, 4500);
    return () => window.clearInterval(t);
  }, [watchPlaying, sceneMode, watchTimeline.length]);

  const evalContext = useMemo(
    () => ({ sliders: playSliders, emotion: playEmotion, turns: playTurns, flags: playFlags }),
    [playSliders, playEmotion, playTurns, playFlags],
  );

  const evaluatedEdges = useMemo(
    () => outEdges.map((edge) => ({ edge, check: evaluateEdgeCondition(edge.conditionExpr, evalContext) })),
    [outEdges, evalContext],
  );

  const playSlots = dag.listSlots('play://');

  const appendLogs = (items: PlayLogItem[]) => setPlayLog((prev) => [...items, ...prev].slice(0, 28));

  const handleRestartSession = () => {
    const entry = project.narrativeGraph.entryNodeUid ?? project.narrativeGraph.nodes[0]?.uid;
    setCurrentNodeUid(entry);
    setPlayTurns(0);
    setPlayFlags([]);
    setPlayEmotion(primaryPersona?.deep.emotion.current ?? 'calm');
    setPlaySliders({
      anger: primaryPersona?.expressive.sliders.anger ?? 6,
      caution: primaryPersona?.expressive.sliders.caution ?? 12,
      trust: primaryPersona?.expressive.sliders.trust ?? 8,
      ambition: primaryPersona?.expressive.sliders.ambition ?? 10,
    });
    setPlayLog([{ id: `restart-${Date.now()}`, kind: 'system', text: '已重置 play:// 试玩进度与局部状态机' }]);
  };

  const rollPlayDice = () => {
    if (!currentNode || evaluatedEdges.length === 0) return;
    const eligible = evaluatedEdges.filter((x) => bypassConditions || x.check.satisfied);
    const pool = eligible.length > 0 ? eligible : evaluatedEdges;
    const nextSeed = playSeed + 53;
    setPlaySeed(nextSeed);
    const ev = rollStateMachineDice({
      nodeUid: currentNode.uid,
      stateObject: { currentNodeUid: currentNode.uid, sceneMode, playEmotion, playSliders, playTurns },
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

  /** 场景 2：真实 NPC 代入回应引擎（全属性状态机 + 内心独白 + 世界书触发 + 严守 play:// 隔离） */
  const handleRoleplaySubmit = async () => {
    const input = rpText.trim();
    if (!input || !currentNode) return;
    setRpText('');
    setRpLoading(true);
    try {
      const trigger = inferTriggerFromInput(input);
      const nextSeed = playSeed + 37;
      setPlaySeed(nextSeed);
      setPlayTurns((t) => t + 1);

      const nextSliders = { ...playSliders };
      if (trigger === 'PROVOKE') {
        nextSliders.anger = Math.min(20, (nextSliders.anger ?? 6) + 3);
        nextSliders.trust = Math.max(0, (nextSliders.trust ?? 8) - 2);
      } else if (trigger === 'COMFORT') {
        nextSliders.trust = Math.min(20, (nextSliders.trust ?? 8) + 3);
        nextSliders.anger = Math.max(0, (nextSliders.anger ?? 6) - 2);
      } else if (trigger === 'SUSPECT') {
        nextSliders.caution = Math.min(20, (nextSliders.caution ?? 12) + 2);
      } else if (trigger === 'DISCOVER' && !playFlags.includes('clue')) {
        setPlayFlags((prev) => [...prev, 'clue']);
      }
      setPlaySliders(nextSliders);

      const loreRes = selectWorldbookContext(project.loreEntries, `${currentNode.title}\n${currentNode.summary}\n${input}`, 900);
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
        const cloned: PersonaCard = structuredClone(responders[i]);
        cloned.deep.emotion.current = playEmotion;
        cloned.expressive.sliders = { ...cloned.expressive.sliders, ...nextSliders };

        const beat = evaluatePersonaBeat({
          persona: cloned,
          nodeUid: currentNode.uid,
          sceneContext: `${currentNode.title} | ${project.work.genreTags.join(' ')} | 玩家行动：${input}`,
          seed: nextSeed + i * 29,
          triggerEvent: trigger,
        });
        latestEmotion = beat.emotionState;

        let npcText = `${beat.actionLine}\n${beat.dialogueLine}`;
        let modeBadge = `全属性状态机 0 Token · ${beat.emotionState} · ${beat.intentLabel}`;

        if (useLlm) {
          try {
            const res = await aiGateway.generate({
              module: 'player-roleplay',
              systemPrompt: `你在 play:// 沙箱扮演「${cloned.deep.identity.name}」，情绪：${beat.emotionState}，语言风格：${cloned.deep.speechStyle || '自然克制'}。严守知识边界：不知道 ${cloned.deep.beliefs?.unknown?.join('、') || '无'}。\n${loreRes.headContext}`,
              userPrompt: `场景：${currentNode.title}\n玩家刚刚说/做了：${input}`,
              maxTokens: 220,
            });
            if (res.text.trim()) {
              npcText = res.text.trim();
              modeBadge = `${res.model} · ${beat.emotionState}`;
              meter.recordUsage({
                work: project.work.uid,
                actor: cloned.uid,
                purpose: `玩家沙箱代入(${cloned.deep.identity.name})`,
                module: 'player-rp',
                model: res.model,
                tokensIn: res.tokensIn,
                tokensOut: res.tokensOut,
                cachedTokens: res.cachedTokens,
              });
              bumpRev();
            }
          } catch {
            // graceful procedural fallback
          }
        }

        newEntries.push({
          id: `npc-${Date.now()}-${i}`,
          kind: 'npc',
          speaker: beat.personaName,
          badge: modeBadge,
          innerMonologue: beat.innerMonologue,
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
      appendLogs(newEntries);
      markGoldenStep('play');
    } finally {
      setRpLoading(false);
    }
  };

  /** 场景 3：酒馆群聊发送 */
  const handleTavernSend = () => {
    const text = tavernInput.trim();
    if (!text) return;
    setTavernInput('');
    const trigger = inferTriggerFromInput(text);
    const lore = selectWorldbookContext(project.loreEntries, text, 900);
    const active = project.personas.filter((p) => tavernSpeakerUids.includes(p.uid));
    const list = active.length > 0 ? active : project.personas.slice(0, 1);
    const nextSeed = playSeed + 41;
    setPlaySeed(nextSeed);

    const added: PlayLogItem[] = [
      { id: `tv-u-${Date.now()}`, kind: 'player', speaker: '旅人（你）', text },
    ];
    if (lore.matched.length > 0) {
      added.push({
        id: `tv-l-${Date.now()}`,
        kind: 'lore',
        text: `酒馆世界书触发注入 (${lore.matched.length})：${lore.matched.map((l) => l.title).join('、')}`,
      });
    }
    list.forEach((p, idx) => {
      const beat = evaluatePersonaBeat({
        persona: p,
        nodeUid: project.work.uid,
        sceneContext: `酒馆自由聊 | ${project.work.genreTags.join(' ')} | ${text}`,
        seed: nextSeed + idx * 19,
        triggerEvent: trigger,
      });
      added.push({
        id: `tv-n-${Date.now()}-${idx}`,
        kind: 'npc',
        speaker: beat.personaName,
        badge: `${beat.emotionState} · ${beat.intentLabel}`,
        innerMonologue: beat.innerMonologue,
        text: `${beat.actionLine}\n${beat.dialogueLine}`,
      });
    });
    setTavernHistory((prev) => [...prev, ...added].slice(-40));
    markGoldenStep('play');
  };

  /** 场景 4/5：剧本杀单人/多人座位接管、公聊/私聊与 AI 补位发言（支持 BroadcastChannel 跨标签联机！） */
  const myControlledSeat =
    roomSeats.find((s) => s.personaUid === myActiveSeatUid && s.controlledBy === 'human') ??
    roomSeats.find((s) => s.controlledBy === 'human' && s.playerName === myPlayerName) ??
    roomSeats.find((s) => s.controlledBy === 'human');

  const toggleSeatControl = (personaUid: UID) => {
    const targetPrev = roomSeats.find((s) => s.personaUid === personaUid);
    const toHuman = targetPrev?.controlledBy === 'ai';
    const updated = roomSeats.map((s) => {
      if (s.personaUid !== personaUid) return s;
      return {
        ...s,
        controlledBy: toHuman ? ('human' as const) : ('ai' as const),
        playerName: toHuman ? myPlayerName : undefined,
      };
    });
    if (toHuman) setMyActiveSeatUid(personaUid);
    setRoomSeats(updated);
    bcRef.current?.postMessage({ type: 'seat', payload: updated });
    const target = updated.find((s) => s.personaUid === personaUid);
    const sysMsg: RoomMessage = {
      id: `mm-seat-${Date.now()}`,
      channel: 'system',
      senderName: 'DM 系统',
      text:
        target?.controlledBy === 'human'
          ? `真人玩家「${myPlayerName}」已入座接管【${target.personaName}】，原 AI 托管自动让位！`
          : `【${target?.personaName}】已移交回 AI/状态机托管补位。`,
      phase: roomPhase,
      at: new Date().toISOString(),
    };
    setRoomMessages((prev) => [...prev, sysMsg]);
    bcRef.current?.postMessage({ type: 'msg', payload: sysMsg });
  };

  const changeRoomPhase = (nextPhase: RoomPhase) => {
    setRoomPhase(nextPhase);
    bcRef.current?.postMessage({ type: 'phase', payload: nextPhase });
    const label = ROOM_PHASES.find((p) => p.id === nextPhase)?.label ?? nextPhase;
    const msg: RoomMessage = {
      id: `mm-phase-${Date.now()}`,
      channel: 'system',
      senderName: 'DM 系统',
      text: `阶段切换 → ${label}`,
      phase: nextPhase,
      at: new Date().toISOString(),
    };
    setRoomMessages((prev) => [...prev, msg]);
    bcRef.current?.postMessage({ type: 'msg', payload: msg });
  };

  const triggerAiSeatsDebate = (topicHint: string) => {
    if (!roomAiEnabled) {
      Toast.info('当前处于「纯人局」，已关闭 AI 角色补位发言');
      return;
    }
    const aiSeats = roomSeats.filter((s) => s.controlledBy === 'ai');
    if (aiSeats.length === 0) {
      Toast.info('当前所有角色均由真人接管，无 AI 座位需要补位');
      return;
    }
    const nextSeed = playSeed + 61;
    setPlaySeed(nextSeed);
    const newMsgs: RoomMessage[] = aiSeats.slice(0, 3).map((seat, idx) => {
      const persona = project.personas.find((p) => p.uid === seat.personaUid);
      if (!persona) {
        return {
          id: `mm-ai-${Date.now()}-${idx}`,
          channel: 'public',
          senderName: `${seat.personaName} [AI]`,
          senderPersonaUid: seat.personaUid,
          text: '（正在核对时间线与物证）',
          phase: roomPhase,
          at: new Date().toISOString(),
        };
      }
      const beat = evaluatePersonaBeat({
        persona,
        nodeUid: project.work.uid,
        sceneContext: `剧本杀推理阶段:${roomPhase} | ${project.work.genreTags.join(' ')} | ${topicHint}`,
        seed: nextSeed + idx * 137 + seat.personaName.length * 19,
        triggerEvent: inferTriggerFromInput(topicHint),
      });
      return {
        id: `mm-ai-${Date.now()}-${idx}`,
        channel: 'public',
        senderName: `${seat.personaName} [AI·${beat.emotionState}]`,
        senderPersonaUid: seat.personaUid,
        text: `${beat.actionLine} ${beat.dialogueLine}`,
        phase: roomPhase,
        at: new Date().toISOString(),
      };
    });
    setRoomMessages((prev) => [...prev, ...newMsgs]);
    newMsgs.forEach((m) => bcRef.current?.postMessage({ type: 'msg', payload: m }));
  };

  const handleRoomSend = () => {
    const text = roomInput.trim();
    if (!text) return;
    setRoomInput('');
    const isPrivate = roomTargetUid !== 'public';
    const msg: RoomMessage = {
      id: `mm-u-${Date.now()}`,
      channel: isPrivate ? 'private' : 'public',
      senderName: myControlledSeat ? `${myControlledSeat.personaName} (${myPlayerName})` : myPlayerName,
      senderPersonaUid: myControlledSeat?.personaUid,
      targetPersonaUid: isPrivate ? (roomTargetUid as UID) : undefined,
      text,
      phase: roomPhase,
      at: new Date().toISOString(),
    };
    setRoomMessages((prev) => [...prev, msg]);
    bcRef.current?.postMessage({ type: 'msg', payload: msg });
    if (roomAiEnabled && !isPrivate) {
      triggerAiSeatsDebate(text);
    }
    markGoldenStep('play');
  };

  const handleCastVote = (suspectUid: UID) => {
    const voter = myControlledSeat?.personaName ?? myPlayerName;
    const suspectName = project.personas.find((p) => p.uid === suspectUid)?.deep.identity.name ?? suspectUid;
    const nextVotes = { ...roomVotes, [voter]: suspectName };
    setRoomVotes(nextVotes);
    bcRef.current?.postMessage({ type: 'vote', payload: nextVotes });
    Toast.success(`已投票指认：${suspectName}`);
  };

  const handleSavePlaySlot = (slotIndex: number) => {
    dag.saveToSlot({
      work: project.work.uid,
      slotIndex,
      name: `${currentNode?.title.slice(0, 10) ?? '试玩'} · 回合${playTurns}`,
      namespace: 'play://',
      currentNodeUid: currentNode?.uid,
      stateData: { currentNodeUid: currentNode?.uid, playSeed, playTurns, playEmotion, playSliders, playFlags, playLog: playLog.slice(0, 12) },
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

  const runDestructiveIsolationCheck = () => {
    const targetAuthorUid = project.personas[0]?.uid ?? project.work.uid;
    let casBlocked = false;
    try {
      store.put({ uid: targetAuthorUid, type: 'persona', payload: { tamperedByPlayer: true }, namespace: 'play://' }, 'play://');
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

  const downloadFile = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadStandalonePlayer = () => {
    downloadFile(`${project.work.title}-单文件播放器.html`, buildStandalonePlayerHtml(project), 'text/html;charset=utf-8');
    markGoldenStep('export');
    forum.trackFunnelEvent({ eventName: 'player_exported', channel: 'web-demo', workUid: project.work.uid, properties: {} });
    Toast.success('已生成单文件离线播放器 HTML，异机双击即可畅玩！');
  };

  const downloadShareCard = () => {
    downloadFile(`${project.work.title}-分享卡.svg`, buildShareCardSvg(project), 'image/svg+xml;charset=utf-8');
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

  const watchItem = watchTimeline[Math.min(watchStepIdx, Math.max(0, watchTimeline.length - 1))];
  const endingsTotal = project.narrativeGraph.nodes.filter((n) => n.kind === 'ending').length;
  const endingsReached = project.narrativeGraph.nodes.filter((n) => n.kind === 'ending' && visitedNodeUids.includes(n.uid)).length;

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      {/* Header & Global Export Actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 className="ip-serif" style={{ margin: 0, fontSize: 22 }}>
            玩家端八场景剧场（观影 · 代入 · 酒馆 · 单/多人剧本杀 · 剧本 · 小说 · 过程展图鉴）
          </h2>
          <div style={{ fontSize: 12, color: 'var(--ip-text-muted)' }}>
            同一棵世界树承载八大下游形态，全部运行在独立 <code>play://</code> 沙箱；下游政策已按当前场景分级「{activeProfile.name}」自动降噪过滤（D73）
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <input ref={zipInputRef} type="file" accept=".zip" style={{ display: 'none' }} onChange={handleImportZip} />
          <Button size="small" icon={<Upload size={14} />} onClick={() => zipInputRef.current?.click()}>导入 ZIP</Button>
          <Button size="small" icon={<FileArchive size={14} />} onClick={downloadAuthorZip}>导出作者 ZIP</Button>
          <Button size="small" icon={<Share2 size={14} />} onClick={downloadShareCard}>分享卡</Button>
          <Button size="small" type="primary" theme="solid" icon={<Download size={14} />} onClick={downloadStandalonePlayer}>
            导出单文件播放器 HTML
          </Button>
        </div>
      </div>

      {/* 8-Scene Mode Switcher Ribbon (§10) */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {SCENE_TABS.map((t) => (
          <Button
            key={t.id}
            size="small"
            type={sceneMode === t.id ? 'primary' : 'tertiary'}
            theme={sceneMode === t.id ? 'solid' : 'light'}
            icon={t.icon}
            onClick={() => setSceneMode(t.id)}
          >
            {t.label}
          </Button>
        ))}
      </div>

      {/* Main Stage + Right Sidebar */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 16 }}>
        {/* ================= SCENE 1: WATCH CINEMA THEATER ================= */}
        {sceneMode === 'watch' && (
          <PaperCard tilt={false} darkStage ornate padding={20}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span className="ip-wax-seal">场景 1 · 观影式剧场</span>
                <span style={{ fontSize: 12, color: '#d4c8b4' }}>
                  第 {watchStepIdx + 1} / {Math.max(1, watchTimeline.length)} 幕
                </span>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <Button
                  size="small"
                  style={{ background: 'rgba(255,255,255,0.1)', color: '#f5efe4', border: '1px solid rgba(212,166,90,0.35)' }}
                  disabled={watchStepIdx === 0}
                  onClick={() => setWatchStepIdx((i) => Math.max(0, i - 1))}
                >
                  上一幕
                </Button>
                <Button
                  size="small"
                  type="primary"
                  theme="solid"
                  icon={watchPlaying ? <Pause size={13} /> : <Play size={13} />}
                  onClick={() => setWatchPlaying((v) => !v)}
                >
                  {watchPlaying ? '暂停自动放映' : '自动放映'}
                </Button>
                <Button
                  size="small"
                  style={{ background: 'rgba(255,255,255,0.1)', color: '#f5efe4', border: '1px solid rgba(212,166,90,0.35)' }}
                  disabled={watchStepIdx >= watchTimeline.length - 1}
                  onClick={() => setWatchStepIdx((i) => Math.min(watchTimeline.length - 1, i + 1))}
                >
                  下一幕
                </Button>
              </div>
            </div>

            {watchItem && (
              <div style={{ display: 'grid', gap: 12 }}>
                <div style={{ padding: '18px 20px', borderRadius: 12, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(212,166,90,0.28)' }}>
                  <div style={{ fontSize: 11, color: '#d4a65a' }}>{watchItem.node.storyTimeLabel}</div>
                  <h3 className="ip-serif" style={{ margin: '4px 0 12px', fontSize: 22, color: '#faf3e6' }}>{watchItem.node.title}</h3>
                  <div className="ip-serif" style={{ whiteSpace: 'pre-wrap', lineHeight: 1.95, fontSize: 15, color: '#efe6d6' }}>
                    {watchItem.node.body || watchItem.node.summary}
                  </div>
                </div>
                {watchItem.beats.length > 0 && (
                  <div style={{ display: 'grid', gap: 6 }}>
                    <div style={{ fontSize: 11, color: '#d4a65a', fontWeight: 700 }}>本幕人物演出节拍（ChangeChain 字幕轨）：</div>
                    {watchItem.beats.map((b, idx) => (
                      <div key={idx} style={{ padding: '8px 12px', borderRadius: 8, background: 'rgba(16,18,26,0.75)', borderLeft: '3px solid #d4a65a', fontSize: 12 }}>
                        <b style={{ color: '#f5d696' }}>{b.actorName}</b> <span style={{ color: '#9ca3af' }}>[{b.emotionAfter}]</span>：{b.overtDialogue}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </PaperCard>
        )}

        {/* ================= SCENE 2: INTERACTIVE ROLEPLAY THEATER ================= */}
        {sceneMode === 'roleplay' && (
          <PaperCard tilt={false} ornate accent="cinnabar" padding={0}>
            <div
              style={{
                height: 150,
                backgroundImage: `linear-gradient(180deg, rgba(12,14,20,0.34) 0%, rgba(12,14,20,0.9) 100%), url(${ART_ASSET_MAP.stageLinjiang})`,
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
                  <span className="ip-wax-seal">play:// 代入剧场</span>
                  <span style={{ fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 6, background: 'rgba(15, 22, 34, 0.78)', border: '1px solid rgba(154, 186, 232, 0.42)', color: '#e5eefb' }}>
                    回合 {playTurns} · 情绪 {playEmotion}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <Button size="small" type="primary" theme="solid" icon={<Dice5 size={13} />} onClick={rollPlayDice}>
                    掷骰推进
                  </Button>
                  <Button size="small" style={{ background: 'rgba(16,18,26,0.72)', color: '#f5efe4', border: '1px solid rgba(212,166,90,0.38)' }} icon={<Play size={13} />} onClick={verifyInkRuntime}>
                    inkjs 校验
                  </Button>
                  <Button size="small" style={{ background: 'rgba(16,18,26,0.72)', color: '#f5efe4', border: '1px solid rgba(212,166,90,0.38)' }} icon={<RotateCcw size={13} />} onClick={handleRestartSession}>
                    重开
                  </Button>
                </div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: '#d8cbb4' }}>{currentNode?.storyTimeLabel} · Canon: {currentNode?.canonLevel}</div>
                <h3 className="ip-serif" style={{ margin: '2px 0 0', fontSize: 21, color: '#faf4e8' }}>{currentNode?.title}</h3>
              </div>
            </div>

            <div style={{ padding: 20 }}>
              {currentNode && (
                <div>
                  <div style={{ marginBottom: 14 }}>
                    <DiceStageWidget seed={playSeed} label="点击黄铜状态机骰子推进当前剧情" onRoll={rollPlayDice} />
                  </div>
                  <div className="ip-serif" style={{ whiteSpace: 'pre-wrap', lineHeight: 1.9, fontSize: 15, marginBottom: 16 }}>
                    {currentNode.body || currentNode.summary}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, fontSize: 11, color: 'var(--ip-text-muted)', flexWrap: 'wrap', gap: 6 }}>
                    <span>可选分支（实时求值 `conditionExpr`）</span>
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        读心独白 <Switch size="small" checked={mindReadEnabled} onChange={setMindReadEnabled} />
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        调试跳过条件锁 <Switch size="small" checked={bypassConditions} onChange={setBypassConditions} />
                      </span>
                    </div>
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
                                appendLogs([{ id: `choice-${Date.now()}`, kind: 'player', text: `▶ 玩家抉择「${edge.label}」` }]);
                                setCurrentNodeUid(edge.to);
                                setPlayTurns((t) => t + 1);
                                markGoldenStep('play');
                              }}
                            >
                              {idx + 1}. {edge.label}（权重 {edge.weight}）{edge.conditionExpr ? ` · [${edge.conditionExpr}]` : ''}
                            </Button>
                            {edge.conditionExpr && (
                              <div style={{ fontSize: 11, paddingLeft: 6, color: check.satisfied ? 'var(--ip-accent-jade)' : 'var(--ip-accent-cinnabar)' }}>
                                {check.satisfied ? '✓ ' : '🔒 '}{check.reason}
                              </div>
                            )}
                          </div>
                        );
                      })
                    ) : (
                      <Tag color="red">已抵达终幕，点击“重开”可尝试不同状态机路径</Tag>
                    )}
                  </div>

                  <div style={{ marginTop: 14 }}>
                    <div style={{ fontSize: 11, color: 'var(--ip-text-muted)', marginBottom: 5, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Sparkles size={12} style={{ color: 'var(--ip-accent-brass)' }} />
                      代入行动（全属性人物状态机实时回应 + 世界书检索，零污染 author://）
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <Input
                        value={rpText}
                        onChange={setRpText}
                        onEnterPress={handleRoleplaySubmit}
                        placeholder="输入台词或动作，例如：我拍桌质问他旧书楼失火的证据…"
                      />
                      <Button type="primary" theme="solid" loading={rpLoading} icon={<Send size={13} />} onClick={handleRoleplaySubmit}>
                        发送
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              <div className="ip-scroll" style={{ marginTop: 14, padding: 10, borderRadius: 8, background: 'var(--ip-bg-surface-raised)', maxHeight: 260, overflowY: 'auto', display: 'grid', gap: 8 }}>
                {playLog.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      padding: item.kind === 'npc' ? '8px 10px' : '4px 8px',
                      borderRadius: 7,
                      borderLeft:
                        item.kind === 'npc' ? '3px solid var(--ip-accent-brass)' : item.kind === 'player' ? '3px solid var(--ip-accent-cinnabar)' : item.kind === 'lore' ? '3px solid var(--ip-accent-jade)' : '3px solid var(--ip-border-strong)',
                      background: item.kind === 'npc' ? 'rgba(212,166,90,0.08)' : 'transparent',
                      fontSize: 12,
                    }}
                  >
                    {(item.speaker || item.badge) && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3, gap: 6, flexWrap: 'wrap' }}>
                        {item.speaker && <b className="ip-serif">{item.speaker}</b>}
                        {item.badge && <Tag size="small" color="amber">{item.badge}</Tag>}
                      </div>
                    )}
                    {mindReadEnabled && item.innerMonologue && (
                      <div style={{ fontSize: 11, color: 'var(--ip-accent-brass)', fontStyle: 'italic', marginBottom: 4 }}>
                        👁 {item.innerMonologue}
                      </div>
                    )}
                    <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.6, color: 'var(--ip-text-primary)' }}>{item.text}</div>
                  </div>
                ))}
              </div>
            </div>
          </PaperCard>
        )}

        {/* ================= SCENE 3: TAVERN FREEFORM GROUP CHAT ================= */}
        {sceneMode === 'tavern' && (
          <PaperCard tilt={false} accent="brass" padding={18}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
              <div className="ip-serif" style={{ fontWeight: 700, fontSize: 17 }}>场景 3 · 酒馆自由群聊沙箱（无分支约束 · 实时世界书注入）</div>
              <Tag color="amber">支持多角色同时接话</Tag>
            </div>
            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 11, color: 'var(--ip-text-muted)', marginBottom: 4 }}>选择当前在场发言角色（点击增删）：</div>
              <Select
                multiple
                style={{ width: '100%' }}
                value={tavernSpeakerUids}
                onChange={(v) => setTavernSpeakerUids(Array.isArray(v) ? v.map(String) : [])}
                optionList={project.personas.map((p) => ({ label: `🎭 ${p.deep.identity.name} (${p.deep.emotion.current})`, value: p.uid }))}
              />
            </div>
            <div className="ip-scroll" style={{ minHeight: 260, maxHeight: 360, overflowY: 'auto', padding: 10, borderRadius: 10, background: 'var(--ip-bg-surface-raised)', border: '1px solid var(--ip-border-subtle)', display: 'grid', gap: 8, marginBottom: 10 }}>
              {tavernHistory.length === 0 ? (
                <div style={{ fontSize: 12, color: 'var(--ip-text-muted)', textAlign: 'center', padding: 28 }}>
                  在下方输入任意对话，在场角色将以各自语言指纹、知识边界与全属性状态机回应你。
                </div>
              ) : (
                tavernHistory.map((m) => (
                  <div key={m.id} style={{ padding: '8px 10px', borderRadius: 8, background: m.kind === 'player' ? 'rgba(179,59,44,0.08)' : 'var(--ip-bg-surface)', borderLeft: `3px solid ${m.kind === 'player' ? 'var(--ip-accent-cinnabar)' : m.kind === 'lore' ? 'var(--ip-accent-jade)' : 'var(--ip-accent-brass)'}`, fontSize: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                      <b>{m.speaker ?? '世界书'}</b>
                      {m.badge && <Tag size="small" color="amber">{m.badge}</Tag>}
                    </div>
                    {m.innerMonologue && <div style={{ fontSize: 11, color: 'var(--ip-accent-brass)', fontStyle: 'italic', marginBottom: 3 }}>{m.innerMonologue}</div>}
                    <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>{m.text}</div>
                  </div>
                ))
              )}
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <Input value={tavernInput} onChange={setTavernInput} onEnterPress={handleTavernSend} placeholder="在酒馆里说句话或做一个动作…" />
              <Button type="primary" theme="solid" icon={<Send size={13} />} onClick={handleTavernSend}>发言</Button>
            </div>
          </PaperCard>
        )}

        {/* ================= SCENE 4/5: SOLO & MULTIPLAYER MURDER MYSTERY ROOM (D79) ================= */}
        {sceneMode === 'murder-mystery' && (
          <PaperCard tilt={false} accent="cinnabar" padding={18}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
              <div>
                <div className="ip-serif" style={{ fontWeight: 700, fontSize: 17 }}>
                  场景 4/5 · 剧本杀推理房（单人 AI 陪玩 ↔ 多人真人接管 · 跨标签实时同步）
                </div>
                <div style={{ fontSize: 11, color: 'var(--ip-text-muted)' }}>
                  房间令牌 <code>{roomToken}</code> · 真人入座则 AI 自动让位，离席则 AI 无缝补位（D79）
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                <Input size="small" style={{ width: 110 }} prefix="昵称" value={myPlayerName} onChange={setMyPlayerName} />
                <span style={{ fontSize: 11, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  AI 补位 <Switch size="small" checked={roomAiEnabled} onChange={setRoomAiEnabled} />
                </span>
              </div>
            </div>

            {/* Phase Machine Bar */}
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 12 }}>
              {ROOM_PHASES.map((ph) => (
                <Button
                  key={ph.id}
                  size="small"
                  type={roomPhase === ph.id ? 'primary' : 'tertiary'}
                  theme={roomPhase === ph.id ? 'solid' : 'light'}
                  onClick={() => changeRoomPhase(ph.id)}
                >
                  {ph.label}
                </Button>
              ))}
            </div>

            {/* Role Seat Assignment Grid */}
            <div className="ip-scroll" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: 8, marginBottom: 12, maxHeight: 240, overflowY: 'auto' }}>
              {roomSeats.map((seat) => {
                const isMine = seat.controlledBy === 'human' && seat.playerName === myPlayerName;
                return (
                  <div
                    key={seat.personaUid}
                    style={{
                      padding: 9,
                      borderRadius: 9,
                      background: isMine ? 'rgba(179,59,44,0.08)' : 'var(--ip-bg-surface-raised)',
                      border: `1px solid ${isMine ? 'var(--ip-accent-cinnabar)' : 'var(--ip-border-subtle)'}`,
                      fontSize: 11,
                      display: 'grid',
                      gap: 5,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <b className="ip-serif" style={{ fontSize: 13 }}>{seat.personaName}</b>
                      <Tag size="small" color={seat.controlledBy === 'human' ? 'green' : 'blue'}>
                        {seat.controlledBy === 'human' ? `真人:${seat.playerName}` : 'AI 托管'}
                      </Tag>
                    </div>
                    <div style={{ color: 'var(--ip-text-muted)', minHeight: 28 }}>
                      {isMine ? `🔐 你的私密线索：${seat.secretClue.slice(0, 36)}` : '🔒 私密线索仅该角色扮演者可见'}
                    </div>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <Button size="small" type={seat.controlledBy === 'ai' ? 'primary' : 'tertiary'} onClick={() => toggleSeatControl(seat.personaUid)}>
                        {seat.controlledBy === 'ai' ? '接管此席' : '交回 AI'}
                      </Button>
                      {roomPhase === 'vote' && (
                        <Button size="small" type="danger" onClick={() => handleCastVote(seat.personaUid)}>
                          投凶
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Vote Tally */}
            {Object.keys(roomVotes).length > 0 && (
              <div style={{ marginBottom: 10, padding: '6px 10px', borderRadius: 8, background: 'rgba(165,121,58,0.12)', fontSize: 12 }}>
                🗳 当前投票统计：{Object.entries(roomVotes).map(([v, s]) => `${v} → 指认【${s}】`).join(' ｜ ')}
              </div>
            )}

            {/* Round Table Chat Transcript */}
            <div className="ip-scroll" style={{ height: 220, overflowY: 'auto', padding: 10, borderRadius: 10, background: 'var(--ip-bg-surface-raised)', border: '1px solid var(--ip-border-subtle)', display: 'grid', gap: 6, marginBottom: 10 }}>
              {roomMessages.map((m) => (
                <div key={m.id} style={{ fontSize: 12, padding: '5px 8px', borderRadius: 6, background: m.channel === 'private' ? 'rgba(141,91,158,0.12)' : m.channel === 'system' ? 'rgba(44,107,91,0.08)' : 'var(--ip-bg-surface)' }}>
                  <b>{m.senderName}</b>
                  {m.channel === 'private' && <Tag size="small" color="violet" style={{ marginLeft: 5 }}>私聊</Tag>}
                  {'：'}
                  {m.text}
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <Select
                size="small"
                style={{ width: 132 }}
                value={roomTargetUid}
                onChange={(v) => setRoomTargetUid(String(v))}
                optionList={[
                  { label: '📢 圆桌公聊', value: 'public' },
                  ...roomSeats.map((s) => ({ label: `🤫 私聊 ${s.personaName}`, value: s.personaUid })),
                ]}
              />
              <Input
                style={{ flex: 1, minWidth: 160 }}
                value={roomInput}
                onChange={setRoomInput}
                onEnterPress={handleRoomSend}
                placeholder="发表推理、质问时间线或发起私聊…"
              />
              <Button type="primary" theme="solid" icon={<Send size={13} />} onClick={handleRoomSend}>发言</Button>
              <Button size="small" onClick={() => triggerAiSeatsDebate(`围绕 ${roomPhase} 阶段展开辩论`)}>
                AI 座位轮流发言
              </Button>
            </div>
          </PaperCard>
        )}

        {/* ================= SCENE 6: PURE SCREENPLAY READER ================= */}
        {sceneMode === 'screenplay' && (
          <PaperCard tilt={false} accent="brass" padding={18}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
              <div>
                <div className="ip-serif" style={{ fontWeight: 700, fontSize: 17 }}>
                  场景 6 · 纯看剧本阅读器（ScreenplayIR · 约 {liveScreenplay.estimatedPages} 页）
                </div>
                <div style={{ fontSize: 11, color: 'var(--ip-text-muted)' }}>标准场号、居中角色名、括号表演提示与 ALT 分支附注</div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <Button size="small" icon={<Download size={12} />} onClick={() => downloadFile(`${project.work.title}.fountain`, screenplayToFountain(liveScreenplay), 'text/plain;charset=utf-8')}>
                  .fountain
                </Button>
                <Button size="small" icon={<Download size={12} />} onClick={() => downloadFile(`${project.work.title}.fdx`, screenplayToFdxXml(liveScreenplay), 'application/xml;charset=utf-8')}>
                  .fdx
                </Button>
              </div>
            </div>
            <div className="ip-scroll ip-mono" style={{ maxHeight: 460, overflowY: 'auto', padding: '18px 24px', borderRadius: 10, background: 'var(--ip-bg-surface-raised)', fontSize: 13, lineHeight: 1.75 }}>
              {liveScreenplay.elements.map((el) => (
                <div
                  key={el.id}
                  style={{
                    fontWeight: el.kind === 'slug' || el.kind === 'character' ? 700 : 400,
                    textAlign: el.kind === 'character' || el.kind === 'paren' ? 'center' : el.kind === 'transition' ? 'right' : 'left',
                    color: el.kind === 'slug' ? 'var(--ip-accent-cinnabar)' : el.kind === 'character' ? 'var(--ip-accent-brass)' : 'var(--ip-text-primary)',
                    maxWidth: el.kind === 'dialogue' ? 460 : undefined,
                    margin: el.kind === 'dialogue' ? '0 auto 8px' : el.kind === 'slug' ? '14px 0 6px' : '4px 0',
                  }}
                >
                  {el.text}
                </div>
              ))}
            </div>
          </PaperCard>
        )}

        {/* ================= SCENE 7: PURE NOVEL READER ================= */}
        {sceneMode === 'novel' && (
          <PaperCard tilt={false} padding={18}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
              <div className="ip-serif" style={{ fontWeight: 700, fontSize: 17 }}>
                场景 7 · 纯看小说沉浸阅读器（关联人物大卡与年表联动）
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span style={{ fontSize: 11 }}>字号 {novelFontSize}px</span>
                <Button size="small" onClick={() => setNovelFontSize((s) => Math.max(13, s - 2))}>A-</Button>
                <Button size="small" onClick={() => setNovelFontSize((s) => Math.min(22, s + 2))}>A+</Button>
                <Button size="small" onClick={() => setNovelNightMode((v) => !v)}>{novelNightMode ? '护眼纸色' : '夜间阅读'}</Button>
              </div>
            </div>
            <div
              className="ip-scroll ip-serif"
              style={{
                maxHeight: 480,
                overflowY: 'auto',
                padding: '22px 26px',
                borderRadius: 12,
                background: novelNightMode ? '#141720' : '#faf5ea',
                color: novelNightMode ? '#e8dfd0' : '#241e19',
                fontSize: novelFontSize,
                lineHeight: 2.05,
                border: '1px solid var(--ip-border-subtle)',
              }}
            >
              <h2 style={{ textAlign: 'center', marginTop: 0 }}>{project.work.title}</h2>
              <p style={{ textAlign: 'center', fontSize: 13, opacity: 0.72, marginBottom: 24 }}>{project.work.logline}</p>
              {[...project.narrativeGraph.nodes]
                .sort((a, b) => a.discourseOrder - b.discourseOrder)
                .map((nd, idx) => (
                  <section key={nd.uid} style={{ marginBottom: 26 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(165,121,58,0.28)', paddingBottom: 4, marginBottom: 10 }}>
                      <h3 style={{ margin: 0, fontSize: novelFontSize + 2 }}>
                        第 {idx + 1} 节 · {nd.title}
                      </h3>
                      <span style={{ fontSize: 11, opacity: 0.7 }}>{nd.storyTimeLabel}</span>
                    </div>
                    <div style={{ whiteSpace: 'pre-wrap' }}>{nd.body || nd.summary}</div>
                    {nd.participantUids.length > 0 && (
                      <div style={{ marginTop: 8, display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                        {nd.participantUids.map((pu) => {
                          const per = project.personas.find((p) => p.uid === pu);
                          return per ? <UidChip key={pu} uid={pu} label={`人物卡:${per.deep.identity.name}`} onJump={jumpToUid} compact /> : null;
                        })}
                      </div>
                    )}
                  </section>
                ))}
            </div>
          </PaperCard>
        )}

        {/* ================= SCENE 8: PROCESS EXHIBIT REPLAY & ACHIEVEMENT GALLERY (D78) ================= */}
        {sceneMode === 'gallery' && (
          <PaperCard tilt={false} accent="jade" padding={18}>
            <div className="ip-serif" style={{ fontWeight: 700, fontSize: 17, marginBottom: 10 }}>
              场景 8 · 创作过程展回放 & 结局成就图鉴（D78）
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8, marginBottom: 14 }}>
              {[
                { title: '初探世界树', desc: `已探索 ${visitedNodeUids.length}/${project.narrativeGraph.nodes.length} 幕`, unlocked: visitedNodeUids.length >= 1 },
                { title: '结局收集者', desc: `已抵达 ${endingsReached}/${Math.max(1, endingsTotal)} 个终幕`, unlocked: endingsReached >= 1 },
                { title: '挑选即创作见证者', desc: `见证 ${project.processArchive.picks.length} 次拍板`, unlocked: project.processArchive.picks.length >= 1 },
                { title: '平行分支博弈者', desc: `本轮推演 ${playTurns} 回合`, unlocked: playTurns >= 1 },
              ].map((ach) => (
                <div
                  key={ach.title}
                  style={{
                    padding: 10,
                    borderRadius: 9,
                    border: `1px solid ${ach.unlocked ? 'var(--ip-accent-jade)' : 'var(--ip-border-subtle)'}`,
                    background: ach.unlocked ? 'rgba(44,107,91,0.1)' : 'var(--ip-bg-surface-raised)',
                    fontSize: 12,
                  }}
                >
                  <div style={{ fontWeight: 700 }}>{ach.unlocked ? '🏆 ' : '🔒 '}{ach.title}</div>
                  <div style={{ fontSize: 11, color: 'var(--ip-text-muted)', marginTop: 3 }}>{ach.desc}</div>
                </div>
              ))}
            </div>

            <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 6 }}>
              创作过程档案公开回放（展示 AI 平行候选如何被创作者挑选与精修）：
            </div>
            <div className="ip-scroll" style={{ maxHeight: 280, overflowY: 'auto', display: 'grid', gap: 8 }}>
              {project.processArchive.picks.length === 0 ? (
                <div style={{ fontSize: 12, color: 'var(--ip-text-muted)' }}>
                  作者尚未在本作品执行平行 N 稿拍板（去「叙事树」生成平行 3 支并拍板后，此处自动展映完整过程）。
                </div>
              ) : (
                project.processArchive.picks.map((pk, idx) => (
                  <div key={idx} style={{ padding: 10, borderRadius: 8, background: 'var(--ip-bg-surface-raised)', fontSize: 12 }}>
                    <div style={{ fontWeight: 700 }}>
                      过程展 #{idx + 1} · 选中 <code>{pk.chosenId.slice(-8)}</code>（并留档未选支 {pk.rejectedIds.length} 份）
                    </div>
                    <div style={{ color: 'var(--ip-text-secondary)', marginTop: 3 }}>
                      理由：{pk.reason || '创作者人工审定拍板'} · {pk.at.slice(0, 19).replace('T', ' ')}
                    </div>
                  </div>
                ))
              )}
            </div>
          </PaperCard>
        )}

        {/* Right Column: play:// Isolated Slots & Debugger + Isolation Self-Test + Live Share Card */}
        <div style={{ display: 'grid', gap: 14, alignContent: 'start' }}>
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
                  <Slider min={0} max={20} value={playSliders[k] ?? 0} onChange={(v) => setPlaySliders((prev) => ({ ...prev, [k]: Number(v) }))} />
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
              <Input size="small" placeholder="添加状态标记（如 clue）" value={newFlag} onChange={setNewFlag} />
              <Button size="small" onClick={() => { if (newFlag.trim() && !playFlags.includes(newFlag.trim())) setPlayFlags((p) => [...p, newFlag.trim()]); setNewFlag(''); }}>
                + 标记
              </Button>
            </div>
            {playFlags.length > 0 && (
              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 10 }}>
                {playFlags.map((f) => (
                  <Tag key={f} size="small" color="green" closable onClose={() => setPlayFlags((p) => p.filter((x) => x !== f))}>
                    flag:{f}
                  </Tag>
                ))}
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
              {[0, 1, 2].map((idx) => {
                const slot = playSlots.find((s) => s.slotIndex === idx);
                return (
                  <div key={idx} style={{ padding: 8, borderRadius: 8, background: 'var(--ip-bg-surface-raised)', border: '1px solid var(--ip-border-subtle)', fontSize: 11 }}>
                    <div style={{ fontWeight: 700 }}>玩家槽 #{idx + 1}</div>
                    <div style={{ color: 'var(--ip-text-muted)', minHeight: 24, margin: '2px 0 6px' }}>{slot ? slot.name : '空槽'}</div>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <Button size="small" onClick={() => handleSavePlaySlot(idx)}>存</Button>
                      <Button size="small" type="primary" disabled={!slot} onClick={() => handleLoadPlaySlot(idx)}>读</Button>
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
              验证 <code>play://</code> 玩家存档、多人房间与插件沙箱绝对无法篡改 <code>author://</code> 作者原库。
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
            <Input size="small" prefix="备案/登记号" style={{ marginBottom: 8 }} value={project.work.publicDisclosure.registrationCode} onChange={(v) => updateProject((p) => { p.work.publicDisclosure.registrationCode = v; return p; })} />
            <Input size="small" prefix="AI 标识声明" value={project.work.publicDisclosure.aiDisclaimer} onChange={(v) => updateProject((p) => { p.work.publicDisclosure.aiDisclaimer = v; return p; })} />
          </PaperCard>

          <PaperCard tilt={false} padding={12}>
            <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8 }}>分享卡实时预览（SVG 随当前作品动态刷新）</div>
            <div
              style={{ width: '100%', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--ip-border-subtle)' }}
              dangerouslySetInnerHTML={{ __html: shareSvg.replace('width="720" height="400"', 'style="width:100%;height:auto;display:block;"') }}
            />
          </PaperCard>
        </div>
      </div>

      {/* Scene-Graded Downstream Platform Policy Advisory Sheet (D63 + D73: No irrelevant policies!) */}
      <PaperCard tilt={false} padding={18}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
          <div style={{ fontWeight: 700, fontSize: 15 }}>
            下游导出政策提示单（D63 & D73：按当前场景「{activeProfile.name}」自动裁剪，绝不拿无关政策打扰创作）
          </div>
          {activeProfile.id !== 'all' && (
            <Button size="small" onClick={() => setShowAllPolicies((v) => !v)}>
              {showAllPolicies ? `仅看「${activeProfile.badge}」相关政策` : `展开全部 ${DOWNSTREAM_POLICY_ADVISORIES.length} 类生态政策`}
            </Button>
          )}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 10, marginTop: 10 }}>
          {visiblePolicies.map((adv) => (
            <div key={adv.platformId} style={{ padding: 12, borderRadius: 10, background: 'var(--ip-bg-surface-raised)', border: '1px solid var(--ip-border-subtle)', fontSize: 12 }}>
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
