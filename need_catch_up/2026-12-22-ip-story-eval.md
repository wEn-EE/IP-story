# IP-story（创世新作）实测评估报告 · 2026-12-22

考题：检查并运行 GitHub 拉取的 ip-story（https://github.com/wEn-EE/IP-story ，commit 2bc887f），导入《西游记》前 21 回，按项目实际流程跑完整闭环，并对照"世界树"产品定位全面评估缺陷与成果。
方法：环境门禁 → 浏览器 UI 逐步实测（内置浏览器截图取证）→ 引擎级全量 21 回闭环测试（vitest，项目真实管线函数）→ 缺陷修复 → 回归与全量门禁复跑。
证据层级标注：①源码核查 ②局部实测 ③集成验证 ④待验证。

---

## 0. 一页结论

- **环境可用**：pnpm install 34.5s（416 包全命中缓存）；typecheck 7 包全过；单测 16 过；`verify:all`（typecheck+test+license-scan+boundaries+双端构建）全绿。③
- **闭环跑通**：UI 完成 种树→导入→检索跳转→平行 N 稿→人挑留档→人设双通道→世界书互通→地图生成→地点绑节点→试玩骰子→导出三件套；引擎级完成 21 回全量 12 步闭环（498 切片节点、回滚 diff 575KB、单文件播放器 757KB、ZIP 无损回读）。③
- **最严重缺陷（已修复并复测）**：刷新即丢档（IndexedDB 只存不读）；CRLF 长文被吞成单节点；导入切片与入口断链成孤儿。③
- **仍未修复的设计级缺陷**：程序性四引擎"类型盲"（给西游记套现代悬疑模板腔）、世界观校验形同虚设、古典白话拆解覆盖弱、无响应式折叠、bundle 超预算。②/①
- 修复 5 处代码 + 新增 2 个测试文件（回归 3 例 + 全量闭环 1 例），复跑 `verify:all` 全绿（20 测试）。③

## 1. 环境与门禁证据

| 项 | 结果 |
| --- | --- |
| Node / pnpm / git | v22.23.4 / 12.5.1（与 packageManager 一致）/ 2.55.0 |
| install | 416 包，34.5s，0 下载（store 复用） |
| typecheck | contracts/core/adapters/ui/design-tokens/web/player 全过 |
| 单测基线 | 3 文件 16 过（含 §15 黄金路径 10 步离线 E2E、1 万词条检索 <100ms 基准 1172ms） |
| license-scan | 416 包 0 违规 0 警告，1 个弱 copyleft 隔离登记；sbom.json/THIRD_PARTY.md 生成 |
| check-boundaries | PASS（树/三缝/反 Frankenstein） |
| build | player 单文件 256KB（gzip 82KB）✓；web 主包 gzip 合计约 1.1MB，**vendor-graph 1,615KB（gzip 494KB）超 500KB 警戒**，且 vendor-semi↔vendor-react 循环 chunk 警告 |

## 2. 测试数据

- 来源：GitHub `gazhikaba/xiyouji_txt`（ctext.org 精校简体、标点齐全；含第九回"陈光蕊赴任逢灾"版次），逐回 blob API 下载 001–021。
- 规模：21 回、846 段、磁盘 152,914 字符（**CRLF 行尾**——恰好触发导入吞文缺陷，属真实 Windows 文本形态）。
- 对照语料：`tennessine/corpus` 西游记.txt（简体但标点大量缺失）仅作备选，未采用；其标点缺失会污染句级程序处理，已记录。
- 落盘：`testdata/xiyouji-chapters/01..21.txt`、`testdata/xiyouji-1-21.txt`。

## 3. UI 闭环实测记录（内置浏览器，713×869 视口）

