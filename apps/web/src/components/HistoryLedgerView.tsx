import React, { useMemo, useState } from 'react';
import { Button, Tag, Toast } from '@douyinfe/semi-ui';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Archive, Coins, GitCommit, History, RotateCcw, Save } from 'lucide-react';
import type { UID } from '@ip-hua/contracts';
import { PaperCard } from '@ip-hua/ui';
import { useStudio } from '../state/studio-store.js';

export const HistoryLedgerView: React.FC = () => {
  const { project, dag, meter, rollbackToVersion, replaceProject, bumpRev } = useStudio();
  const versions = dag.listVersions(project.work.uid);
  const [selectedVersionUid, setSelectedVersionUid] = useState<UID | null>(
    versions[versions.length - 1]?.uid ?? null,
  );
  const [compareFromUid, setCompareFromUid] = useState<UID | null>(
    versions.length >= 2 ? versions[versions.length - 2].uid : null,
  );

  const authorSlots = dag.listSlots('author://');
  const tokenRecords = meter.listTokenRecords(project.work.uid);
  const creationLedger = meter.listCreationLedger(project.work.uid);
  const moduleSummary = meter.getSummaryByModule(project.work.uid);
  const budget = meter.getBudgetStatus(project.work.uid);

  const diffPreview = useMemo(() => {
    const target = selectedVersionUid ?? versions[versions.length - 1]?.uid;
    const prev = compareFromUid ?? (versions.length >= 2 ? versions[0].uid : target);
    if (!target || !prev) return null;
    return dag.diffVersions(prev, target);
  }, [dag, selectedVersionUid, compareFromUid, versions]);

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

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <div>
        <h2 className="ip-serif" style={{ margin: 0, fontSize: 22 }}>
          历史树（版本 DAG · ≤2 次点击回滚）· 多槽存档库 · 双台账（创作/收支）· 过程档案
        </h2>
        <div style={{ fontSize: 12, color: 'var(--ip-text-muted)' }}>
          存档绝不丢失，任意快照与候选稿可查可回溯；每次 LLM 调用（含峰谷/缓存/0 Token 状态机）收支台账明晰可查。
        </div>
      </div>

      {/* History Tree (Version DAG) + Diff + 2-Click Rollback */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 16 }}>
        <PaperCard tilt={false} accent="brass" padding={16}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <div style={{ fontWeight: 700, fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
              <History size={15} style={{ color: 'var(--ip-accent-brass)' }} />
              项目版本历史树（{versions.length} 个不可变快照节点）
            </div>
            <Tag color="green">≤ 2 次点击无损回滚</Tag>
          </div>
          <div style={{ display: 'grid', gap: 8, maxHeight: 340, overflowY: 'auto' }} className="ip-scroll">
            {[...versions].reverse().map((v, idx) => {
              const isSelected = v.uid === (selectedVersionUid ?? versions[versions.length - 1]?.uid);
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
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <GitCommit size={13} />
                      {idx === 0 && <Tag size="small" color="green">HEAD</Tag>}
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
              maxHeight: 320,
              overflow: 'auto',
              whiteSpace: 'pre-wrap',
            }}
          >
            {diffPreview?.unifiedPatch.slice(0, 3200) || '选择两个版本节点即可查看精确 Diff'}
          </pre>
        </PaperCard>
      </div>

      {/* Multi-slot Save Library */}
      <PaperCard tilt={false} padding={16}>
        <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
          <Save size={15} style={{ color: 'var(--ip-accent-jade)' }} />
          作者多槽存档库（author:// 独立命名空间，不受玩家 play:// 存档污染）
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
                    存入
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

      {/* Dual Ledgers: Token Expense Ledger + Creation Ledger & ProcessArchive */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 16 }}>
        <PaperCard tilt={false} padding={16}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
            <div style={{ fontWeight: 700, fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Coins size={15} style={{ color: 'var(--ip-accent-brass)' }} />
              收支 / Token 计量台账（含峰谷/缓存/熔断状态）
            </div>
            <Tag color={budget.status === 'ok' ? 'green' : 'red'}>
              已耗 ¥{budget.spentCny.toFixed(4)} / 熔断 ¥{meter.getPolicy().hardFuseCny}
            </Tag>
          </div>

          <div style={{ height: 150, marginBottom: 10 }}>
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

          <div style={{ maxHeight: 170, overflowY: 'auto', display: 'grid', gap: 6 }} className="ip-scroll">
            {tokenRecords.length === 0 ? (
              <div style={{ fontSize: 12, color: 'var(--ip-text-muted)' }}>
                暂无调用记录。去叙事树点击「生成平行 3 稿」，此处将立即记录每一步的 Token 与峰谷/缓存标识。
              </div>
            ) : (
              [...tokenRecords].reverse().map((r) => (
                <div
                  key={r.uid}
                  className="ip-mono"
                  style={{ fontSize: 11, padding: '6px 8px', borderRadius: 6, background: 'var(--ip-bg-surface-raised)', display: 'flex', justifyContent: 'space-between' }}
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
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Archive size={15} style={{ color: 'var(--ip-accent-cinnabar)' }} />
            创作台账 & 创作过程档案（ProcessArchive · D62）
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
          <div style={{ maxHeight: 210, overflowY: 'auto', display: 'grid', gap: 6 }} className="ip-scroll">
            {[...creationLedger].reverse().map((entry) => (
              <div
                key={entry.uid}
                style={{ fontSize: 12, padding: '6px 8px', borderRadius: 6, background: 'var(--ip-bg-surface-raised)', display: 'flex', justifyContent: 'space-between' }}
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
