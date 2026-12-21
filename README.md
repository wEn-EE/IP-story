# 创世新作（IP化）· 世界树互动叙事创作与运行平台

基于《[创世新作工程总纲 v3.1 定稿](./创世新作工程总纲v3.1定稿.md)》全量落地的本地优先（Web + PWA）互动叙事一站式平台。

## 核心架构（世界树 · 枝干叶 + 三缝法）

```
apps/
  web/                # 创作端 SPA（React 18 + Semi Design + 纸上造物视觉 + 伪 3D 纸页微动效）
  player/             # 单文件离线播放器（vite-plugin-singlefile -> apps/player/dist/index.html）
  desktop/            # Tauri 桌面端后置预留说明
packages/
  contracts/          # Zod Schema + TS 契约先行（18 份数据契约：UID/SzObject/Snapshot/Dice/CandidatePool/ProcessArchive/Token/Persona/Lore/Map/Narrative/Timeline/Assistant/Commerce/Community/Permission/Capsule/MCP）
  core/               # 最小自研内核与核心引擎（零 UI 依赖）：UID 注册与反链图、内容寻址与命名空间硬隔离(author:///play:///fork://)、DSH 三档能力缝沙箱、版本 DAG 历史树与 ≤2 步回滚、Token 双台账与峰谷熔断、XState 状态机骰子、零 Token AI 味扫描、§2 四引擎平行 N 稿管线、Intl.Segmenter 双通道拆解、助手调教与人才市场、商业五中心与点数账本、五维 DLC 挂载引擎
  adapters/           # 粘合缝（外部开源库隔离）：idb + jszip、MiniSearch + pinyin-pro、离线地图生成 + Azgaar JSON 桥 + elkjs(EPL-2.0 隔离)、inkjs + Fountain、SillyTavern Lorebook/PNG 卡互通、AI 网关/BYOK、DOMPurify + 下游政策提示单、单文件播放器与分享卡导出、社区/漏斗适配
  design-tokens/      # 纸上造物暖纸工作台 + 墨色舞台(#0e0f13 禁纯黑) + 5 个内置可热挂载 DLC/皮肤/操作/资源包
  ui/                 # Semi 壳组件：PaperCard 伪 3D 纸卡、UidChip 超链芯片、DualChannelInput 双通道输入器、CommandPalette 全局 ⌘K 面板、FocusStageModal 沉浸聚焦舞台
scripts/
  license-scan.mjs    # 许可证白名单 + GPL/AGPL/EE 拦截 + MPL/EPL 隔离登记 + GSAP 审查 + sbom.json & THIRD_PARTY.md 生成
  check-boundaries.mjs # 反 Frankenstein 架构边界检查
```

## 快速启动与验证

```powershell
# 1. 安装依赖
pnpm install

# 2. 启动创作端工作台（默认 http://127.0.0.1:5173）
pnpm dev

# 3. 启动独立播放器开发预览（默认 http://127.0.0.1:5174）
pnpm dev:player

# 4. 运行全量工程门禁（类型检查 + 单元测试/破坏性隔离/10步黄金路径 + 许可证/SBOM扫描 + 架构边界检查 + 双端构建）
pnpm verify:all
```

## P7 美术生产前停止点说明

- 程序全量能力与五维 DLC 矩阵（男频/女频 × 下沉/精品/通用 × 东方/西方 × 古代/现代/未来 × 本格/变格）挂载引擎已全部跑通；
- 所有皮肤、立绘、场景背景、地图图块与器物均已预留标准 `artSlots` 占位槽位，支持零代码改动热挂载自定义 PNG/WebP/SVG/Rive 资产；
- 遵循工程总纲 D31/D37，本阶段停在美术资产大规模生产之前。
