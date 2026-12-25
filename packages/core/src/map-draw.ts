import type { MapDocument, MapFeature, MapLayer, MapPoint, Poi, Region } from '@ip-hua/contracts';

export const DRAWN_LAYER_ID = 'drawn';

export const DRAWN_LAYER: MapLayer = {
  id: DRAWN_LAYER_ID,
  name: '手绘笔迹',
  kind: 'custom',
  visible: true,
  opacity: 1,
  z: 2,
  sourceRef: 'drawn',
};

export interface BrushStyle {
  color: string;
  width: number;
  opacity: number;
  layerId: string;
  filled: boolean;
}

export const DEFAULT_BRUSH: BrushStyle = {
  color: '#3f6f5f',
  width: 6,
  opacity: 0.9,
  layerId: DRAWN_LAYER_ID,
  filled: false,
};

export type DrawnGeometryKind = 'brush' | 'rect' | 'ellipse' | 'fill';

export interface DrawnFeatureOptions {
  id: string;
  points: MapPoint[];
  geometryType: MapFeature['geometryType'];
  brush: BrushStyle;
  kind: DrawnGeometryKind;
  label?: string;
}

export function makeDrawnFeature(opts: DrawnFeatureOptions): MapFeature {
  return {
    id: opts.id,
    layerId: opts.brush.layerId,
    geometryType: opts.geometryType,
    points: opts.points.map((p) => ({ x: p.x, y: p.y })),
    label: opts.label,
    color: opts.brush.color,
    props: {
      kind: opts.kind,
      drawn: true,
      brushWidth: opts.brush.width,
      brushOpacity: opts.brush.opacity,
      filled: opts.brush.filled,
    },
  };
}

export function isDrawnFeature(feat: MapFeature): boolean {
  return feat.props.drawn === true;
}

export function ensureDrawnLayer(doc: MapDocument): boolean {
  if (doc.layers.some((l) => l.id === DRAWN_LAYER_ID)) return false;
  doc.layers.push({ ...DRAWN_LAYER });
  return true;
}

function round1(v: number): number {
  return Math.round(v * 10) / 10;
}

export function clampPoint(p: MapPoint, width: number, height: number): MapPoint {
  return {
    x: round1(Math.min(width, Math.max(0, p.x))),
    y: round1(Math.min(height, Math.max(0, p.y))),
  };
}

export function clampPoints(points: MapPoint[], width: number, height: number): MapPoint[] {
  return points.map((p) => clampPoint(p, width, height));
}

export function dedupeStroke(points: MapPoint[], minDistance = 1.5): MapPoint[] {
  if (points.length === 0) return [];
  const out: MapPoint[] = [points[0]!];
  for (let i = 1; i < points.length; i++) {
    const p = points[i]!;
    const last = out[out.length - 1]!;
    if (Math.hypot(p.x - last.x, p.y - last.y) >= minDistance) out.push({ x: round1(p.x), y: round1(p.y) });
  }
  return out;
}

