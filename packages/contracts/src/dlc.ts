import { z } from 'zod';
import { MapFeatureSchema, MapLayerSchema, MapStyleSchema, PoiSchema, RegionSchema } from './map.js';
import { PersonaSheetSchema } from './persona.js';

/**
 * 创世新作 4-Layer DLC 完整契约（遵循 2026-12-25-DLC规划与补全提示词.md）
 * DLC = 美术层 + 资源包层（地图/人物） + 风格助手层（≥20 golden cases） + 套路卡层（内置不外露）
 */

export const DlcAudienceSchema = z.enum(['male', 'female', 'general']);
export type DlcAudience = z.infer<typeof DlcAudienceSchema>;

export const DlcTierSchema = z.enum(['premium', 'mass', 'art']);
export type DlcTier = z.infer<typeof DlcTierSchema>;

export const DlcEraSchema = z.enum(['ancient', 'modern', 'future']);
export type DlcEra = z.infer<typeof DlcEraSchema>;

export const DlcMysteryModeSchema = z.enum(['orthodox', 'unorthodox']);
export type DlcMysteryMode = z.infer<typeof DlcMysteryModeSchema>;

export const DlcBatchSchema = z.enum(['P0', 'P1', 'P2', 'P3', 'P4']);
export type DlcBatch = z.infer<typeof DlcBatchSchema>;

export const DlcReviewStatusSchema = z.enum(['draft', 'pending-review', 'gate-passed', 'published', 'deprecated']);
export type DlcReviewStatus = z.infer<typeof DlcReviewStatusSchema>;

export const DlcMatrixAxesSchema = z.object({
  audience: DlcAudienceSchema,
  tier: DlcTierSchema,
  era: DlcEraSchema,
  mysteryMode: DlcMysteryModeSchema,
  specialTheme: z.string().optional(),
  crossAxisCompatible: z.boolean().default(false),
});
export type DlcMatrixAxes = z.infer<typeof DlcMatrixAxesSchema>;

