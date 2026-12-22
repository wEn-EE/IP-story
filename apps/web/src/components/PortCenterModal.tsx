import React, { useRef, useState } from 'react';
import { Button, Input, Modal, Select, TabPane, Tabs, Tag, TextArea, Toast } from '@douyinfe/semi-ui';
import {
  BookOpen,
  Copy,
  Download,
  FileArchive,
  FileCode2,
  FileText,
  Film,
  GitFork,
  Share2,
  Sparkles,
  Sprout,
  Upload,
} from 'lucide-react';
import {
  JOURNEY_TO_THE_WEST_SAMPLE,
  TREE_TEMPLATES,
  createUid,
  decomposeNovelToWorldTree,
  narrativeGraphToScreenplayIR,
  parseFountainToScreenplayIR,
  plantWorldTree,
  proseToScreenplayIR,
  screenplayIRToNarrativeGraph,
  screenplayToFdxXml,
  screenplayToFountain,
} from '@ip-hua/core';
import {
  buildShareCardSvg,
  buildStandalonePlayerHtml,
  exportAuthorPackageZip,
  exportLorebookToTavernJson,
  importAuthorPackageZip,
  importAzgaarJsonToMapDocument,
  importTavernJsonToLorebook,
} from '@ip-hua/adapters';
import { useStudio } from '../state/studio-store.js';

function downloadTextFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * D75 / §7: 全局一等公民「端口中心」
 * - 建新树六大端口：一句话种树(一键初稿) / 空白树 / 模板树 / 整书拆解建树 / Fork 当前树 / 标准剧本建树
 * - 导入导出双向矩阵：ZIP 读写闭环、Fountain/FDX 标准剧本、自然语言→剧本改编、酒馆世界书 JSON、Azgaar 地图、单文件播放器、分享卡、过程档案
 */
