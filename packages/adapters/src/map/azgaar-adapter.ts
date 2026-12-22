import ELK from 'elkjs/lib/elk.bundled.js';
import type { MapDocument, MapFeature, NarrativeGraph, Poi, Region, UID } from '@ip-hua/contracts';
import { createUid, mulberry32 } from '@ip-hua/core';

export interface ProceduralMapOptions {
  workUid: UID;
  title?: string;
  seed?: number;
  depthMode?: 'normal' | 'deep';
  theme?: 'eastern-archipelago' | 'modern-harbor' | 'continental-empire';
  palette?: MapDocument['style']['palette'];
}

const REGION_PRESETS = {
  'eastern-archipelago': [
    { name: '青岚洲', color: '#dcc8a6', biome: '温带季风山林', climateZone: '湿润梅雨区', monsoon: '东南暖湿季风充沛，夏秋多台风', current: '黑潮支流沿岸北上增温增湿', mix: '古镇水乡与山谷书院交错', arch: '黛瓦粉墙、飞檐木构' },
    { name: '玄霜北原', color: '#c8d2d9', biome: '寒温带针叶林原', climateZone: '半干旱冷风区', monsoon: '冬季西北干冷季风南下', current: '寒流交汇带来多雾渔场', mix: '边关堡寨与游牧商道', arch: '厚石砌墙、高烽燧塔楼' },
    { name: '沧澜群港', color: '#b7cdd4', biome: '亚热带河口湿地', climateZone: '海洋季风区', monsoon: '海陆风交替明显，昼夜雾气重', current: '潮汐顶托形成天然深水港', mix: '自由贸易港与旧船坞群', arch: '红砖货栈、骑楼长廊' },
    { name: '赤砂西境', color: '#dec2a8', biome: '内陆绿洲戈壁', climateZone: '大陆性干旱区', monsoon: '山脉雨影区，水汽难以深入', current: '无洋流影响，靠雪山融水灌溉', mix: '绿洲城邦与商旅驿站', arch: '夯土拱顶、坎儿井水网' },
  ],
  'modern-harbor': [
    { name: '老城骑楼区', color: '#dfd0b8', biome: '河谷历史街区', climateZone: '高湿闷热微气候', monsoon: '江风倒灌巷道', current: '潮汐感潮河段', mix: '历史文保街区与手工作坊', arch: '民国砖木骑楼与天井' },
    { name: '滨江金融岸', color: '#bccad6', biome: '人工填海港区', climateZone: '城市热岛+江风廊道', monsoon: '高楼狭管风明显', current: '深水航道', mix: '总部摩天楼与文创园区', arch: '钢玻幕墙与高架连廊' },
    { name: '七号工业旧港', color: '#cbb9ac', biome: '废弃港区冲积带', climateZone: '夜雾高频区', monsoon: '夜间逆温江雾滞留', current: '退潮露滩', mix: '仓储码头与临港城中村', arch: '锯齿厂房与钢架吊臂' },
  ],
  'continental-empire': [
    { name: '王冠高地', color: '#d8c5a3', biome: '温带落叶阔叶林', climateZone: '温和大陆性气候', monsoon: '西风带常年送雨', current: '北大西洋式暖流增温', mix: '王都城郭与领主庄园', arch: '尖拱石堡与钟楼广场' },
    { name: '铁雾峡湾', color: '#b9c6cf', biome: '冰川峡湾苔原', climateZone: '高纬海洋气候', monsoon: '极地东风与暖流对撞多暴雪', current: '深海寒暖流交汇', mix: '矿港要塞与造船厂', arch: '黑曜石堡垒与蒸汽塔' },
    { name: '翡翠河谷', color: '#c4d4b9', biome: '冲积平原农田', climateZone: '肥沃暖温带', monsoon: '雨热同期利于双季耕作', current: '内陆河网密布', mix: '粮仓重镇与水运枢纽', arch: '半木结构廊桥与风车磨坊' },
  ],
};

const POI_KINDS: Poi['kind'][] = ['city', 'port', 'landmark', 'building', 'town', 'campus'];

/**
 * 离线程序性世界地图生成器（<50ms 生成完整分层/地理学深度/POI/路线 MapDocument，满足 10 秒生成验收）
 */