export const HexColorSchema = z.string().regex(/^#[0-9a-fA-F]{6}$/, '必须为 6 位 HEX 色值');

export const DlcPaletteLockSchema = z.object({
  lockName: z.string().min(1),
  tolerancePct: z.number().min(1).max(20).default(10),
  paperBase: HexColorSchema,
  inkLine: HexColorSchema,
  primary: HexColorSchema,
  secondary: HexColorSchema,
  accent: HexColorSchema,
  forbidden: z.array(HexColorSchema).min(1),
  workbenchMode: z.enum(['light', 'dark']).default('light'),
  cssVars: z.record(z.string(), z.string()).default({}),
});
export type DlcPaletteLock = z.infer<typeof DlcPaletteLockSchema>;

export const DlcArtSlotCategorySchema = z.enum([
  'portrait',
  'expression',
  'scene',
  'map-asset',
  'ui-skin',
  'share-card',
  'icon-24px',
]);
export type DlcArtSlotCategory = z.infer<typeof DlcArtSlotCategorySchema>;

export const DlcArtSlotSpecSchema = z.object({
  slotId: z.string().min(1),
  label: z.string().min(1),
  category: DlcArtSlotCategorySchema,
  productionStatus: z.enum(['mounted', '待生产槽位']),
  aspectRatio: z.string().default('3:4'),
  resolutionSpec: z.string().min(1),
  prompt: z.string().min(20).max(512),
  negativePrompt: z.string().min(10),
  seedStrategy: z.string().min(4),
  blindTestNote: z.string().min(4),
  mountedUrl: z.string().optional(),
  expressions: z.array(z.string()).optional(),
});
export type DlcArtSlotSpec = z.infer<typeof DlcArtSlotSpecSchema>;

export const DlcArtPackSchema = z.object({
  globalStyleAnchor: z.string().min(20),
  paletteLock: DlcPaletteLockSchema,
  negativePromptBase: z.string().min(10),
  motionWhitelist: z.array(z.string()).min(2),
  motionBlacklist: z.array(z.string()).min(2),
  blindTestMethod: z.string().min(10),
  slots: z.array(DlcArtSlotSpecSchema).min(8),
});
export type DlcArtPack = z.infer<typeof DlcArtPackSchema>;

export const DlcMapSkeletonSchema = z.object({
  skeletonId: z.string().min(1),
  dlcId: z.string().min(1),
  title: z.string().min(1),
  archetype: z.string().min(1), // 如：街区路网 / 宅院平面图 / 城邦疆域 / 密室楼层 / 校园平面 / 回环楼道
  description: z.string().min(1),
  width: z.number().positive().default(1000),
  height: z.number().positive().default(640),
  poiSemantics: z.array(z.string()).min(3),
  namingRules: z.array(z.string()).min(2),
  layerConventions: z.array(z.string()).min(3),
  exportRules: z.array(z.string()).min(2),
  enabledDeepGeoGroups: z.array(z.string()).min(2),
  style: MapStyleSchema,
  layers: z.array(MapLayerSchema).min(4),
  regions: z.array(RegionSchema).min(2),
  pois: z.array(PoiSchema).min(3),
  features: z.array(MapFeatureSchema).default([]),
});
export type DlcMapSkeleton = z.infer<typeof DlcMapSkeletonSchema>;

export const DlcPersonaEmbryoSchema = z.object({
  embryoId: z.string().min(1),
  dlcId: z.string().min(1),
  label: z.string().min(1),
  archetypeRole: z.string().min(1), // 可复用胚子定位（绝非成品版权IP角色）
  identityTemplate: z.string().min(1),
  motivationCluster: z.array(z.string()).min(2),
  resources: z.array(z.string()).min(2),
  flaws: z.array(z.string()).min(2),
  addressingEtiquette: z.string().min(1),
  signatureProps: z.array(z.string()).min(2),
  defaultGreeting: z.string().min(4),
  altGreetings: z.array(z.string()).min(2),
  tabooWords: z.array(z.string()).min(2),
  oocGuardrails: z.array(z.string()).min(2),
  dimensions14: z.record(z.string(), z.number().min(0).max(20)),
  voiceFingerprint: z.object({
    selfAddress: z.string().min(1),
    catchphrases: z.array(z.string()).min(1),
    tabooWords: z.array(z.string()).min(1),
    rhythm: z.enum(['short-sharp', 'measured', 'poetic-archaic', 'casual']),
  }),
  beliefBoundary: z.object({
    knows: z.array(z.string()).min(1),
    unknown: z.array(z.string()).min(1),
    falseBeliefs: z.array(z.string()).default([]),
  }),
  sheetSeed: PersonaSheetSchema,
  tavernCompat: z.object({
    spec: z.literal('chara_card_v3').default('chara_card_v3'),
    extensionNamespace: z.literal('ip_hua_v1').default('ip_hua_v1'),
    losslessRoundtrip: z.boolean().default(true),
  }),
});
export type DlcPersonaEmbryo = z.infer<typeof DlcPersonaEmbryoSchema>;

export const DlcGoldenCaseSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  sceneType: z.string().min(1),
  changeChain: z.string().min(8),
  beliefBoundary: z.object({
    knows: z.array(z.string()).min(1),
    unknown: z.array(z.string()).min(1),
  }),
  expectedFirstSentence: z.string().min(6),
  expectedTraits: z.array(z.string()).min(2),
  forbiddenWords: z.array(z.string()).min(2),
  minChars: z.number().int().min(300).default(300),
  maxChars: z.number().int().max(2500).default(2500),
  referenceOutput: z.string().min(300),
  failureExample: z.object({
    badOutput: z.string().min(20),
    failureReason: z.string().min(6),
    violates: z.enum(['forbidden_word', 'belief_leak', 'no_first_sentence_progress', 'length_out_of_range', 'ooc_or_anachronism']),
  }),
});
export type DlcGoldenCase = z.infer<typeof DlcGoldenCaseSchema>;

