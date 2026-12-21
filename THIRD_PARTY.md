# THIRD_PARTY.md — 第三方开源许可与隔离审计清单

> 自动生成于 2026-12-21T14:20:05.505Z · 扫描依赖总数：416

## 1. 弱 Copyleft（MPL/EPL）隔离登记

- `elkjs@0.12.2` — 原许可：`EPL-2.0 OR GPL-3.0-or-later` · 选用：`EPL-2.0` · 隔离域：`packages/adapters` · 说明：Elected EPL-2.0 over GPL-3.0-or-later; unmodified npm dep isolated behind adapter.

## 2. GSAP 竞品条款审查结论

- GSAP not installed (using MIT Motion + CSS pseudo-3D).

## 3. 直接依赖清单

| 工作区 | 包名 | 版本范围 | 分类 |
| --- | --- | --- | --- |
| `.` | `@types/node` | `^22.10.0` | devDependencies |
| `.` | `typescript` | `^5.7.2` | devDependencies |
| `.` | `vitest` | `^3.0.5` | devDependencies |
| `apps/player` | `lucide-react` | `^0.475.0` | dependencies |
| `apps/player` | `react` | `^18.3.1` | dependencies |
| `apps/player` | `react-dom` | `^18.3.1` | dependencies |
| `apps/player` | `@types/react` | `^18.3.18` | devDependencies |
| `apps/player` | `@types/react-dom` | `^18.3.5` | devDependencies |
| `apps/player` | `@vitejs/plugin-react` | `^4.3.4` | devDependencies |
| `apps/player` | `vite` | `^6.1.0` | devDependencies |
| `apps/player` | `vite-plugin-singlefile` | `^2.2.0` | devDependencies |
| `apps/web` | `@douyinfe/semi-ui` | `^2.105.2` | dependencies |
| `apps/web` | `@xyflow/react` | `^12.4.4` | dependencies |
| `apps/web` | `lucide-react` | `^0.475.0` | dependencies |
| `apps/web` | `motion` | `^12.4.7` | dependencies |
| `apps/web` | `react` | `^18.3.1` | dependencies |
| `apps/web` | `react-dom` | `^18.3.1` | dependencies |
| `apps/web` | `recharts` | `^2.15.1` | dependencies |
| `apps/web` | `vis-data` | `^7.1.9` | dependencies |
| `apps/web` | `vis-timeline` | `^7.7.3` | dependencies |
| `apps/web` | `@types/react` | `^18.3.18` | devDependencies |
| `apps/web` | `@types/react-dom` | `^18.3.5` | devDependencies |
| `apps/web` | `@vitejs/plugin-react` | `^4.3.4` | devDependencies |
| `apps/web` | `vite` | `^6.1.0` | devDependencies |
| `packages/adapters` | `dompurify` | `^3.2.4` | dependencies |
| `packages/adapters` | `elkjs` | `^0.12.2` | dependencies |
| `packages/adapters` | `idb` | `^8.0.2` | dependencies |
| `packages/adapters` | `inkjs` | `^2.4.0` | dependencies |
| `packages/adapters` | `jszip` | `^3.10.1` | dependencies |
| `packages/adapters` | `minisearch` | `^7.1.2` | dependencies |
| `packages/adapters` | `papaparse` | `^5.5.2` | dependencies |
| `packages/adapters` | `pinyin-pro` | `^3.26.0` | dependencies |
| `packages/adapters` | `@types/dompurify` | `^3.2.0` | devDependencies |
| `packages/adapters` | `@types/papaparse` | `^5.3.15` | devDependencies |
| `packages/contracts` | `zod` | `^3.24.2` | dependencies |
| `packages/core` | `diff` | `^7.0.0` | dependencies |
| `packages/core` | `xstate` | `^5.19.2` | dependencies |
| `packages/core` | `@types/diff` | `^7.0.1` | devDependencies |
| `packages/ui` | `@douyinfe/semi-ui` | `^2.105.2` | dependencies |
| `packages/ui` | `lucide-react` | `^0.475.0` | dependencies |
| `packages/ui` | `motion` | `^12.4.7` | dependencies |
| `packages/ui` | `react` | `^18.3.1` | dependencies |
| `packages/ui` | `react-dom` | `^18.3.1` | dependencies |
| `packages/ui` | `@types/react` | `^18.3.18` | devDependencies |
| `packages/ui` | `@types/react-dom` | `^18.3.5` | devDependencies |

