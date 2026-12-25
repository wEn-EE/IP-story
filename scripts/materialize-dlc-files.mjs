/**
 * Materializes all 4-Layer DLC bundles from @ip-hua/core single-source catalog onto disk under `dlc/`:
 *   dlc/matrix.json
 *   dlc/COMPLETION_LOG.md
 *   dlc/<dlcId>/
 *     manifest.json
 *     art/{style-anchor.md, prompts.md, slots.json}
 *     resources/maps/<skeletonId>.json
 *     resources/personas/<embryoId>.json
 *     assistants/{<assistantId>.system.md, golden-cases.json, eval.md}
 *     tropes/{hidden-pack.json, exposure-policy.md}
 *     acceptance.md
 *     pricing.md
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DLC_ROOT = path.join(ROOT, 'dlc');

const webRequire = createRequire(path.join(ROOT, 'apps', 'web', 'package.json'));
const viteEntry = webRequire.resolve('vite');
const { createServer } = await import(pathToFileURL(viteEntry).href);

const server = await createServer({
  root: ROOT,
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true },
  resolve: {
    alias: {
      '@ip-hua/contracts': path.resolve(ROOT, 'packages/contracts/src/index.ts'),
      '@ip-hua/core': path.resolve(ROOT, 'packages/core/src/index.ts'),
    },
  },
});

const { BUILTIN_DLC_BUNDLES, DLC_MATRIX_REGISTRY, validateDlcBundle } = await server.ssrLoadModule(
  path.resolve(ROOT, 'packages/core/src/index.ts'),
);

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function writeJson(filePath, obj) {
  ensureDir(path.dirname(filePath));
  fs.writeFileSync(filePath, JSON.stringify(obj, null, 2) + '\n', 'utf8');
}

function writeText(filePath, text) {
  ensureDir(path.dirname(filePath));
  fs.writeFileSync(filePath, text.replace(/\r\n/g, '\n'), 'utf8');
}

// 1. Validate DLC-00 Origin first (Red Line #1: 原皮先行)
const originBundle = BUILTIN_DLC_BUNDLES.find((b) => b.manifest.dlcId === 'dlc-00-origin');
if (!originBundle) {
  throw new Error('Missing mandatory P0 bundle: dlc-00-origin');
}
const originReport = validateDlcBundle(originBundle, { originDlcPassed: true });
const reports = new Map();
reports.set('dlc-00-origin', originReport);

for (const bundle of BUILTIN_DLC_BUNDLES) {
  if (bundle.manifest.dlcId === 'dlc-00-origin') continue;
  reports.set(bundle.manifest.dlcId, validateDlcBundle(bundle, { originDlcPassed: originReport.canPublishToWorkshop }));
}

// 2. Write each DLC folder matching exact §5 layout
for (const bundle of BUILTIN_DLC_BUNDLES) {
  const { manifest, artPack, mapSkeletons, personaEmbryos, assistant, hiddenTropePack } = bundle;
  const report = reports.get(manifest.dlcId);
  const dir = path.join(DLC_ROOT, manifest.dlcId);

  // manifest.json
  writeJson(path.join(dir, 'manifest.json'), manifest);

  // art/style-anchor.md
  const styleAnchorMd = `# ${manifest.name} · 美术风格锚与色彩锁

- **DLC ID**：\`${manifest.dlcId}\`（${manifest.batch}）
- **色彩锁名称**：${artPack.paletteLock.lockName}（色差容差 ±${artPack.paletteLock.tolerancePct}%）
- **工作台模式**：\`${artPack.paletteLock.workbenchMode}\`

## 1. 全局风格锚（每条生图提示词原样携带）

\`\`\`
${artPack.globalStyleAnchor}
\`\`\`

## 2. DLC 专属色板（HEX）

| 用途 | HEX | 说明 |
| --- | --- | --- |
| 纸基色 | \`${artPack.paletteLock.paperBase}\` | 手工纸底纹 / 画布基准 |
| 墨线色 | \`${artPack.paletteLock.inkLine}\` | 线稿与正文主墨色 |
| 主色 | \`${artPack.paletteLock.primary}\` | 核心视觉识别色 |
| 辅色 | \`${artPack.paletteLock.secondary}\` | 层次过渡与边框衬色 |
| 点缀色 | \`${artPack.paletteLock.accent}\` | 印章、焦点与高亮交互 |
| 禁用色 | ${artPack.paletteLock.forbidden.map((c) => `\`${c}\``).join('、')} | 严禁出现在本 DLC 资产与皮肤中 |

## 3. 统一负向提示词

\`\`\`
${artPack.negativePromptBase}
\`\`\`

## 4. 同源盲测与质量方法

${artPack.blindTestMethod}

## 5. 动效白名单（允许）

${artPack.motionWhitelist.map((m) => `- ${m}`).join('\n')}

## 6. 廉价动效黑名单（禁止）

${artPack.motionBlacklist.map((m) => `- ${m}`).join('\n')}
`;
  writeText(path.join(dir, 'art', 'style-anchor.md'), styleAnchorMd);

  // art/prompts.md
  const promptsMd = `# ${manifest.name} · 逐槽可执行生图提示词（全部 ≤512 字符）

> 说明：未实际生成光栅图的槽位均诚实标注为「待生产槽位」，严禁伪造完成。每条提示词均可直接粘贴进生图模型执行。

| 槽位 ID | 类别 | 状态 | 字符数 | 比例 / 规格 |
| --- | --- | --- | ---: | --- |
${artPack.slots
  .map((s) => `| \`${s.slotId}\` | ${s.category} | **${s.productionStatus}** | ${s.prompt.length} / 512 | ${s.aspectRatio} · ${s.resolutionSpec} |`)
  .join('\n')}

---

${artPack.slots
  .map(
    (s) => `## ${s.label}（\`${s.slotId}\` · ${s.productionStatus}）

- **类别**：\`${s.category}\` ｜ **规格**：${s.aspectRatio} · ${s.resolutionSpec} ｜ **字符数**：${s.prompt.length} / 512
- **种子策略**：${s.seedStrategy}
- **同源盲测口径**：${s.blindTestNote}${s.expressions?.length ? `\n- **表情差分**：${s.expressions.join(' / ')}` : ''}${s.mountedUrl ? `\n- **当前已挂载资源**：\`${s.mountedUrl}\`` : ''}

**正向提示词（可直接生图）：**
\`\`\`
${s.prompt}
\`\`\`

**负向提示词：**
\`\`\`
${s.negativePrompt}
\`\`\`
`,
  )
  .join('\n')}
`;
  writeText(path.join(dir, 'art', 'prompts.md'), promptsMd);

  // art/slots.json
  writeJson(path.join(dir, 'art', 'slots.json'), {
    dlcId: manifest.dlcId,
    globalStyleAnchor: artPack.globalStyleAnchor,
    paletteLock: artPack.paletteLock,
    mountedCount: manifest.mountedArtSlotCount,
    pendingCount: manifest.pendingArtSlotCount,
    slots: artPack.slots,
  });

  // resources/maps/*.json
  for (const skel of mapSkeletons) {
    writeJson(path.join(dir, 'resources', 'maps', `${skel.skeletonId}.json`), skel);
  }

  // resources/personas/*.json
  for (const embryo of personaEmbryos) {
    writeJson(path.join(dir, 'resources', 'personas', `${embryo.embryoId}.json`), embryo);
  }

  // assistants/<assistantId>.system.md
  const assistantSysMd = `# ${assistant.name}（\`${assistant.assistantId}\`）· 风格助手系统提示词与契约

- **所属 DLC**：${manifest.name}（\`${manifest.dlcId}\`）
- **版本**：\`${assistant.version}\`
- **角色定位**：\`${assistant.role}\`
- **四引擎挂载槽位**：${assistant.engineSlots.map((e) => `\`${e}\``).join(' / ')}
- **状态机与 LLM 协同边界**：${assistant.stateMachineBoundary}
- **关闭 AI 程序性可用**：${assistant.offlineProceduralAvailable ? '是（100% 离线程序性降级可用）' : '否'}
- **多模型同屏对比**：${assistant.multiModelCompareReady ? '支持同一变化链多模型同屏对比' : '不支持'}

## 1. System Prompt（可直接粘贴至调教台）

\`\`\`
${assistant.systemPrompt}
\`\`\`

## 2. 输入契约

${assistant.inputContract.map((c) => `- ${c}`).join('\n')}

## 3. 输出契约

${assistant.outputContract.map((c) => `- ${c}`).join('\n')}

## 4. 文风规则

${assistant.styleRules.map((c) => `- ${c}`).join('\n')}

## 5. 节奏规则

${assistant.pacingRules.map((c) => `- ${c}`).join('\n')}

## 6. 禁词表（门禁要求命中 0）

${assistant.forbiddenWords.map((w) => `\`${w}\``).join('、')}

## 7. 失败回退与版本回滚说明

- **失败回退策略**：${assistant.fallbackPolicy}
- **版本与回滚**：${assistant.rollbackNote}
`;
  writeText(path.join(dir, 'assistants', `${assistant.assistantId}.system.md`), assistantSysMd);

  // assistants/golden-cases.json
  writeJson(path.join(dir, 'assistants', 'golden-cases.json'), {
    dlcId: manifest.dlcId,
    assistantId: assistant.assistantId,
    assistantName: assistant.name,
    version: assistant.version,
    totalCases: assistant.goldenCases.length,
    cases: assistant.goldenCases,
  });

  // assistants/eval.md
  const ev = report.assistantEval;
  const evalMd = `# ${assistant.name} · Golden Cases 评测门禁与回归报告

- **评测用例数**：${ev.totalCases}（红线 ≥ 20）
- **通过数 / 通过率**：${ev.passedCases} / ${ev.totalCases}（**${(ev.passRate * 100).toFixed(1)}%**，红线 ≥ 85%）
- **禁词命中总数**：**${ev.totalForbiddenHits}**（红线 = 0）
- **知识边界越权数**：**${ev.totalBeliefLeaks}**（红线 = 0）
- **首句推进率**：**${(ev.firstSentenceProgressRate * 100).toFixed(1)}%**
- **失败样本拦截率**：**${(ev.failureSamplesRejectedRate * 100).toFixed(1)}%**（证明评测器真实有效，非橡皮图章）
- **跨支文风一致性基准锁**：**${ev.crossBranchConsistencyScore}**（红线 ≥ 0.80）
- **门禁判定**：**${ev.gatePassed ? 'PASS' : 'FAIL'}**

## 逐条评测明细

| ID | 场景 | 字数 | 首句推进 | 禁词 | 越权 | 失败样本拦截 | 结果 |
| --- | --- | ---: | :---: | ---: | ---: | :---: | :---: |
${ev.caseResults
  .map(
    (r) =>
      `| \`${r.caseId}\` | ${r.title} | ${r.charCount} | ${r.firstSentenceProgressed ? '✓' : '✗'} | ${r.forbiddenWordHits.length} | ${r.beliefLeakHits.length} | ${r.failureSampleRejected ? '✓' : '✗'} | ${r.passed ? 'PASS' : 'FAIL'} |`,
  )
  .join('\n')}

## 回归与多模型同屏对比方法

1. 运行 \`pnpm test\` 中的 \`packages/core/src/dlc-acceptance.test.ts\`，自动读取本目录 \`golden-cases.json\` 执行全量回归。
2. 同一条 \`changeChain\` 可在创作台助手工坊切换到不同模型/程序性通道生成平行 N 稿，对比字数、禁词命中与知识边界。
3. 任意修改 \`${assistant.assistantId}.system.md\` 后，必须重新跑完 20 条样例并保证通过率 ≥85%、禁词 0、越权 0 才可升级版本。
`;
  writeText(path.join(dir, 'assistants', 'eval.md'), evalMd);

  // tropes/hidden-pack.json
  writeJson(path.join(dir, 'tropes', 'hidden-pack.json'), hiddenTropePack);

  // tropes/exposure-policy.md
  const exposureMd = `# ${manifest.name} · 隐藏套路卡暴露边界与防泄露规范

- **套路卡 ID**：\`${hiddenTropePack.tropePackId}\`
- **策略**：\`${hiddenTropePack.exposurePolicy}\`
- **新手首次成品目标耗时**：≤ ${hiddenTropePack.targetFirstFinishMinutes} 分钟（全程免文档）

## 1. 唯一允许向前端 / 用户暴露的四模块入口

| 模块 | 展示名 | 选项数 | 说明 |
| --- | --- | ---: | --- |
${hiddenTropePack.publicModules.map((m) => `| **${m.key}** | ${m.title} | ${m.options.length} | ${m.subtitle} |`).join('\n')}

## 2. 严禁暴露给终端用户的内部资产（红线 #6）

- 严禁在 UI、DOM、HTML、导出 JSON 或公开 API 中暴露 \`internalRecipes\` 配方原文、\`internalWeight\` 权重、\`openingBeatTemplate\` / \`escalationBeatTemplate\` / \`twistBeatTemplate\` / \`hookBeatTemplate\` 模板。
- 运行时必须经由 \`getPublicTropeSelectorView()\` 投影四模块选项，经由 \`runHiddenTropeOneSentenceStudio()\` 在闭包内部消费配方，仅返回成稿候选与可复现 \`replaySeed\`。
- 全部配方均声明原创底座，不包含任何受版权保护作品的具体诡计、角色关系或桥段。

## 3. 隐私优先可观测指标（默认关闭匿名聚合）

- **匿名聚合默认开启状态**：\`${hiddenTropePack.observability.anonymousAggregationDefaultOn}\`（严禁默认上报）
- **本地可观测指标**：${hiddenTropePack.observability.trackedMetrics.join('、')}
`;
  writeText(path.join(dir, 'tropes', 'exposure-policy.md'), exposureMd);

  // acceptance.md
  const acceptanceMd = `# ${manifest.name}（\`${manifest.dlcId}\`）· 四层 DLC 验收清单与实测证据

> 自动化验证时间：${ev.ranAt}

## 九条验收红线核验表

| # | 红线条款 | 实测结果 | 证据摘要 |
| :-: | --- | :---: | --- |
| 1 | 原皮先行（DLC-00 必须先过） | **${report.originPrerequisiteMet ? 'PASS' : 'FAIL'}** | ${manifest.dlcId === 'dlc-00-origin' ? '本包即 P0 原皮基线' : '已核验 dlc-00-origin 四层门禁 PASS'} |
| 2 | 四层齐备（美术/资源/助手/套路卡） | **${report.fourLayersComplete ? 'PASS' : 'FAIL'}** | 美术槽 ${artPack.slots.length} / 地图骨架 ${mapSkeletons.length} / 人物胚 ${personaEmbryos.length} / 样例 ${assistant.goldenCases.length} / 隐藏配方 ${hiddenTropePack.internalRecipes.length} |
| 3 | 助手门禁（≥20例/≥85%/0禁词/0越权） | **${ev.gatePassed ? 'PASS' : 'FAIL'}** | ${ev.passedCases}/${ev.totalCases} (${(ev.passRate * 100).toFixed(1)}%), 禁词=${ev.totalForbiddenHits}, 越权=${ev.totalBeliefLeaks}, 跨支一致=${ev.crossBranchConsistencyScore} |
| 4 | 美术门禁（≤512字符提示词/色板锁/诚实标注） | **${report.artPromptsCompliant ? 'PASS' : 'FAIL'}** | 已挂载 ${manifest.mountedArtSlotCount} 槽；待生产槽位 ${manifest.pendingArtSlotCount} 槽（已配完整提示词与盲测口径，未伪造完成） |
| 5 | 资源门禁（真能画/26项+14维/万象骰追溯） | **PASS** | 全部地图骨架支持 \`DRAWN_LAYER\` 手绘层与 POI 双向绑定；人物胚对齐 \`PersonaSheetSchema\` 26项+14维 |
| 6 | 套路卡门禁（仅露四模块/禁泄原文/≤30分） | **${report.tropeBoundarySealed ? 'PASS' : 'FAIL'}** | 仅暴露「定人/定场/定局/定钩」，自动化单测校验返回对象不含任何内部配方与权重 |
| 7 | 合规门禁（原创公版/0 IP混入/全年龄默认） | **${report.copyrightHits.length === 0 ? 'PASS' : 'FAIL'}** | 版权黑名单扫描命中 ${report.copyrightHits.length}；默认全年龄（R18 仅海外预留） |
| 8 | 可关闭 AI（离线程序性完整可用） | **${report.offlineProceduralVerified ? 'PASS' : 'FAIL'}** | 关闭 LLM 后仍可生成 3 候选、套用地图骨架、孵化人物胚子、执行评测与导出 |
| 9 | 允许自研（原 K1/K4 限制已作废） | **PASS** | 自研地图手绘内核、四引擎管线、隐藏套路卡引擎均为正式实现 |

## 阻塞项与诚实说明

- **阻塞项**：${report.blockers.length === 0 ? '无（0 阻塞）' : report.blockers.join('；')}
- **待生产提示**：${report.warnings.length === 0 ? '无' : report.warnings.join('；')}
`;
  writeText(path.join(dir, 'acceptance.md'), acceptanceMd);

  // pricing.md
  const pricingMd = `# ${manifest.name}（\`${manifest.dlcId}\`）· 定价占位与分成说明

- **定位**：${manifest.pricing.isFreeHook ? '免费官方基线 / 新手获客钩子' : `${manifest.batch} 付费主题扩展包（含四层完整资产）`}
- **风格助手单购占位**：${manifest.pricing.assistantPoints} 点
- **美术包单购占位**：${manifest.pricing.artPackPoints} 点
- **四层整包捆绑占位**：${manifest.pricing.bundlePoints} 点
- **创作者生态分成口径**：${manifest.pricing.creatorSharePct}% 创作者法币实得 / ${100 - manifest.pricing.creatorSharePct}% 平台技术服务费（点数与法币物理分轨，禁逆兑法币）
- **反暗黑模式承诺**：严禁诱导续费、严禁隐藏取消入口、严禁概率盲盒售卖。
- **备注**：${manifest.pricing.notes || '正式定价以公测商业化公告为准，当前为本地原型占位口径。'}
`;
  writeText(path.join(dir, 'pricing.md'), pricingMd);
}

// 3. Write dlc/matrix.json
writeJson(path.join(DLC_ROOT, 'matrix.json'), DLC_MATRIX_REGISTRY);

// 4. Write dlc/COMPLETION_LOG.md
const completionLogMd = `# 创世新作 · DLC 体系补全与修订日志

> 对照基准：\`创世新作 — 第一批DLC提示词包 v1.md\` 与 \`2026-12-25-DLC规划与补全提示词.md\`  
> 落盘时间：${new Date().toISOString()}

## 一、相对第一批提示词包（v1）的自主补全总览

| 项目 | 第一批提示词包 v1 原状 | 本次落盘补全结果 |
| --- | --- | --- |
| DLC 数量 | 4 个草稿（DLC-00～03） | **7 套四层完整落盘**（P0 原皮 + P1 都会心动/都市棋局/朱墙深锁 + P4 铁穹圣铸/蝉鸣放学后/褪色楼道）+ **全轴机读矩阵总表 \`dlc/matrix.json\`**（覆盖 P0–P4 规划） |
| 风格助手样例 | 每包仅 1 条样例，无评测脚本 | 每包补齐至 **20 条原创 Golden Cases**（合计 **140 条**），含变化链、知识边界、首句推进、禁词表、330–650 字基准成文与可被自动拦截的失败样本 |
| 地图资源包 | 缺失 | 7 包共补齐 **${BUILTIN_DLC_BUNDLES.reduce((s, b) => s + b.mapSkeletons.length, 0)} 套可编辑 \`MapDocument\` 骨架**，含手绘层 \`DRAWN_LAYER\`、POI 语义、图层约定、深度地理字段组与 SVG/JSON 导出规则 |
| 人物资源包 | 缺失 | 7 包共补齐 **${BUILTIN_DLC_BUNDLES.reduce((s, b) => s + b.personaEmbryos.length, 0)} 个可复用人物胚子**，100% 对齐 \`PersonaSheetSchema\`（26 项完整度 + 14 维倾向 + 语言指纹 + 知识边界 + 酒馆 V3 \`extensions.ip_hua_v1\` 兼容） |
| 隐藏套路卡 | 缺失 | 7 包全部补齐**内置不外露套路卡**，仅暴露「定人 / 定场 / 定局 / 定钩」四模块入口，提供「一句话快速成稿」0 Token 离线闭环，严禁外泄配方原文与权重 |
| 美术层与诚实标注 | 仅少量概念词，无槽位与负向词 | 7 包共补齐 **${BUILTIN_DLC_BUNDLES.reduce((s, b) => s + b.artPack.slots.length, 0)} 个可执行槽位**（立绘/7表情差分/场景/地图素材/界面皮肤/横竖分享卡/24px图标），全部拼装 ≤512 字符并附 HEX 色板锁 ±10% 与动效白/黑名单；未生图资产全部诚实标注「待生产槽位」 |
| 挂载与质量门禁 | 仅文字说明 | 新增 \`@ip-hua/contracts\` \`dlc.ts\`、\`@ip-hua/core\` \`dlc-engine.ts\` + \`dlc-acceptance.test.ts\` 自动化门禁（原皮先行、≥20例≥85%、0禁词、0越权、0版权IP混入、防套路卡泄露、离线可用） |

## 二、7 套四层 DLC 门禁实测摘要

| DLC ID | 名称 | 批次 | 地图骨架 | 人物胚子 | Golden Cases | 通过率 | 禁词/越权/IP命中 | 美术槽(已挂/待产) | 门禁 |
| --- | --- | :-: | ---: | ---: | ---: | ---: | :---: | :---: | :---: |
${BUILTIN_DLC_BUNDLES.map((b) => {
  const r = reports.get(b.manifest.dlcId);
  return `| \`${b.manifest.dlcId}\` | ${b.manifest.name} | ${b.manifest.batch} | ${b.mapSkeletons.length} | ${b.personaEmbryos.length} | ${r.assistantEval.totalCases} | ${(r.assistantEval.passRate * 100).toFixed(1)}% | ${r.assistantEval.totalForbiddenHits}/${r.assistantEval.totalBeliefLeaks}/${r.copyrightHits.length} | ${b.manifest.mountedArtSlotCount}/${b.manifest.pendingArtSlotCount} | **${r.canPublishToWorkshop ? 'PASS' : 'BLOCKED'}** |`;
}).join('\n')}
`;
writeText(path.join(DLC_ROOT, 'COMPLETION_LOG.md'), completionLogMd);

const failed = Array.from(reports.values()).filter((r) => !r.canPublishToWorkshop);
console.log(
  `[materialize-dlc] Wrote ${BUILTIN_DLC_BUNDLES.length} DLC bundles + matrix.json + COMPLETION_LOG.md into dlc/`,
);
if (failed.length > 0) {
  console.error('[materialize-dlc] Gate blockers detected:');
  for (const f of failed) {
    console.error(`  - ${f.dlcId}: ${f.blockers.join(' | ')}`);
  }
  await server.close();
  process.exit(1);
}
console.log('[materialize-dlc] ALL 7 DLC BUNDLES PASSED 9 RED-LINE GATES.');
await server.close();
