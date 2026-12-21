import React, { useMemo, useState } from 'react';
import ReactDOM from 'react-dom/client';
import { Dice5, Eye, RotateCcw, Save, ShieldCheck, UserCheck } from 'lucide-react';
import { plantWorldTree, rollStateMachineDice, type ProjectWorkspaceData } from '@ip-hua/core';
import { PAPER_CRAFT_DEFAULT } from '@ip-hua/design-tokens';

declare global {
  interface Window {
    __IP_HUA_WORK__?: ProjectWorkspaceData;
  }
}

const PlayerApp: React.FC = () => {
  const project = useMemo(
    () => window.__IP_HUA_WORK__ ?? plantWorldTree({ templateId: 'tpl-female-modern-orthodox' }),
    [],
  );

  const [mode, setMode] = useState<'roleplay' | 'watch'>('roleplay');
  const [currentNodeUid, setCurrentNodeUid] = useState(
    project.narrativeGraph.entryNodeUid ?? project.narrativeGraph.nodes[0]?.uid,
  );
  const [seed, setSeed] = useState(2026);
  const [roleplayInput, setRoleplayInput] = useState('');
  const [logs, setLogs] = useState<string[]>(['已启动 play:// 独立沙箱，绝不回写 author:// 作者原库。']);

  const currentNode = project.narrativeGraph.nodes.find((n) => n.uid === currentNodeUid);
  const outEdges = project.narrativeGraph.edges.filter((e) => e.from === currentNodeUid);
  const currentPoi = project.mapDoc.pois.find((p) => p.uid === currentNode?.locationUid);

  const choose = (targetUid: typeof currentNodeUid, label: string) => {
    setLogs((prev) => [`▶ 选择分支「${label}」`, ...prev.slice(0, 12)]);
    setCurrentNodeUid(targetUid);
  };

  const rollDice = () => {
    if (!currentNode || outEdges.length === 0) return;
    const nextSeed = seed + 41;
    setSeed(nextSeed);
    const ev = rollStateMachineDice({
      nodeUid: currentNode.uid,
      stateObject: { currentNodeUid, mode, logsCount: logs.length },
      candidates: outEdges.map((e) => ({ id: e.to, label: e.label, weight: e.weight })),
      seed: nextSeed,
    });
    const pickedEdge = outEdges.find((e) => e.to === ev.chosenId) ?? outEdges[0];
    setLogs((prev) => [
      `🎲 状态机骰子 (seed=${ev.seed}, roll=${ev.rollValue.toFixed(3)}) → 命中「${pickedEdge.label}」`,
      ...prev.slice(0, 12),
    ]);
    setCurrentNodeUid(pickedEdge.to);
  };

  const saveToPlayNamespace = () => {
    const key = `play://${project.work.uid}/slot-1`;
    try {
      localStorage.setItem(key, JSON.stringify({ currentNodeUid, seed, savedAt: new Date().toISOString() }));
    } catch {
      // ignore private mode
    }
    setLogs((prev) => [`💾 已归档至隔离沙箱 ${key}`, ...prev.slice(0, 12)]);
  };

  const submitRoleplay = () => {
    if (!roleplayInput.trim()) return;
    setLogs((prev) => [`🎭 代入行动：「${roleplayInput.trim()}」（已记录到 play:// 会话流）`, ...prev.slice(0, 12)]);
    setRoleplayInput('');
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: PAPER_CRAFT_DEFAULT.bgCanvas,
        color: PAPER_CRAFT_DEFAULT.textPrimary,
        fontFamily: PAPER_CRAFT_DEFAULT.fontSerif,
        padding: '28px 18px 56px',
      }}
    >
      <div style={{ maxWidth: 820, margin: '0 auto' }}>
        <header
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: 12,
            borderBottom: `1px solid ${PAPER_CRAFT_DEFAULT.borderSubtle}`,
            paddingBottom: 16,
            marginBottom: 22,
          }}
        >
          <div>
            <div style={{ fontFamily: PAPER_CRAFT_DEFAULT.fontSans, fontSize: 12, color: PAPER_CRAFT_DEFAULT.accentBrass }}>
              创世新作 · 单文件离线播放器 · UID: {project.work.uid}
            </div>
            <h1 style={{ margin: '4px 0 0', fontSize: 26 }}>{project.work.title}</h1>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', fontFamily: PAPER_CRAFT_DEFAULT.fontSans }}>
            <button onClick={() => setMode((m) => (m === 'roleplay' ? 'watch' : 'roleplay'))} style={btnStyle}>
              {mode === 'roleplay' ? <UserCheck size={14} /> : <Eye size={14} />}
              {mode === 'roleplay' ? '代入模式' : '观看模式'}
            </button>
            <button onClick={rollDice} style={btnStyle}>
              <Dice5 size={14} /> 状态机骰子
            </button>
            <button onClick={saveToPlayNamespace} style={btnStyle}>
              <Save size={14} /> play:// 存档
            </button>
            <button
              onClick={() => setCurrentNodeUid(project.narrativeGraph.entryNodeUid ?? project.narrativeGraph.nodes[0]?.uid)}
              style={btnStyle}
            >
              <RotateCcw size={14} /> 重开
            </button>
          </div>
        </header>

        <main
          style={{
            background: PAPER_CRAFT_DEFAULT.bgSurface,
            border: `1px solid ${PAPER_CRAFT_DEFAULT.borderSubtle}`,
            borderRadius: 14,
            padding: 28,
            boxShadow: PAPER_CRAFT_DEFAULT.shadowCard,
          }}
        >
          {currentNode ? (
            <>
              <div style={{ fontFamily: PAPER_CRAFT_DEFAULT.fontSans, fontSize: 12, color: PAPER_CRAFT_DEFAULT.textMuted }}>
                {currentNode.storyTimeLabel}
                {currentPoi ? ` · 地点：${currentPoi.name}` : ''} · Canon：{currentNode.canonLevel}
              </div>
              <h2 style={{ margin: '6px 0 14px', fontSize: 22 }}>{currentNode.title}</h2>
              <div style={{ whiteSpace: 'pre-wrap', fontSize: 17, lineHeight: 1.95 }}>{currentNode.body}</div>

              <div style={{ display: 'grid', gap: 10, marginTop: 22 }}>
                {outEdges.length > 0 ? (
                  outEdges.map((edge, i) => (
                    <button
                      key={edge.uid}
                      onClick={() => choose(edge.to, edge.label)}
                      style={{
                        ...btnStyle,
                        justifyContent: 'space-between',
                        padding: '12px 16px',
                        fontSize: 15,
                        background: PAPER_CRAFT_DEFAULT.bgSurfaceRaised,
                      }}
                    >
                      <span>
                        {i + 1}. {edge.label}
                      </span>
                      <span style={{ fontSize: 12, color: PAPER_CRAFT_DEFAULT.textMuted }}>权重 {edge.weight}</span>
                    </button>
                  ))
                ) : (
                  <div style={{ fontFamily: PAPER_CRAFT_DEFAULT.fontSans, fontSize: 13, color: PAPER_CRAFT_DEFAULT.accentCinnabar }}>
                    —— 已到达终幕，可点击右上角“重开”尝试不同状态机分支 ——
                  </div>
                )}
              </div>

              {mode === 'roleplay' && (
                <div style={{ marginTop: 20, paddingTop: 16, borderTop: `1px dashed ${PAPER_CRAFT_DEFAULT.borderSubtle}` }}>
                  <textarea
                    value={roleplayInput}
                    onChange={(e) => setRoleplayInput(e.target.value)}
                    placeholder="以主角视角输入你的自由行动或台词（仅写入本地 play:// 沙箱）…"
                    style={{
                      width: '100%',
                      minHeight: 72,
                      padding: 10,
                      borderRadius: 8,
                      border: `1px solid ${PAPER_CRAFT_DEFAULT.borderSubtle}`,
                      fontFamily: 'inherit',
                      fontSize: 14,
                    }}
                  />
                  <button
                    onClick={submitRoleplay}
                    style={{
                      ...btnStyle,
                      marginTop: 8,
                      background: PAPER_CRAFT_DEFAULT.accentCinnabar,
                      color: '#fff',
                      borderColor: PAPER_CRAFT_DEFAULT.accentCinnabar,
                    }}
                  >
                    提交代入行动
                  </button>
                </div>
              )}
            </>
          ) : (
            <p>未找到节点</p>
          )}
        </main>

        <section
          style={{
            marginTop: 18,
            padding: 14,
            borderRadius: 10,
            background: '#efe7d8',
            fontFamily: PAPER_CRAFT_DEFAULT.fontSans,
            fontSize: 12,
            color: PAPER_CRAFT_DEFAULT.textSecondary,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, marginBottom: 6 }}>
            <ShieldCheck size={14} style={{ color: PAPER_CRAFT_DEFAULT.accentJade }} />
            AI 生成标识与合规公示位（§10.2）
          </div>
          <div>{project.work.publicDisclosure.aiDisclaimer}</div>
          <div style={{ marginTop: 4 }}>
            使用模型：{project.work.publicDisclosure.modelNames.join(' / ') || '纯程序性引擎'} · 备案/登记预留：
            <code>{project.work.publicDisclosure.registrationCode}</code>
          </div>
          <div style={{ marginTop: 8, borderTop: '1px solid rgba(0,0,0,0.08)', paddingTop: 8 }}>
            {logs.slice(0, 4).map((l, i) => (
              <div key={i}>{l}</div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

const btnStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  padding: '7px 12px',
  borderRadius: 8,
  border: `1px solid ${PAPER_CRAFT_DEFAULT.borderStrong}`,
  background: PAPER_CRAFT_DEFAULT.bgSurface,
  color: PAPER_CRAFT_DEFAULT.textPrimary,
  cursor: 'pointer',
  fontFamily: PAPER_CRAFT_DEFAULT.fontSans,
  fontSize: 13,
};

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <PlayerApp />
  </React.StrictMode>,
);
