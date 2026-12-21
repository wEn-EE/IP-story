import React, { useMemo, useState } from 'react';
import { Button, Input, Modal, Select, Switch, Tag, TextArea, Toast } from '@douyinfe/semi-ui';
import { Compass, ExternalLink, Layers, Link2, MapPin, RefreshCw, Upload, Wind } from 'lucide-react';
import type { MapDocument, Poi, UID } from '@ip-hua/contracts';
import { createUid } from '@ip-hua/core';
import { generateProceduralMap, importAzgaarJsonToMapDocument } from '@ip-hua/adapters';
import { PaperCard, UidChip } from '@ip-hua/ui';
import { useStudio } from '../state/studio-store.js';

export const MapEditorView: React.FC = () => {
  const { project, selectedUid, setSelectedUid, jumpToUid, updateProject, markGoldenStep } = useStudio();
  const mapDoc = project.mapDoc;

  const [tool, setTool] = useState<'select' | 'add-poi' | 'draw-route'>('select');
  const [mapTheme, setMapTheme] = useState<'eastern-archipelago' | 'modern-harbor' | 'continental-empire'>('eastern-archipelago');
  const [azgaarModalOpen, setAzgaarModalOpen] = useState(false);
  const [azgaarJson, setAzgaarJson] = useState('');
  const [showAzgaarIframe, setShowAzgaarIframe] = useState(false);
  const [routeDraft, setRouteDraft] = useState<Array<{ x: number; y: number }>>([]);
  const [bindNodeUid, setBindNodeUid] = useState<string>(project.narrativeGraph.nodes[0]?.uid ?? '');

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

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * mapDoc.width);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * mapDoc.height);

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
            世界地图编辑器（1 秒程序生成 · Stage 1 Azgaar 桥接 · 地理学深度 · 地点↔节点跳转）
          </h2>
          <div style={{ fontSize: 12, color: 'var(--ip-text-muted)' }}>
            D38/D41 不自研重引擎：分层矢量化 60fps 画布 + 季风/洋流/生态/城乡建筑深度 + Azgaar iframe 与 JSON 导入桥
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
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
          {/* Interactive Layered Vector Map Canvas */}
          <PaperCard tilt={false} padding={12}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
              <div style={{ display: 'flex', gap: 6 }}>
                <Button size="small" type={tool === 'select' ? 'primary' : 'tertiary'} onClick={() => setTool('select')}>
                  选择 / 跳转
                </Button>
                <Button size="small" type={tool === 'add-poi' ? 'primary' : 'tertiary'} icon={<MapPin size={13} />} onClick={() => setTool('add-poi')}>
                  放置新地点 POI
                </Button>
                <Button size="small" type={tool === 'draw-route' ? 'primary' : 'tertiary'} onClick={() => setTool('draw-route')}>
                  画刷路线 ({routeDraft.length}点)
                </Button>
                {routeDraft.length >= 2 && (
                  <Button size="small" type="primary" theme="solid" onClick={commitRoute}>
                    完成路线
                  </Button>
                )}
              </div>

              <div style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 12 }}>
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
              viewBox={`0 0 ${mapDoc.width} ${mapDoc.height}`}
              onClick={handleSvgClick}
              style={{
                width: '100%',
                height: 490,
                borderRadius: 10,
                background: mapDoc.style.seaColor,
                border: '1px solid var(--ip-border-strong)',
                cursor: tool === 'select' ? 'default' : 'crosshair',
                display: 'block',
              }}
            >
              {/* Subtle parchment grid */}
              {mapDoc.style.gridVisible && (
                <g stroke="rgba(36,30,25,0.08)" strokeWidth="1">
                  {Array.from({ length: 10 }, (_, i) => (
                    <line key={`v${i}`} x1={i * 100} y1={0} x2={i * 100} y2={mapDoc.height} />
                  ))}
                  {Array.from({ length: 7 }, (_, i) => (
                    <line key={`h${i}`} x1={0} y1={i * 100} x2={mapDoc.width} y2={i * 100} />
                  ))}
                </g>
              )}

              {/* Regions / Political & Terrain Layer */}
              {isLayerVisible('political') &&
                mapDoc.regions.map((reg) => {
                  const pts = reg.polygon.map((pt) => `${pt.x},${pt.y}`).join(' ');
                  const cx = reg.polygon.reduce((s, p) => s + p.x, 0) / Math.max(1, reg.polygon.length);
                  const cy = reg.polygon.reduce((s, p) => s + p.y, 0) / Math.max(1, reg.polygon.length);
                  return (
                    <g key={reg.uid}>
                      <polygon
                        points={pts}
                        fill={reg.color}
                        fillOpacity={0.82}
                        stroke="#7a6445"
                        strokeWidth={2}
                      />
                      <text
                        x={cx}
                        y={cy}
                        textAnchor="middle"
                        fontSize="15"
                        fontWeight="700"
                        fill="#3a3026"
                        style={{ pointerEvents: 'none' }}
                      >
                        {reg.name}
                      </text>
                      {mapDoc.depthMode === 'deep' && (
                        <text
                          x={cx}
                          y={cy + 18}
                          textAnchor="middle"
                          fontSize="11"
                          fill="#5b4e40"
                          style={{ pointerEvents: 'none' }}
                        >
                          {reg.biome} · {reg.climateZone}
                        </text>
                      )}
                    </g>
                  );
                })}

              {/* Climate / Monsoon & Routes Features */}
              {mapDoc.features.map((feat) => {
                if (!isLayerVisible(feat.layerId)) return null;
                const d = feat.points.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`).join(' ');
                return (
                  <g key={feat.id}>
                    <path
                      d={d}
                      fill="none"
                      stroke={feat.color || '#9c3d2c'}
                      strokeWidth={feat.layerId === 'climate' ? 3 : 2.5}
                      strokeDasharray={feat.props.dashed || feat.layerId === 'climate' ? '8 5' : undefined}
                      strokeLinecap="round"
                    />
                  </g>
                );
              })}

              {/* In-progress route preview */}
              {routeDraft.length >= 2 && (
                <polyline
                  points={routeDraft.map((p) => `${p.x},${p.y}`).join(' ')}
                  fill="none"
                  stroke="#b33b2c"
                  strokeWidth={3}
                  strokeDasharray="4 4"
                />
              )}

              {/* POIs */}
              {isLayerVisible('poi') &&
                mapDoc.pois.map((poi) => {
                  const isSel = poi.uid === activePoi?.uid;
                  const boundCount = mapDoc.bindings.filter((b) => b.locationUid === poi.uid).length;
                  return (
                    <g
                      key={poi.uid}
                      style={{ cursor: 'pointer' }}
                      onClick={(ev) => {
                        ev.stopPropagation();
                        setSelectedUid(poi.uid);
                      }}
                    >
                      <circle
                        cx={poi.x}
                        cy={poi.y}
                        r={isSel ? 11 : 8}
                        fill={isSel ? '#b33b2c' : '#241e19'}
                        stroke="#fffdf8"
                        strokeWidth={2.5}
                      />
                      <text x={poi.x + 14} y={poi.y + 4} fontSize="13" fontWeight="700" fill="#1e1914">
                        {poi.name}
                        {boundCount > 0 ? ` 🔗${boundCount}` : ''}
                      </text>
                    </g>
                  );
                })}
            </svg>

            {/* Layer Toggle Strip */}
            <div style={{ display: 'flex', gap: 10, marginTop: 10, flexWrap: 'wrap', alignItems: 'center', fontSize: 12 }}>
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
                  <Tag size="small">{activePoi.kind}</Tag>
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
                        <UidChip key={b.target} uid={b.target} label={b.label || '跳至节点'} onJump={jumpToUid} />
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
        <div style={{ fontSize: 12, color: 'var(--ip-text-muted)', marginBottom: 8 }}>
          粘贴 Azgaar 导出的 Full JSON 内容，自动抽取疆域（states）与城镇（burgs）为带 UID 的可绑定对象。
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
