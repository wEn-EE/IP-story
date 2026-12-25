import { z } from 'zod';
import { DepthModeSchema } from './object.js';
import { UidSchema } from './uid.js';

export const MapLayerKindSchema = z.enum([
  'terrain',
  'climate',
  'biome',
  'political',
  'routes',
  'poi',
  'annotation',
  'custom',
]);
export type MapLayerKind = z.infer<typeof MapLayerKindSchema>;

export const MapLayerSchema = z.object({
  id: z.string(),
  name: z.string(),
  kind: MapLayerKindSchema,
  visible: z.boolean().default(true),
  opacity: z.number().min(0).max(1).default(1),
  z: z.number().optional(),
  sourceRef: z.string().optional(),
});
export type MapLayer = z.infer<typeof MapLayerSchema>;

export const MapPointSchema = z.object({
  x: z.number(),
  y: z.number(),
});
export type MapPoint = z.infer<typeof MapPointSchema>;

export const MapFeatureSchema = z.object({
  id: z.string(),
  layerId: z.string(),
  geometryType: z.enum(['polygon', 'polyline', 'point']),
  points: z.array(MapPointSchema),
  label: z.string().optional(),
  color: z.string().optional(),
  props: z.record(z.string(), z.unknown()).default({}),
});
export type MapFeature = z.infer<typeof MapFeatureSchema>;

export const PoiKindSchema = z.enum([
  'capital',
  'city',
  'town',
  'village',
  'landmark',
  'ruin',
  'dungeon',
  'port',
  'campus',
  'building',
  'custom',
]);
export type PoiKind = z.infer<typeof PoiKindSchema>;

export const PoiSchema = z.object({
  uid: UidSchema,
  name: z.string().min(1),
  kind: PoiKindSchema,
  x: z.number(),
  y: z.number(),
  regionUid: UidSchema.optional(),
  description: z.string().default(''),
  population: z.number().int().nonnegative().optional(),
  architectureStyle: z.string().optional(),
  lore: UidSchema.optional(),
  tags: z.array(z.string()).optional(),
});
export type Poi = z.infer<typeof PoiSchema>;

export const RegionDeepSchema = z.object({
  koppen: z.string().default(''),
  monsoon: z.string().default(''),
  currents: z.string().default(''),
  biomes: z.array(z.string()).default([]),
  settlement: z.array(z.string()).default([]),
  products: z.array(z.string()).default([]),
  economy: z.number().min(0).max(100).default(50),
  military: z.number().min(0).max(100).default(50),
  population: z.number().nonnegative().default(0),
  unrest: z.number().min(0).max(100).default(10),
});
export type RegionDeep = z.infer<typeof RegionDeepSchema>;

export const RegionSchema = z.object({
  uid: UidSchema,
  name: z.string().min(1),
  color: z.string(),
  polygon: z.array(MapPointSchema),
  factionUid: UidSchema.optional(),
  biome: z.string().default('temperate_forest'),
  climateZone: z.string().default('温和季风区'),
  monsoonPattern: z.string().default(''),
  oceanCurrent: z.string().default(''),
  urbanRuralMix: z.string().default(''),
  architectureNotes: z.string().default(''),
  capitalName: z.string().optional(),
  tags: z.array(z.string()).optional(),
  deep: RegionDeepSchema.optional(),
});
export type Region = z.infer<typeof RegionSchema>;

export const MapBindingKindSchema = z.enum(['node', 'event', 'character', 'lore', 'faction']);
export type MapBindingKind = z.infer<typeof MapBindingKindSchema>;

export const MapBindingSchema = z.object({
  locationUid: UidSchema,
  target: UidSchema,
  kind: MapBindingKindSchema,
  label: z.string().optional(),
});
export type MapBinding = z.infer<typeof MapBindingSchema>;

export const MapStyleSchema = z.object({
  palette: z.enum(['parchment', 'ink-dark', 'modern-transit', 'satellite-stylized']).default('parchment'),
  seaColor: z.string().default('#d8e2e6'),
  landColor: z.string().default('#efe8d8'),
  gridVisible: z.boolean().default(true),
  paper: z.string().optional(),
  ink: z.string().optional(),
  accent: z.string().optional(),
  labelFont: z.string().optional(),
  textureRef: z.string().optional(),
  iconPack: z.string().optional(),
});
export type MapStyle = z.infer<typeof MapStyleSchema>;

export const MapDocumentSchema = z.object({
  uid: UidSchema,
  work: UidSchema,
  title: z.string().min(1),
  seed: z.number().int().default(42),
  width: z.number().positive().default(1000),
  height: z.number().positive().default(640),
  canvas: z
    .object({
      width: z.number().positive(),
      height: z.number().positive(),
      projection: z.literal('planar').default('planar'),
    })
    .optional(),
  depthMode: DepthModeSchema.default('normal'),
  layers: z.array(MapLayerSchema).default([]),
  features: z.array(MapFeatureSchema).default([]),
  pois: z.array(PoiSchema).default([]),
  regions: z.array(RegionSchema).default([]),
  bindings: z.array(MapBindingSchema).default([]),
  style: MapStyleSchema.default({}),
  source: z
    .object({
      kind: z.enum(['procedural', 'azgaar-json', 'azgaar-iframe', 'imported-svg', 'tmx', 'blank', 'drawn']),
      ref: z.string().optional(),
      importedAt: z.string().optional(),
      rawMeta: z.record(z.string(), z.unknown()).optional(),
    })
    .optional(),
});
export type MapDocument = z.infer<typeof MapDocumentSchema>;