export const DlcAssistantSpecSchema = z.object({
  assistantId: z.string().min(1),
  dlcId: z.string().min(1),
  name: z.string().min(1),
  role: z.enum(['style-polisher', 'narrative-director', 'worldview-keeper', 'persona-actor']),
  engineSlots: z.array(z.enum(['persona', 'narrative', 'worldview', 'polish'])).min(1),
  stateMachineBoundary: z.string().min(10),
  systemPrompt: z.string().min(40),
  inputContract: z.array(z.string()).min(3),
  outputContract: z.array(z.string()).min(2),
  styleRules: z.array(z.string()).min(3),
  pacingRules: z.array(z.string()).min(2),
  forbiddenWords: z.array(z.string()).min(5),
  fallbackPolicy: z.string().min(10),
  version: z.string().default('1.0.0'),
  rollbackNote: z.string().min(8),
  multiModelCompareReady: z.boolean().default(true),
  offlineProceduralAvailable: z.boolean().default(true),
  goldenCases: z.array(DlcGoldenCaseSchema).min(20),
});
export type DlcAssistantSpec = z.infer<typeof DlcAssistantSpecSchema>;

/** 隐藏套路卡四模块公开枚举（前端与公开 API 仅可暴露这 4 个入口！） */
export const TropePublicModuleKeySchema = z.enum(['定人', '定场', '定局', '定钩']);
export type TropePublicModuleKey = z.infer<typeof TropePublicModuleKeySchema>;

export const TropePublicOptionSchema = z.object({
  optionId: z.string().min(1),
  label: z.string().min(1),
  hint: z.string().min(1),
});
export type TropePublicOption = z.infer<typeof TropePublicOptionSchema>;

export const TropePublicModuleSchema = z.object({
  key: TropePublicModuleKeySchema,
  title: z.string().min(1),
  subtitle: z.string().min(1),
  options: z.array(TropePublicOptionSchema).min(3),
});
export type TropePublicModule = z.infer<typeof TropePublicModuleSchema>;

/** 内部隐藏配方：严禁通过任何公开 UI / API 序列化返回给终端用户 */
export const TropeInternalRecipeSchema = z.object({
  recipeId: z.string().min(1),
  matchAxes: z.object({
    dingRen: z.string().optional(),
    dingChang: z.string().optional(),
    dingJu: z.string().optional(),
    dingGou: z.string().optional(),
    keywords: z.array(z.string()).default([]),
  }),
  internalWeight: z.number().positive(),
  openingBeatTemplate: z.string().min(10),
  escalationBeatTemplate: z.string().min(10),
  twistBeatTemplate: z.string().min(10),
  hookBeatTemplate: z.string().min(10),
  candidateDirections: z.array(z.string()).min(3),
  originalityAssertion: z.string().min(8),
});
export type TropeInternalRecipe = z.infer<typeof TropeInternalRecipeSchema>;

export const DlcHiddenTropePackSchema = z.object({
  tropePackId: z.string().min(1),
  dlcId: z.string().min(1),
  exposurePolicy: z.literal('four-modules-only-sealed-internals').default('four-modules-only-sealed-internals'),
  targetFirstFinishMinutes: z.number().max(30).default(20),
  publicModules: z.array(TropePublicModuleSchema).length(4),
  internalRecipes: z.array(TropeInternalRecipeSchema).min(4),
  observability: z.object({
    anonymousAggregationDefaultOn: z.literal(false).default(false),
    trackedMetrics: z.array(z.string()).min(5),
  }),
});
export type DlcHiddenTropePack = z.infer<typeof DlcHiddenTropePackSchema>;

export const DlcPricingSchema = z.object({
  isFreeHook: z.boolean().default(false),
  assistantPoints: z.number().int().nonnegative(),
  artPackPoints: z.number().int().nonnegative(),
  bundlePoints: z.number().int().nonnegative(),
  creatorSharePct: z.number().min(0).max(100).default(85),
  noDarkPatterns: z.literal(true).default(true), // 禁诱导续费、禁隐藏取消、禁盲盒
  notes: z.string().default(''),
});
export type DlcPricing = z.infer<typeof DlcPricingSchema>;

