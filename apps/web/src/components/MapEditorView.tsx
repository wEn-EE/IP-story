import React, { useMemo, useRef, useState } from 'react';
import { Button, Input, Modal, Select, Switch, Tag, TextArea, Toast } from '@douyinfe/semi-ui';
import { Brush, Compass, Download, Eraser, ExternalLink, Layers, Link2, MapPin, Plus, RefreshCw, Sparkles, Trash2, Upload, Wind, ZoomIn, ZoomOut } from 'lucide-react';
import type { MapDocument, MapPoint, Poi, UID } from '@ip-hua/contracts';
import {
  DRAWN_LAYER_ID,
  applyErase,
  createUid,
  ensureDrawnLayer,
  eraseTargets,
  isDrawnFeature,
  makeDrawnFeature,
  markDrawnSource,
  normalizeStroke,
} from '@ip-hua/core';
import { generateProceduralMap, importAzgaarJsonToMapDocument } from '@ip-hua/adapters';
import { PaperCard, UidChip } from '@ip-hua/ui';
import { useStudio } from '../state/studio-store.js';

export const MapEditorView: React.FC = () => {
  const {
    project,
    selectedUid,
    setSelectedUid,
    jumpToUid,
    updateProject,
    markGoldenStep,
    activeSkinId,
    activeDlc,
    applyDlcMapSkeleton,
  } = useStudio();
  const mapDoc = project.mapDoc;
  const [selectedSkeletonId, setSelectedSkeletonId] = useState<string>(
    activeDlc.mapSkeletons[0]?.skeletonId ?? '',
  );
  const [mapPalette, setMapPalette] = useState<'auto' | 'astrolabe-night' | 'jade-scroll' | 'parchment'>('auto');
  const resolvedPalette =
    mapPalette === 'auto'
      ? activeSkinId === 'pack-male-eastern-xuanhuan'
        ? 'jade-scroll'
        : activeSkinId === 'pack-dark-ink-theater'
          ? 'astrolabe-night'
          : 'parchment'
      : mapPalette;
  const isDark = resolvedPalette !== 'parchment';
  const isJade = resolvedPalette === 'jade-scroll';

  const [tool, setTool] = useState<'select' | 'add-poi' | 'draw-route' | 'freehand' | 'eraser'>('select');
  const [brushColor, setBrushColor] = useState<string>('#b33b2c');
  const [freehandDraft, setFreehandDraft] = useState<MapPoint[]>([]);
  const [isDrawingFreehand, setIsDrawingFreehand] = useState(false);
  const [mapTheme, setMapTheme] = useState<'eastern-archipelago' | 'modern-harbor' | 'continental-empire'>('eastern-archipelago');
  const [azgaarModalOpen, setAzgaarModalOpen] = useState(false);
  const [azgaarJson, setAzgaarJson] = useState('');
  const [showAzgaarIframe, setShowAzgaarIframe] = useState(false);
  const [routeDraft, setRouteDraft] = useState<Array<{ x: number; y: number }>>([]);
  const [bindNodeUid, setBindNodeUid] = useState<string>(project.narrativeGraph.nodes[0]?.uid ?? '');
  const [zoom, setZoom] = useState<number>(1);
  const [draggingPoiUid, setDraggingPoiUid] = useState<UID | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const azgaarFileRef = useRef<HTMLInputElement>(null);

  const activePoi: Poi | undefined = useMemo(
    () => mapDoc.pois.find((p) => p.uid === selectedUid) ?? mapDoc.pois[0],
    [mapDoc.pois, selectedUid],
  );
  const activeRegion = useMemo(
    () => mapDoc.regions.find((r) => r.uid === activePoi?.regionUid) ?? mapDoc.regions[0],
    [mapDoc.regions, activePoi?.regionUid],
  );

  const isLayerVisible = (id: string) => mapDoc.layers.find((l) => l.id === id)?.visible ?? true;

  const toggleLayer = (id: string) => {
    updateProject((prev) => {
      const layer = prev.mapDoc.layers.find((l) => l.id === id);
      if (layer) layer.visible = !layer.visible;
      return prev;
    });
  };

  const regenerateMap = () => {
    const t0 = performance.now();
    const fresh = generateProceduralMap({
      workUid: project.work.uid,
      theme: mapTheme,
      seed: Math.floor(Math.random() * 999999),
      depthMode: mapDoc.depthMode,
    });
    updateProject((prev) => {
      prev.mapDoc = fresh;
      return prev;
    }, `程序性生成世界地图 #${fresh.seed}`);
    markGoldenStep('map');
    Toast.success(`耗时 ${Math.max(1, Math.round(performance.now() - t0))}ms 生成全新分层世界地图！`);
  };

  const clientToMapCoords = (clientX: number, clientY: number) => {
    if (!svgRef.current) return { x: 500, y: 310 };
    const rect = svgRef.current.getBoundingClientRect();
    const vbW = mapDoc.width / zoom;
    const vbH = mapDoc.height / zoom;
    const vbX = (mapDoc.width - vbW) / 2;
    const vbY = (mapDoc.height - vbH) / 2;
    const x = Math.round(vbX + ((clientX - rect.left) / rect.width) * vbW);
    const y = Math.round(vbY + ((clientY - rect.top) / rect.height) * vbH);
    return { x: Math.max(20, Math.min(mapDoc.width - 20, x)), y: Math.max(20, Math.min(mapDoc.height - 20, y)) };
  };

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (draggingPoiUid) return;
    const { x, y } = clientToMapCoords(e.clientX, e.clientY);

    if (tool === 'add-poi') {
      const uid = createUid('poi');
      updateProject((prev) => {
        prev.mapDoc.pois.push({
          uid,
          name: `新地点 #${prev.mapDoc.pois.length + 1}`,
          kind: 'landmark',
          x,
          y,
          regionUid: prev.mapDoc.regions[0]?.uid,
          description: '点击右侧可绑定叙事节点实现一键跳转。',
        });
        return prev;
      }, '地图新增地点 POI');
      setSelectedUid(uid);
      setTool('select');
      Toast.success(`已在 (${x}, ${y}) 放置新地点`);
    } else if (tool === 'draw-route') {
      setRouteDraft((prev) => [...prev, { x, y }]);
    }
  };

  const commitRoute = () => {
    if (routeDraft.length < 2) return;
    updateProject((prev) => {
      prev.mapDoc.features.push({
        id: `route-${Date.now()}`,
        layerId: 'routes',
        geometryType: 'polyline',
        points: routeDraft,
        label: `自定义路线 #${prev.mapDoc.features.length + 1}`,
        color: '#b33b2c',
        props: {},
      });
      return prev;
    }, '绘制地图路线');
    setRouteDraft([]);
    setTool('select');
    Toast.success('已保存自定义手绘路线');
  };

  const bindActivePoiToNode = () => {
    if (!activePoi || !bindNodeUid) return;
    updateProject((prev) => {
      const exists = prev.mapDoc.bindings.some((b) => b.locationUid === activePoi.uid && b.target === bindNodeUid);
      if (!exists) {
        const node = prev.narrativeGraph.nodes.find((n) => n.uid === bindNodeUid);
        prev.mapDoc.bindings.push({
          locationUid: activePoi.uid,
          target: bindNodeUid as UID,
          kind: 'node',
          label: node?.title ?? bindNodeUid,
        });
        if (node) node.locationUid = activePoi.uid;
      }
      return prev;
    }, `绑定地点「${activePoi.name}」↔ 叙事节点`);
    markGoldenStep('bind');
    Toast.success('已完成地点 ↔ 叙事节点双向绑定！');
  };

  const handleSvgPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    const pt = clientToMapCoords(e.clientX, e.clientY);
    if (tool === 'freehand') {
      setIsDrawingFreehand(true);
      setFreehandDraft([pt]);
      return;
    }
    if (tool === 'eraser') {
      const targets = eraseTargets(mapDoc, pt, 18);
      if (targets.featureIds.length > 0 || targets.poiUids.length > 0) {
        updateProject((prev) => {
          applyErase(prev.mapDoc, targets);
          return prev;
        }, '橡皮擦清除地图手绘/地点');
        Toast.info(`已擦除 ${targets.featureIds.length} 条笔迹 / ${targets.poiUids.length} 处地点`);
      }
    }
  };

  const handlePoiPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const { x, y } = clientToMapCoords(e.clientX, e.clientY);
    if (isDrawingFreehand && tool === 'freehand') {
      setFreehandDraft((prev) => [...prev, { x, y }]);
      return;
    }
    if (!draggingPoiUid) return;
    updateProject((prev) => {
      const target = prev.mapDoc.pois.find((p) => p.uid === draggingPoiUid);
      if (target) {
        target.x = x;
        target.y = y;
      }
      return prev;
    });
  };

  const finishPointerInteraction = () => {
    setDraggingPoiUid(null);
    if (isDrawingFreehand) {
      setIsDrawingFreehand(false);
      if (freehandDraft.length >= 2) {
        const clean = normalizeStroke(freehandDraft);
        updateProject((prev) => {
          ensureDrawnLayer(prev.mapDoc);
          prev.mapDoc.features.push(
            makeDrawnFeature({
              id: `drawn-${Date.now()}`,
              points: clean,
              geometryType: 'polyline',
              brush: {
                color: brushColor,
                width: 4,
                opacity: 0.92,
                layerId: DRAWN_LAYER_ID,
                filled: false,
              },
              kind: 'brush',
              label: `手绘笔迹 #${prev.mapDoc.features.filter(isDrawnFeature).length + 1}`,
            }),
          );
          markDrawnSource(prev.mapDoc);
          return prev;
        }, '地图自由手绘笔迹');
      }
      setFreehandDraft([]);
    }
  };

  const deletePoi = (poiUid: UID) => {
    updateProject((prev) => {
      prev.mapDoc.pois = prev.mapDoc.pois.filter((p) => p.uid !== poiUid);
      prev.mapDoc.bindings = prev.mapDoc.bindings.filter((b) => b.locationUid !== poiUid);
      prev.narrativeGraph.nodes.forEach((n) => {
        if (n.locationUid === poiUid) n.locationUid = undefined;
      });
      return prev;
    }, '删除地图地点 POI');
    Toast.success('已删除地点及对应绑定');
  };

  const removeBinding = (poiUid: UID, targetUid: UID) => {
    updateProject((prev) => {
      prev.mapDoc.bindings = prev.mapDoc.bindings.filter((b) => !(b.locationUid === poiUid && b.target === targetUid));
      return prev;
    }, '解除地点↔节点绑定');
  };

  const exportMapSvg = () => {
    if (!svgRef.current) return;
    const xml = new XMLSerializer().serializeToString(svgRef.current);
    const blob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${mapDoc.title || 'world-map'}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    Toast.success('已导出高清矢量星盘地图 SVG！');
  };

  const handleUploadAzgaarFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAzgaarJson(await file.text());
    Toast.success(`已读取 ${file.name}，点击下方确定即可解析入库`);
    e.target.value = '';
  };

  const handleImportAzgaar = () => {
    try {
      const imported: MapDocument = importAzgaarJsonToMapDocument(project.work.uid, azgaarJson);
      updateProject((prev) => {
        prev.mapDoc = imported;
        return prev;
      }, `导入 Azgaar 世界地图：${imported.title}`);
      setAzgaarModalOpen(false);
      markGoldenStep('map');
      Toast.success(`已桥接导入 Azgaar 地图（${imported.regions.length} 疆域 / ${imported.pois.length} 城镇）`);
    } catch (err) {
      Toast.error(`Azgaar JSON 解析失败：${String(err)}`);
    }
  };

  const bindingsForActivePoi = activePoi
    ? mapDoc.bindings.filter((b) => b.locationUid === activePoi.uid)
    : [];

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      {/* Header Toolbar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 className="ip-serif" style={{ margin: 0, fontSize: 22 }}>
            星盘堪舆地图编辑器（1 秒程序生成 · Stage 1 Azgaar 桥接 · 地理学深度 · 地点↔节点跳转）
          </h2>
          <div style={{ fontSize: 12, color: 'var(--ip-text-muted)' }}>
            鎏金星盘航海图风格 · 动态季风流线 · 黄铜脉冲信标 · 季风/洋流/生态/城乡建筑地理深度
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <Select
            size="small"
            style={{ width: 175 }}
            value={
              activeDlc.mapSkeletons.some((s) => s.skeletonId === selectedSkeletonId)
                ? selectedSkeletonId
                : (activeDlc.mapSkeletons[0]?.skeletonId ?? '')
            }
            onChange={(v) => setSelectedSkeletonId(String(v))}
            optionList={activeDlc.mapSkeletons.map((s) => ({
              label: `[DLC] ${s.title}`,
              value: s.skeletonId,
            }))}
          />
          <Button
            size="small"
            type="secondary"
            icon={<Sparkles size={13} />}
            onClick={() =>
              applyDlcMapSkeleton(
                activeDlc.mapSkeletons.some((s) => s.skeletonId === selectedSkeletonId)
                  ? selectedSkeletonId
                  : (activeDlc.mapSkeletons[0]?.skeletonId ?? ''),
              )
            }
          >
            套用 DLC 骨架
          </Button>
          <Select
            size="small"
            value={mapTheme}
            onChange={(v) => setMapTheme(v as typeof mapTheme)}
            optionList={[
              { label: '东方群岛/江湖', value: 'eastern-archipelago' },
              { label: '现代临江港区', value: 'modern-harbor' },
              { label: '西幻大陆帝国', value: 'continental-empire' },
            ]}
          />
          <Button size="small" type="primary" theme="solid" icon={<RefreshCw size={14} />} onClick={regenerateMap}>
            一键生成世界地图
          </Button>
          <Button size="small" icon={<Download size={14} />} onClick={exportMapSvg}>
            导出地图 SVG
          </Button>
          <Button size="small" icon={<Upload size={14} />} onClick={() => setAzgaarModalOpen(true)}>
            Azgaar JSON 桥接
          </Button>
          <Button size="small" icon={<ExternalLink size={14} />} onClick={() => setShowAzgaarIframe((v) => !v)}>
            {showAzgaarIframe ? '返回内部画布' : 'Stage 1 Azgaar iframe'}
          </Button>
        </div>
      </div>

      {showAzgaarIframe ? (
        <PaperCard tilt={false} padding={14}>
          <div style={{ fontSize: 12, color: 'var(--ip-text-secondary)', marginBottom: 8 }}>
            Stage 1 Azgaar Fantasy Map Generator 嵌入桥接（D41）：联网状态下可在下方生成并点击「Save → JSON」，再通过右上角「Azgaar JSON 桥接」无损转入统一 MapDocument 契约。断网时请切回内部程序性画布。
          </div>
          <iframe
            title="Azgaar Fantasy Map Generator"
            src="https://azgaar.github.io/Fantasy-Map-Generator/"
            sandbox="allow-scripts allow-same-origin allow-downloads"
            style={{ width: '100%', height: 520, border: '1px solid var(--ip-border-subtle)', borderRadius: 10 }}
          />
        </PaperCard>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(330px, 1fr))', gap: 16 }}>
          {/* Interactive Illuminated Cartographer Map Canvas */}
          <PaperCard tilt={false} ornate padding={12}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <Button size="small" type={tool === 'select' ? 'primary' : 'tertiary'} onClick={() => setTool('select')}>
                  选择 / 跳转
                </Button>
                <Button size="small" type={tool === 'add-poi' ? 'primary' : 'tertiary'} icon={<MapPin size={13} />} onClick={() => setTool('add-poi')}>
                  放置新地点 POI
                </Button>
                <Button size="small" type={tool === 'draw-route' ? 'primary' : 'tertiary'} onClick={() => setTool('draw-route')}>
                  画刷路线 ({routeDraft.length}点)
                </Button>
                <Button size="small" type={tool === 'freehand' ? 'primary' : 'tertiary'} icon={<Brush size={13} />} onClick={() => setTool('freehand')}>
                  自由手绘
                </Button>
                <Button size="small" type={tool === 'eraser' ? 'primary' : 'tertiary'} icon={<Eraser size={13} />} onClick={() => setTool('eraser')}>
                  橡皮擦
                </Button>
                {tool === 'freehand' && (
                  <Select
                    size="small"
                    style={{ width: 88 }}
                    value={brushColor}
                    onChange={(v) => setBrushColor(String(v))}
                    optionList={[
                      { label: '朱砂红', value: '#b33b2c' },
                      { label: '黄铜金', value: '#c48d3a' },
                      { label: '青岚碧', value: '#2c6b5b' },
                      { label: '墨黛黑', value: '#241e19' },
                    ]}
                  />
                )}
                {routeDraft.length >= 2 && (
                  <Button size="small" type="primary" theme="solid" onClick={commitRoute}>
                    完成路线
                  </Button>
                )}
                <Button size="small" icon={<ZoomIn size={13} />} onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.25).toFixed(2))))} />
                <Button size="small" icon={<ZoomOut size={13} />} onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.25).toFixed(2))))} />
                {zoom !== 1 && (
                  <Button size="small" onClick={() => setZoom(1)}>
                    {Math.round(zoom * 100)}% 复位
                  </Button>
                )}
              </div>

              <div style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 12, flexWrap: 'wrap' }}>
                <Select
                  size="small"
                  value={mapPalette}
                  onChange={(v) => setMapPalette(v as typeof mapPalette)}
                  style={{ width: 132 }}
                  optionList={[
                    { label: '图面: 跟随皮肤', value: 'auto' },
                    { label: '星盘黑金夜图', value: 'astrolabe-night' },
                    { label: '山海玄铁青绿', value: 'jade-scroll' },
                    { label: '古卷羊皮宣纸', value: 'parchment' },
                  ]}
                />
                <span>普通</span>
                <Switch
                  size="small"
                  checked={mapDoc.depthMode === 'deep'}
                  onChange={(d) =>
                    updateProject((p) => {
                      p.mapDoc.depthMode = d ? 'deep' : 'normal';
                      return p;
                    })
                  }
                />
                <span style={{ fontWeight: 600, color: 'var(--ip-accent-brass)' }}>地理学深度</span>
              </div>
            </div>

            <svg
              ref={svgRef}
              viewBox={`${(mapDoc.width - mapDoc.width / zoom) / 2} ${(mapDoc.height - mapDoc.height / zoom) / 2} ${mapDoc.width / zoom} ${mapDoc.height / zoom}`}
              onClick={handleSvgClick}
              onPointerDown={handleSvgPointerDown}
              onPointerMove={handlePoiPointerMove}
              onPointerUp={finishPointerInteraction}
              onPointerLeave={finishPointerInteraction}
              style={{
                width: '100%',
                aspectRatio: `${mapDoc.width} / ${mapDoc.height}`,
                borderRadius: 12,
                background: isDark ? '#0e131d' : '#c6d6dc',
                border: `1.5px solid ${isDark ? 'rgba(212,166,90,0.4)' : '#b49b72'}`,
                boxShadow: isDark
                  ? 'inset 0 0 60px rgba(0,0,0,0.75)'
                  : 'inset 0 0 48px rgba(45, 58, 66, 0.25)',
                cursor: draggingPoiUid ? 'grabbing' : tool === 'select' ? 'default' : 'crosshair',
                display: 'block',
                touchAction: 'none',
              }}
            >
              <defs>
                <radialGradient id="oceanGlow" cx="50%" cy="48%" r="65%">
                  <stop offset="0%" stopColor={isJade ? '#143033' : isDark ? '#192336' : '#dce7ea'} />
                  <stop offset="100%" stopColor={isJade ? '#0a1619' : isDark ? '#0b0f18' : '#b2c6cf'} />
                </radialGradient>
                <filter id="landShadow" x="-10%" y="-10%" width="125%" height="125%">
                  <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor={isDark ? '#000000' : '#4a3d2b'} floodOpacity="0.32" />
                </filter>
                <filter id="brassGlow">
                  <feGaussianBlur stdDeviation="2.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
                <pattern id="waveHatch" width="44" height="22" patternUnits="userSpaceOnUse">
                  <path
                    d="M0 11 Q 11 6, 22 11 T 44 11"
                    fill="none"
                    stroke={isJade ? 'rgba(56,199,163,0.12)' : isDark ? 'rgba(212,166,90,0.09)' : 'rgba(55,80,92,0.12)'}
                    strokeWidth="1"
                  />
                </pattern>
              </defs>

              {/* Atmospheric Ocean Gradient + Subtle Sea Waves */}
              <rect width={mapDoc.width} height={mapDoc.height} fill="url(#oceanGlow)" />
              <rect width={mapDoc.width} height={mapDoc.height} fill="url(#waveHatch)" />

              {/* Astrolabe Outer Celestial Ring & Meridian Arcs (天干星盘堪舆环) */}
              {mapDoc.style.gridVisible && (
                <g stroke={isJade ? 'rgba(56,199,163,0.22)' : isDark ? 'rgba(212,166,90,0.2)' : 'rgba(135,102,52,0.2)'} strokeWidth="1" fill="none">
                  {Array.from({ length: 10 }, (_, i) => (
                    <line key={`v${i}`} x1={i * 100} y1={0} x2={i * 100} y2={mapDoc.height} strokeDasharray="3 6" strokeOpacity="0.55" />
                  ))}
                  {Array.from({ length: 7 }, (_, i) => (
                    <line key={`h${i}`} x1={0} y1={i * 100} x2={mapDoc.width} y2={i * 100} strokeDasharray="3 6" strokeOpacity="0.55" />
                  ))}
                  <circle cx={mapDoc.width / 2} cy={mapDoc.height / 2} r={215} strokeDasharray="6 6" />
                  <circle cx={mapDoc.width / 2} cy={mapDoc.height / 2} r={290} strokeWidth="1.4" />
                  <circle cx={mapDoc.width / 2} cy={mapDoc.height / 2} r={298} strokeDasharray="2 10" strokeWidth="3.5" strokeOpacity="0.5" />
                  {/* 8-direction Bagua / Compass meridian rays */}
                  {Array.from({ length: 8 }, (_, k) => {
                    const ang = (k * Math.PI) / 4;
                    return (
                      <line
                        key={`ray-${k}`}
                        x1={mapDoc.width / 2 + Math.cos(ang) * 215}
                        y1={mapDoc.height / 2 + Math.sin(ang) * 215}
                        x2={mapDoc.width / 2 + Math.cos(ang) * 290}
                        y2={mapDoc.height / 2 + Math.sin(ang) * 290}
                        strokeOpacity="0.65"
                      />
                    );
                  })}
                  {['子·北', '卯·东', '午·南', '酉·西'].map((dir, i) => {
                    const pos = [
                      { x: mapDoc.width / 2, y: 24 },
                      { x: mapDoc.width - 28, y: mapDoc.height / 2 + 4 },
                      { x: mapDoc.width / 2, y: mapDoc.height - 14 },
                      { x: 28, y: mapDoc.height / 2 + 4 },
                    ][i];
                    return (
                      <text
                        key={dir}
                        x={pos.x}
                        y={pos.y}
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight="700"
                        fontFamily="var(--ip-font-serif)"
                        fill={isJade ? '#57dfc0' : isDark ? '#e6c27a' : '#7b5e34'}
                        stroke="none"
                      >
                        {dir}
                      </text>
                    );
                  })}
                </g>
              )}

              {/* Regions / Illuminated Landmasses with Multi-ring Coastal Ripples */}
              {isLayerVisible('political') &&
                mapDoc.regions.map((reg) => {
                  const pts = reg.polygon.map((pt) => `${pt.x},${pt.y}`).join(' ');
                  const cx = reg.polygon.reduce((s, p) => s + p.x, 0) / Math.max(1, reg.polygon.length);
                  const cy = reg.polygon.reduce((s, p) => s + p.y, 0) / Math.max(1, reg.polygon.length);
                  return (
                    <g key={reg.uid}>
                      {/* Outer coastal halo ripple */}
                      <polygon
                        points={pts}
                        fill="none"
                        stroke={isDark ? 'rgba(212,166,90,0.22)' : 'rgba(255,252,244,0.65)'}
                        strokeWidth={10}
                        strokeLinejoin="round"
                      />
                      {/* Landmass body */}
                      <polygon
                        points={pts}
                        fill={isJade ? '#1a3536' : isDark ? '#1e222e' : reg.color}
                        fillOpacity={isDark ? 0.92 : 0.88}
                        stroke={isJade ? '#38c7a3' : isDark ? '#d4a65a' : '#7b613d'}
                        strokeWidth={2.2}
                        strokeLinejoin="round"
                        filter="url(#landShadow)"
                      />
                      <text
                        x={cx}
                        y={cy - 4}
                        textAnchor="middle"
                        fontSize="16"
                        fontWeight="700"
                        fontFamily="var(--ip-font-serif)"
                        fill={isDark ? '#f3dfb8' : '#2f2419'}
                        letterSpacing="2"
                        style={{ pointerEvents: 'none' }}
                      >
                        {reg.name}
                      </text>
                      {mapDoc.depthMode === 'deep' && (
                        <text
                          x={cx}
                          y={cy + 16}
                          textAnchor="middle"
                          fontSize="11"
                          fill={isDark ? '#b8a88d' : '#584736'}
                          style={{ pointerEvents: 'none' }}
                        >
                          {reg.biome} · {reg.climateZone}
                        </text>
                      )}
                    </g>
                  );
                })}

              {/* Animated Monsoon Currents & Story Routes */}
              {mapDoc.features.map((feat) => {
                if (!isLayerVisible(feat.layerId)) return null;
                const d = feat.points.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`).join(' ');
                const isClimate = feat.layerId === 'climate';
                return (
                  <g key={feat.id}>
                    <path
                      d={d}
                      fill="none"
                      stroke={isClimate ? (isDark ? '#5eb5df' : '#2d7aa6') : (isDark ? '#e46858' : feat.color || '#a93728')}
                      strokeWidth={isClimate ? 3 : 2.6}
                      strokeDasharray={isClimate ? '10 8' : feat.props.dashed ? '8 6' : undefined}
                      strokeLinecap="round"
                      className={isClimate ? 'ip-monsoon-flow' : undefined}
                      filter={isClimate ? 'url(#brassGlow)' : undefined}
                    />
                  </g>
                );
              })}

              {/* In-progress route & freehand stroke previews */}
              {routeDraft.length >= 2 && (
                <polyline
                  points={routeDraft.map((p) => `${p.x},${p.y}`).join(' ')}
                  fill="none"
                  stroke="#de5b4a"
                  strokeWidth={3}
                  strokeDasharray="5 5"
                />
              )}
              {freehandDraft.length >= 2 && (
                <polyline
                  points={freehandDraft.map((p) => `${p.x},${p.y}`).join(' ')}
                  fill="none"
                  stroke={brushColor}
                  strokeWidth={4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* Pulsing Brass & Cinnabar Beacon POIs */}
              {isLayerVisible('poi') &&
                mapDoc.pois.map((poi) => {
                  const isSel = poi.uid === activePoi?.uid;
                  const boundCount = mapDoc.bindings.filter((b) => b.locationUid === poi.uid).length;
                  return (
                    <g
                      key={poi.uid}
                      style={{ cursor: tool === 'select' ? 'grab' : 'pointer' }}
                      onPointerDown={(ev) => {
                        if (tool !== 'select') return;
                        ev.stopPropagation();
                        setSelectedUid(poi.uid);
                        setDraggingPoiUid(poi.uid);
                      }}
                      onClick={(ev) => {
                        ev.stopPropagation();
                        setSelectedUid(poi.uid);
                      }}
                    >
                      {(isSel || boundCount > 0) && (
                        <circle
                          cx={poi.x}
                          cy={poi.y}
                          r={isSel ? 13 : 10}
                          fill="none"
                          stroke={isSel ? '#de5b4a' : '#d4a65a'}
                          strokeWidth={2}
                          className="ip-beacon-ring"
                        />
                      )}
                      <circle
                        cx={poi.x}
                        cy={poi.y}
                        r={isSel ? 9.5 : 7}
                        fill={isSel ? '#b33b2c' : isDark ? '#d4a65a' : '#241e19'}
                        stroke="#fffdf8"
                        strokeWidth={2.2}
                        filter="url(#brassGlow)"
                      />
                      <rect
                        x={poi.x + 12}
                        y={poi.y - 12}
                        width={Math.max(88, poi.name.length * 13 + (boundCount > 0 ? 30 : 12))}
                        height={24}
                        rx={6}
                        fill={isDark ? 'rgba(16, 19, 28, 0.88)' : 'rgba(251, 248, 242, 0.92)'}
                        stroke={isSel ? '#b33b2c' : isDark ? 'rgba(212,166,90,0.45)' : '#c7b89e'}
                        strokeWidth={1}
                      />
                      <text
                        x={poi.x + 20}
                        y={poi.y + 4}
                        fontSize="12"
                        fontWeight="700"
                        fill={isDark ? '#f3eadc' : '#241e19'}
                      >
                        {poi.name}
                        {boundCount > 0 ? ` · 🔗${boundCount}` : ''}
                      </text>
                    </g>
                  );
                })}

              {/* Ornate Brass Compass Rose */}
              <g transform="translate(918, 540)" opacity={0.85}>
                <circle r="38" fill={isDark ? 'rgba(14,17,24,0.8)' : 'rgba(251,248,242,0.82)'} stroke="#b68b4c" strokeWidth="1.5" />
                <circle r="30" fill="none" stroke="#b68b4c" strokeDasharray="2 4" strokeWidth="1" />
                <polygon points="0,-28 6,-4 0,0 -6,-4" fill="#b33b2c" />
                <polygon points="0,28 6,4 0,0 -6,4" fill="#a5793a" />
                <polygon points="-28,0 -4,-6 0,0 -4,6" fill="#a5793a" />
                <polygon points="28,0 4,-6 0,0 4,6" fill="#a5793a" />
                <text x="0" y="-32" textAnchor="middle" fontSize="9" fontWeight="700" fill={isDark ? '#f3d293' : '#6c4c1e'}>N</text>
              </g>
            </svg>

            {/* Layer Toggle Strip */}
            <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap', alignItems: 'center', fontSize: 12 }}>
              <span style={{ fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Layers size={13} /> 图层：
              </span>
              {mapDoc.layers.map((l) => (
                <Tag
                  key={l.id}
                  color={l.visible ? 'amber' : 'grey'}
                  style={{ cursor: 'pointer' }}
                  onClick={() => toggleLayer(l.id)}
                >
                  {l.visible ? '👁 ' : '○ '}
                  {l.name}
                </Tag>
              ))}
            </div>
          </PaperCard>

          {/* Right Inspector: POI <-> Narrative Node Binding + Deep Geography */}
          <div style={{ display: 'grid', gap: 14, alignContent: 'start' }}>
            {activePoi && (
              <PaperCard tilt={false} accent="cinnabar" padding={16}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <span style={{ fontWeight: 700, fontSize: 15 }}>📍 {activePoi.name}</span>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <Tag size="small">({activePoi.x}, {activePoi.y})</Tag>
                    <Button size="small" type="danger" icon={<Trash2 size={12} />} onClick={() => deletePoi(activePoi.uid)} />
                  </div>
                </div>
                <Input
                  size="small"
                  prefix="名称"
                  style={{ marginBottom: 8 }}
                  value={activePoi.name}
                  onChange={(v) =>
                    updateProject((p) => {
                      const target = p.mapDoc.pois.find((x) => x.uid === activePoi.uid);
                      if (target) target.name = v;
                      return p;
                    })
                  }
                />
                <TextArea
                  value={activePoi.description}
                  autosize={{ minRows: 2, maxRows: 4 }}
                  onChange={(v) =>
                    updateProject((p) => {
                      const target = p.mapDoc.pois.find((x) => x.uid === activePoi.uid);
                      if (target) target.description = v;
                      return p;
                    })
                  }
                />

                {/* Binding to Narrative Node */}
                <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px dashed var(--ip-border-subtle)' }}>
                  <div style={{ fontWeight: 600, fontSize: 12, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Link2 size={13} style={{ color: 'var(--ip-accent-cinnabar)' }} />
                    地点 ↔ 叙事节点一键绑定与跳转
                  </div>
                  <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
                    <Select
                      size="small"
                      style={{ flex: 1 }}
                      value={bindNodeUid}
                      onChange={(v) => setBindNodeUid(String(v))}
                      optionList={project.narrativeGraph.nodes.map((n) => ({ label: n.title, value: n.uid }))}
                    />
                    <Button size="small" type="primary" theme="solid" onClick={bindActivePoiToNode}>
                      绑定
                    </Button>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {bindingsForActivePoi.length === 0 ? (
                      <span style={{ fontSize: 11, color: 'var(--ip-text-muted)' }}>暂未绑定叙事节点</span>
                    ) : (
                      bindingsForActivePoi.map((b) => (
                        <span key={b.target} style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                          <UidChip uid={b.target} label={b.label || '跳至节点'} onJump={jumpToUid} />
                          <button
                            type="button"
                            onClick={() => removeBinding(activePoi.uid, b.target)}
                            title="解除绑定"
                            style={{ border: 'none', background: 'transparent', color: 'var(--ip-accent-cinnabar)', cursor: 'pointer', fontSize: 12 }}
                          >
                            ×
                          </button>
                        </span>
                      ))
                    )}
                  </div>
                </div>
              </PaperCard>
            )}

            {/* Geography Deep Mode Panel (§6.2: 季风/洋流/生态群落/建筑城乡) */}
            {activeRegion && (
              <PaperCard tilt={false} accent="brass" padding={16}>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Wind size={15} style={{ color: 'var(--ip-accent-brass)' }} />
                  地理学深度模式 · {activeRegion.name}
                </div>
                <div style={{ display: 'grid', gap: 8, fontSize: 12 }}>
                  <div>
                    <div style={{ color: 'var(--ip-text-muted)', marginBottom: 2 }}>归属势力（关联政治经济学势力卡）</div>
                    <Select
                      size="small"
                      style={{ width: '100%' }}
                      value={activeRegion.factionUid ?? ''}
                      onChange={(v) =>
                        updateProject((p) => {
                          const r = p.mapDoc.regions.find((x) => x.uid === activeRegion.uid);
                          if (r) r.factionUid = v ? (v as UID) : undefined;
                          return p;
                        })
                      }
                      optionList={[
                        { label: '（中立 / 未归属势力）', value: '' },
                        ...project.factions.map((f) => ({ label: f.name, value: f.uid })),
                      ]}
                    />
                  </div>
                  <div>
                    <div style={{ color: 'var(--ip-text-muted)' }}>季风环流（Monsoon）</div>
                    <Input
                      size="small"
                      value={activeRegion.monsoonPattern}
                      onChange={(v) =>
                        updateProject((p) => {
                          const r = p.mapDoc.regions.find((x) => x.uid === activeRegion.uid);
                          if (r) r.monsoonPattern = v;
                          return p;
                        })
                      }
                    />
                  </div>
                  <div>
                    <div style={{ color: 'var(--ip-text-muted)' }}>洋流与潮汐（Ocean Current）</div>
                    <Input
                      size="small"
                      value={activeRegion.oceanCurrent}
                      onChange={(v) =>
                        updateProject((p) => {
                          const r = p.mapDoc.regions.find((x) => x.uid === activeRegion.uid);
                          if (r) r.oceanCurrent = v;
                          return p;
                        })
                      }
                    />
                  </div>
                  <div>
                    <div style={{ color: 'var(--ip-text-muted)' }}>生态群落（Biome）</div>
                    <Input
                      size="small"
                      value={activeRegion.biome}
                      onChange={(v) =>
                        updateProject((p) => {
                          const r = p.mapDoc.regions.find((x) => x.uid === activeRegion.uid);
                          if (r) r.biome = v;
                          return p;
                        })
                      }
                    />
                  </div>
                  <div>
                    <div style={{ color: 'var(--ip-text-muted)' }}>城乡结构与建筑形态</div>
                    <Input
                      size="small"
                      value={activeRegion.architectureNotes}
                      onChange={(v) =>
                        updateProject((p) => {
                          const r = p.mapDoc.regions.find((x) => x.uid === activeRegion.uid);
                          if (r) r.architectureNotes = v;
                          return p;
                        })
                      }
                    />
                  </div>
                </div>
              </PaperCard>
            )}

            <div style={{ fontSize: 11, color: 'var(--ip-text-muted)', display: 'flex', alignItems: 'center', gap: 5 }}>
              <Compass size={13} />
              地图种子：{mapDoc.seed} · 来源：{mapDoc.source?.kind ?? 'procedural'}
            </div>
          </div>
        </div>
      )}

      {/* Azgaar JSON Import Bridge Modal */}
      <Modal
        title="Azgaar Fantasy Map Generator JSON 导入桥（D41）"
        visible={azgaarModalOpen}
        onCancel={() => setAzgaarModalOpen(false)}
        onOk={handleImportAzgaar}
        okText="解析并导入为 MapDocument"
        width={620}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <span style={{ fontSize: 12, color: 'var(--ip-text-muted)' }}>
            粘贴或直接上传 Azgaar 导出的 Full JSON，自动抽取疆域与城镇为带 UID 对象。
          </span>
          <input ref={azgaarFileRef} type="file" accept=".json" style={{ display: 'none' }} onChange={handleUploadAzgaarFile} />
          <Button size="small" icon={<Plus size={13} />} onClick={() => azgaarFileRef.current?.click()}>
            上传 .json 文件
          </Button>
        </div>
        <TextArea
          className="ip-mono"
          value={azgaarJson}
          onChange={setAzgaarJson}
          autosize={{ minRows: 8, maxRows: 16 }}
          placeholder='{"info":{"mapName":"示例大陆","seed":1158,"width":1000,"height":620},"pack":{"states":[{"i":1,"name":"青岚国","color":"#dcc8a6","pole":[300,220]}],"burgs":[{"i":1,"name":"沧澜港","x":340,"y":240,"population":35,"port":1}]}}'
        />
      </Modal>
    </div>
  );
};