export function generateProceduralMap(options: ProceduralMapOptions): MapDocument {
  const seed = options.seed ?? Math.floor(Math.random() * 999999);
  const rng = mulberry32(seed);
  const width = 1000;
  const height = 620;
  const theme = options.theme ?? 'eastern-archipelago';
  const presets = REGION_PRESETS[theme];

  const regions: Region[] = [];
  const pois: Poi[] = [];
  const features: MapFeature[] = [];

  const cols = presets.length <= 3 ? presets.length : 2;
  const rows = Math.ceil(presets.length / cols);
  const cellW = (width - 140) / cols;
  const cellH = (height - 120) / rows;

  presets.forEach((preset, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const cx = 70 + col * cellW + cellW * (0.45 + rng() * 0.12);
    const cy = 60 + row * cellH + cellH * (0.45 + rng() * 0.12);
    const rx = cellW * (0.4 + rng() * 0.08);
    const ry = cellH * (0.38 + rng() * 0.08);

    const sides = 9;
    const polygon = Array.from({ length: sides }, (_, s) => {
      const ang = (s / sides) * Math.PI * 2;
      const jitter = 0.78 + rng() * 0.36;
      return {
        x: Math.round(cx + Math.cos(ang) * rx * jitter),
        y: Math.round(cy + Math.sin(ang) * ry * jitter),
      };
    });

    const regionUid = createUid('region');
    regions.push({
      uid: regionUid,
      name: preset.name,
      color: preset.color,
      polygon,
      biome: preset.biome,
      climateZone: preset.climateZone,
      monsoonPattern: preset.monsoon,
      oceanCurrent: preset.current,
      urbanRuralMix: preset.mix,
      architectureNotes: preset.arch,
    });

    // Generate 2 POIs per region
    const suffixes = ['主城', '旧港', '书楼', '议事厅', '驿站', '钟楼'];
    for (let k = 0; k < 2; k++) {
      const px = Math.round(cx + (rng() - 0.5) * rx * 0.85);
      const py = Math.round(cy + (rng() - 0.5) * ry * 0.85);
      pois.push({
        uid: createUid('poi'),
        name: `${preset.name} · ${suffixes[(idx * 2 + k) % suffixes.length]}`,
        kind: POI_KINDS[(idx + k) % POI_KINDS.length],
        x: px,
        y: py,
        regionUid,
        description: `${preset.biome}核心节点，建筑特征：${preset.arch}`,
        population: Math.round(5000 + rng() * 120000),
        architectureStyle: preset.arch,
      });
    }
  });

  // Connect POIs with organic route polylines
  if (pois.length >= 2) {
    for (let i = 0; i < pois.length - 1; i++) {
      const a = pois[i];
      const b = pois[i + 1];
      const midX = Math.round((a.x + b.x) / 2 + (rng() - 0.5) * 40);
      const midY = Math.round((a.y + b.y) / 2 + (rng() - 0.5) * 35);
      features.push({
        id: `route-${i}`,
        layerId: 'routes',
        geometryType: 'polyline',
        points: [
          { x: a.x, y: a.y },
          { x: midX, y: midY },
          { x: b.x, y: b.y },
        ],
        label: `${a.name} → ${b.name}`,
        color: '#9c3d2c',
        props: { dashed: i % 2 === 1 },
      });
    }
  }

  // Deep geography monsoon/current vectors
  features.push({
    id: 'climate-monsoon-1',
    layerId: 'climate',
    geometryType: 'polyline',
    points: [
      { x: 860, y: 540 },
      { x: 640, y: 420 },
      { x: 380, y: 310 },
      { x: 180, y: 210 },
    ],
    label: '主季风/水汽通道',
    color: '#3a7ca5',
    props: { kind: 'monsoon-arrow' },
  });

  return {
    uid: createUid('map'),
    work: options.workUid,
    title: options.title ?? `程序生成世界地图 #${seed}`,
    seed,
    width,
    height,
    depthMode: options.depthMode ?? 'deep',
    layers: [
      { id: 'terrain', name: '陆块与地形', kind: 'terrain', visible: true, opacity: 1 },
      { id: 'climate', name: '季风与洋流（地理深度）', kind: 'climate', visible: true, opacity: 0.75 },
      { id: 'political', name: '行政与势力疆域', kind: 'political', visible: true, opacity: 0.9 },
      { id: 'routes', name: '道路与商路', kind: 'routes', visible: true, opacity: 1 },
      { id: 'poi', name: '关键地点 POI', kind: 'poi', visible: true, opacity: 1 },
    ],
    regions,
    pois,
    features,
    bindings: [],
    style: {
      palette: options.palette ?? 'parchment',
      seaColor: '#cfdbe0',
      landColor: '#f1e9d8',
      gridVisible: true,
    },
    source: { kind: 'procedural', importedAt: new Date().toISOString() },
  };
}

/**
 * Stage 1 Azgaar Fantasy Map Generator JSON 导出桥接（D41 / §3.1）
 * 兼容 Azgaar Full JSON 导出结构（info / pack.states / pack.burgs / pack.routes）
 */
