# DLC-02 都市棋局 · 隐藏套路卡暴露边界与防泄露规范

- **套路卡 ID**：`dlc02-trope-urban-gambit`
- **策略**：`four-modules-only-sealed-internals`
- **新手首次成品目标耗时**：≤ 18 分钟（全程免文档）

## 1. 唯一允许向前端 / 用户暴露的四模块入口

| 模块 | 展示名 | 选项数 | 说明 |
| --- | --- | ---: | --- |
| **定人** | 定人 · 谁在棋盘两侧落子 | 4 | 确定入局身份与双方体量落差 |
| **定场** | 定场 · 哪张牌桌决定胜负 | 4 | 选择具备时限与规则约束的现代商战场域 |
| **定局** | 定局 · 本局亮出什么真实筹码 | 4 | 锚定代价可见、经得起推敲的核心博弈招式 |
| **定钩** | 定钩 · 落子之后对手如何反扑 | 4 | 确保理性劲敌立刻给出下一拍硬核回应 |

## 2. 严禁暴露给终端用户的内部资产（红线 #6）

- 严禁在 UI、DOM、HTML、导出 JSON 或公开 API 中暴露 `internalRecipes` 配方原文、`internalWeight` 权重、`openingBeatTemplate` / `escalationBeatTemplate` / `twistBeatTemplate` / `hookBeatTemplate` 模板。
- 运行时必须经由 `getPublicTropeSelectorView()` 投影四模块选项，经由 `runHiddenTropeOneSentenceStudio()` 在闭包内部消费配方，仅返回成稿候选与可复现 `replaySeed`。
- 全部配方均声明原创底座，不包含任何受版权保护作品的具体诡计、角色关系或桥段。

## 3. 隐私优先可观测指标（默认关闭匿名聚合）

- **匿名聚合默认开启状态**：`false`（严禁默认上报）
- **本地可观测指标**：套路卡命中率、首次成品率、首个成品耗时、候选采纳率、改支率、分享率、导出成功率、次日/7日回访
