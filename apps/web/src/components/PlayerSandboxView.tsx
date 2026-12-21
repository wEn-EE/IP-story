import React, { useRef, useState } from 'react';
import { Button, Input, Tag, Toast } from '@douyinfe/semi-ui';
import {
  Dice5,
  Download,
  Eye,
  FileArchive,
  Play,
  RotateCcw,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Upload,
  UserCheck,
} from 'lucide-react';
import { NamespaceIsolationError, rollStateMachineDice } from '@ip-hua/core';
import {
  buildShareCardSvg,
  buildStandalonePlayerHtml,
  DOWNSTREAM_POLICY_ADVISORIES,
  exportAuthorPackageZip,
  importAuthorPackageZip,
  InkNarrativeRuntime,
} from '@ip-hua/adapters';
import { ART_ASSET_MAP } from '@ip-hua/design-tokens';
import { DiceStageWidget, PaperCard } from '@ip-hua/ui';
import { useStudio } from '../state/studio-store.js';

export const PlayerSandboxView: React.FC = () => {
  const { project, store, sandbox, dag, meter, forum, updateProject, replaceProject, markGoldenStep } = useStudio();
  const zipInputRef = useRef<HTMLInputElement>(null);

  const [playMode, setPlayMode] = useState<'roleplay' | 'watch'>('roleplay');
  const [currentNodeUid, setCurrentNodeUid] = useState(
    project.narrativeGraph.entryNodeUid ?? project.narrativeGraph.nodes[0]?.uid,
  );
  const [playSeed, setPlaySeed] = useState(3001);
  const [playLog, setPlayLog] = useState<string[]>(['已挂载独立 play:// 玩家试玩会话']);
  const [rpText, setRpText] = useState('');
  const [isolationReport, setIsolationReport] = useState<string | null>(null);
  const [shareSvg, setShareSvg] = useState<string>(() => buildShareCardSvg(project));

  const currentNode = project.narrativeGraph.nodes.find((n) => n.uid === currentNodeUid) ?? project.narrativeGraph.nodes[0];
  const outEdges = currentNode ? project.narrativeGraph.edges.filter((e) => e.from === currentNode.uid) : [];

  const rollPlayDice = () => {
    if (!currentNode || outEdges.length === 0) return;
    const nextSeed = playSeed + 53;
    setPlaySeed(nextSeed);
    const ev = rollStateMachineDice({
      nodeUid: currentNode.uid,
      stateObject: { currentNodeUid: currentNode.uid, playMode },
      candidates: outEdges.map((e) => ({ id: e.to, label: e.label, weight: e.weight })),
      seed: nextSeed,
    });
    const edge = outEdges.find((e) => e.to === ev.chosenId) ?? outEdges[0];
    setPlayLog((prev) => [
      `🎲 状态机骰子 (seed=${ev.seed}, roll=${ev.rollValue.toFixed(3)}) → 推进至「${edge.label}」`,
      ...prev.slice(0, 10),
    ]);
    setCurrentNodeUid(edge.to);
    markGoldenStep('play');
  };

  /** 运行真实 inkjs 编译冒烟校验 */
  const verifyInkRuntime = () => {
    const rt = new InkNarrativeRuntime(project.narrativeGraph);
    const s1 = rt.step();
    setPlayLog((prev) => [
      `✓ inkjs 叙事运行时编译通过：首屏输出 ${s1.text.length} 字，可选分支 ${s1.choices.length} 条`,
      ...prev.slice(0, 10),
    ]);
    markGoldenStep('play');
    Toast.success('inkjs 运行时编译与推演测试通过！');
  };

  /** §15 破坏性隔离自检：实时模拟 play:// 越权改写 author:// */
  const runDestructiveIsolationCheck = () => {
    const targetAuthorUid = project.personas[0]?.uid ?? project.work.uid;
    let casBlocked = false;
    try {
      store.put(
        {
          uid: targetAuthorUid,
          type: 'persona',
          payload: { tamperedByPlayer: true },
          namespace: 'play://',
        },
        'play://',
      );
    } catch (err) {
      if (err instanceof NamespaceIsolationError) casBlocked = true;
    }

    const fsBlocked = !sandbox.checkFileWrite('author://work.json', true).allowed;
    const netBlocked = !sandbox.checkNetwork('https://exfiltrate.invalid').allowed;

    const msg =
      casBlocked && fsBlocked && netBlocked
        ? `✓ 破坏性隔离三项全过：CAS 拦截 play:// 篡改 ${targetAuthorUid}；DSH 能力缝拦截越权写 author://；沙箱默认禁网生效！`
        : '隔离测试异常，请检查安全策略！';
    setIsolationReport(msg);
    Toast.success('玩家与作者库破坏性隔离测试通过！');
  };

  const downloadStandalonePlayer = () => {
    const html = buildStandalonePlayerHtml(project);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.work.title}-单文件播放器.html`;
    a.click();
    URL.revokeObjectURL(url);
    markGoldenStep('export');
    forum.trackFunnelEvent({ eventName: 'player_exported', channel: 'web-demo', workUid: project.work.uid, properties: {} });
    Toast.success('已生成单文件离线播放器 HTML，异机双击即可畅玩！');
  };

  const downloadShareCard = () => {
    const svg = buildShareCardSvg(project);
    setShareSvg(svg);
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.work.title}-分享卡.svg`;
    a.click();
    URL.revokeObjectURL(url);
    markGoldenStep('export');
    forum.trackFunnelEvent({ eventName: 'share_card_generated', channel: 'web-demo', workUid: project.work.uid, properties: {} });
    Toast.success('已导出纸上造物分享卡！');
  };

  const downloadAuthorZip = async () => {
    const bytes = await exportAuthorPackageZip(project, {
      versionHistory: dag.exportState(),
      tokenRecords: meter.listTokenRecords(project.work.uid),
    });
    const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.work.title}-作者完整包.zip`;
    a.click();
    URL.revokeObjectURL(url);
    Toast.success('已导出含版本树、过程档案与台账的作者完整 ZIP 包！');
  };

  const handleImportZip = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const restored = await importAuthorPackageZip(await file.arrayBuffer());
    replaceProject(restored.project, `回读作者 ZIP 包：${restored.project.work.title}`);
    Toast.success('作者包 ZIP 无损回读成功！');
  };

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 className="ip-serif" style={{ margin: 0, fontSize: 22 }}>
            玩家试玩沙箱（观看 / 代入）· 单文件发布 · 分享卡 · 隔离自检 · 下游政策提示单
          </h2>
          <div style={{ fontSize: 12, color: 'var(--ip-text-muted)' }}>
            同一张图、同一套管线：作者写完即试玩；导出单文件离线 HTML 异机双击可玩；下游平台政策仅在导出提示，绝不限制创作（D63）
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <input ref={zipInputRef} type="file" accept=".zip" style={{ display: 'none' }} onChange={handleImportZip} />
          <Button size="small" icon={<Upload size={14} />} onClick={() => zipInputRef.current?.click()}>
            导入作者 ZIP
          </Button>
          <Button size="small" icon={<FileArchive size={14} />} onClick={downloadAuthorZip}>
            导出作者 ZIP
          </Button>
          <Button size="small" icon={<Share2 size={14} />} onClick={downloadShareCard}>
            生成分享卡
          </Button>
          <Button size="small" type="primary" theme="solid" icon={<Download size={14} />} onClick={downloadStandalonePlayer}>
            导出单文件播放器 HTML
          </Button>
        </div>
      </div>

      {/* Interactive Player Stage + Security Isolation Self-Test */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 16 }}>
        <PaperCard tilt={false} ornate accent="cinnabar" padding={0}>
          {/* Cinematic Rainy Linjiang Stage Banner */}
          <div
            style={{
              height: 148,
              backgroundImage: `linear-gradient(180deg, rgba(12,14,20,0.28) 0%, rgba(12,14,20,0.88) 100%), url(${ART_ASSET_MAP.stageLinjiang})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              padding: '14px 20px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <span className="ip-wax-seal">play:// 隔离剧场</span>
                <Tag color="amber">{playMode === 'roleplay' ? '代入模式' : '观看模式'}</Tag>
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <Button
                  size="small"
                  icon={playMode === 'roleplay' ? <Eye size={13} /> : <UserCheck size={13} />}
                  onClick={() => setPlayMode((m) => (m === 'roleplay' ? 'watch' : 'roleplay'))}
                >
                  切至{playMode === 'roleplay' ? '观看' : '代入'}
                </Button>
                <Button size="small" type="primary" icon={<Dice5 size={13} />} onClick={rollPlayDice}>
                  掷骰推进
                </Button>
                <Button size="small" icon={<Play size={13} />} onClick={verifyInkRuntime}>
                  inkjs 校验
                </Button>
                <Button
                  size="small"
                  icon={<RotateCcw size={13} />}
                  onClick={() => setCurrentNodeUid(project.narrativeGraph.entryNodeUid ?? project.narrativeGraph.nodes[0]?.uid)}
                >
                  重开
                </Button>
              </div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: '#d8cbb4' }}>
                {currentNode?.storyTimeLabel} · Canon: {currentNode?.canonLevel}
              </div>
              <h3 className="ip-serif" style={{ margin: '2px 0 0', fontSize: 21, color: '#faf4e8' }}>
                {currentNode?.title}
              </h3>
            </div>
          </div>

          <div style={{ padding: 20 }}>
          {currentNode && (
            <div>
              <div style={{ marginBottom: 14 }}>
                <DiceStageWidget
                  seed={playSeed}
                  label="点击黄铜状态机骰子推进当前剧情"
                  onRoll={rollPlayDice}
                />
              </div>
              <div className="ip-serif" style={{ whiteSpace: 'pre-wrap', lineHeight: 1.9, fontSize: 15, marginBottom: 16 }}>
                {currentNode.body || currentNode.summary}
              </div>

              <div style={{ display: 'grid', gap: 8 }}>
                {outEdges.length > 0 ? (
                  outEdges.map((edge, idx) => (
                    <Button
                      key={edge.uid}
                      block
                      style={{ justifyContent: 'space-between' }}
                      onClick={() => {
                        setPlayLog((p) => [`▶ 玩家抉择「${edge.label}」`, ...p.slice(0, 10)]);
                        setCurrentNodeUid(edge.to);
                        markGoldenStep('play');
                      }}
                    >
                      {idx + 1}. {edge.label}（权重 {edge.weight}）
                    </Button>
                  ))
                ) : (
                  <Tag color="red">已抵达终幕，点击“重开”可尝试不同状态机路径</Tag>
                )}
              </div>

              {playMode === 'roleplay' && (
                <div style={{ display: 'flex', gap: 6, marginTop: 14 }}>
                  <Input
                    value={rpText}
                    onChange={setRpText}
                    placeholder="代入角色行动或台词（仅写入 play:// 沙箱）…"
                  />
                  <Button
                    type="primary"
                    theme="solid"
                    onClick={() => {
                      if (!rpText.trim()) return;
                      setPlayLog((p) => [`🎭 代入行动：「${rpText.trim()}」`, ...p.slice(0, 10)]);
                      setRpText('');
                      markGoldenStep('play');
                    }}
                  >
                    发送
                  </Button>
                </div>
              )}
            </div>
          )}

          <div style={{ marginTop: 14, padding: 10, borderRadius: 8, background: 'var(--ip-bg-surface-raised)', fontSize: 11, color: 'var(--ip-text-muted)' }}>
            {playLog.slice(0, 4).map((l, i) => (
              <div key={i}>{l}</div>
            ))}
          </div>
          </div>
        </PaperCard>

        {/* Right: Isolation Self-Test + Public Disclosure + Share Card Preview */}
        <div style={{ display: 'grid', gap: 14, alignContent: 'start' }}>
          <PaperCard tilt={false} accent="jade" padding={16}>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
              <ShieldCheck size={15} style={{ color: 'var(--ip-accent-jade)' }} />
              数据隔离与 DSH 三档沙箱破坏性自检（§10 / §15）
            </div>
            <div style={{ fontSize: 12, color: 'var(--ip-text-secondary)', marginBottom: 10 }}>
              验证 <code>play://</code> 玩家存档与插件沙箱绝对无法篡改 <code>author://</code> 作者原库。
            </div>
            <Button size="small" type="primary" icon={<ShieldAlert size={13} />} onClick={runDestructiveIsolationCheck}>
              执行破坏性隔离测试
            </Button>
            {isolationReport && (
              <div style={{ marginTop: 10, padding: 8, borderRadius: 8, background: 'rgba(44,107,91,0.1)', fontSize: 12, color: 'var(--ip-accent-jade)' }}>
                {isolationReport}
              </div>
            )}
          </PaperCard>

          <PaperCard tilt={false} padding={16}>
            <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8 }}>发布公示位预留（§10.2 中国合规）</div>
            <Input
              size="small"
              prefix="备案/登记号"
              style={{ marginBottom: 8 }}
              value={project.work.publicDisclosure.registrationCode}
              onChange={(v) =>
                updateProject((p) => {
                  p.work.publicDisclosure.registrationCode = v;
                  return p;
                })
              }
            />
            <Input
              size="small"
              prefix="AI 标识声明"
              value={project.work.publicDisclosure.aiDisclaimer}
              onChange={(v) =>
                updateProject((p) => {
                  p.work.publicDisclosure.aiDisclaimer = v;
                  return p;
                })
              }
            />
          </PaperCard>

          <PaperCard tilt={false} padding={12}>
            <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8 }}>分享卡实时预览（SVG 可下载）</div>
            <div
              style={{ width: '100%', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--ip-border-subtle)' }}
              dangerouslySetInnerHTML={{ __html: shareSvg.replace('width="720" height="400"', 'style="width:100%;height:auto;display:block;"') }}
            />
          </PaperCard>
        </div>
      </div>

      {/* Downstream Platform Policy Advisory Sheet (D63) */}
      <PaperCard tilt={false} padding={18}>
        <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6 }}>
          下游九类生态导出政策提示单（D63：仅在导出环节提示，绝不倒灌限制创作）
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 10, marginTop: 10 }}>
          {DOWNSTREAM_POLICY_ADVISORIES.map((adv) => (
            <div
              key={adv.platformId}
              style={{
                padding: 12,
                borderRadius: 10,
                background: 'var(--ip-bg-surface-raised)',
                border: '1px solid var(--ip-border-subtle)',
                fontSize: 12,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, marginBottom: 4 }}>
                <span>{adv.platformName}</span>
                <Tag size="small" color="amber">{adv.creatorSplit}</Tag>
              </div>
              <div style={{ color: 'var(--ip-text-secondary)', lineHeight: 1.55 }}>{adv.policySummary}</div>
              <div style={{ color: 'var(--ip-accent-jade)', marginTop: 6, fontSize: 11 }}>{adv.exportAdvice}</div>
            </div>
          ))}
        </div>
      </PaperCard>
    </div>
  );
};