export const DlcManifestSchema = z.object({
  dlcId: z.string().min(1),
  name: z.string().min(1),
  subtitle: z.string().min(1),
  version: z.string().default('1.0.0'),
  batch: DlcBatchSchema,
  axes: DlcMatrixAxesSchema,
  dependencies: z.array(z.string()).default([]),
  reviewStatus: DlcReviewStatusSchema,
  ageRating: z.literal('all-ages-default').default('all-ages-default'),
  r18OverseasReserved: z.boolean().default(true),
  originalityBase: z.literal('original-and-public-domain-only').default('original-and-public-domain-only'),
  paletteLock: DlcPaletteLockSchema,
  layerStatus: z.object({
    art: z.enum(['ready', 'slots-and-prompts-ready-raster-pending', 'planned']),
    resources: z.enum(['ready', 'planned']),
    assistant: z.enum(['ready', 'planned']),
    tropes: z.enum(['ready', 'planned']),
  }),
  artSlotCount: z.number().int().nonnegative(),
  mountedArtSlotCount: z.number().int().nonnegative(),
  pendingArtSlotCount: z.number().int().nonnegative(),
  mapSkeletonIds: z.array(z.string()).min(3),
  personaEmbryoIds: z.array(z.string()).min(3),
  assistantId: z.string().min(1),
  tropePackId: z.string().min(1),
  pricing: DlcPricingSchema,
  aiDisclosureRequired: z.literal(true).default(true),
  offlineCapable: z.literal(true).default(true),
});
export type DlcManifest = z.infer<typeof DlcManifestSchema>;

export const DlcBundleSchema = z.object({
  manifest: DlcManifestSchema,
  artPack: DlcArtPackSchema,
  mapSkeletons: z.array(DlcMapSkeletonSchema).min(3),
  personaEmbryos: z.array(DlcPersonaEmbryoSchema).min(3),
  assistant: DlcAssistantSpecSchema,
  hiddenTropePack: DlcHiddenTropePackSchema,
});
export type DlcBundle = z.infer<typeof DlcBundleSchema>;

export const DlcMatrixEntrySchema = z.object({
  dlcId: z.string().min(1),
  name: z.string().min(1),
  batch: DlcBatchSchema,
  axes: DlcMatrixAxesSchema,
  status: z.enum(['ready', 'in-progress', 'planned']),
  artRasterStatus: z.enum(['mounted', '待生产槽位', 'planned']),
  manifestPath: z.string().optional(),
  summary: z.string().min(4),
});
export type DlcMatrixEntry = z.infer<typeof DlcMatrixEntrySchema>;

export const DlcMatrixRegistrySchema = z.object({
  schemaVersion: z.string().default('1.0.0'),
  updatedAt: z.string(),
  originDlcId: z.literal('dlc-00-origin').default('dlc-00-origin'),
  axesDefinition: z.object({
    audience: z.array(DlcAudienceSchema),
    tier: z.array(DlcTierSchema),
    era: z.array(DlcEraSchema),
    mysteryMode: z.array(DlcMysteryModeSchema),
    specialThemes: z.array(z.string()),
  }),
  entries: z.array(DlcMatrixEntrySchema).min(10),
});
export type DlcMatrixRegistry = z.infer<typeof DlcMatrixRegistrySchema>;

/** 公开给 UI 的套路卡选择器载荷：绝对不含 internalRecipes / internalWeight / beatTemplate */
export interface PublicTropeSelectorView {
  dlcId: string;
  tropePackId: string;
  targetFirstFinishMinutes: number;
  modules: TropePublicModule[];
}

export interface DlcGoldenCaseResult {
  caseId: string;
  title: string;
  passed: boolean;
  firstSentenceProgressed: boolean;
  forbiddenWordHits: string[];
  beliefLeakHits: string[];
  charCount: number;
  lengthCompliant: boolean;
  failureSampleRejected: boolean;
  notes: string[];
}

export interface DlcAssistantEvalReport {
  dlcId: string;
  assistantId: string;
  assistantName: string;
  totalCases: number;
  passedCases: number;
  passRate: number;
  totalForbiddenHits: number;
  totalBeliefLeaks: number;
  firstSentenceProgressRate: number;
  failureSamplesRejectedRate: number;
  crossBranchConsistencyScore: number;
  gatePassed: boolean;
  caseResults: DlcGoldenCaseResult[];
  ranAt: string;
}

export interface DlcAcceptanceGateReport {
  dlcId: string;
  name: string;
  originPrerequisiteMet: boolean;
  fourLayersComplete: boolean;
  artPromptsCompliant: boolean;
  artPendingRasterCount: number;
  assistantEval: DlcAssistantEvalReport;
  copyrightHits: string[];
  tropeBoundarySealed: boolean;
  offlineProceduralVerified: boolean;
  canPublishToWorkshop: boolean;
  blockers: string[];
  warnings: string[];
}