1. 种树：空白模板开档《西游记》+自定义 logline，Toast 与版本 DAG 落档 ✓
2. 导入：叙事树"小说→互动切片"粘贴第一回选段 → 3 切片；**程序性校验立即报"孤儿节点/死胡同"4 条**（缺陷 D3 证据）✓功能/✗集成
3. 检索：Ctrl+K 面板搜"切片"命中 3 条带 UID+snippet，点击一键跳转选中 ✓
4. 回路：生成平行 3 稿（离线程序性通道）→ 候选池留档 → 人工改写候选 1 后拍板 → ProcessArchive picks=1 + snapshot 出链 ✓；**但三稿正文均为"雨线斜斜切过玻璃/冷风窗缝/檐下滴水"现代悬疑套话+原文拼接**（缺陷 D4 证据）
5. 人设：新建角色 → 双通道拆解：古典白话原文仅 1 条误报（"是个天地生成的"→职业）；现代小传 10 条（姓名/职业/MBTI/星座/原型标签/愤怒滑杆 19/情绪 angry/创伤/动机/语言）→ 审定写入 ✓；**姓名误为"名叫孙悟空"、动机/创伤 span 跨逗号贪吃**（缺陷 D5 证据）
6. 世界书：酒馆 Lorebook JSON 导入 3 条（花果山/天庭/五行山）无损 ✓；命中模拟器输入"孙悟空大闹蟠桃会，被佛祖压于五行山下"→ 命中 [head]五行山、[head]天庭灵霄宝殿 ✓
7. 地图：一键生成 8 POI/4 疆域/5 图层（含季风洋流、行政势力、路线深度层）耗时 <10ms ✓；POI"青岚洲·主城"↔切片 1 绑定，反链 +1 ✓；**地名类型为武侠预设而非西游内容**（生成器定位如此，记录）
8. 试玩：play:// 隔离剧场掷骰 #3001、代入输入框、隔离自检面板 ✓；**入口仍为空种子节点，首回合即"已抵达终幕"**（D3 后果）
9. 导出：单文件播放器 HTML / 作者 ZIP / 分享卡 SVG 三件均真实落盘（/d/Downloads：西游记-单文件播放器.html 22KB、西游记-作者完整包.zip 36KB、西游记-分享卡.svg）✓
10. **刷新：作品消失，回到演示项目《纸上迷城》**（D1 铁证：IndexedDB 显示"已落盘"但启动不读）
11. 修复后刷新：《西游记》全量恢复（1 角色/3 词条/8 POI/4 节点/1 候选批/1 挑选）✓ 修复验证
12. 换肤：墨玉夜剧场热挂载，暗色无纯黑、金铜 accent 一致 ✓；黄金路径进度刷新后归 2/10（进度未随存档持久化，D12）

## 4. 引擎级全量闭环（packages/adapters/src/eval-xiyouji.test.ts，修复后复测）

| 步骤 | 指标 |
| --- | --- |
| 导入改编 | 152,914 字 → **498 节点 / 497 边，2ms**（修复前 CRLF 整篇吞成 1 节点 0 边） |
| 拆解 | 古典"叫做‘孙悟空’"→ 姓名=孙悟空 ✓（修复前 0 候选）；现代 10 候选且 span 干净 ✓ |
| 世界书 | 酒馆 JSON → 3 词条 ✓ |
| 地图 | deep 模式 0–1ms，8 POI，layers=terrain/climate/political/routes/poi ✓ |
| 四引擎 | 3 候选 1–2ms；**genreBlindBoilerplate=true（未修复）**；worldCheckPassed=[true,true,true]（0 命中也全过，校验弱） |
| 挑稿留档 | picks=1，snapshot 生成 ✓ |
| 试玩 | 连通入口后 inkjs 两回合正常推进 ✓；骰子同 seed 同结果、候选全留 ✓ |
| 隔离 | play:// 覆盖 author:// 抛 NamespaceIsolationError ✓ |
| 检索 | 499 对象 13ms；中文 8 命中、拼音 sunwukong 1 命中 ✓ |
| 回滚 | diff 575,206 字符可见 ✓ |
| 导出 | 单文件播放器 757,724B 含公示位 ✓；分享卡 SVG ✓；作者 ZIP 259KB 回读 uid/picks/499 节点一致 ✓ |
| 台账 | 程序性路径 TokenRecord=0（零 token 设计；创作台账另记） |

产物：`testdata/exports/player-xiyouji.html`、`author-xiyouji.zip`、`share-xiyouji.svg`、`testdata/eval-results.json`。

## 5. 缺陷清单（分级）

| # | 级 | 缺陷 | 状态 |
| --- | --- | --- | --- |
| D1 | P0 | 刷新丢档：studio-store 启动只 plant 不 load；idb 有 listProjectMetas/loadProject 却无调用方；UI 无恢复入口 | **已修复**（启动恢复最近作品）+ 刷新复测 ✓ |
| D2 | P0 | adaptTextToInteractiveSlices 按 /\n{2,}/ 分段，CRLF/含空格空行整篇吞成单节点 | **已修复**（行尾归一+空白行鲁棒）+ 回归 ✓ |
| D3 | P0 | 导入切片不挂入口 → 孤儿群；玩家从空种子首回合即终幕 | **UI 已修复**（入口→首切片边）；引擎函数仍返回断链图（调用方责任，已注释） |
| D4 | P1 | 程序性四引擎类型盲：状态机模板库硬编码现代悬疑场景腔，与作品题材/世界书无关；世界观引擎 0 命中也判通过 | 未修复（设计级：需题材化模板库+真校验规则） |
| D5 | P1 | 拆解正则：名叫/叫做/法名不支持、"角色名叫X"吞前缀、职业带"是"、span 跨逗号贪吃 | **已修复** + 回归 ✓；古典白话仍仅能抽姓名等少量字段（覆盖弱，需 LLM 通道或古典词表） |
| D6 | P1 | 无响应式：713px 视口下中栏仅 ~265px，工具条裁切、候选文本域挤压、hero 文案与按钮重叠；轨栏不自动折叠 | 未修复 |
| D7 | P1 | bundle：vendor-graph 1.6MB(gzip 494KB) 超警戒；semi↔react 循环 chunk；首屏 <3s / Lighthouse≥90 未实测 | 未修复/④ |
| D8 | P2 | 拼音检索在小索引下 0 命中（499 对象后 1 命中），覆盖稳定性缺专项回归 | 记录 |
| D9 | P2 | 占位立绘/封面默认引用旗舰现代素材（孙悟空配信封立绘）；P7 停止点设计使然，但槽位默认映射应按题材 | 记录 |
| D10 | P2 | 世界书命中模拟器默认文案=演示项目文案，跨项目残留 | 记录 |
| D11 | P2 | 程序性路径不落 TokenRecord（§15"每步台账可查"对 0-token 步缺条目） | 记录 |
| D12 | P2 | 黄金路径进度/选中态不随存档持久化，刷新归零 | 记录 |
| D13 | P2 | LLM/BYOK 通道、助手调教 eval、人才市场雇租挖、社区/支付：无 key/资质，仅①源码核查+mock 跑通 | ④待验证 |
| D14 | P2 | 关系网/双时序年表视图存在但本轮 UI 未逐一点测 | ①/④ |

