import type {
  DlcAcceptanceGateReport,
  DlcAudience,
  DlcBatch,
  DlcBundle,
  DlcEra,
  DlcMatrixRegistry,
  DlcMysteryMode,
  DlcTier,
} from '@ip-hua/contracts';
import { DLC_00_ORIGIN } from './dlc-data/dlc-00-origin.js';
import { DLC_01_METRO_HEART } from './dlc-data/dlc-01-metro-heart.js';
import { DLC_02_URBAN_GAMBIT } from './dlc-data/dlc-02-urban-gambit.js';
import { DLC_03_CRIMSON_PALACE } from './dlc-data/dlc-03-crimson-palace.js';
import { DLC_THEME_CN_DREAMCORE } from './dlc-data/dlc-theme-cn-dreamcore.js';
import { DLC_THEME_GOTHIC_FORGE } from './dlc-data/dlc-theme-gothic-forge.js';
import { DLC_THEME_JP_CAMPUS } from './dlc-data/dlc-theme-jp-campus.js';
import { validateDlcBundle } from './dlc-engine.js';

/**
 * 创世新作内置 4-Layer DLC 目录（P0 原皮必居首位）
 */
export const BUILTIN_DLC_BUNDLES: DlcBundle[] = [
  DLC_00_ORIGIN,
  DLC_01_METRO_HEART,
  DLC_02_URBAN_GAMBIT,
  DLC_03_CRIMSON_PALACE,
  DLC_THEME_GOTHIC_FORGE,
  DLC_THEME_JP_CAMPUS,
  DLC_THEME_CN_DREAMCORE,
];

export function getDlcBundle(dlcId: string): DlcBundle | undefined {
  return BUILTIN_DLC_BUNDLES.find((b) => b.manifest.dlcId === dlcId);
}

export interface DlcFilter {
  audience?: DlcAudience;
  tier?: DlcTier;
  era?: DlcEra;
  mysteryMode?: DlcMysteryMode;
  batch?: DlcBatch;
  specialTheme?: string;
}

export function listDlcBundles(filter?: DlcFilter): DlcBundle[] {
  if (!filter) return BUILTIN_DLC_BUNDLES;
  return BUILTIN_DLC_BUNDLES.filter((b) => {
    const { axes, batch } = b.manifest;
    if (filter.audience && axes.audience !== filter.audience) return false;
    if (filter.tier && axes.tier !== filter.tier) return false;
    if (filter.era && axes.era !== filter.era) return false;
    if (filter.mysteryMode && axes.mysteryMode !== filter.mysteryMode) return false;
    if (filter.batch && batch !== filter.batch) return false;
    if (filter.specialTheme && axes.specialTheme !== filter.specialTheme) return false;
    return true;
  });
}

/**
 * 执行全量 9 条红线门禁校验（强制优先验证 DLC-00 原皮，再验证其余所有 DLC）
 */
export function validateAllBuiltinDlcs(): {
  originReport: DlcAcceptanceGateReport;
  reports: DlcAcceptanceGateReport[];
  allPassed: boolean;
} {
  const origin = getDlcBundle('dlc-00-origin');
  if (!origin) {
    throw new Error('Mandatory P0 bundle dlc-00-origin is missing from catalog.');
  }
  const originReport = validateDlcBundle(origin, { originDlcPassed: true });
  const reports: DlcAcceptanceGateReport[] = [originReport];
  for (const bundle of BUILTIN_DLC_BUNDLES) {
    if (bundle.manifest.dlcId === 'dlc-00-origin') continue;
    reports.push(validateDlcBundle(bundle, { originDlcPassed: originReport.canPublishToWorkshop }));
  }
  return {
    originReport,
    reports,
    allPassed: reports.every((r) => r.canPublishToWorkshop),
  };
}

/**
 * 机读五维 DLC 矩阵总表（覆盖 P0–P4 全部频向 × 档次 × 时代 × 本格/变格 × 特殊主题）
 * 诚实区分 ready / planned 与美术槽位的「待生产槽位」状态，绝不伪造完成。
 */