## 4. 全量依赖许可摘要（前 100 项，完整列表见 `sbom.json`）

| 包名 | 版本 | 许可证 |
| --- | --- | --- |
| `@babel/code-frame` | `7.29.20` | `MIT` |
| `@babel/compat-data` | `7.29.17` | `MIT` |
| `@babel/core` | `7.29.21` | `MIT` |
| `@babel/generator` | `7.29.21` | `MIT` |
| `@babel/helper-compilation-targets` | `7.29.17` | `MIT` |
| `@babel/helper-globals` | `7.29.17` | `MIT` |
| `@babel/helper-module-imports` | `7.29.17` | `MIT` |
| `@babel/helper-module-transforms` | `7.29.20` | `MIT` |
| `@babel/helper-plugin-utils` | `7.29.17` | `MIT` |
| `@babel/helper-string-parser` | `7.29.20` | `MIT` |
| `@babel/helper-validator-identifier` | `7.29.20` | `MIT` |
| `@babel/helper-validator-option` | `7.29.17` | `MIT` |
| `@babel/helpers` | `7.29.20` | `MIT` |
| `@babel/parser` | `7.29.21` | `MIT` |
| `@babel/plugin-transform-react-jsx-self` | `7.29.7` | `MIT` |
| `@babel/plugin-transform-react-jsx-source` | `7.29.7` | `MIT` |
| `@babel/runtime` | `7.29.20` | `MIT` |
| `@babel/template` | `7.29.17` | `MIT` |
| `@babel/traverse` | `7.29.20` | `MIT` |
| `@babel/types` | `7.29.20` | `MIT` |
| `@dnd-kit/accessibility` | `3.1.1` | `MIT` |
| `@dnd-kit/core` | `6.3.1` | `MIT` |
| `@dnd-kit/sortable` | `7.0.2` | `MIT` |
| `@dnd-kit/utilities` | `3.2.2` | `MIT` |
| `@douyinfe/semi-animation` | `2.105.2` | `MIT` |
| `@douyinfe/semi-animation-react` | `2.105.2` | `MIT` |
| `@douyinfe/semi-animation-styled` | `2.105.2` | `MIT` |
| `@douyinfe/semi-foundation` | `2.105.2` | `MIT` |
| `@douyinfe/semi-icons` | `2.105.2` | `MIT` |
| `@douyinfe/semi-illustrations` | `2.105.2` | `MIT` |
| `@douyinfe/semi-json-viewer-core` | `2.105.2` | `MIT` |
| `@douyinfe/semi-theme-default` | `2.105.2` | `MIT` |
| `@douyinfe/semi-ui` | `2.105.2` | `MIT` |
| `@egjs/hammerjs` | `2.0.17` | `MIT` |
| `@esbuild/win32-x64` | `0.25.12` | `MIT` |
| `@floating-ui/core` | `1.8.1` | `MIT` |
| `@floating-ui/dom` | `1.8.1` | `MIT` |
| `@floating-ui/utils` | `0.2.13` | `MIT` |
| `@jridgewell/gen-mapping` | `0.3.13` | `MIT` |
| `@jridgewell/remapping` | `2.3.5` | `MIT` |
| `@jridgewell/resolve-uri` | `3.1.3` | `MIT` |
| `@jridgewell/sourcemap-codec` | `1.6.0` | `MIT` |
| `@jridgewell/trace-mapping` | `0.3.31` | `MIT` |
| `@mdx-js/mdx` | `3.1.1` | `MIT` |
| `@rolldown/pluginutils` | `1.0.0-beta.27` | `MIT` |
| `@rollup/rollup-win32-x64-gnu` | `4.71.1` | `MIT` |
| `@rollup/rollup-win32-x64-msvc` | `4.71.1` | `MIT` |
| `@tiptap/core` | `3.35.3` | `MIT` |
| `@tiptap/extension-blockquote` | `3.35.3` | `MIT` |
| `@tiptap/extension-bold` | `3.35.3` | `MIT` |
| `@tiptap/extension-bubble-menu` | `3.35.3` | `MIT` |
| `@tiptap/extension-bullet-list` | `3.35.3` | `MIT` |
| `@tiptap/extension-code` | `3.35.3` | `MIT` |
| `@tiptap/extension-code-block` | `3.35.3` | `MIT` |
| `@tiptap/extension-document` | `3.35.3` | `MIT` |
| `@tiptap/extension-dropcursor` | `3.35.3` | `MIT` |
| `@tiptap/extension-floating-menu` | `3.35.3` | `MIT` |
| `@tiptap/extension-gapcursor` | `3.35.3` | `MIT` |
| `@tiptap/extension-hard-break` | `3.35.3` | `MIT` |
| `@tiptap/extension-heading` | `3.35.3` | `MIT` |
| `@tiptap/extension-horizontal-rule` | `3.35.3` | `MIT` |
| `@tiptap/extension-image` | `3.35.3` | `MIT` |
| `@tiptap/extension-italic` | `3.35.3` | `MIT` |
| `@tiptap/extension-link` | `3.35.3` | `MIT` |
| `@tiptap/extension-list` | `3.35.3` | `MIT` |
| `@tiptap/extension-list-item` | `3.35.3` | `MIT` |
| `@tiptap/extension-list-keymap` | `3.35.3` | `MIT` |
| `@tiptap/extension-mention` | `3.35.3` | `MIT` |
| `@tiptap/extension-ordered-list` | `3.35.3` | `MIT` |
| `@tiptap/extension-paragraph` | `3.35.3` | `MIT` |
| `@tiptap/extension-strike` | `3.35.3` | `MIT` |
| `@tiptap/extension-text` | `3.35.3` | `MIT` |
| `@tiptap/extension-text-align` | `3.35.3` | `MIT` |
| `@tiptap/extension-text-style` | `3.35.3` | `MIT` |
| `@tiptap/extension-underline` | `3.35.3` | `MIT` |
| `@tiptap/extensions` | `3.35.3` | `MIT` |
| `@tiptap/pm` | `3.35.3` | `MIT` |
| `@tiptap/react` | `3.35.3` | `MIT` |
| `@tiptap/starter-kit` | `3.35.3` | `MIT` |
| `@tiptap/suggestion` | `3.35.3` | `MIT` |
| `@types/babel__core` | `7.20.5` | `MIT` |
| `@types/babel__generator` | `7.27.1` | `MIT` |
| `@types/babel__template` | `7.4.4` | `MIT` |
| `@types/babel__traverse` | `7.28.0` | `MIT` |
| `@types/chai` | `5.2.3` | `MIT` |
| `@types/d3-array` | `3.2.2` | `MIT` |
| `@types/d3-color` | `3.1.3` | `MIT` |
| `@types/d3-drag` | `3.0.7` | `MIT` |
| `@types/d3-ease` | `3.0.2` | `MIT` |
| `@types/d3-interpolate` | `3.0.4` | `MIT` |
| `@types/d3-path` | `3.1.1` | `MIT` |
| `@types/d3-scale` | `4.0.9` | `MIT` |
| `@types/d3-selection` | `3.0.14` | `MIT` |
| `@types/d3-shape` | `3.2.0` | `MIT` |
| `@types/d3-time` | `3.0.4` | `MIT` |
| `@types/d3-timer` | `3.0.2` | `MIT` |
| `@types/d3-transition` | `3.0.9` | `MIT` |
| `@types/d3-zoom` | `3.0.9` | `MIT` |
| `@types/debug` | `4.1.13` | `MIT` |
| `@types/deep-eql` | `4.0.2` | `MIT` |