export const PortCenterModal: React.FC = () => {
  const {
    project,
    portCenterOpen,
    setPortCenterOpen,
    plantNewProject,
    replaceProject,
    updateProject,
    forkCurrentProject,
    setActiveTab,
    dag,
    meter,
    markGoldenStep,
  } = useStudio();

  const [oneLineTitle, setOneLineTitle] = useState('');
  const [oneLineIdea, setOneLineIdea] = useState('');
  const [oneLineTemplate, setOneLineTemplate] = useState(TREE_TEMPLATES[0].id);
  const [fountainPaste, setFountainPaste] = useState('');
  const [proseForScript, setProseForScript] = useState('');
  const [adaptedFountainPreview, setAdaptedFountainPreview] = useState('');

  const zipInputRef = useRef<HTMLInputElement>(null);
  const txtInputRef = useRef<HTMLInputElement>(null);
  const fountainInputRef = useRef<HTMLInputElement>(null);
  const loreInputRef = useRef<HTMLInputElement>(null);
  const azgaarInputRef = useRef<HTMLInputElement>(null);

  const handleOneLinePlant = () => {
    plantNewProject({
      templateId: oneLineTemplate,
      title: oneLineTitle.trim() || '一句话种出的新世界树',
      logline: oneLineIdea.trim() || '由创世新作一句话种树端口自动建档，可立刻运行四引擎生成首支初稿。',
    });
    setPortCenterOpen(false);
    setActiveTab('narrative');
  };

  const handleDecomposeText = (rawText: string, workTitle?: string) => {
    const base = plantWorldTree({
      templateId: 'tpl-blank-worldtree',
      title: workTitle || '整书拆解世界树',
      logline: `从 ${rawText.length} 字长文自动拆解生成的人物、世界书、星盘地图与分岔叙事树。`,
    });
    const res = decomposeNovelToWorldTree({
      workUid: base.work.uid,
      rawText,
      workTitle,
      generateWhatIfBranches: true,
    });
    base.work.title = res.workTitle;
    if (res.workTitle.includes('西游')) {
      base.work.genreTags = ['古典神魔', '西游记', '章回演义', '拆书改编'];
    }
    base.personas = res.personas;
    base.loreEntries = res.loreEntries;
    base.mapDoc.pois = res.pois;
    base.mapDoc.bindings = res.bindings;
    base.narrativeGraph = res.narrativeGraph;
    base.relations = res.relations;
    base.timeline = res.timeline;
    replaceProject(base, `端口中心整书拆解：《${res.workTitle}》（${res.stats.nodesCount} 幕 / ${res.stats.personasCount} 角色）`);
    markGoldenStep('plant');
    setPortCenterOpen(false);
    setActiveTab('narrative');
    Toast.success(`整书拆解完成！已建档《${res.workTitle}》（${res.stats.nodesCount} 节点 / ${res.stats.personasCount} 人设 / ${res.stats.poisCount} 地点）`);
  };

  const handleReadTextFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const buf = await file.arrayBuffer();
    let text = new TextDecoder('utf-8').decode(buf);
    if ((text.match(/\uFFFD/g)?.length ?? 0) > 10) {
      try {
        text = new TextDecoder('gb18030').decode(buf);
      } catch {
        // keep utf-8
      }
    }
    handleDecomposeText(text, file.name.replace(/\.(txt|md)$/i, ''));
    e.target.value = '';
  };

  const handleImportFountain = (raw: string, titleHint?: string) => {
    if (!raw.trim()) {
      Toast.warning('请粘贴或上传 Fountain 标准剧本内容');
      return;
    }
    const base = plantWorldTree({
      templateId: 'tpl-blank-worldtree',
      title: titleHint || 'Fountain 导入剧本树',
      logline: '由标准 Fountain 剧本反向编译生成的世界树叙事图。',
    });
    const ir = parseFountainToScreenplayIR(raw, base.work.uid, titleHint);
    const graph = screenplayIRToNarrativeGraph(ir, base.work.uid);
    base.work.title = ir.title;
    base.work.genreTags = ['影视剧本', 'Fountain导入', 'ScreenplayIR'];
    base.narrativeGraph = graph;
    replaceProject(base, `Fountain 剧本导入建树：《${ir.title}》（${graph.nodes.length} 场）`);
    setPortCenterOpen(false);
    setActiveTab('narrative');
    Toast.success(`已从 Fountain 标准剧本反立叙事树（共 ${graph.nodes.length} 场）！`);
  };

  const handleImportZipFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const restored = await importAuthorPackageZip(await file.arrayBuffer());
    replaceProject(restored.project, `端口中心回读作者包 ZIP：《${restored.project.work.title}》`);
    setPortCenterOpen(false);
    Toast.success(`作者包 ZIP 无损回读成功：《${restored.project.work.title}》`);
    e.target.value = '';
  };

  const handleImportLoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const raw = await file.text();
    const entries = importTavernJsonToLorebook(project.work.uid, raw);
    updateProject((prev) => {
      prev.loreEntries.push(...entries);
      return prev;
    }, `端口中心导入酒馆世界书 ${entries.length} 条`);
    setPortCenterOpen(false);
    setActiveTab('world');
    Toast.success(`已导入 ${entries.length} 条酒馆世界书词条！`);
    e.target.value = '';
  };

  const handleImportAzgaarFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const raw = await file.text();
    const imported = importAzgaarJsonToMapDocument(project.work.uid, raw);
    updateProject((prev) => {
      prev.mapDoc = imported;
      return prev;
    }, '端口中心导入 Azgaar 地图 JSON');
    setPortCenterOpen(false);
    setActiveTab('map');
    Toast.success('Azgaar 地图导入成功！');
    e.target.value = '';
  };

  const handleExportFountain = () => {
    const ir = narrativeGraphToScreenplayIR({
      workUid: project.work.uid,
      title: project.work.title,
      graph: project.narrativeGraph,
      personas: project.personas,
      pois: project.mapDoc.pois,
    });
    downloadTextFile(`${project.work.title}.fountain`, screenplayToFountain(ir), 'text/plain;charset=utf-8');
    Toast.success(`已导出标准 Fountain 剧本（共约 ${ir.estimatedPages} 页，含 ${ir.altScenes.length} 条 ALT 分支）`);
  };

  const handleExportFdx = () => {
    const ir = narrativeGraphToScreenplayIR({
      workUid: project.work.uid,
      title: project.work.title,
      graph: project.narrativeGraph,
      personas: project.personas,
      pois: project.mapDoc.pois,
    });
    downloadTextFile(`${project.work.title}.fdx`, screenplayToFdxXml(ir), 'application/xml;charset=utf-8');
    Toast.success('已导出 Final Draft (.fdx) 标准剧本 XML！');
  };

  const handleExportZip = async () => {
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
    markGoldenStep('export');
    Toast.success('已导出作者完整工程 ZIP（支持随时在导入端口无损读回）！');
  };

  const handleAdaptProseToScript = () => {
    const src = proseForScript.trim();
    if (!src) {
      Toast.warning('请粘贴自然语言小说/故事片段');
      return;
    }
    const ir = proseToScreenplayIR({
      workUid: project.work.uid,
      title: `${project.work.title} · 改编标准剧本`,
      rawText: src,
      personas: project.personas,
    });
    setAdaptedFountainPreview(screenplayToFountain(ir));
    Toast.success(`已将自然语言文笔改编为标准剧本（${ir.elements.length} 个元素 · 约 ${ir.estimatedPages} 页）！`);
  };

  return (
    <Modal
      visible={portCenterOpen}
      onCancel={() => setPortCenterOpen(false)}
      footer={null}
      width={860}
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Sprout size={18} style={{ color: 'var(--ip-accent-cinnabar)' }} />
          <span className="ip-serif">全局端口中心 · 建新树六端口 & 双向导入导出矩阵（D75 / D76）</span>
        </div>
      }
    >
      <input ref={zipInputRef} type="file" accept=".zip" style={{ display: 'none' }} onChange={handleImportZipFile} />
      <input ref={txtInputRef} type="file" accept=".txt,.md" style={{ display: 'none' }} onChange={handleReadTextFile} />
      <input
        ref={fountainInputRef}
        type="file"
        accept=".fountain,.txt"
        style={{ display: 'none' }}
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          handleImportFountain(await f.text(), f.name.replace(/\.(fountain|txt)$/i, ''));
          e.target.value = '';
        }}
      />
      <input ref={loreInputRef} type="file" accept=".json" style={{ display: 'none' }} onChange={handleImportLoreFile} />
      <input ref={azgaarInputRef} type="file" accept=".json,.map" style={{ display: 'none' }} onChange={handleImportAzgaarFile} />

      <Tabs type="line">
        {/* TAB 1: 6 New-Tree Entry Ports */}
        <TabPane tab="① 建新树六大端口" itemKey="new-tree">
          <div style={{ display: 'grid', gap: 14, paddingTop: 12 }}>
            {/* Port 1 & 3: One-line Plant / Template Tree */}
            <div style={{ padding: 14, borderRadius: 10, background: 'var(--ip-bg-surface-raised)', border: '1px solid var(--ip-border-subtle)', display: 'grid', gap: 8 }}>
              <div style={{ fontWeight: 700, fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Sparkles size={15} style={{ color: 'var(--ip-accent-cinnabar)' }} />
                端口 ① / ③：一句话种树 & 模板开档
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <Input size="small" prefix="作品标题" placeholder="输入新作品名称" value={oneLineTitle} onChange={setOneLineTitle} />
                <Select
                  size="small"
                  value={oneLineTemplate}
                  onChange={(v) => setOneLineTemplate(String(v))}
                  optionList={TREE_TEMPLATES.map((t) => ({ label: t.name, value: t.id }))}
                />
              </div>
              <Input size="small" prefix="核心灵感" placeholder="一句话概括你的故事前提/冲突/世界观…" value={oneLineIdea} onChange={setOneLineIdea} />
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <Button size="small" type="primary" theme="solid" icon={<Sprout size={13} />} onClick={handleOneLinePlant}>
                  立即种树并进入叙事台
                </Button>
                <Button
                  size="small"
                  onClick={() => {
                    plantNewProject({ templateId: 'tpl-blank-worldtree', title: oneLineTitle.trim() || '空白世界树' });
                    setPortCenterOpen(false);
                  }}
                >
                  端口 ②：开空白世界树
                </Button>
                <Button
                  size="small"
                  icon={<GitFork size={13} />}
                  onClick={() => {
                    forkCurrentProject(oneLineTitle.trim() || undefined);
                    setPortCenterOpen(false);
                  }}
                >
                  端口 ⑤：从当前工程 Fork 派生新树
                </Button>
              </div>
            </div>

            {/* Port 4 & 6: Batch Novel Decompose & Screenplay Import */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 12 }}>
              <div style={{ padding: 14, borderRadius: 10, background: 'var(--ip-bg-surface-raised)', border: '1px solid var(--ip-border-subtle)', display: 'grid', gap: 8 }}>
                <div style={{ fontWeight: 700, fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <BookOpen size={14} style={{ color: 'var(--ip-accent-brass)' }} />
                  端口 ⑥：整书 / 章回 TXT 批量拆解建树（支持 UTF-8 / GB18030）
                </div>
                <div style={{ fontSize: 12, color: 'var(--ip-text-secondary)' }}>
                  自动拆出人物卡、世界书、星盘地图 POI、关系网、双时序年表与 What-If 分岔树。
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <Button size="small" type="primary" icon={<Upload size={13} />} onClick={() => txtInputRef.current?.click()}>
                    上传小说 TXT / MD 整书拆解
                  </Button>
                  <Button
                    size="small"
                    onClick={() => handleDecomposeText(JOURNEY_TO_THE_WEST_SAMPLE, '西游记 · 世界树互动改编版')}
                  >
                    一键实测《西游记》经典五回
                  </Button>
                </div>
              </div>

              <div style={{ padding: 14, borderRadius: 10, background: 'var(--ip-bg-surface-raised)', border: '1px solid var(--ip-border-subtle)', display: 'grid', gap: 8 }}>
                <div style={{ fontWeight: 700, fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Film size={14} style={{ color: 'var(--ip-accent-jade)' }} />
                  端口 ④：标准剧本 Fountain / 作者 ZIP 导入建树
                </div>
                <div style={{ fontSize: 12, color: 'var(--ip-text-secondary)' }}>
                  支持标准 `.fountain` 反向编译为分支叙事树，或无损回读自有作者完整包 `.zip`。
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <Button size="small" icon={<Upload size={13} />} onClick={() => fountainInputRef.current?.click()}>
                    上传 .fountain 建树
                  </Button>
                  <Button size="small" icon={<FileArchive size={13} />} onClick={() => zipInputRef.current?.click()}>
                    回读作者工程 .zip
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </TabPane>

        {/* TAB 2: Bidirectional Import / Export Matrix */}
        <TabPane tab="② 导入导出全格式矩阵" itemKey="io-matrix">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 14, paddingTop: 12 }}>
            <div style={{ padding: 14, borderRadius: 10, background: 'var(--ip-bg-surface-raised)', border: '1px solid var(--ip-border-subtle)', display: 'grid', gap: 8 }}>
              <div style={{ fontWeight: 700, fontSize: 14 }}>导入端口（全部过拆解闸门与注入防线）</div>
              <Button block size="small" icon={<FileArchive size={13} />} onClick={() => zipInputRef.current?.click()}>
                导入作者完整工程包 (.zip · 读写闭环)
              </Button>
              <Button block size="small" icon={<BookOpen size={13} />} onClick={() => txtInputRef.current?.click()}>
                导入小说 / 长文拆解建树 (.txt / .md)
              </Button>
              <Button block size="small" icon={<Film size={13} />} onClick={() => fountainInputRef.current?.click()}>
                导入标准剧本 (.fountain → 反立叙事树)
              </Button>
              <Button block size="small" icon={<FileCode2 size={13} />} onClick={() => loreInputRef.current?.click()}>
                导入酒馆世界书 Lorebook (.json)
              </Button>
              <Button block size="small" icon={<Upload size={13} />} onClick={() => azgaarInputRef.current?.click()}>
                导入 Azgaar 幻想地图 (.json)
              </Button>
              <div style={{ fontSize: 11, color: 'var(--ip-text-muted)', marginTop: 4 }}>
                明示边界（§7.2 不静默吞输入）：EPUB / PDF / DOCX 二进制、CCv3 PNG tEXt 写入与 case.yml 实体打印排版处于「规划中」。
              </div>
            </div>

            <div style={{ padding: 14, borderRadius: 10, background: 'var(--ip-bg-surface-raised)', border: '1px solid var(--ip-border-subtle)', display: 'grid', gap: 8 }}>
              <div style={{ fontWeight: 700, fontSize: 14 }}>导出端口（即刻落盘当前作品《{project.work.title}》）</div>
              <Button block size="small" type="primary" theme="solid" icon={<Download size={13} />} onClick={handleExportZip}>
                导出作者完整工程包 (.zip · 含版本 DAG/台账)
              </Button>
              <Button
                block
                size="small"
                icon={<FileText size={13} />}
                onClick={() => {
                  downloadTextFile(`${project.work.title}-单文件播放器.html`, buildStandalonePlayerHtml(project), 'text/html;charset=utf-8');
                  markGoldenStep('export');
                  Toast.success('已导出单文件离线播放器 HTML！');
                }}
              >
                导出单文件离线播放器 (.html · 异机双击可玩)
              </Button>
              <Button block size="small" icon={<Film size={13} />} onClick={handleExportFountain}>
                导出标准剧本 Fountain (.fountain · 含 ALT 分支)
              </Button>
              <Button block size="small" icon={<Film size={13} />} onClick={handleExportFdx}>
                导出 Final Draft 标准剧本 (.fdx XML)
              </Button>
              <Button
                block
                size="small"
                icon={<FileCode2 size={13} />}
                onClick={() => {
                  downloadTextFile(
                    `${project.work.title}-tavern-lorebook.json`,
                    JSON.stringify(exportLorebookToTavernJson(project.work.title, project.loreEntries), null, 2),
                    'application/json;charset=utf-8',
                  );
                  Toast.success('已导出酒馆兼容世界书 JSON！');
                }}
              >
                导出酒馆世界书 Lorebook (.json)
              </Button>
              <Button
                block
                size="small"
                icon={<Share2 size={13} />}
                onClick={() => {
                  downloadTextFile(`${project.work.title}-分享卡.svg`, buildShareCardSvg(project), 'image/svg+xml;charset=utf-8');
                  Toast.success('已导出纸上造物分享卡 SVG！');
                }}
              >
                导出纸上造物分享卡 (.svg)
              </Button>
            </div>
          </div>
        </TabPane>

        {/* TAB 3: Natural Language Prose -> Standard Screenplay Adapter (D76) */}
        <TabPane tab="③ 文笔 ↔ 标准剧本改编（ScreenplayIR）" itemKey="prose-to-script">
          <div style={{ display: 'grid', gap: 10, paddingTop: 12 }}>
            <div style={{ fontSize: 12, color: 'var(--ip-text-secondary)' }}>
              直接粘贴任意自然语言小说/故事文笔（支持《西游记》古典白话或现代网文），零 Token 一键改编为标准 Fountain / FDX 剧本，或粘贴 Fountain 反立叙事树！
            </div>
            <TextArea
              value={proseForScript}
              onChange={setProseForScript}
              autosize={{ minRows: 4, maxRows: 7 }}
              placeholder="粘贴自然语言正文，例如：孙悟空大怒道：“老孙在花果山称王称祖，怎么哄我来替他养马！”遂掣出金箍棒打出南天门……"
            />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <Button size="small" type="primary" theme="solid" icon={<Film size={13} />} onClick={handleAdaptProseToScript}>
                自然语言文笔 → 改编为标准剧本
              </Button>
              <Button size="small" onClick={() => setProseForScript(JOURNEY_TO_THE_WEST_SAMPLE.slice(0, 1200))}>
                填入《西游记》实测片段
              </Button>
              {adaptedFountainPreview && (
                <>
                  <Button
                    size="small"
                    icon={<Download size={13} />}
                    onClick={() =>
                      downloadTextFile(`${project.work.title}-改编剧本.fountain`, adaptedFountainPreview, 'text/plain;charset=utf-8')
                    }
                  >
                    下载 .fountain
                  </Button>
                  <Button
                    size="small"
                    icon={<Download size={13} />}
                    onClick={() => {
                      const ir = proseToScreenplayIR({
                        workUid: project.work.uid,
                        title: `${project.work.title} · 改编标准剧本`,
                        rawText: proseForScript,
                        personas: project.personas,
                      });
                      downloadTextFile(`${project.work.title}-改编剧本.fdx`, screenplayToFdxXml(ir), 'application/xml;charset=utf-8');
                    }}
                  >
                    下载 .fdx
                  </Button>
                  <Button
                    size="small"
                    icon={<Copy size={13} />}
                    onClick={() => {
                      void navigator.clipboard?.writeText(adaptedFountainPreview);
                      Toast.success('已复制标准剧本到剪贴板');
                    }}
                  >
                    复制
                  </Button>
                </>
              )}
            </div>
            {adaptedFountainPreview && (
              <pre
                className="ip-mono ip-scroll"
                style={{
                  margin: 0,
                  padding: 12,
                  borderRadius: 8,
                  background: 'var(--ip-stage-bg)',
                  color: '#efe7d8',
                  fontSize: 11,
                  maxHeight: 240,
                  overflow: 'auto',
                  whiteSpace: 'pre-wrap',
                }}
              >
                {adaptedFountainPreview}
              </pre>
            )}

            {/* Quick Fountain Paste -> Narrative Tree */}
            <div style={{ marginTop: 6, paddingTop: 10, borderTop: '1px dashed var(--ip-border-subtle)', display: 'grid', gap: 6 }}>
              <div style={{ fontSize: 12, fontWeight: 700 }}>或粘贴标准 Fountain 剧本 → 反向生成叙事树</div>
              <TextArea
                value={fountainPaste}
                onChange={setFountainPaste}
                autosize={{ minRows: 2, maxRows: 4 }}
                placeholder="粘贴 .fountain 内容（如 .1. INT. 旧书楼 - 夜）…"
              />
              <div>
                <Button size="small" onClick={() => handleImportFountain(fountainPaste)}>
                  反立为新叙事树工程
                </Button>
              </div>
            </div>
          </div>
        </TabPane>
      </Tabs>
    </Modal>
  );
};