## 6. 本次代码变更（均已回归）

1. `apps/web/src/state/studio-store.tsx`：启动异步恢复 IndexedDB 最近作品（D1）。
2. `packages/core/src/extraction-engine.ts`：CRLF/空白行分段鲁棒（D2）；姓名正则支持 叫做/法名/引号间隔+负向前瞻（D5）；职业去"是/为"前缀；创伤/动机/语言 span 以逗号断句。
3. `apps/web/src/components/NarrativeStudioView.tsx`：导入切片自动挂接入口节点（D3）。
4. 新增 `packages/core/src/extraction-regression.test.ts`（3 例）、`packages/adapters/src/eval-xiyouji.test.ts`（21 回全量闭环 1 例，60s 超时）。
5. 复跑 `pnpm verify:all`：typecheck/20 测试/license-scan/boundaries/双端构建 全绿。

## 7. 对照产品定位的覆盖评定

- **已实现且实测可用**：种树/开档（套路+反套路+空白）、历史树回滚（diff 可见）、人设舞台（大五雷达/情绪光环/伪3D卡/立绘热挂载接口）、世界书（酒馆 JSON 双向+关键字命中+Lost-in-the-Middle 标注）、地图（程序生成+深度地理层+Azgaar 桥接口+绑定跳转）、叙事树（xyflow+elkjs+canon 六层+断链校验）、平行 N 稿全留档+挑选即创作+ProcessArchive、状态机骰子（确定性+候选留痕）、双通道输入、UID 万物+反链检视器+Ctrl+K 多途径检索、总结概括（版本绑定）、三皮肤热挂载+五维 DLC 槽位、author/play 隔离破坏性自检、单文件播放器+分享卡+作者 ZIP 无损回读、AI 味零模型扫描（带行号）。
- **已实现但弱**：程序性生成内容质量（D4）、古典文本拆解（D5）、响应式与性能预算（D6/D7）。
- **接口预留/mock（符合 D6/D32 决策）**：社区讨论区、商业五中心/点数/会员、支付、助手市场雇租挖团队、MCP、云同步/OAuth。
- **理念符合度**：开源优先（Semi/xyflow/elkjs/inkjs/MiniSearch/pinyin-pro/idb/jszip/Motion/Lucide 全 MIT 系，GPL/AGPL 只参考不链接，license-scan 门禁真实存在）✓；程序性×LLM 双通道省 token ✓（离线全闭环 0 token）；树形架构+三缝 ✓（boundaries 检查真实拦截）。

## 8. 开源复用与后续建议（按收益/成本排序）

1. **题材化状态机模板库**（自研薄层+按 work.genreTags 路由）或把 D4 通道默认切 LLM、程序性仅做校验——最高收益。
2. 世界观引擎真校验：canon/时间线/地理绑定/禁用词已有契约，补规则执行器（零 token）。
3. 古典白话拆解：引入轻量古典称谓/动词词表程序前置，低置信升 LLM（符合 D52 小模型先抽）。
4. 响应式：≤1100px 自动折叠双轨（Semi Layout 现成能力，无需新依赖）。
5. 存储回归：devDependency 引 `fake-indexeddb`（MIT）把 D1 类缺陷纳入 CI；黄金进度/选中态入 kv 持久化。
6. bundle：vendor-graph 动态 import（地图/叙事视图懒加载），解循环 chunk；补 Lighthouse CI。
7. 助手调教：promptfoo（MIT）golden cases 门禁落地（总纲 §3.2 已规划未落地）。

## 9. 未验证范围（诚实声明）

- LLM/BYOK 真实调用质量与 token 台账峰谷/缓存标记（无 key）。
- 异机双击播放器（本机预览+引擎运行时已验；未做第二台物理机）。
- 中端机 60fps / Lighthouse≥90 / VLM rubric（总纲门禁，本轮未跑）。
- 关系网/年表/助手市场/社区/商业视图的逐一点测（仅源码核查）。
- 社区/支付真实资质链路（按决策 mock 先行）。