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

export const ART_ASSET_MAP = {
  worldTreeHero: '/art/world-tree-hero.jpg',
  portraitProtagonist: '/art/portrait-shen-zhiwei.svg',
  portraitFoil: '/art/portrait-gu-yanzhou.jpg',
  portraitAlly: '/art/portrait-lin-ye.svg',
  stageLinjiang: '/art/stage-rainy-linjiang.svg',
  bannerXuanhuan: '/art/pack-xuanhuan-banner.svg',
} as const;

export const PAPER_CRAFT_DEFAULT: PaperCraftTokens = {
  id: 'pack-female-modern-orthodox-premium',
  name: '纸上造物 · 梅雨宣笺',
  mode: 'light',
  bgCanvas: '#f5f0e5',
  bgRail: '#ece4d4',
  bgSurface: '#fbf8f2',
  bgSurfaceRaised: '#fffdf8',
  stageBg: '#0e1015',
  stageSurface: '#171a22',
  stageBorder: 'rgba(212, 166, 90, 0.22)',
  textPrimary: '#241e19',
  textSecondary: '#584e43',
  textMuted: '#7a6f62',
  accentBrass: '#a5793a',
  accentCinnabar: '#b33b2c',
  accentJade: '#2c6b5b',
  borderSubtle: '#dfd5c3',
  borderStrong: '#c7b89e',
  shadowCard: '0 2px 8px rgba(36, 30, 25, 0.06), 0 12px 28px rgba(36, 30, 25, 0.08)',
  shadowCardHover: '0 8px 20px rgba(36, 30, 25, 0.1), 0 22px 44px rgba(165, 121, 58, 0.16)',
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
  stageBorder: 'rgba(212, 166, 90, 0.26)',
  textPrimary: '#efe9dd',
  textSecondary: '#c3b8a6',
  textMuted: '#948a7b',
  accentBrass: '#d4a65a',
  accentCinnabar: '#de5b4a',
  accentJade: '#4ca68d',
  borderSubtle: 'rgba(255, 255, 255, 0.09)',
  borderStrong: 'rgba(212, 166, 90, 0.35)',
  shadowCard: '0 4px 14px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.07)',
  shadowCardHover: '0 14px 36px rgba(0, 0, 0, 0.58), 0 0 0 1px rgba(212, 166, 90, 0.38)',
};

