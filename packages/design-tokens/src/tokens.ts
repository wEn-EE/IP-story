import type { MountablePack } from '@ip-hua/contracts';

export interface PaperCraftTokens {
  id: string;
  name: string;
  mode: 'light' | 'dark';
  bgCanvas: string;
  bgRail: string;
  bgSurface: string;
  bgSurfaceRaised: string;
  stageBg: string; // NEVER #000000 (§8 dark stage spec: #0a0a0a-#121212)
  stageSurface: string;
  stageBorder: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accentBrass: string;
  accentCinnabar: string;
  accentJade: string;
  borderSubtle: string;
  borderStrong: string;
  shadowCard: string;
  shadowCardHover: string;
  fontSerif: string;
  fontSans: string;
  fontMono: string;
}

export const PAPER_CRAFT_DEFAULT: PaperCraftTokens = {
  id: 'pack-female-modern-orthodox-premium',
  name: '纸上造物 · 梅雨宣笺',
  mode: 'light',
  bgCanvas: '#f5f0e5',
  bgRail: '#ece4d4',
  bgSurface: '#fbf8f2',
  bgSurfaceRaised: '#fffdf8',
  stageBg: '#101115',
  stageSurface: '#181a20',
  stageBorder: 'rgba(255, 255, 255, 0.09)',
  textPrimary: '#241e19',
  textSecondary: '#584e43',
  textMuted: '#7a6f62',
  accentBrass: '#a5793a',
  accentCinnabar: '#b33b2c',
  accentJade: '#2c6b5b',
  borderSubtle: '#dfd5c3',
  borderStrong: '#c7b89e',
  shadowCard: '0 2px 6px rgba(36, 30, 25, 0.05), 0 10px 26px rgba(36, 30, 25, 0.07)',
  shadowCardHover: '0 6px 14px rgba(36, 30, 25, 0.08), 0 18px 38px rgba(36, 30, 25, 0.12)',
  fontSerif: '"Noto Serif SC", "Source Han Serif SC", "Songti SC", Georgia, serif',
  fontSans: '"Noto Sans SC", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif',
  fontMono: '"JetBrains Mono", "Cascadia Mono", ui-monospace, monospace',
};

export const DARK_INK_THEATER: PaperCraftTokens = {
  ...PAPER_CRAFT_DEFAULT,
  id: 'pack-dark-ink-theater',
  name: '墨玉夜剧场 · 深色舞台',
  mode: 'dark',
  bgCanvas: '#0e0f13', // 禁纯黑 #000000，明度层级表达纵深
  bgRail: '#14161c',
  bgSurface: '#1a1d24',
  bgSurfaceRaised: '#222630',
  stageBg: '#0b0c0f',
  stageSurface: '#171920',
  stageBorder: 'rgba(255, 255, 255, 0.09)',
  textPrimary: '#efe9dd',
  textSecondary: '#c3b8a6',
  textMuted: '#948a7b',
  accentBrass: '#d4a65a',
  accentCinnabar: '#de5b4a',
  accentJade: '#4ca68d',
  borderSubtle: 'rgba(255, 255, 255, 0.09)',
  borderStrong: 'rgba(212, 166, 90, 0.35)',
  shadowCard: '0 2px 8px rgba(0, 0, 0, 0.35), 0 0 0 1px rgba(255, 255, 255, 0.07)',
  shadowCardHover: '0 10px 28px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(212, 166, 90, 0.32)',
};

export const MALE_EASTERN_XUANHUAN: PaperCraftTokens = {
  ...PAPER_CRAFT_DEFAULT,
  id: 'pack-male-eastern-xuanhuan',
  name: '玄铁竹简 · 东方玄幻',
  mode: 'light',
  bgCanvas: '#f0ece2',
  bgRail: '#e4ded0',
  bgSurface: '#f9f6ef',
  bgSurfaceRaised: '#fdfbf6',
  stageBg: '#111216',
  stageSurface: '#1a1c22',
  textPrimary: '#1f1d1b',
  textSecondary: '#4d473f',
  textMuted: '#736b61',
  accentBrass: '#996c2e',
  accentCinnabar: '#a82f22',
  accentJade: '#266356',
  borderSubtle: '#d6cebe',
  borderStrong: '#b5a992',
};

export const THEME_TOKEN_MAP: Record<string, PaperCraftTokens> = {
  [PAPER_CRAFT_DEFAULT.id]: PAPER_CRAFT_DEFAULT,
  [DARK_INK_THEATER.id]: DARK_INK_THEATER,
  [MALE_EASTERN_XUANHUAN.id]: MALE_EASTERN_XUANHUAN,
};