export function distanceToSegment(p: MapPoint, a: MapPoint, b: MapPoint): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return Math.hypot(p.x - a.x, p.y - a.y);
  const t = Math.min(1, Math.max(0, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

export function distanceToPolyline(p: MapPoint, points: MapPoint[], closed = false): number {
  if (points.length === 0) return Number.POSITIVE_INFINITY;
  if (points.length === 1) return Math.hypot(p.x - points[0]!.x, p.y - points[0]!.y);
  let min = Number.POSITIVE_INFINITY;
  for (let i = 1; i < points.length; i++) {
    min = Math.min(min, distanceToSegment(p, points[i - 1]!, points[i]!));
  }
  if (closed && points.length > 2) min = Math.min(min, distanceToSegment(p, points[points.length - 1]!, points[0]!));
  return min;
}

export function simplifyStroke(points: MapPoint[], tolerance = 2): MapPoint[] {
  if (points.length < 3) return points.map((p) => ({ x: p.x, y: p.y }));
  const keep = new Array<boolean>(points.length).fill(false);
  keep[0] = true;
  keep[points.length - 1] = true;
  const stack: Array<[number, number]> = [[0, points.length - 1]];
  while (stack.length) {
    const [start, end] = stack.pop()!;
    let maxDist = -1;
    let maxIdx = -1;
    const a = points[start]!;
    const b = points[end]!;
    for (let i = start + 1; i < end; i++) {
      const d = distanceToSegment(points[i]!, a, b);
      if (d > maxDist) {
        maxDist = d;
        maxIdx = i;
      }
    }
    if (maxDist > tolerance && maxIdx > 0) {
      keep[maxIdx] = true;
      stack.push([start, maxIdx], [maxIdx, end]);
    }
  }
  return points.filter((_, i) => keep[i]).map((p) => ({ x: p.x, y: p.y }));
}

export function smoothStroke(points: MapPoint[], passes = 1): MapPoint[] {
  let out = points.map((p) => ({ x: p.x, y: p.y }));
  for (let k = 0; k < Math.max(0, Math.min(4, passes)); k++) {
    if (out.length < 3) break;
    out = out.map((p, i) => {
      if (i === 0 || i === out.length - 1) return p;
      const prev = out[i - 1]!;
      const next = out[i + 1]!;
      return { x: round1((prev.x + 2 * p.x + next.x) / 4), y: round1((prev.y + 2 * p.y + next.y) / 4) };
    });
  }
  return out;
}

export function normalizeStroke(points: MapPoint[], maxPoints = 600): MapPoint[] {
  let out = simplifyStroke(smoothStroke(dedupeStroke(points), 1), 1.2);
  if (out.length > maxPoints) {
    const step = out.length / maxPoints;
    const sampled: MapPoint[] = [];
    for (let i = 0; i < maxPoints; i++) sampled.push(out[Math.floor(i * step)]!);
    out = sampled;
  }
  return out;
}

export function rectPolygon(a: MapPoint, b: MapPoint): MapPoint[] {
  const x1 = Math.min(a.x, b.x);
  const x2 = Math.max(a.x, b.x);
  const y1 = Math.min(a.y, b.y);
  const y2 = Math.max(a.y, b.y);
  return [
    { x: round1(x1), y: round1(y1) },
    { x: round1(x2), y: round1(y1) },
    { x: round1(x2), y: round1(y2) },
    { x: round1(x1), y: round1(y2) },
  ];
}

export function ellipsePolygon(a: MapPoint, b: MapPoint, segments = 48): MapPoint[] {
  const cx = (a.x + b.x) / 2;
  const cy = (a.y + b.y) / 2;
  const rx = Math.abs(b.x - a.x) / 2;
  const ry = Math.abs(b.y - a.y) / 2;
  const n = Math.max(8, Math.min(128, Math.round(segments)));
  const out: MapPoint[] = [];
  for (let i = 0; i < n; i++) {
    const th = (i / n) * Math.PI * 2;
    out.push({ x: round1(cx + Math.cos(th) * rx), y: round1(cy + Math.sin(th) * ry) });
  }
  return out;
}

export function translatePoints(points: MapPoint[], dx: number, dy: number): MapPoint[] {
  return points.map((p) => ({ x: round1(p.x + dx), y: round1(p.y + dy) }));
}

export type DrawTarget =
  | { type: 'feature'; id: string }
  | { type: 'poi'; uid: string }
  | { type: 'region'; uid: string }
  | { type: 'vertex'; uid: string; index: number };

export function pointInPolygon(p: MapPoint, poly: MapPoint[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]!;
    const b = poly[j]!;
    const intersect = a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y || 1e-6) + a.x;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function hitTest(
  doc: MapDocument,
  p: MapPoint,
  radius: number,
  opts: { vertexUid?: string } = {},
): DrawTarget | null {
  if (opts.vertexUid) {
    const reg = doc.regions.find((r) => r.uid === opts.vertexUid);
    if (reg) {
      for (let i = 0; i < reg.polygon.length; i++) {
        if (Math.hypot(p.x - reg.polygon[i]!.x, p.y - reg.polygon[i]!.y) <= radius * 1.3) {
          return { type: 'vertex', uid: reg.uid, index: i };
        }
      }
    }
  }
  const drawn = doc.features.filter(isDrawnFeature).reverse();
  for (const feat of drawn) {
    const width = Number(feat.props.brushWidth ?? 4);
    const r = radius + width / 2;
    const closed = feat.geometryType === 'polygon';
    if (distanceToPolyline(p, feat.points, closed) <= r) return { type: 'feature', id: feat.id };
    if (closed && feat.props.filled === true && pointInPolygon(p, feat.points)) return { type: 'feature', id: feat.id };
  }
  for (const poi of [...doc.pois].reverse()) {
    if (Math.hypot(p.x - poi.x, p.y - poi.y) <= radius + 6) return { type: 'poi', uid: poi.uid };
  }
  for (const reg of [...doc.regions].reverse()) {
    if (distanceToPolyline(p, reg.polygon, true) <= radius) return { type: 'region', uid: reg.uid };
  }
  return null;
}

export function eraseTargets(doc: MapDocument, p: MapPoint, radius: number): {
  featureIds: string[];
  poiUids: string[];
} {
  const featureIds: string[] = [];
  for (const feat of doc.features.filter(isDrawnFeature)) {
    const width = Number(feat.props.brushWidth ?? 4);
    const closed = feat.geometryType === 'polygon';
    if (
      distanceToPolyline(p, feat.points, closed) <= radius + width / 2 ||
      (closed && feat.props.filled === true && pointInPolygon(p, feat.points))
    ) {
      featureIds.push(feat.id);
    }
  }
  const poiUids = doc.pois
    .filter((poi) => Math.hypot(p.x - poi.x, p.y - poi.y) <= radius + 6)
    .map((poi) => poi.uid);
  return { featureIds, poiUids };
}

export function applyErase(doc: MapDocument, targets: ReturnType<typeof eraseTargets>): number {
  const before = doc.features.length + doc.pois.length;
  if (targets.featureIds.length) {
    const ids = new Set(targets.featureIds);
    doc.features = doc.features.filter((f) => !ids.has(f.id));
  }
  if (targets.poiUids.length) {
    const uids = new Set(targets.poiUids);
    doc.pois = doc.pois.filter((p) => !uids.has(p.uid));
    doc.bindings = doc.bindings.filter((b) => !uids.has(b.locationUid));
  }
  return before - (doc.features.length + doc.pois.length);
}

export function applyMove(doc: MapDocument, target: DrawTarget, dx: number, dy: number): boolean {
  if (target.type === 'feature') {
    const feat = doc.features.find((f) => f.id === target.id);
    if (!feat) return false;
    feat.points = clampPoints(translatePoints(feat.points, dx, dy), doc.width, doc.height);
    return true;
  }
  if (target.type === 'poi') {
    const poi = doc.pois.find((x) => x.uid === target.uid);
    if (!poi) return false;
    const next = clampPoint({ x: poi.x + dx, y: poi.y + dy }, doc.width, doc.height);
    poi.x = next.x;
    poi.y = next.y;
    return true;
  }
  if (target.type === 'region') {
    const reg = doc.regions.find((x) => x.uid === target.uid);
    if (!reg) return false;
    reg.polygon = clampPoints(translatePoints(reg.polygon, dx, dy), doc.width, doc.height);
    return true;
  }
  const reg = doc.regions.find((x) => x.uid === target.uid);
  if (!reg || !reg.polygon[target.index]) return false;
  reg.polygon[target.index] = clampPoint(
    { x: reg.polygon[target.index]!.x + dx, y: reg.polygon[target.index]!.y + dy },
    doc.width,
    doc.height,
  );
  return true;
}

export function describeTarget(doc: MapDocument, target: DrawTarget | null): string {
  if (!target) return '未选中';
  if (target.type === 'feature') return doc.features.find((f) => f.id === target.id)?.label ?? '手绘笔迹';
  if (target.type === 'poi') {
    const p: Poi | undefined = doc.pois.find((x) => x.uid === target.uid);
    return p ? `地点「${p.name}」` : '地点';
  }
  if (target.type === 'vertex') return `区域顶点 #${target.index + 1}`;
  const r: Region | undefined = doc.regions.find((x) => x.uid === target.uid);
  return r ? `区域「${r.name}」` : '区域';
}

export function markDrawnSource(doc: MapDocument): void {
  doc.source = { ...(doc.source ?? {}), kind: 'drawn' };
}
