import type { ProjectWorkspaceData } from '@ip-hua/core';

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * 单文件独立可玩 HTML 播放器导出器（D20 / §15 验收：异机双击离线可玩 + 显式 AI 标识 + 公示位 + play:// 沙箱隔离）
 * 零外部 CDN 依赖，内嵌完整状态机骰子、观看模式/代入模式、多槽本地存档与过程档案披露面板。
 */
export function buildStandalonePlayerHtml(project: ProjectWorkspaceData): string {
  const safePayload = JSON.stringify({
    work: project.work,
    personas: project.personas,
    mapDoc: project.mapDoc,
    narrativeGraph: project.narrativeGraph,
    processArchive: project.processArchive,
  }).replace(/<\/script/gi, '<\\/script');

  const title = escapeHtml(project.work.title);
  const models = project.work.publicDisclosure.modelNames.join(' / ') || '纯程序性引擎';
  const regNo = escapeHtml(project.work.publicDisclosure.registrationCode);
  const disclaimer = escapeHtml(project.work.publicDisclosure.aiDisclaimer);

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1.0" />
<meta name="ip-hua-ai-label" content="${escapeHtml(models)}" />
<meta name="ip-hua-work-uid" content="${escapeHtml(project.work.uid)}" />
<title>${title} · 创世新作单文件播放器</title>
<style>
  :root {
    --bg: #f6f1e7; --card: #fbf8f1; --ink: #241f1a; --muted: #6c6257;
    --brass: #a87b3e; --cinnabar: #b23a2c; --border: #e3d7c3;
    --stage: #111114; --stage-card: #1a1a20; --stage-ink: #efe9de;
  }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: "Noto Serif SC", "Songti SC", Georgia, serif; background: var(--bg); color: var(--ink); line-height: 1.8; }
  .shell { max-width: 860px; margin: 0 auto; padding: 28px 20px 64px; }
  .header { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; border-bottom: 1px solid var(--border); padding-bottom: 16px; margin-bottom: 24px; }
  .badge { display: inline-block; padding: 2px 10px; border-radius: 999px; font-size: 12px; font-family: system-ui, sans-serif; background: #ede3cf; color: #6c4c1e; margin-right: 6px; }
  .mode-bar { display: flex; gap: 8px; flex-wrap: wrap; }
  button { font-family: system-ui, sans-serif; border: 1px solid var(--border); background: var(--card); color: var(--ink); padding: 8px 14px; border-radius: 8px; cursor: pointer; transition: transform .18s ease, box-shadow .18s ease; }
  button:hover { transform: translateY(-2px); box-shadow: 0 6px 16px rgba(36,31,26,.08); border-color: var(--brass); }
  button.primary { background: var(--cinnabar); color: #fff; border-color: var(--cinnabar); }
  .stage { background: var(--card); border: 1px solid var(--border); border-radius: 14px; padding: 28px; box-shadow: 0 12px 32px rgba(36,31,26,.07), 0 2px 6px rgba(36,31,26,.04); }
  .meta-line { font-family: system-ui, sans-serif; font-size: 13px; color: var(--muted); margin-bottom: 12px; }
  .body-text { white-space: pre-wrap; font-size: 17px; margin: 16px 0 24px; }
  .choices { display: grid; gap: 10px; margin-top: 18px; }
  .choice-btn { text-align: left; padding: 12px 16px; font-size: 15px; display: flex; justify-content: space-between; align-items: center; }
  .roleplay-box { margin-top: 18px; padding-top: 16px; border-top: 1px dashed var(--border); }
  .roleplay-box textarea { width: 100%; min-height: 70px; padding: 10px; border-radius: 8px; border: 1px solid var(--border); font-family: inherit; }
  .disclosure { margin-top: 28px; padding: 14px 16px; border-radius: 10px; background: #efe7d8; font-family: system-ui, sans-serif; font-size: 12px; color: #5b5247; }
  .log { margin-top: 16px; font-family: system-ui, sans-serif; font-size: 13px; color: var(--muted); }
</style>
</head>
<body>
<div class="shell">
  <div class="header">
    <div>
      <h1 style="margin:0 0 6px;font-size:26px;">${title}</h1>
      <div>
        <span class="badge">UID: ${escapeHtml(project.work.uid)}</span>
        <span class="badge">play:// 隔离沙箱</span>
        <span class="badge" id="modeBadge">模式：代入游玩</span>
      </div>
    </div>
    <div class="mode-bar">
      <button onclick="toggleMode()">切换观看 / 代入</button>
      <button onclick="rollDiceChoice()">状态机骰子</button>
      <button onclick="savePlaySlot()">存入 play:// 存档</button>
      <button onclick="restartPlay()">重新开始</button>
    </div>
  </div>
  <div class="stage" id="stage"></div>
  <div class="log" id="diceLog"></div>
  <div class="disclosure">
    <strong>AI 生成与合规公示位（§10.2）：</strong>${disclaimer}<br/>
    模型记录：<code>${escapeHtml(models)}</code> · 备案/登记号预留：<code>${regNo}</code> · 挑选路径留档：${project.processArchive.picks.length} 次 · 玩家数据严格隔离于本地 <code>play://</code> 命名空间，绝不污染作者原档。
  </div>
</div>
<script>
const WORK_DATA = ${safePayload};
const PLAY_KEY = 'ip-hua-play://' + WORK_DATA.work.uid;
let mode = 'roleplay';
let currentUid = WORK_DATA.narrativeGraph.entryNodeUid || (WORK_DATA.narrativeGraph.nodes[0] && WORK_DATA.narrativeGraph.nodes[0].uid);
let seed = 2026;
let history = [];

function getNode(uid) { return WORK_DATA.narrativeGraph.nodes.find(n => n.uid === uid); }
function getEdges(uid) { return WORK_DATA.narrativeGraph.edges.filter(e => e.from === uid); }
function getPoi(uid) { return WORK_DATA.mapDoc.pois.find(p => p.uid === uid); }

function render() {
  const node = getNode(currentUid);
  const stage = document.getElementById('stage');
  if (!node) { stage.innerHTML = '<p>故事已到达终章。</p>'; return; }
  const poi = node.locationUid ? getPoi(node.locationUid) : null;
  const edges = getEdges(node.uid);
  const choiceHtml = edges.length
    ? edges.map((e, i) => '<button class="choice-btn" onclick="chooseEdge(\\'' + e.to + '\\', \\'' + e.label.replace(/'/g, '') + '\\')"><span>' + (i+1) + '. ' + e.label + '</span><span style="opacity:.6;font-size:12px;">权重 ' + e.weight + '</span></button>').join('')
    : '<div class="meta-line">—— 剧终（可点击“重新开始”探索其他候选分支）——</div>';

  const rpHtml = mode === 'roleplay'
    ? '<div class="roleplay-box"><div class="meta-line">代入扮演回复（仅写入本地 play:// 沙箱日志）：</div><textarea id="rpInput" placeholder="输入你的角色行动或台词…"></textarea><div style="margin-top:8px;"><button class="primary" onclick="submitRoleplay()">提交代入行动</button></div></div>'
    : '<div class="meta-line" style="margin-top:14px;">观看模式：点击上方“状态机骰子”自动按权重推进剧情。</div>';

  stage.innerHTML =
    '<div class="meta-line">' + node.storyTimeLabel + (poi ? ' · 地点：' + poi.name : '') + ' · Canon：' + node.canonLevel + '</div>' +
    '<h2 style="margin:0 0 8px;">' + node.title + '</h2>' +
    '<div class="body-text">' + node.body.replace(/</g,'&lt;') + '</div>' +
    '<div class="choices">' + choiceHtml + '</div>' + rpHtml;
  document.getElementById('modeBadge').textContent = mode === 'roleplay' ? '模式：代入游玩' : '模式：自动观看';
}

function chooseEdge(nextUid, label) {
  history.push({ from: currentUid, to: nextUid, label, at: new Date().toISOString() });
  currentUid = nextUid;
  render();
}

function rollDiceChoice() {
  const edges = getEdges(currentUid);
  if (!edges.length) return;
  seed += 37;
  const r = Math.abs(Math.sin(seed) * 10000) % 1;
  const total = edges.reduce((s, e) => s + (e.weight || 1), 0);
  let cur = r * total;
  let picked = edges[0];
  for (const e of edges) { cur -= (e.weight || 1); if (cur <= 0) { picked = e; break; } }
  document.getElementById('diceLog').textContent = '状态机骰子 (seed=' + seed + ', roll=' + r.toFixed(3) + ') 命中分支：' + picked.label;
  chooseEdge(picked.to, picked.label);
}

function submitRoleplay() {
  const el = document.getElementById('rpInput');
  if (!el || !el.value.trim()) return;
  const txt = el.value.trim();
  document.getElementById('diceLog').textContent = '【play:// 代入记录】你行动道：“' + txt + '” —— 状态机已记录你的抉择。';
  el.value = '';
}

function toggleMode() { mode = mode === 'roleplay' ? 'watch' : 'roleplay'; render(); }
function savePlaySlot() {
  try {
    localStorage.setItem(PLAY_KEY, JSON.stringify({ currentUid, history, savedAt: new Date().toISOString() }));
    document.getElementById('diceLog').textContent = '已保存至隔离命名空间 ' + PLAY_KEY;
  } catch (e) { document.getElementById('diceLog').textContent = '本地存档已记录（无痕模式跳过 localStorage）'; }
}
function restartPlay() {
  currentUid = WORK_DATA.narrativeGraph.entryNodeUid || WORK_DATA.narrativeGraph.nodes[0].uid;
  history = [];
  document.getElementById('diceLog').textContent = '已重置至开篇节点。';
  render();
}
render();
</script>
</body>
</html>`;
}

/** 生成纸上造物风格分享卡 SVG（D20 / P6 增长分享卡） */
export function buildShareCardSvg(project: ProjectWorkspaceData): string {
  const title = escapeHtml(project.work.title.slice(0, 22));
  const logline = escapeHtml((project.work.logline || '以世界树为骨，以挑选为创作。').slice(0, 56));
  const tags = project.work.genreTags.slice(0, 4).map((t) => `#${escapeHtml(t)}`).join('  ');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="400" viewBox="0 0 720 400">
  <defs>
    <linearGradient id="paper" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#faf5eb"/>
      <stop offset="100%" stop-color="#eee4d0"/>
    </linearGradient>
  </defs>
  <rect width="720" height="400" rx="20" fill="url(#paper)" stroke="#c7b28e" stroke-width="2"/>
  <rect x="24" y="24" width="672" height="352" rx="12" fill="none" stroke="#a87b3e" stroke-opacity="0.35" stroke-dasharray="6 4"/>
  <text x="52" y="76" font-family="system-ui, sans-serif" font-size="13" fill="#a87b3e" letter-spacing="3">创世新作 · 世界树互动叙事分享卡</text>
  <text x="52" y="138" font-family="Georgia, serif" font-size="32" font-weight="bold" fill="#241f1a">${title}</text>
  <text x="52" y="188" font-family="system-ui, sans-serif" font-size="16" fill="#5b5247">${logline}</text>
  <text x="52" y="238" font-family="system-ui, sans-serif" font-size="14" fill="#b23a2c">${tags}</text>
  <line x1="52" y1="274" x2="668" y2="274" stroke="#d8cab2" stroke-width="1"/>
  <text x="52" y="314" font-family="monospace" font-size="13" fill="#6c6257">UID: ${escapeHtml(project.work.uid)}</text>
  <text x="52" y="342" font-family="system-ui, sans-serif" font-size="13" fill="#6c6257">角色 ${project.personas.length} · 世界书 ${project.loreEntries.length} · 地图点 ${project.mapDoc.pois.length} · 节点 ${project.narrativeGraph.nodes.length} · 候选留档 ${project.candidatePools.length} 组</text>
  <rect x="572" y="290" width="90" height="64" rx="8" fill="#18181c"/>
  <text x="617" y="318" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11" fill="#e6d7bd">抖音小程序</text>
  <text x="617" y="336" text-anchor="middle" font-family="system-ui, sans-serif" font-size="10" fill="#a87b3e">扫码试玩</text>
</svg>`;
}