export function importAzgaarJsonToMapDocument(workUid: UID, rawJson: string): MapDocument {
  const data = JSON.parse(rawJson) as {
    info?: { mapName?: string; seed?: string | number; width?: number; height?: number };
    pack?: {
      states?: Array<{ i: number; name?: string; color?: string; pole?: [number, number] }>;
      burgs?: Array<{ i: number; name?: string; x?: number; y?: number; population?: number; port?: number }>;
    };
  };

  const width = data.info?.width || 1000;
  const height = data.info?.height || 620;
  const seed = Number(data.info?.seed) || 1158;
  const scaleX = 1000 / width;
  const scaleY = 620 / height;

  const regions: Region[] = (data.pack?.states ?? [])
    .filter((s) => s && s.i > 0 && s.name)
    .slice(0, 16)
    .map((s) => {
      const cx = Math.round((s.pole?.[0] ?? 400) * scaleX);
      const cy = Math.round((s.pole?.[1] ?? 300) * scaleY);
      return {
        uid: createUid('region'),
        name: s.name || `疆域 ${s.i}`,
        color: s.color || '#d8c5a3',
        polygon: [
          { x: cx - 70, y: cy - 50 },
          { x: cx + 70, y: cy - 50 },
          { x: cx + 80, y: cy + 50 },
          { x: cx - 60, y: cy + 60 },
        ],
        biome: 'Azgaar 导入群落',
        climateZone: '导入气候带',
        monsoonPattern: '待配置深度季风参数',
        oceanCurrent: '待配置洋流参数',
        urbanRuralMix: 'Azgaar 城邦体系',
        architectureNotes: '可在深度模式补充地域建筑风格',
      };
    });

  const pois: Poi[] = (data.pack?.burgs ?? [])
    .filter((b) => b && b.i > 0 && b.name)
    .slice(0, 40)
    .map((b) => ({
      uid: createUid('poi'),
      name: b.name!,
      kind: b.port ? 'port' : 'city',
      x: Math.round((b.x ?? 300) * scaleX),
      y: Math.round((b.y ?? 300) * scaleY),
      description: `导入自 Azgaar（人口估约 ${Math.round((b.population ?? 1) * 1000)}）`,
      population: Math.round((b.population ?? 1) * 1000),
    }));

  return {
    uid: createUid('map'),
    work: workUid,
    title: data.info?.mapName || 'Azgaar 导入世界地图',
    seed,
    width: 1000,
    height: 620,
    depthMode: 'deep',
    layers: [
      { id: 'terrain', name: '陆块', kind: 'terrain', visible: true, opacity: 1 },
      { id: 'political', name: 'Azgaar 疆域', kind: 'political', visible: true, opacity: 0.9 },
      { id: 'poi', name: 'Azgaar 城镇 POI', kind: 'poi', visible: true, opacity: 1 },
    ],
    regions,
    pois,
    features: [],
    bindings: [],
    style: { palette: 'parchment', seaColor: '#cfdbe0', landColor: '#f1e9d8', gridVisible: true },
    source: { kind: 'azgaar-json', importedAt: new Date().toISOString() },
  };
}

/** elkjs 自动树形布局适配器（严格隔离于 packages/adapters，选用 EPL-2.0 许可 §7.3） */
export async function autoLayoutNarrativeGraph(
  graph: NarrativeGraph,
  direction: 'RIGHT' | 'DOWN' = 'RIGHT',
): Promise<NarrativeGraph> {
  const elk = new ELK();
  const elkGraph = {
    id: 'root',
    layoutOptions: {
      'elk.algorithm': 'layered',
      'elk.direction': direction,
      'elk.spacing.nodeNode': direction === 'DOWN' ? '60' : '58',
      'elk.layered.spacing.nodeNodeBetweenLayers': direction === 'DOWN' ? '95' : '115',
    },
    children: graph.nodes.map((n) => ({ id: n.uid, width: 235, height: 112 })),
    edges: graph.edges
      .filter((e) => graph.nodes.some((n) => n.uid === e.from) && graph.nodes.some((n) => n.uid === e.to))
      .map((e) => ({ id: e.uid, sources: [e.from], targets: [e.to] })),
  };

  const laidOut = await elk.layout(elkGraph);
  const posMap = new Map((laidOut.children ?? []).map((c) => [c.id, { x: Math.round(c.x ?? 0), y: Math.round(c.y ?? 0) }]));

  return {
    ...graph,
    nodes: graph.nodes.map((n) => ({
      ...n,
      position: posMap.get(n.uid) ?? n.position,
    })),
  };
}
