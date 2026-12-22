import React, { useMemo, useState } from 'react';
import { Button, Input, Tag, Toast } from '@douyinfe/semi-ui';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import {
  Archive,
  Coins,
  Download,
  FileJson,
  GitBranch,
  GitCommit,
  History,
  RotateCcw,
  Save,
  Sliders,
} from 'lucide-react';
import type { UID } from '@ip-hua/contracts';
import { PaperCard } from '@ip-hua/ui';
import { useStudio } from '../state/studio-store.js';

function triggerFileDownload(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const HistoryLedgerView: React.FC = () => {
  const { project, dag, meter, rollbackToVersion, manualCheckpoint, replaceProject, bumpRev } = useStudio();
  const versions = dag.listVersions(project.work.uid);
  const [selectedVersionUid, setSelectedVersionUid] = useState<UID | null>(
    versions[versions.length - 1]?.uid ?? null,
  );
  const [compareFromUid, setCompareFromUid] = useState<UID | null>(
    versions.length >= 2 ? versions[versions.length - 2].uid : null,
  );
  const [checkpointMsg, setCheckpointMsg] = useState('');
  const [checkpointBranch, setCheckpointBranch] = useState('main');
  const [expandedEditIdx, setExpandedEditIdx] = useState<number | null>(null);

  const authorSlots = dag.listSlots('author://');
  const playSlots = dag.listSlots('play://');
  const tokenRecords = meter.listTokenRecords(project.work.uid);
  const creationLedger = meter.listCreationLedger(project.work.uid);
  const moduleSummary = meter.getSummaryByModule(project.work.uid);
  const budget = meter.getBudgetStatus(project.work.uid);
  const policy = meter.getPolicy();

  const effectiveSelectedUid =
    selectedVersionUid && versions.some((v) => v.uid === selectedVersionUid)
      ? selectedVersionUid
      : versions[versions.length - 1]?.uid ?? null;

  const effectiveCompareUid =
    compareFromUid && versions.some((v) => v.uid === compareFromUid)
      ? compareFromUid
      : versions.length >= 2
        ? versions[0].uid
        : effectiveSelectedUid;

  const diffPreview = useMemo(() => {
    if (!effectiveSelectedUid || !effectiveCompareUid) return null;
    return dag.diffVersions(effectiveCompareUid, effectiveSelectedUid);
  }, [dag, effectiveSelectedUid, effectiveCompareUid]);

  const handleSaveSlot = (slotIndex: number) => {
    dag.saveToSlot({
      work: project.work.uid,
      slotIndex,
      name: `${project.work.title.slice(0, 12)} 槽位${slotIndex + 1}`,
      namespace: 'author://',
      stateData: project as unknown as Record<string, unknown>,
    });
    bumpRev();
    Toast.success(`已保存到 author:// 存档槽 #${slotIndex + 1}`);
  };

  const handleLoadSlot = (slotIndex: number) => {
    const loaded = dag.loadFromSlot('author://', slotIndex);
    if (!loaded) {
      Toast.warning('该存档槽为空');
      return;
    }
    replaceProject(loaded.stateData as unknown as typeof project, `从存档槽 #${slotIndex + 1} 恢复`);
    Toast.success(`已从存档槽 #${slotIndex + 1} 恢复！`);
  };

  const handleCreateCheckpoint = () => {
    manualCheckpoint(checkpointMsg || `里程碑快照 #${versions.length + 1}`, checkpointBranch.trim() || 'main');
    setCheckpointMsg('');
  };

  const handleUpdateBudgetPolicy = (patch: Partial<typeof policy>) => {
    meter.updatePolicy(patch);
    bumpRev();
  };

  const handleExportArchiveJson = () => {
    const payload = {
      workUid: project.work.uid,
      title: project.work.title,
      exportedAt: new Date().toISOString(),
      processArchive: project.processArchive,
      candidatePoolsCount: project.candidatePools.length,
      versionsCount: versions.length,
    };
    triggerFileDownload(
      `${project.work.title}-process-archive.json`,
      JSON.stringify(payload, null, 2),
      'application/json;charset=utf-8',
    );
    Toast.success('已导出 ProcessArchive JSON 过程档案！');
  };

  const handleExportArchiveMarkdown = () => {
    const { picks, humanEdits, aiDisclosure } = project.processArchive;
    const lines: string[] = [
      `# 《${project.work.title}》创作过程档案报告（ProcessArchive · D62）`,
      '',
      `- **作品 UID**：\`${project.work.uid}\``,
      `- **导出时间**：${new Date().toISOString()}`,
      `- **人工主导占比**：**${Math.round(aiDisclosure.humanContributionRatio * 100)}%**（AI 生成占比 ${Math.round(aiDisclosure.aiGeneratedRatio * 100)}%）`,
      `- **参与模型**：${aiDisclosure.models.length > 0 ? aiDisclosure.models.join(', ') : '纯人工 / 0 Token 状态机离线模式'}`,
      `- **披露说明**：${aiDisclosure.note}`,
      `- **统计**：拍板挑选 ${picks.length} 次 · 人工精修/缝合 Diff ${humanEdits.length} 处 · 历史树版本 ${versions.length} 个`,
      '',
      '## 一、平行 N 稿挑选拍板记录',
      '',
    ];
    if (picks.length === 0) {
      lines.push('> 尚未执行候选池拍板（当前为直接人工手写或初始模板）。', '');
    } else {
      picks.forEach((p, i) => {
        lines.push(
          `${i + 1}. **节点** \`${p.nodeUid}\` · 候选池 \`${p.poolUid}\` → 选中 \`${p.chosenId}\`（同时留档未选稿 ${p.rejectedIds.length} 份）`,
        );
        if (p.reason) lines.push(`   - 挑选理由：${p.reason}`);
        lines.push(`   - 拍板时间：${p.at}`);
      });
      lines.push('');
    }
    lines.push('## 二、人工精修 / 跨稿缝合 Unified Diff 明细', '');
    if (humanEdits.length === 0) {
      lines.push('> 暂无人工二次改写 Diff 记录。', '');
    } else {
      humanEdits.forEach((ed, i) => {
        lines.push(`### 精修 #${i + 1}（目标 \`${ed.target}\` · +${ed.addedChars} / -${ed.removedChars} 字 · ${ed.at}）`, '');
        lines.push('```diff', ed.diff.trim(), '```', '');
      });
    }
    triggerFileDownload(
      `${project.work.title}-过程档案版权报告.md`,
      lines.join('\n'),
      'text/markdown;charset=utf-8',
    );
    Toast.success('已导出人类可读版 Markdown 过程档案版权报告！');
  };

  const budgetTagColor =
    budget.status === 'ok'
      ? 'green'
      : budget.status === 'soft_warn'
        ? 'amber'
        : budget.status === 'degrade_flash'
          ? 'orange'
          : 'red';

  const budgetStatusLabel =
    budget.status === 'ok'
      ? '预算健康'
      : budget.status === 'soft_warn'
        ? '触发软提醒'
        : budget.status === 'degrade_flash'
          ? '自动降级 Flash'
          : '已触发硬熔断';

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <div>
        <h2 className="ip-serif" style={{ margin: 0, fontSize: 22 }}>
          历史树（版本 DAG · ≤2 次点击回滚）· 多槽存档库 · 双台账（创作/收支）· 过程档案
        </h2>
        <div style={{ fontSize: 12, color: 'var(--ip-text-muted)' }}>
          存档绝不丢失，支持手动打里程碑快照与分支隔离；预算三级熔断实时可调；ProcessArchive 一键导出版权与过程报告。
        </div>
      </div>

      {/* History Tree (Version DAG) + Manual Milestone Bar + Diff + 2-Click Rollback */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 16 }}>
        <PaperCard tilt={false} accent="brass" padding={16}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 6 }}>
            <div style={{ fontWeight: 700, fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
              <History size={15} style={{ color: 'var(--ip-accent-brass)' }} />
              项目版本历史树（{versions.length} 个不可变快照节点）
            </div>
            <Tag color="green">≤ 2 次点击无损回滚</Tag>
          </div>

          {/* Manual Milestone Commit Bar */}
          <div
            style={{
              display: 'flex',
              gap: 6,
              flexWrap: 'wrap',
              marginBottom: 12,
              padding: 8,
              borderRadius: 8,
              background: 'var(--ip-bg-surface-raised)',
              border: '1px solid var(--ip-border-subtle)',
            }}
          >
            <Input
              size="small"
              style={{ flex: 1, minWidth: 150 }}
              placeholder="输入里程碑说明（如：第一幕定稿前备份）…"
              value={checkpointMsg}
              onChange={setCheckpointMsg}
            />
            <Input
              size="small"
              style={{ width: 108 }}
              prefix={<GitBranch size={12} />}
              value={checkpointBranch}
              onChange={setCheckpointBranch}
            />
            <Button size="small" type="primary" theme="solid" onClick={handleCreateCheckpoint}>
              + 创建快照
            </Button>
          </div>

          <div style={{ display: 'grid', gap: 8, maxHeight: 330, overflowY: 'auto' }} className="ip-scroll">
            {[...versions].reverse().map((v, idx) => {
              const isSelected = v.uid === effectiveSelectedUid;
              const isCompareBase = v.uid === effectiveCompareUid;
              return (
                <div
                  key={v.uid}
                  onClick={() => setSelectedVersionUid(v.uid)}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 8,
                    cursor: 'pointer',
                    border: `1px solid ${isSelected ? 'var(--ip-accent-cinnabar)' : 'var(--ip-border-subtle)'}`,
                    background: isSelected ? 'rgba(179,59,44,0.06)' : 'var(--ip-bg-surface-raised)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 8,
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <GitCommit size={13} />
                      {idx === 0 && <Tag size="small" color="green">HEAD</Tag>}
                      <Tag size="small" color="amber">{v.branch}</Tag>
                      {isCompareBase && <Tag size="small" color="blue">基线</Tag>}
                      <span>{v.message}</span>
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--ip-text-muted)', marginTop: 2 }}>
                      {v.diffSummary} · {v.createdAt.slice(11, 19)} · <code>{v.uid}</code>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <Button
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        setCompareFromUid(v.uid);
                      }}
                    >
                      设为对比基线
                    </Button>
                    <Button
                      size="small"
                      type="primary"
                      icon={<RotateCcw size={13} />}
                      onClick={(e) => {
                        e.stopPropagation();
                        rollbackToVersion(v.uid);
                      }}
                    >
                      一键回滚
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </PaperCard>

        <PaperCard tilt={false} padding={16}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <div style={{ fontWeight: 700, fontSize: 14 }}>jsdiff 版本差异检视</div>
            {diffPreview && (
              <div style={{ display: 'flex', gap: 6 }}>
                <Tag color="green">+{diffPreview.addedLines} 行</Tag>
                <Tag color="red">-{diffPreview.removedLines} 行</Tag>
              </div>
            )}
          </div>
          <pre
            className="ip-mono ip-scroll"
            style={{
              margin: 0,
              padding: 10,
              borderRadius: 8,
              background: 'var(--ip-stage-bg)',
              color: '#e8e1d5',
              fontSize: 11,
              maxHeight: 370,
              overflow: 'auto',
              whiteSpace: 'pre-wrap',
            }}
          >
            {diffPreview?.unifiedPatch.slice(0, 4000) || '选择两个版本节点即可查看精确 Diff'}
          </pre>
        </PaperCard>
      </div>

      {/* Multi-slot Save Library */}
      <PaperCard tilt={false} padding={16}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
          <div style={{ fontWeight: 700, fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Save size={15} style={{ color: 'var(--ip-accent-jade)' }} />
            作者多槽存档库（author:// 独立命名空间，不受玩家 play:// 存档污染）
          </div>
          <Tag size="small" color="blue">隔离中的 play:// 玩家存档槽：{playSlots.length} 个</Tag>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10 }}>
          {[0, 1, 2, 3].map((idx) => {
            const slot = authorSlots.find((s) => s.slotIndex === idx);
            return (
              <div
                key={idx}
                style={{
                  padding: 12,
                  borderRadius: 10,
                  border: '1px solid var(--ip-border-subtle)',
                  background: 'var(--ip-bg-surface-raised)',
                }}
              >
                <div style={{ fontWeight: 700, fontSize: 13 }}>槽位 #{idx + 1}</div>
                <div style={{ fontSize: 11, color: 'var(--ip-text-muted)', margin: '4px 0 10px', minHeight: 28 }}>
                  {slot ? `${slot.name} (${slot.updatedAt.slice(11, 19)})` : '空闲槽位'}
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <Button size="small" onClick={() => handleSaveSlot(idx)}>
                    {slot ? '覆盖存入' : '存入'}
                  </Button>
                  <Button size="small" type="primary" disabled={!slot} onClick={() => handleLoadSlot(idx)}>
                    读取
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </PaperCard>

      {/* Dual Ledgers: Token Expense Ledger (Editable Budget Fuse!) + Creation Ledger & ProcessArchive */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 16 }}>
        <PaperCard tilt={false} padding={16}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
            <div style={{ fontWeight: 700, fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Coins size={15} style={{ color: 'var(--ip-accent-brass)' }} />
              收支 / Token 计量台账（三级预算熔断实时可调）
            </div>
            <Tag color={budgetTagColor}>
              {budgetStatusLabel} · ¥{budget.spentCny.toFixed(4)} / ¥{policy.hardFuseCny}
            </Tag>
          </div>

          {/* Editable Budget Fuse Policy Controls */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(105px, 1fr))',
              gap: 8,
              marginBottom: 10,
              padding: 8,
              borderRadius: 8,
              background: 'var(--ip-bg-surface-raised)',
              fontSize: 11,
            }}
          >
            <div>
              <div style={{ color: 'var(--ip-text-muted)', marginBottom: 3, display: 'flex', alignItems: 'center', gap: 3 }}>
                <Sliders size={11} /> 软提醒 (¥)
              </div>
              <Input
                size="small"
                type="number"
                value={String(policy.softLimitCny)}
                onChange={(v) => handleUpdateBudgetPolicy({ softLimitCny: Math.max(0, Number(v) || 0) })}
              />
            </div>
            <div>
              <div style={{ color: 'var(--ip-text-muted)', marginBottom: 3 }}>降级 Flash (¥)</div>
              <Input
                size="small"
                type="number"
                value={String(policy.warnLimitCny)}
                onChange={(v) => handleUpdateBudgetPolicy({ warnLimitCny: Math.max(0, Number(v) || 0) })}
              />
            </div>
            <div>
              <div style={{ color: 'var(--ip-text-muted)', marginBottom: 3 }}>硬熔断上限 (¥)</div>
              <Input
                size="small"
                type="number"
                value={String(policy.hardFuseCny)}
                onChange={(v) => handleUpdateBudgetPolicy({ hardFuseCny: Math.max(0.01, Number(v) || 0.01) })}
              />
            </div>
          </div>

          <div style={{ height: 140, marginBottom: 10 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={moduleSummary.length ? moduleSummary : [{ module: 'procedural', calls: 1, zeroTokenCalls: 1 }]}>
                <XAxis dataKey="module" fontSize={11} />
                <YAxis fontSize={11} />
                <Tooltip />
                <Bar dataKey="calls" name="总调用" fill="#a5793a" radius={[4, 4, 0, 0]} />
                <Bar dataKey="zeroTokenCalls" name="0 Token 程序调用" fill="#2c6b5b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div style={{ maxHeight: 160, overflowY: 'auto', display: 'grid', gap: 6 }} className="ip-scroll">
            {tokenRecords.length === 0 ? (
              <div style={{ fontSize: 12, color: 'var(--ip-text-muted)' }}>
                暂无调用记录。去叙事树点击「生成平行 3 稿」，此处将立即记录每一步的 Token 与峰谷/缓存标识。
              </div>
            ) : (
              [...tokenRecords].reverse().map((r) => (
                <div
                  key={r.uid}
                  className="ip-mono"
                  style={{ fontSize: 11, padding: '6px 8px', borderRadius: 6, background: 'var(--ip-bg-surface-raised)', display: 'flex', justifyContent: 'space-between', gap: 6 }}
                >
                  <span>
                    [{r.module}] {r.purpose} · {r.model}
                  </span>
                  <span>
                    {r.offPeak ? '闲时 ' : '峰时 '}
                    {r.cached ? '缓存 ' : ''}
                    ¥{r.cost.toFixed(4)}
                  </span>
                </div>
              ))
            )}
          </div>
        </PaperCard>

        <PaperCard tilt={false} padding={16}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
            <div style={{ fontWeight: 700, fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Archive size={15} style={{ color: 'var(--ip-accent-cinnabar)' }} />
              创作台账 & 过程档案（ProcessArchive · D62）
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <Button size="small" icon={<FileJson size={12} />} onClick={handleExportArchiveJson}>
                导出 JSON
              </Button>
              <Button size="small" type="primary" icon={<Download size={12} />} onClick={handleExportArchiveMarkdown}>
                导出版权报告 MD
              </Button>
            </div>
          </div>

          <div style={{ padding: 10, borderRadius: 8, background: 'var(--ip-bg-surface-raised)', fontSize: 12, marginBottom: 10 }}>
            <div>
              挑选拍板记录：<b>{project.processArchive.picks.length}</b> 次 · 人工精修 Diff：
              <b>{project.processArchive.humanEdits.length}</b> 处 · 人工主导占比：
              <b>{Math.round(project.processArchive.aiDisclosure.humanContributionRatio * 100)}%</b>
            </div>
            <div style={{ color: 'var(--ip-text-muted)', marginTop: 4 }}>
              {project.processArchive.aiDisclosure.note}
            </div>
          </div>

          {/* Expandable Human Edit Diffs */}
          {project.processArchive.humanEdits.length > 0 && (
            <div style={{ marginBottom: 10, display: 'grid', gap: 6 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--ip-accent-jade)' }}>
                人工精修 / 缝合 Diff 存证（点击展开 Unified Patch）：
              </div>
              {project.processArchive.humanEdits.slice(-4).map((ed, idx) => (
                <div
                  key={`${ed.target}-${idx}`}
                  style={{ padding: '6px 8px', borderRadius: 6, background: 'var(--ip-bg-surface-raised)', fontSize: 11 }}
                >
                  <div
                    style={{ display: 'flex', justifyContent: 'space-between', cursor: 'pointer' }}
                    onClick={() => setExpandedEditIdx(expandedEditIdx === idx ? null : idx)}
                  >
                    <span>
                      目标 <code>{ed.target}</code> · +{ed.addedChars} / -{ed.removedChars} 字
                    </span>
                    <span style={{ color: 'var(--ip-accent-cinnabar)' }}>
                      {expandedEditIdx === idx ? '收起 Diff' : '查看 Diff'}
                    </span>
                  </div>
                  {expandedEditIdx === idx && (
                    <pre
                      className="ip-mono"
                      style={{
                        margin: '6px 0 0',
                        padding: 8,
                        borderRadius: 6,
                        background: 'var(--ip-stage-bg)',
                        color: '#e8e1d5',
                        fontSize: 10,
                        maxHeight: 140,
                        overflow: 'auto',
                        whiteSpace: 'pre-wrap',
                      }}
                    >
                      {ed.diff}
                    </pre>
                  )}
                </div>
              ))}
            </div>
          )}

          <div style={{ maxHeight: 190, overflowY: 'auto', display: 'grid', gap: 6 }} className="ip-scroll">
            {[...creationLedger].reverse().map((entry) => (
              <div
                key={entry.uid}
                style={{ fontSize: 12, padding: '6px 8px', borderRadius: 6, background: 'var(--ip-bg-surface-raised)', display: 'flex', justifyContent: 'space-between', gap: 8 }}
              >
                <span>{entry.summary}</span>
                <span style={{ color: 'var(--ip-text-muted)', fontSize: 11 }}>{entry.createdAt.slice(11, 19)}</span>
              </div>
            ))}
          </div>
        </PaperCard>
      </div>
    </div>
  );
};