export const DLC_MATRIX_REGISTRY: DlcMatrixRegistry = {
  schemaVersion: '1.0.0',
  updatedAt: '2026-12-26T00:00:00.000Z',
  originDlcId: 'dlc-00-origin',
  axesDefinition: {
    audience: ['male', 'female', 'general'],
    tier: ['premium', 'mass', 'art'],
    era: ['ancient', 'modern', 'future'],
    mysteryMode: ['orthodox', 'unorthodox'],
    specialThemes: ['哥特重工', '日式校园', '中式梦核', '民俗怪谈', '赛博都市', '蒸汽海权'],
  },
  entries: [
    // P0
    {
      dlcId: 'dlc-00-origin',
      name: 'DLC-00 原皮 · 通用基线',
      batch: 'P0',
      axes: { audience: 'general', tier: 'premium', era: 'modern', mysteryMode: 'orthodox', crossAxisCompatible: true },
      status: 'ready',
      artRasterStatus: '待生产槽位',
      manifestPath: 'dlc/dlc-00-origin/manifest.json',
      summary: '免费平台基线（白描助手 20 例 + 4 通用地图骨架 + 4 通用人物胚 + 通用四模块隐藏套路卡；5 槽已实装，10 槽待生产）',
    },
    // P1
    {
      dlcId: 'dlc-01-metro-heart',
      name: 'DLC-01 都会心动',
      batch: 'P1',
      axes: { audience: 'female', tier: 'premium', era: 'modern', mysteryMode: 'orthodox', crossAxisCompatible: false },
      status: 'ready',
      artRasterStatus: '待生产槽位',
      manifestPath: 'dlc/dlc-01-metro-heart/manifest.json',
      summary: '女频 × 精品 × 现代 × 本格（心动笔 20 例 + 3 都市情感地图骨架 + 3 人物胚 + 隐藏套路卡；15 槽美术提示词已齐备，光栅图待生产）',
    },
    {
      dlcId: 'dlc-02-urban-gambit',
      name: 'DLC-02 都市棋局',
      batch: 'P1',
      axes: { audience: 'male', tier: 'premium', era: 'modern', mysteryMode: 'orthodox', crossAxisCompatible: false },
      status: 'ready',
      artRasterStatus: '待生产槽位',
      manifestPath: 'dlc/dlc-02-urban-gambit/manifest.json',
      summary: '男频 × 精品 × 现代 × 本格（落子 20 例 + 3 商战棋局地图骨架 + 3 人物胚 + 隐藏套路卡；15 槽美术提示词已齐备，光栅图待生产）',
    },
    {
      dlcId: 'dlc-03-crimson-palace',
      name: 'DLC-03 朱墙深锁',
      batch: 'P1',
      axes: { audience: 'female', tier: 'premium', era: 'ancient', mysteryMode: 'orthodox', crossAxisCompatible: false },
      status: 'ready',
      artRasterStatus: '待生产槽位',
      manifestPath: 'dlc/dlc-03-crimson-palace/manifest.json',
      summary: '女频 × 精品 × 古代 × 本格（深锁 20 例 + 3 宅院与坊市地图骨架 + 3 人物胚 + 隐藏套路卡；15 槽美术提示词已齐备，光栅图待生产）',
    },
    // P2 Planned Matrix Expansion
    {
      dlcId: 'dlc-04-iron-dynasty',
      name: 'DLC-04 关山策（男频古代本格）',
      batch: 'P2',
      axes: { audience: 'male', tier: 'premium', era: 'ancient', mysteryMode: 'orthodox', crossAxisCompatible: false },
      status: 'planned',
      artRasterStatus: 'planned',
      summary: '男频 × 精品 × 古代 × 本格：军政权谋、边塞沙盘地图骨架与硬核粮草/情报代价机制（规划中）',
    },
    {
      dlcId: 'dlc-05-orbital-broker',
      name: 'DLC-05 轨道掮客（男频未来变格）',
      batch: 'P2',
      axes: { audience: 'male', tier: 'premium', era: 'future', mysteryMode: 'unorthodox', crossAxisCompatible: false },
      status: 'planned',
      artRasterStatus: 'planned',
      summary: '男频 × 精品 × 未来 × 变格：近地轨道与赛博法则推演，含太空站拓扑骨架（规划中）',
    },
    {
      dlcId: 'dlc-06-fast-hook-modern',
      name: 'DLC-06 爽感快节奏（通用下沉现代）',
      batch: 'P2',
      axes: { audience: 'general', tier: 'mass', era: 'modern', mysteryMode: 'orthodox', crossAxisCompatible: false },
      status: 'planned',
      artRasterStatus: 'planned',
      summary: '通用 × 下沉 × 现代 × 本格：面向短平快试水用户，高频反转钩子与低成本批量产出（规划中）',
    },
    {
      dlcId: 'dlc-07-folk-legend-mass',
      name: 'DLC-07 江湖奇谭（通用下沉古代）',
      batch: 'P2',
      axes: { audience: 'general', tier: 'mass', era: 'ancient', mysteryMode: 'orthodox', crossAxisCompatible: false },
      status: 'planned',
      artRasterStatus: 'planned',
      summary: '通用 × 下沉 × 古代 × 本格：市井侠客、客栈镖局骨架与轻度爽感成长线（规划中）',
    },
    // P3 Planned Art & Unorthodox Lines
    {
      dlcId: 'dlc-08-paper-cinema-art',
      name: 'DLC-08 纸影策展（通用艺术现代）',
      batch: 'P3',
      axes: { audience: 'general', tier: 'art', era: 'modern', mysteryMode: 'orthodox', crossAxisCompatible: true },
      status: 'planned',
      artRasterStatus: 'planned',
      summary: '通用 × 艺术 × 现代 × 本格：独立电影式分镜叙事、留白美术与高审美分享卡（规划中）',
    },
    {
      dlcId: 'dlc-09-ink-chronicle-art',
      name: 'DLC-09 志怪手卷（女频艺术古代变格）',
      batch: 'P3',
      axes: { audience: 'female', tier: 'art', era: 'ancient', mysteryMode: 'unorthodox', crossAxisCompatible: false },
      status: 'planned',
      artRasterStatus: 'planned',
      summary: '女频 × 艺术 × 古代 × 变格：古典志怪、双时序叙事与残卷地图美学（规划中）',
    },
    {
      dlcId: 'dlc-10-midnight-folio-unorthodox',
      name: 'DLC-10 子夜异录（通用精品现代变格）',
      batch: 'P3',
      axes: { audience: 'general', tier: 'premium', era: 'modern', mysteryMode: 'unorthodox', crossAxisCompatible: true },
      status: 'planned',
      artRasterStatus: 'planned',
      summary: '通用 × 精品 × 现代 × 变格：规则怪谈、设定推演与多结局剧本杀线索图（规划中）',
    },
    // P4 Special Themes (ALL 3 COMPLETE & READY!)
    {
      dlcId: 'dlc-theme-gothic-forge',
      name: '铁穹圣铸 · 哥特重工专题包',
      batch: 'P4',
      axes: {
        audience: 'male',
        tier: 'premium',
        era: 'future',
        mysteryMode: 'unorthodox',
        specialTheme: '哥特重工',
        crossAxisCompatible: true,
      },
      status: 'ready',
      artRasterStatus: '待生产槽位',
      manifestPath: 'dlc/dlc-theme-gothic-forge/manifest.json',
      summary: '特殊主题（可跨轴组合）：100% 原创哥特重工术语（0 版权 IP 混入），铁铭助手 20 例 + 3 铸城/钟塔/轨舰地图 + 3 誓约人物胚 + 隐藏套路卡',
    },
    {
      dlcId: 'dlc-theme-jp-campus',
      name: '蝉鸣放学后 · 日式校园专题包',
      batch: 'P4',
      axes: {
        audience: 'female',
        tier: 'premium',
        era: 'modern',
        mysteryMode: 'orthodox',
        specialTheme: '日式校园',
        crossAxisCompatible: true,
      },
      status: 'ready',
      artRasterStatus: '待生产槽位',
      manifestPath: 'dlc/dlc-theme-jp-campus/manifest.json',
      summary: '特殊主题（可跨轴组合）：克制青春语感与季节光影，夏蝉助手 20 例 + 3 学园/天台/电车站地图 + 3 社团人物胚 + 隐藏套路卡',
    },
    {
      dlcId: 'dlc-theme-cn-dreamcore',
      name: '褪色楼道 · 中式梦核专题包',
      batch: 'P4',
      axes: {
        audience: 'general',
        tier: 'art',
        era: 'modern',
        mysteryMode: 'unorthodox',
        specialTheme: '中式梦核',
        crossAxisCompatible: true,
      },
      status: 'ready',
      artRasterStatus: '待生产槽位',
      manifestPath: 'dlc/dlc-theme-cn-dreamcore/manifest.json',
      summary: '特殊主题（可跨轴组合）：不解释的怪异与千禧日常细节（零 jump scare），旧墙助手 20 例 + 3 回环筒子楼/重复门牌/防空走廊地图 + 3 人物胚 + 隐藏套路卡',
    },
  ],
};
