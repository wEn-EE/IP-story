import React, { useState } from 'react';
import { Button, Input, Select, Switch, Tag, TextArea, Toast } from '@douyinfe/semi-ui';
import { Bot, CheckCircle2, Cpu, Heart, PlayCircle, RotateCcw, Shield, Users } from 'lucide-react';
import type { AssistantArtifact, UID } from '@ip-hua/contracts';
import type { EvalRunReport } from '@ip-hua/core';
import { AiGatewayAdapter } from '@ip-hua/adapters';
import { PaperCard, UidChip } from '@ip-hua/ui';
import { useStudio } from '../state/studio-store.js';

export const AssistantMarketView: React.FC = () => {
  const { project, assistantMarket, commerce, aiGateway, updateAiGatewayConfig, bumpRev, jumpToUid } = useStudio();

  const assistants = assistantMarket.listAssistants();
  const [selectedUid, setSelectedUid] = useState<UID>(assistants[0]?.uid);
  const [evalReport, setEvalReport] = useState<EvalRunReport | null>(null);
  const [teamName, setTeamName] = useState('纸上迷城 · 编剧润色小组');
  const [showMcp, setShowMcp] = useState(false);

  const selected: AssistantArtifact | undefined =
    assistants.find((a) => a.uid === selectedUid) ?? assistants[0];
  const gwConfig = aiGateway.getConfig();
  const pointsBal = commerce.getPointsBalance('local-author');
  const subscriptions = new Set(assistantMarket.getSubscriptions());
  const favorites = new Set(assistantMarket.getFavorites());

  const handleAcquire = (mode: 'rent' | 'hire' | 'buy' | 'poach') => {
    if (!selected) return;
    const cost = selected.pricePoints[mode];
    if (cost > 0) {
      const spend = commerce.spendPoints('local-author', cost, `人才市场-${mode}-${selected.name}`, `acq-${selected.uid}-${mode}-${Date.now()}`);
      if (!spend.ok) {
        Toast.error(spend.error || '点数不足');
        return;
      }
    }
    const res = assistantMarket.acquireAssistant({ sourceUid: selected.uid, mode, buyerId: 'local-author' });
    setSelectedUid(res.acquired.uid);
    bumpRev();
    Toast.success(`成功「${mode}」助手！获得权限档位：${res.permissionGranted}（Lineage 血缘已落档）`);
  };

  const handleTune = (patch: Partial<Pick<AssistantArtifact, 'persona' | 'systemPrompt'>>) => {
    if (!selected) return;
    const res = assistantMarket.tuneAssistant(selected.uid, patch);
    if (!res.ok) {
      Toast.warning(res.error || '当前权限不可调教');
      return;
    }
    bumpRev();
  };

  const handleRunEval = () => {
    if (!selected) return;
    const report = assistantMarket.runGoldenEval(selected.uid);
    setEvalReport(report);
    bumpRev();
    Toast[report.gatePassed ? 'success' : 'warning'](
      `Golden Eval 回归完成：均分 ${report.avgScore}/100（${report.passedCases}/${report.totalCases} 通过）`,
    );
  };

  const handleCreateCustom = () => {
    const created = assistantMarket.createAssistant({
      name: `自研助手 #${assistants.length + 1}`,
      role: 'style-polisher',
      version: '0.1.0',
      status: 'draft',
      persona: '由创作者自主设定的专属写作搭档',
      systemPrompt: '保持克制细腻的中文叙事节奏，严禁使用 AI 翻译腔。',
      skills: ['skill:custom-voice — 贴合作者本人句式习惯'],
      tools: ['scan_ai_flavor', 'read_lore'],
      knowledgeUids: [],
      styleRules: ['保留潜台词'],
      guardrails: ['不静默修改正史设定'],
      fewShotSamples: [],
      evalCases: [{ id: 'custom-1', input: '测试句子', expectedTraits: ['克制'], forbiddenPatterns: ['总而言之'] }],
      permission: { level: 'commercial', scope: ['studio'], derivative: true },
      creatorId: 'local-author',
      isOfficial: false,
      pricePoints: { rent: 10, hire: 50, buy: 200, poach: 350 },
      rating: 5,
      subscribers: 1,
      tags: ['原创自造', '开放调教'],
    });
    setSelectedUid(created.uid);
    bumpRev();
    Toast.success(`已自创专属助手「${created.name}」`);
  };

  const handleCreateTeam = () => {
    const members = assistants.slice(0, 3).map((a) => a.uid);
    assistantMarket.createTeam({ name: teamName, mode: 'company-api', memberUids: members });
    bumpRev();
    Toast.success(`已组建协作团队「${teamName}」（已预留公司/MCP 接口）`);
  };

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 className="ip-serif" style={{ margin: 0, fontSize: 22 }}>
            AI 助手人才市场 & 调教工坊（租/雇/买/挖人 · 五档权限 · 评测门禁 · MCP 接口）
          </h2>
          <div style={{ fontSize: 12, color: 'var(--ip-text-muted)' }}>
            调教 = 提示词 + 样例 + Golden Eval（不碰模型权重）· 当前可用点数：<b>{pointsBal.total}</b>（付费 {pointsBal.paid} / 免费 {pointsBal.free}）
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button size="small" onClick={() => setShowMcp((v) => !v)}>
            {showMcp ? '隐藏 MCP 清单' : '查看 MCP 兼容清单 (D54)'}
          </Button>
          <Button size="small" type="primary" theme="solid" icon={<Bot size={14} />} onClick={handleCreateCustom}>
            + 自己造一个助手
          </Button>
        </div>
      </div>

      {/* Talent Market Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 12 }}>
        {assistants.map((a) => {
          const isSel = a.uid === selected?.uid;
          return (
            <PaperCard
              key={a.uid}
              tilt
              elevated={isSel}
              accent={isSel ? 'cinnabar' : a.isOfficial ? 'brass' : 'none'}
              padding={14}
              style={{ cursor: 'pointer' }}
              onClick={() => setSelectedUid(a.uid)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <Tag size="small" color={a.isOfficial ? 'amber' : 'blue'}>
                  {a.isOfficial ? '官方成品' : '社区/自研'} · v{a.version}
                </Tag>
                <Tag size="small" color={a.permission.level === 'read' ? 'grey' : 'green'}>
                  权限: {a.permission.level}
                </Tag>
              </div>
              <div className="ip-serif" style={{ fontWeight: 700, fontSize: 16 }}>
                {a.name}
              </div>
              <div style={{ fontSize: 12, color: 'var(--ip-text-secondary)', margin: '6px 0 8px', minHeight: 36 }}>
                {a.persona.slice(0, 56)}…
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--ip-text-muted)' }}>
                <span>⭐ {a.rating} · {a.subscribers} 订阅</span>
                <span>租{a.pricePoints.rent} / 雇{a.pricePoints.hire} / 挖{a.pricePoints.poach}点</span>
              </div>
            </PaperCard>
          );
        })}
      </div>

      {/* Active Assistant Tuning + Market Actions */}
      {selected && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 16 }}>
          <PaperCard tilt={false} padding={18}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="ip-serif" style={{ fontSize: 19, fontWeight: 700 }}>{selected.name}</span>
                <UidChip uid={selected.uid} label="助手 UID" onJump={jumpToUid} compact />
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <Button
                  size="small"
                  icon={<Heart size={13} />}
                  onClick={() => {
                    assistantMarket.toggleFavorite(selected.uid);
                    bumpRev();
                  }}
                >
                  {favorites.has(selected.uid) ? '已收藏' : '收藏'}
                </Button>
                <Button
                  size="small"
                  onClick={() => {
                    assistantMarket.toggleSubscribe(selected.uid);
                    bumpRev();
                  }}
                >
                  {subscriptions.has(selected.uid) ? '已订阅' : '订阅'}
                </Button>
              </div>
            </div>

            {/* Talent Market 4-tier Transactions */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14, padding: 10, borderRadius: 10, background: 'var(--ip-bg-surface-raised)' }}>
              <Button size="small" onClick={() => handleAcquire('rent')}>
                租用只读 ({selected.pricePoints.rent}点 · read)
              </Button>
              <Button size="small" type="primary" onClick={() => handleAcquire('hire')}>
                雇佣可二次调教 ({selected.pricePoints.hire}点 · tune)
              </Button>
              <Button size="small" onClick={() => handleAcquire('buy')}>
                买断商用 ({selected.pricePoints.buy}点 · commercial)
              </Button>
              <Button size="small" type="danger" theme="solid" onClick={() => handleAcquire('poach')}>
                挖人进团队 ({selected.pricePoints.poach}点 · 保留原作者15%分成)
              </Button>
            </div>

            <div style={{ display: 'grid', gap: 10 }}>
              <div>
                <div style={{ fontSize: 12, color: 'var(--ip-text-muted)', marginBottom: 4 }}>
                  助手人设（权限为 read 租用时只读锁定，雇佣/买断/挖人后可自由调教）
                </div>
                <Input value={selected.persona} onChange={(v) => handleTune({ persona: v })} />
              </div>
              <div>
                <div style={{ fontSize: 12, color: 'var(--ip-text-muted)', marginBottom: 4 }}>System Prompt 核心调教指令</div>
                <TextArea
                  value={selected.systemPrompt}
                  autosize={{ minRows: 3, maxRows: 6 }}
                  onChange={(v) => handleTune({ systemPrompt: v })}
                />
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                  随助手分发的 Agent 技能包（学 gsap-skills）
                </div>
                <div style={{ display: 'grid', gap: 4 }}>
                  {selected.skills.map((sk, idx) => (
                    <div key={idx} style={{ fontSize: 12, padding: '5px 8px', borderRadius: 6, background: 'var(--ip-bg-surface-raised)' }}>
                      ⚡ {sk}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Eval Regression Gate + Rollback */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14, flexWrap: 'wrap', gap: 8 }}>
              <div style={{ display: 'flex', gap: 8 }}>
                <Button size="small" type="primary" theme="solid" icon={<PlayCircle size={14} />} onClick={handleRunEval}>
                  跑 Golden Cases 评测门禁
                </Button>
                {assistantMarket.listVersions(selected.uid).length > 1 && (
                  <Button
                    size="small"
                    icon={<RotateCcw size={13} />}
                    onClick={() => {
                      const v0 = assistantMarket.listVersions(selected.uid)[0];
                      assistantMarket.rollbackAssistant(selected.uid, v0.version);
                      bumpRev();
                      Toast.success(`已回滚助手至 v${v0.version}`);
                    }}
                  >
                    回滚至初版
                  </Button>
                )}
              </div>
              <span style={{ fontSize: 11, color: 'var(--ip-text-muted)' }}>
                Lineage 血缘记录：{selected.lineage.length} 条
              </span>
            </div>

            {evalReport && evalReport.assistantUid === selected.uid && (
              <div style={{ marginTop: 10, padding: 10, borderRadius: 8, background: 'rgba(44,107,91,0.09)', fontSize: 12 }}>
                <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 5 }}>
                  <CheckCircle2 size={14} style={{ color: 'var(--ip-accent-jade)' }} />
                  评测均分 {evalReport.avgScore}/100 · {evalReport.gatePassed ? '回归门禁通过（已发布）' : '未达 80 分阈值'}
                </div>
                {evalReport.results.map((r) => (
                  <div key={r.caseId} style={{ marginTop: 3 }}>
                    • {r.caseId}: {r.score}分 — {r.notes}
                  </div>
                ))}
              </div>
            )}
          </PaperCard>

          {/* Right: Team/Company Interface + BYOK / one-api AI Gateway */}
          <div style={{ display: 'grid', gap: 14, alignContent: 'start' }}>
            <PaperCard tilt={false} accent="brass" padding={16}>
              <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Users size={15} style={{ color: 'var(--ip-accent-brass)' }} />
                组建助手团队 / 公司级协作接口
              </div>
              <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
                <Input size="small" value={teamName} onChange={setTeamName} />
                <Button size="small" type="primary" onClick={handleCreateTeam}>
                  组团
                </Button>
              </div>
              {assistantMarket.listTeams().map((t) => (
                <div key={t.uid} style={{ fontSize: 12, padding: '6px 8px', borderRadius: 6, background: 'var(--ip-bg-surface-raised)', marginBottom: 6 }}>
                  <b>{t.name}</b> · {t.memberUids.length} 位成员 · <code>{t.mcpEndpoint}</code>
                </div>
              ))}
            </PaperCard>

            <PaperCard tilt={false} padding={16}>
              <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Cpu size={15} style={{ color: 'var(--ip-accent-cinnabar)' }} />
                AI 网关配置（全国模可切 + BYOK + 省 Token 七招）
              </div>
              <div style={{ display: 'grid', gap: 8, fontSize: 12 }}>
                <Select
                  size="small"
                  value={gwConfig.mode}
                  onChange={(v) => updateAiGatewayConfig({ mode: v as typeof gwConfig.mode })}
                  optionList={[
                    { label: '离线程序性模式（0 Token 状态机兜底）', value: 'procedural-offline' },
                    { label: 'BYOK OpenAI-Compatible 直连', value: 'byok-openai-compatible' },
                    { label: 'one-api 多厂商统一网关', value: 'one-api-gateway' },
                  ]}
                />
                <Select
                  size="small"
                  value={gwConfig.preferredModel}
                  onChange={(v) => updateAiGatewayConfig({ preferredModel: String(v) })}
                  optionList={AiGatewayAdapter.listSupportedModels().map((m) => ({
                    label: `${m.model} (${m.provider} · 闲¥${m.inputOffPeakPerM}/¥${m.outputOffPeakPerM})`,
                    value: m.model,
                  }))}
                />
                <Input
                  size="small"
                  prefix="Base URL"
                  value={gwConfig.baseUrl}
                  onChange={(v) => updateAiGatewayConfig({ baseUrl: v })}
                />
                <Input
                  size="small"
                  type="password"
                  prefix="API Key"
                  placeholder="留空则安全运行在离线 0 Token 模式"
                  value={gwConfig.apiKey}
                  onChange={(v) => updateAiGatewayConfig({ apiKey: v })}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>闲时半价/Batch 调度</span>
                  <Switch size="small" checked={gwConfig.preferOffPeakBatch} onChange={(v) => updateAiGatewayConfig({ preferOffPeakBatch: v })} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>前缀缓存（世界书固定前缀）</span>
                  <Switch size="small" checked={gwConfig.enablePrefixCache} onChange={(v) => updateAiGatewayConfig({ enablePrefixCache: v })} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Shield size={12} /> 供应商内容安全校验 (§10.2)
                  </span>
                  <Switch size="small" checked={gwConfig.enableSupplierSafetyCheck} onChange={(v) => updateAiGatewayConfig({ enableSupplierSafetyCheck: v })} />
                </div>
              </div>
            </PaperCard>
          </div>
        </div>
      )}

      {showMcp && (
        <PaperCard tilt={false} padding={14}>
          <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 6 }}>MCP 兼容协议清单（protocolVersion 2025-03-26）</div>
          <pre className="ip-mono" style={{ margin: 0, fontSize: 11, maxHeight: 260, overflow: 'auto', padding: 10, borderRadius: 8, background: 'var(--ip-stage-bg)', color: '#e8e1d5' }}>
            {JSON.stringify(assistantMarket.exportMcpManifest(project.work.uid), null, 2)}
          </pre>
        </PaperCard>
      )}
    </div>
  );
};
