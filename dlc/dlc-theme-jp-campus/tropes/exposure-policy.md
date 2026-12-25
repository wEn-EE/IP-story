# 蝉鸣放学后 · 隐藏套路卡暴露边界与防泄露规范

- **套路卡 ID**：`trope-jp-campus`
- **策略**：`four-modules-only-sealed-internals`
- **新手首次成品目标耗时**：≤ 20 分钟（全程免文档）

## 1. 唯一允许向前端 / 用户暴露的四模块入口

| 模块 | 展示名 | 选项数 | 说明 |
| --- | --- | ---: | --- |
| **定人** | 选定校园视角 | 4 | 明确社团身份、职责边界与彼此的距离感 |
| **定场** | 锚定季节场景 | 4 | 挑选光影、声音与空间气味鲜明的校园坐标 |
| **定局** | 锁定日常谜面 | 4 | 用微小真实的生活反常牵出人际边界与温柔真相 |
| **定钩** | 埋下清朗余钩 | 4 | 在章节尾声留下一份可继续追查或赴约的轻量牵引 |

## 2. 严禁暴露给终端用户的内部资产（红线 #6）

- 严禁在 UI、DOM、HTML、导出 JSON 或公开 API 中暴露 `internalRecipes` 配方原文、`internalWeight` 权重、`openingBeatTemplate` / `escalationBeatTemplate` / `twistBeatTemplate` / `hookBeatTemplate` 模板。
- 运行时必须经由 `getPublicTropeSelectorView()` 投影四模块选项，经由 `runHiddenTropeOneSentenceStudio()` 在闭包内部消费配方，仅返回成稿候选与可复现 `replaySeed`。
- 全部配方均声明原创底座，不包含任何受版权保护作品的具体诡计、角色关系或桥段。

## 3. 隐私优先可观测指标（默认关闭匿名聚合）

- **匿名聚合默认开启状态**：`false`（严禁默认上报）
- **本地可观测指标**：trope_hit_rate、first_playable_completion_rate、minutes_to_first_finish、candidate_adoption_rate、branch_revision_rate、export_success_rate
