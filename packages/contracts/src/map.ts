import { z } from 'zod';
import { DepthModeSchema } from './object.js';
import { UidSchema } from './uid.js';

export const MapLayerSchema = z.object({
  id: z.string(),
  name: z.string(),
  kind: z.enum(['terrain', 'climate', 'biome', 'political', 'routes', 'poi', 'annotation']),
  visible: z.boolean().default(true),
  opacity: z.number().min(0).max(1).default(1),
});
export type MapLayer = z.infer<typeof MapLayerSchema>;

export const MapPointSchema = z.object({
  x: z.number(),
  y: z.number(),
});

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

export const PoiSchema = z.object({
  uid: UidSchema,
  name: z.string().min(1),
  kind: z.enum(['city', 'town', 'landmark', 'dungeon', 'port', 'campus', 'building', 'custom']),
  x: z.number(),
  y: z.number(),
  regionUid: UidSchema.optional(),
  description: z.string().default(''),
  population: z.number().int().nonnegative().optional(),
  architectureStyle: z.string().optional(),
});
export type Poi = z.infer<typeof PoiSchema>;

export const RegionSchema = z.object({
  uid: UidSchema,
  name: z.string().min(1),
  color: z.string(),
  polygon: z.array(MapPointSchema),
  factionUid: UidSchema.optional(),
  biome: z.string().default('temperate_forest'),
  climateZone: z.string().default('温和季风区'),
  monsoonPattern: z.string().default(''), // 深度地理学：季风
  oceanCurrent: z.string().default(''), // 深度地理学：洋流
  urbanRuralMix: z.string().default(''), // 深度地理学：城乡格局
  architectureNotes: z.string().default(''), // 深度地理学：建筑形态
});
export type Region = z.infer<typeof RegionSchema>;

export const MapBindingSchema = z.object({
  locationUid: UidSchema,
  target: UidSchema,
  kind: z.enum(['node', 'event', 'character', 'lore']),
  label: z.string().optional(),
});
export type MapBinding = z.infer<typeof MapBindingSchema>;

export const MapStyleSchema = z.object({
  palette: z.enum(['parchment', 'ink-dark', 'modern-transit', 'satellite-stylized']).default('parchment'),
  seaColor: z.string().default('#d8e2e6'),
  landColor: z.string().default('#efe8d8'),
  gridVisible: z.boolean().default(true),
});
export type MapStyle = z.infer<typeof MapStyleSchema>;

export const MapDocumentSchema = z.object({
  uid: UidSchema,
  work: UidSchema,
  title: z.string().min(1),
  seed: z.number().int().default(42),
  width: z.number().positive().default(1000),
  height: z.number().positive().default(640),
  depthMode: DepthModeSchema.default('normal'),
  layers: z.array(MapLayerSchema).default([]),
  features: z.array(MapFeatureSchema).default([]),
  pois: z.array(PoiSchema).default([]),
  regions: z.array(RegionSchema).default([]),
  bindings: z.array(MapBindingSchema).default([]),
  style: MapStyleSchema.default({}),
  source: z
    .object({
      kind: z.enum(['procedural', 'azgaar-json', 'azgaar-iframe', 'imported-svg']),
      importedAt: z.string().optional(),
      rawMeta: z.record(z.string(), z.unknown()).optional(),
    })
    .optional(),
});
export type MapDocument = z.infer<typeof MapDocumentSchema>;
