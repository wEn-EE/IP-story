# DLC-03 朱墙深锁 · 隐藏套路卡暴露边界与防泄露规范

- **套路卡 ID**：`dlc03-trope-crimson-palace`
- **策略**：`four-modules-only-sealed-internals`
- **新手首次成品目标耗时**：≤ 19 分钟（全程免文档）

## 1. 唯一允许向前端 / 用户暴露的四模块入口

| 模块 | 展示名 | 选项数 | 说明 |
| --- | --- | ---: | --- |
| **定人** | 定人 · 谁在深宅礼法里执棋 | 4 | 确定主角与对手的尊卑名分及当前升降处境 |
| **定场** | 定场 · 哪一处朱墙高院定尊卑 | 4 | 锚定古代礼制、座次与耳目边界 |
| **定局** | 定局 · 这一幕如何完成局面反转 | 4 | 确保每支皆有清晰可指认的权力升降与凭据 |
| **定钩** | 定钩 · 留给下一回的朱墙暗涌 | 4 | 用微小赏罚或门外消息把宅斗推向更深朝局 |

## 2. 严禁暴露给终端用户的内部资产（红线 #6）

- 严禁在 UI、DOM、HTML、导出 JSON 或公开 API 中暴露 `internalRecipes` 配方原文、`internalWeight` 权重、`openingBeatTemplate` / `escalationBeatTemplate` / `twistBeatTemplate` / `hookBeatTemplate` 模板。
- 运行时必须经由 `getPublicTropeSelectorView()` 投影四模块选项，经由 `runHiddenTropeOneSentenceStudio()` 在闭包内部消费配方，仅返回成稿候选与可复现 `replaySeed`。
- 全部配方均声明原创底座，不包含任何受版权保护作品的具体诡计、角色关系或桥段。

## 3. 隐私优先可观测指标（默认关闭匿名聚合）

- **匿名聚合默认开启状态**：`false`（严禁默认上报）
- **本地可观测指标**：套路卡命中率、首次成品率、首个成品耗时、候选采纳率、改支率、分享率、导出成功率、次日/7日回访