export const MALE_EASTERN_XUANHUAN: PaperCraftTokens = {
  ...PAPER_CRAFT_DEFAULT,
  id: 'pack-male-eastern-xuanhuan',
  name: '玄铁青岚 · 东方玄幻',
  mode: 'dark',
  bgCanvas: '#0f181b', // 玄铁青墨底（与宣笺暖纸、墨玉炭黑彻底区分）
  bgRail: '#142126',
  bgSurface: '#19292f',
  bgSurfaceRaised: '#20343b',
  stageBg: '#0b1215',
  stageSurface: '#152328',
  stageBorder: 'rgba(56, 199, 163, 0.28)',
  textPrimary: '#eaf5f1',
  textSecondary: '#b6d0c9',
  textMuted: '#7ea299',
  accentBrass: '#eab958', // 熔金古铜
  accentCinnabar: '#e85d35', // 炽焰丹砂
  accentJade: '#38c7a3', // 灵玉青岚
  borderSubtle: 'rgba(56, 199, 163, 0.16)',
  borderStrong: 'rgba(234, 185, 88, 0.42)',
  shadowCard: '0 4px 16px rgba(3, 10, 14, 0.48), 0 0 0 1px rgba(56, 199, 163, 0.14)',
  shadowCardHover: '0 14px 36px rgba(3, 10, 14, 0.65), 0 0 0 1px rgba(56, 199, 163, 0.42), 0 0 24px rgba(56, 199, 163, 0.16)',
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
    `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="160" viewBox="0 0 240 160"><rect width="240" height="160" rx="12" fill="#171922" stroke="${accent}" stroke-width="2" stroke-dasharray="6 4"/><text x="120" y="76" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#efe9dd">${label}</text><text x="120" y="100" text-anchor="middle" font-family="monospace" font-size="10" fill="${accent}">MOUNTABLE SLOT</text></svg>`,
  )}`;

/** 内置可热挂载 DLC / 皮肤 / 人物包 / 资源包 / 操作包（已首批实装生成立绘、世界树主视觉与舞台插画） */
export const BUILTIN_MOUNTABLE_PACKS: MountablePack[] = [
  {
    uid: 'sz:skin:pack_female_modern_01',
    id: 'pack-female-modern-orthodox-premium',
    name: '纸上造物 · 梅雨宣笺（首发实装）',
    packKind: 'skin',
    version: '1.1.0',
    matrix: {
      audience: 'female',
      positioning: 'premium',
      culture: 'eastern',
      era: 'modern',
      mode: 'orthodox',
      subGenres: ['言情', '都市悬疑', '精品文学'],
    },
    description: '暖宣纸工作台 + 黄铜朱砂印记 + 鎏金世界树主舞台 + 实装角色立绘与梅雨舞台插画。',
    isPlaceholderArt: false,
    themeTokens: tokensToCssVars(PAPER_CRAFT_DEFAULT),
    artSlots: [
      {
        slotId: 'slot-avatar-protagonist',
        kind: 'avatar',
        recommendedSpec: '3:4 立绘（沈知微 · 鎏金纸雕塔罗版，支持上传替换）',
        placeholderSvg: makePlaceholderSvg('主角立绘槽位', '#b33b2c'),
        mountedUrl: ART_ASSET_MAP.portraitProtagonist,
      },
      {
        slotId: 'slot-avatar-foil',
        kind: 'avatar',
        recommendedSpec: '3:4 精绘立绘（顾砚舟 · 雨夜持伞写实插画）',
        placeholderSvg: makePlaceholderSvg('对手立绘槽位', '#a5793a'),
        mountedUrl: ART_ASSET_MAP.portraitFoil,
      },
      {
        slotId: 'slot-avatar-ally',
        kind: 'avatar',
        recommendedSpec: '3:4 立绘（林野 · 码头记者插画）',
        placeholderSvg: makePlaceholderSvg('协作者立绘槽位', '#2c6b5b'),
        mountedUrl: ART_ASSET_MAP.portraitAlly,
      },
      {
        slotId: 'slot-stage-bg',
        kind: 'stage-bg',
        recommendedSpec: '16:9 世界树主视觉精绘 Key Art',
        placeholderSvg: makePlaceholderSvg('舞台背景槽位', '#d4a65a'),
        mountedUrl: ART_ASSET_MAP.worldTreeHero,
      },
    ],
    operationLayout: {
      defaultView: 'tree',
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
    version: '1.1.0',
    matrix: {
      audience: 'general',
      positioning: 'premium',
      culture: 'fusion',
      era: 'modern',
      mode: 'unorthodox',
      subGenres: ['剧本杀', '克苏鲁', '新怪谈', '酒馆AI'],
    },
    description: '严守深色舞台规范（底色 #0e0f13 禁纯黑 + 鎏金光晕纵深），配实装临江雨夜剧场与世界树主画。',
    isPlaceholderArt: false,
    themeTokens: tokensToCssVars(DARK_INK_THEATER),
    artSlots: [
      {
        slotId: 'slot-stage-bg',
        kind: 'stage-bg',
        recommendedSpec: '16:9 世界树深色星辉主视觉',
        placeholderSvg: makePlaceholderSvg('深色舞台槽位', '#d4a65a'),
        mountedUrl: ART_ASSET_MAP.worldTreeHero,
      },
      {
        slotId: 'slot-scene-rain',
        kind: 'stage-bg',
        recommendedSpec: '16:9 临江旧城梅雨夜舞台',
        placeholderSvg: makePlaceholderSvg('雨夜剧场槽位', '#de5b4a'),
        mountedUrl: ART_ASSET_MAP.stageLinjiang,
      },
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
    version: '1.1.0',
    matrix: {
      audience: 'male',
      positioning: 'general',
      culture: 'eastern',
      era: 'ancient',
      mode: 'unorthodox',
      subGenres: ['修仙', '反套路', '玄幻', '网文'],
    },
    description: '竹简底色 + 水墨金峰星盘封面 + 男频高频标签快捷栏（屌丝/天降猛男/稳健流/反套路）。',
    isPlaceholderArt: false,
    themeTokens: tokensToCssVars(MALE_EASTERN_XUANHUAN),
    artSlots: [
      {
        slotId: 'slot-map-tile',
        kind: 'map-tile',
        recommendedSpec: '水墨金峰山海图卷封面',
        placeholderSvg: makePlaceholderSvg('水墨地图图块槽', '#996c2e'),
        mountedUrl: ART_ASSET_MAP.bannerXuanhuan,
      },
      {
        slotId: 'slot-prop-icon',
        kind: 'prop-icon',
        recommendedSpec: '法宝/功法/灵石图标包（支持上传自定义替换）',
        placeholderSvg: makePlaceholderSvg('器物法宝图标槽', '#a82f22'),
      },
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
    description: '可挂载操作界面包：默认收起次要栏位，前置四引擎平行 N 稿对比与状态机黄铜骰控制条。',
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
    name: '临江旧城 · 场景与立绘精品资源包',
    packKind: 'resource-pack',
    version: '1.1.0',
    matrix: {
      audience: 'female',
      positioning: 'premium',
      culture: 'eastern',
      era: 'modern',
      mode: 'orthodox',
      subGenres: ['民国风', '旧城建筑', '器物考据'],
    },
    description: '已内置临江梅雨夜骑楼河岸舞台图与主角立绘集，支持创作者拖拽上传任意 PNG/WebP 覆盖挂载。',
    isPlaceholderArt: false,
    themeTokens: {},
    artSlots: [
      {
        slotId: 'slot-arch-arcade',
        kind: 'stage-bg',
        recommendedSpec: '16:9 临江骑楼雨夜场景',
        placeholderSvg: makePlaceholderSvg('骑楼建筑槽位', '#2c6b5b'),
        mountedUrl: ART_ASSET_MAP.stageLinjiang,
      },
      {
        slotId: 'slot-avatar-gu',
        kind: 'avatar',
        recommendedSpec: '顾砚舟 精绘立绘',
        placeholderSvg: makePlaceholderSvg('顾砚舟立绘槽', '#a5793a'),
        mountedUrl: ART_ASSET_MAP.portraitFoil,
      },
    ],
    recommendedAssistantUids: [],
  },
];
