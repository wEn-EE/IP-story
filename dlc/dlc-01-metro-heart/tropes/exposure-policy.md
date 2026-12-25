# DLC-01 都会心动 · 隐藏套路卡暴露边界与防泄露规范

- **套路卡 ID**：`dlc01-trope-metro-heart`
- **策略**：`four-modules-only-sealed-internals`
- **新手首次成品目标耗时**：≤ 16 分钟（全程免文档）

## 1. 唯一允许向前端 / 用户暴露的四模块入口

| 模块 | 展示名 | 选项数 | 说明 |
| --- | --- | ---: | --- |
| **定人** | 定人 · 哪一对清醒大人开始交锋 | 4 | 确定关系起点与双方主动权分布 |
| **定场** | 定场 · 情绪最容易显影的都市切片 | 4 | 挑选具备物理距离张力的现代日常空间 |
| **定局** | 定局 · 这一幕用什么推近半步 | 4 | 锚定具体事件与物件，绝不空洞撒糖 |
| **定钩** | 定钩 · 留给下一幕的心动余韵 | 4 | 自然引导出下一轮约见或回复选择 |

## 2. 严禁暴露给终端用户的内部资产（红线 #6）

- 严禁在 UI、DOM、HTML、导出 JSON 或公开 API 中暴露 `internalRecipes` 配方原文、`internalWeight` 权重、`openingBeatTemplate` / `escalationBeatTemplate` / `twistBeatTemplate` / `hookBeatTemplate` 模板。
- 运行时必须经由 `getPublicTropeSelectorView()` 投影四模块选项，经由 `runHiddenTropeOneSentenceStudio()` 在闭包内部消费配方，仅返回成稿候选与可复现 `replaySeed`。
- 全部配方均声明原创底座，不包含任何受版权保护作品的具体诡计、角色关系或桥段。

## 3. 隐私优先可观测指标（默认关闭匿名聚合）

- **匿名聚合默认开启状态**：`false`（严禁默认上报）
- **本地可观测指标**：套路卡命中率、首次成品率、首个成品耗时、候选采纳率、改支率、分享率、导出成功率、次日/7日回访