export function tokensToCssVars(tokens: PaperCraftTokens): Record<string, string> {
  return {
    '--ip-bg-canvas': tokens.bgCanvas,
    '--ip-bg-rail': tokens.bgRail,
    '--ip-bg-surface': tokens.bgSurface,
    '--ip-bg-surface-raised': tokens.bgSurfaceRaised,
    '--ip-stage-bg': tokens.stageBg,
    '--ip-stage-surface': tokens.stageSurface,
    '--ip-stage-border': tokens.stageBorder,
    '--ip-text-primary': tokens.textPrimary,
    '--ip-text-secondary': tokens.textSecondary,
    '--ip-text-muted': tokens.textMuted,
    '--ip-accent-brass': tokens.accentBrass,
    '--ip-accent-cinnabar': tokens.accentCinnabar,
    '--ip-accent-jade': tokens.accentJade,
    '--ip-border-subtle': tokens.borderSubtle,
    '--ip-border-strong': tokens.borderStrong,
    '--ip-shadow-card': tokens.shadowCard,
    '--ip-shadow-card-hover': tokens.shadowCardHover,
    '--ip-font-serif': tokens.fontSerif,
    '--ip-font-sans': tokens.fontSans,
    '--ip-font-mono': tokens.fontMono,
  };
}

const makePlaceholderSvg = (label: string, accent: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="160" viewBox="0 0 240 160"><rect width="240" height="160" rx="12" fill="#f2eadb" stroke="${accent}" stroke-width="2" stroke-dasharray="6 4"/><text x="120" y="76" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#4a4036">${label}</text><text x="120" y="100" text-anchor="middle" font-family="monospace" font-size="10" fill="${accent}">ART SLOT READY</text></svg>`,
  )}`;

/** 内置可热挂载 DLC / 皮肤 / 人物包 / 资源包 / 操作包（五维矩阵 + P7 占位槽位） */
export const BUILTIN_MOUNTABLE_PACKS: MountablePack[] = [
  {
    uid: 'sz:skin:pack_female_modern_01',
    id: 'pack-female-modern-orthodox-premium',
    name: '纸上造物 · 梅雨宣笺（首发默认）',
    packKind: 'skin',
    version: '1.0.0',
    matrix: {
      audience: 'female',
      positioning: 'premium',
      culture: 'eastern',
      era: 'modern',
      mode: 'orthodox',
      subGenres: ['言情', '都市悬疑', '精品文学'],
    },
    description: '暖宣纸工作台 + 黄铜朱砂印记 + 墨色聚焦舞台，适配高审美现代精品叙事。',
    isPlaceholderArt: true,
    themeTokens: tokensToCssVars(PAPER_CRAFT_DEFAULT),
    artSlots: [
      { slotId: 'slot-avatar-protagonist', kind: 'avatar', recommendedSpec: '512x768 PNG/WebP 透明半身立绘', placeholderSvg: makePlaceholderSvg('主角立绘槽位', '#b33b2c') },
      { slotId: 'slot-avatar-foil', kind: 'avatar', recommendedSpec: '512x768 PNG/WebP 对手立绘', placeholderSvg: makePlaceholderSvg('对手立绘槽位', '#a5793a') },
      { slotId: 'slot-stage-bg', kind: 'stage-bg', recommendedSpec: '1920x1080 WebP 暖纸微纹理底图', placeholderSvg: makePlaceholderSvg('舞台背景槽位', '#2c6b5b') },
      { slotId: 'slot-card-frame', kind: 'card-frame', recommendedSpec: 'SVG/Rive 角色卡边框动效', placeholderSvg: makePlaceholderSvg('角色卡边框槽位', '#a5793a') },
    ],
    operationLayout: {
      defaultView: 'narrative',
      leftRailCollapsed: false,
      showDeepFieldsByDefault: true,
      quickTags: ['清冷', '白切黑', '钓系', 'INTJ', '天蝎座', '女祭司'],
    },
    recommendedAssistantUids: [],
  },
  {
    uid: 'sz:skin:pack_dark_ink_02',
    id: 'pack-dark-ink-theater',
    name: '墨玉夜剧场 · 深色沉浸皮肤',
    packKind: 'skin',
    version: '1.0.0',
    matrix: {
      audience: 'general',
      positioning: 'premium',
      culture: 'fusion',
      era: 'modern',
      mode: 'unorthodox',
      subGenres: ['剧本杀', '克苏鲁', '新怪谈', '酒馆AI'],
    },
    description: '严守深色舞台规范（底色 #0e0f13 禁纯黑 + 明度层级 + 琥珀金高对比），深夜沉浸码字与跑团首选。',
    isPlaceholderArt: true,
    themeTokens: tokensToCssVars(DARK_INK_THEATER),
    artSlots: [
      { slotId: 'slot-stage-bg', kind: 'stage-bg', recommendedSpec: '1920x1080 深墨舞台背景', placeholderSvg: makePlaceholderSvg('深色舞台槽位', '#d4a65a') },
      { slotId: 'slot-rive-dice', kind: 'rive-anim', recommendedSpec: 'Rive 状态机骰子动效资产', placeholderSvg: makePlaceholderSvg('Rive 骰子槽位', '#de5b4a') },
    ],
    operationLayout: {
      defaultView: 'narrative',
      leftRailCollapsed: false,
      showDeepFieldsByDefault: true,
      quickTags: ['变格', '密室', '叙诡', '酒馆扮演'],
    },
    recommendedAssistantUids: [],
  },
  {
    uid: 'sz:skin:pack_male_xuanhuan_03',
    id: 'pack-male-eastern-xuanhuan',
    name: '玄铁竹简 · 东方男频快写包',
    packKind: 'skin',
    version: '1.0.0',
    matrix: {
      audience: 'male',
      positioning: 'general',
      culture: 'eastern',
      era: 'ancient',
      mode: 'unorthodox',
      subGenres: ['修仙', '反套路', '玄幻', '网文'],
    },
    description: '竹简底色 + 男频高频标签快捷栏（屌丝/天降猛男/稳健流/反套路），一键拉满更新节奏。',
    isPlaceholderArt: true,
    themeTokens: tokensToCssVars(MALE_EASTERN_XUANHUAN),
    artSlots: [
      { slotId: 'slot-map-tile', kind: 'map-tile', recommendedSpec: '水墨山脉/宗门地图图标集', placeholderSvg: makePlaceholderSvg('水墨地图图块槽', '#996c2e') },
      { slotId: 'slot-prop-icon', kind: 'prop-icon', recommendedSpec: '法宝/功法/灵石图标包', placeholderSvg: makePlaceholderSvg('器物法宝图标槽', '#a82f22') },
    ],
    operationLayout: {
      defaultView: 'narrative',
      leftRailCollapsed: false,
      showDeepFieldsByDefault: false,
      quickTags: ['天降猛男', '屌丝', '废柴逆袭', '稳健流', '幕后黑手', '反套路'],
    },
    recommendedAssistantUids: [],
  },
  {
    uid: 'sz:pack:pack_op_director_04',
    id: 'pack-operation-director',
    name: '导演模式 · 极简聚焦操作包',
    packKind: 'operation-pack',
    version: '1.0.0',
    matrix: {
      audience: 'general',
      positioning: 'premium',
      culture: 'fusion',
      era: 'modern',
      mode: 'orthodox',
      subGenres: ['互动剧', '互动影游', '编剧'],
    },
    description: '可挂载操作界面包：默认收起次要栏位，前置四引擎平行 N 稿对比与状态机骰子控制条。',
    isPlaceholderArt: true,
    themeTokens: {},
    artSlots: [],
    operationLayout: {
      defaultView: 'narrative',
      leftRailCollapsed: true,
      showDeepFieldsByDefault: true,
      quickTags: ['互动剧', '镜头转场', '关键抉择'],
    },
    recommendedAssistantUids: [],
  },
  {
    uid: 'sz:pack:pack_res_linjiang_05',
    id: 'pack-resource-linjiang',
    name: '临江旧城 · 建筑/器物/服饰占位资源包',
    packKind: 'resource-pack',
    version: '1.0.0',
    matrix: {
      audience: 'female',
      positioning: 'premium',
      culture: 'eastern',
      era: 'modern',
      mode: 'orthodox',
      subGenres: ['民国风', '旧城建筑', '器物考据'],
    },
    description: '按地图/建筑/器物/风俗/服饰分类的占位资源包，支持作者或美术团队直接拖拽替换资产。',
    isPlaceholderArt: true,
    themeTokens: {},
    artSlots: [
      { slotId: 'slot-arch-arcade', kind: 'prop-icon', recommendedSpec: '骑楼建筑立面图', placeholderSvg: makePlaceholderSvg('骑楼建筑槽位', '#2c6b5b') },
      { slotId: 'slot-prop-waxseal', kind: 'prop-icon', recommendedSpec: '火漆信封器物图标', placeholderSvg: makePlaceholderSvg('火漆信器物槽位', '#b33b2c') },
      { slotId: 'slot-costume-trench', kind: 'avatar', recommendedSpec: '雨夜风衣/旗袍服饰参考槽', placeholderSvg: makePlaceholderSvg('服饰参考槽位', '#a5793a') },
    ],
    recommendedAssistantUids: [],
  },
];
