import React, { useState } from 'react';
import { Button, Input, Select, Switch, Tag, TextArea, Toast } from '@douyinfe/semi-ui';
import {
  Bot,
  CheckCircle2,
  Copy,
  Cpu,
  Download,
  FlaskConical,
  Heart,
  Lock,
  PlayCircle,
  Plus,
  RotateCcw,
  Shield,
  Trash2,
  Users,
  Wifi,
} from 'lucide-react';
import type { AssistantArtifact, AssistantTeam, UID } from '@ip-hua/contracts';
import { extractLoreFromText, scanAiFlavor, scrubAiFlavorProcedural, type EvalRunReport } from '@ip-hua/core';
import { AiGatewayAdapter } from '@ip-hua/adapters';
import { PaperCard, UidChip } from '@ip-hua/ui';
import { useStudio } from '../state/studio-store.js';

export const AssistantMarketView: React.FC = () => {
  const { project, assistantMarket, commerce, aiGateway, meter, updateAiGatewayConfig, bumpRev, jumpToUid } = useStudio();

  const assistants = assistantMarket.listAssistants();
  const [selectedUid, setSelectedUid] = useState<UID>(assistants[0]?.uid);
  const [evalReport, setEvalReport] = useState<EvalRunReport | null>(null);
  const [teamName, setTeamName] = useState('纸上迷城 · 编剧润色小组');
  const [teamMode, setTeamMode] = useState<AssistantTeam['mode']>('company-api');
  const [teamMemberUids, setTeamMemberUids] = useState<string[]>(() => assistants.slice(0, 3).map((a) => a.uid));
  const [showMcp, setShowMcp] = useState(false);

  // Full tuning CRUD drafts
  const [newSkill, setNewSkill] = useState('');
  const [newStyleRule, setNewStyleRule] = useState('');
  const [newGuardrail, setNewGuardrail] = useState('');
  const [sampleIn, setSampleIn] = useState('');
  const [sampleOut, setSampleOut] = useState('');
  const [evalIn, setEvalIn] = useState('');
  const [evalTraits, setEvalTraits] = useState('克制,具象');
  const [evalForbidden, setEvalForbidden] = useState('空气中弥漫着,总而言之');

  // Live Sandbox Test Runner
  const [sandboxInput, setSandboxInput] = useState(
    '空气中弥漫着紧张的气息，她嘴角勾起一抹冷笑，眼神中闪过一丝复杂的情绪。总而言之，这只是一个开始。',
  );
  const [sandboxOutput, setSandboxOutput] = useState<{ mode: string; text: string; notes: string } | null>(null);
  const [sandboxRunning, setSandboxRunning] = useState(false);

  // AI Gateway connectivity test state
  const [pingStatus, setPingStatus] = useState<string | null>(null);
  const [pingLoading, setPingLoading] = useState(false);

  const selected: AssistantArtifact | undefined =
    assistants.find((a) => a.uid === selectedUid) ?? assistants[0];
  const isReadOnly = selected?.permission.level === 'read';
  const gwConfig = aiGateway.getConfig();
  const pointsBal = commerce.getPointsBalance('local-author');
  const subscriptions = new Set(assistantMarket.getSubscriptions());
  const favorites = new Set(assistantMarket.getFavorites());

  const handleAcquire = (mode: 'rent' | 'hire' | 'buy' | 'poach') => {
    if (!selected) return;
    const cost = selected.pricePoints[mode];
    if (cost > 0) {
      const spend = commerce.spendPoints(
        'local-author',
        cost,
        `人才市场-${mode}-${selected.name}`,
        `acq-${selected.uid}-${mode}-${Date.now()}`,
      );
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

  const handleTune = (
    patch: Partial<
      Pick<
        AssistantArtifact,
        'persona' | 'systemPrompt' | 'skills' | 'styleRules' | 'guardrails' | 'fewShotSamples' | 'evalCases'
      >
    >,
  ): boolean => {
    if (!selected) return false;
    const res = assistantMarket.tuneAssistant(selected.uid, patch);
    if (!res.ok) {
      Toast.warning(res.error || '当前权限不可调教');
      return false;
    }
    bumpRev();
    return true;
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

  const handleSandboxRun = async () => {
    if (!selected || !sandboxInput.trim()) return;
    setSandboxRunning(true);
    try {
      const useOnline = gwConfig.mode !== 'procedural-offline' && Boolean(gwConfig.apiKey.trim());
      if (useOnline) {
        try {
          const res = await aiGateway.generate({
            module: 'assistant-sandbox',
            systemPrompt: [
              `角色人设：${selected.persona}`,
              selected.systemPrompt,
              selected.styleRules.length ? `风格规范：${selected.styleRules.join('；')}` : '',
              selected.guardrails.length ? `安全护栏：${selected.guardrails.join('；')}` : '',
            ]
              .filter(Boolean)
              .join('\n'),
            userPrompt: sandboxInput.trim(),
            maxTokens: 420,
          });
          meter.recordUsage({
            work: project.work.uid,
            actor: selected.uid,
            purpose: `助手沙箱试跑(${selected.name})`,
            module: 'assistant-sandbox',
            model: res.model,
            tokensIn: res.tokensIn,
            tokensOut: res.tokensOut,
            cachedTokens: res.cachedTokens,
          });
          bumpRev();
          const scan = scanAiFlavor(res.text);
          setSandboxOutput({
            mode: `在线 LLM (${res.model})`,
            text: res.text,
            notes: `消耗 ${res.tokensIn + res.tokensOut} tokens · 输出 AI 味评分 ${scan.score}/100`,
          });
          return;
        } catch (err) {
          Toast.warning(`在线网关调用失败，已自动回落离线 0 Token 试跑：${err instanceof Error ? err.message : String(err)}`);
        }
      }

      // Deterministic 0-Token procedural execution tailored to assistant role
      if (selected.role === 'style-polisher') {
        const scrubbed = scrubAiFlavorProcedural(sandboxInput.trim());
        setSandboxOutput({
          mode: '离线 0 Token 程序性润色通道',
          text: scrubbed.cleanedText,
          notes: `AI 味评分 ${scrubbed.beforeScore} → ${scrubbed.afterScore} · 自动清洗 ${scrubbed.replacementsApplied} 处高频套话`,
        });
      } else if (selected.role === 'extractor') {
        const extracted = await extractLoreFromText({
          text: sandboxInput.trim(),
          useLlm: false,
        });
        setSandboxOutput({
          mode: '离线 0 Token 结构拆解通道',
          text: JSON.stringify(
            {
              kind: extracted.kind,
              candidates: extracted.candidates.map((c) => ({
                field: c.fieldPath,
                label: c.label,
                value: c.value,
                excerpt: c.span.excerpt,
              })),
              injectionFlagged: extracted.injectionWarning.flagged,
            },
            null,
            2,
          ),
          notes: `抽取 ${extracted.candidates.length} 项带 Span 溯源字段 · 分词 ${extracted.wordSegmentsCount} 词 · 零 Token`,
        });
      } else {
        const flavor = scanAiFlavor(sandboxInput.trim());
        const suggestions = [
          `【${selected.name} · 0 Token 审稿/调度报告】`,
          `• AI 味检测：${flavor.score}/100（命中 ${flavor.hits.length} 处：${flavor.hits.map((h) => h.matched).join('、') || '无'}）`,
          `• 已挂载技能：${selected.skills.slice(0, 3).join(' ｜ ') || '无'}`,
          `• 生效文风规则：${selected.styleRules.join('；') || '无'}`,
          `• 建议动作：${flavor.score >= 30 ? '建议先一键去 AI 味并前置具体动作/利益冲突，减少抽象总结句。' : '句式节奏良好，可直接进入分支抉择节点。'}`,
        ].join('\n');
        setSandboxOutput({
          mode: '离线 0 Token 诊断调度通道',
          text: suggestions,
          notes: `规则命中检查完成 · 护栏 ${selected.guardrails.length} 条已生效`,
        });
      }
      meter.recordUsage({
        work: project.work.uid,
        actor: selected.uid,
        purpose: `助手沙箱离线试跑(${selected.name})`,
        module: 'assistant-sandbox',
        model: 'procedural-zero-token',
        tokensIn: 0,
        tokensOut: 0,
      });
      bumpRev();
    } finally {
      setSandboxRunning(false);
    }
  };

  const handleTestGateway = async () => {
    setPingLoading(true);
    try {
      if (gwConfig.mode === 'procedural-offline' || !gwConfig.apiKey.trim()) {
        setPingStatus('✓ 当前处于离线 0 Token 程序性状态机模式（无需 API Key，零网络开销，所有模块可离线完整运行）');
        Toast.success('离线零 Token 通道自检正常');
        return;
      }
      const t0 = Date.now();
      const res = await aiGateway.generate({
        module: 'gateway-ping',
        systemPrompt: 'Reply with OK only.',
        userPrompt: 'ping',
        maxTokens: 16,
      });
      const elapsed = Date.now() - t0;
      setPingStatus(`✓ 网关连通成功！模型 ${res.model} · 延迟 ${elapsed}ms · 响应：「${res.text.slice(0, 40)}」`);
      Toast.success(`AI 网关连通成功 (${elapsed}ms)`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setPingStatus(`✗ 网关连接失败：${msg}（创作流程仍可无缝回落 0 Token 程序性模式）`);
      Toast.error('网关连通测试失败，详见状态提示');
    } finally {
      setPingLoading(false);
    }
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
    const members = (teamMemberUids.length > 0 ? teamMemberUids : assistants.slice(0, 2).map((a) => a.uid)) as UID[];
    assistantMarket.createTeam({ name: teamName.trim() || '新建助手团队', mode: teamMode, memberUids: members });
    bumpRev();
    Toast.success(`已组建协作团队「${teamName}」（${members.length} 位成员 · 已预留公司/MCP 接口）`);
  };

  const mcpJson = showMcp ? JSON.stringify(assistantMarket.exportMcpManifest(project.work.uid), null, 2) : '';

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 className="ip-serif" style={{ margin: 0, fontSize: 22 }}>
            AI 助手人才市场 & 调教工坊（租/雇/买/挖人 · 五档权限 · 试跑沙箱 · 评测门禁 · MCP）
          </h2>
          <div style={{ fontSize: 12, color: 'var(--ip-text-muted)' }}>
            调教 = 提示词 + 技能 + 规范 + 样例 + Golden Eval（不碰模型权重）· 当前可用点数：<b>{pointsBal.total}</b>（付费 {pointsBal.paid} / 免费 {pointsBal.free}）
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

      {/* Active Assistant Full Tuning Workshop + Sandbox + Gateway */}
      {selected && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 16 }}>
          <PaperCard tilt={false} padding={18}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span className="ip-serif" style={{ fontSize: 19, fontWeight: 700 }}>{selected.name}</span>
                <UidChip uid={selected.uid} label="助手 UID" onJump={jumpToUid} compact />
                <Tag size="small" color={selected.status === 'published' ? 'green' : 'amber'}>{selected.status}</Tag>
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
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12, padding: 10, borderRadius: 10, background: 'var(--ip-bg-surface-raised)' }}>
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
                挖人进团队 ({selected.pricePoints.poach}点 · 原作者15%分成)
              </Button>
            </div>

            {isReadOnly && (
              <div
                style={{
                  marginBottom: 10,
                  padding: '8px 10px',
                  borderRadius: 8,
                  background: 'rgba(179,59,44,0.08)',
                  border: '1px solid rgba(179,59,44,0.28)',
                  fontSize: 12,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <Lock size={14} style={{ color: 'var(--ip-accent-cinnabar)', flexShrink: 0 }} />
                当前助手权限为 <b>read（租用只读）</b>，不可改写调教内容；点击上方「雇佣 / 买断 / 挖人」即可获得二次调教权限。
              </div>
            )}

            <div style={{ display: 'grid', gap: 10 }}>
              <div>
                <div style={{ fontSize: 12, color: 'var(--ip-text-muted)', marginBottom: 4 }}>助手人设</div>
                <Input value={selected.persona} onChange={(v) => handleTune({ persona: v })} />
              </div>
              <div>
                <div style={{ fontSize: 12, color: 'var(--ip-text-muted)', marginBottom: 4 }}>System Prompt 核心调教指令</div>
                <TextArea
                  value={selected.systemPrompt}
                  autosize={{ minRows: 3, maxRows: 5 }}
                  onChange={(v) => handleTune({ systemPrompt: v })}
                />
              </div>

              {/* Editable Skills */}
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                  Agent 技能包（学 gsap-skills · {selected.skills.length} 项）
                </div>
                <div style={{ display: 'grid', gap: 4, marginBottom: 6 }}>
                  {selected.skills.map((sk, idx) => (
                    <div
                      key={`${sk}-${idx}`}
                      style={{
                        fontSize: 12,
                        padding: '5px 8px',
                        borderRadius: 6,
                        background: 'var(--ip-bg-surface-raised)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 6,
                      }}
                    >
                      <span>⚡ {sk}</span>
                      <Button
                        size="small"
                        theme="borderless"
                        type="danger"
                        icon={<Trash2 size={12} />}
                        onClick={() => handleTune({ skills: selected.skills.filter((_, i) => i !== idx) })}
                      />
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <Input
                    size="small"
                    placeholder="添加新技能，如 skill:dialogue-subtext — 对话留白"
                    value={newSkill}
                    onChange={setNewSkill}
                  />
                  <Button
                    size="small"
                    icon={<Plus size={12} />}
                    onClick={() => {
                      if (!newSkill.trim()) return;
                      if (handleTune({ skills: [...selected.skills, newSkill.trim()] })) setNewSkill('');
                    }}
                  >
                    加技能
                  </Button>
                </div>
              </div>

              {/* Editable Style Rules & Guardrails */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4 }}>文风规范 ({selected.styleRules.length})</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 6 }}>
                    {selected.styleRules.map((rule, idx) => (
                      <Tag
                        key={`${rule}-${idx}`}
                        size="small"
                        color="amber"
                        closable
                        onClose={() => handleTune({ styleRules: selected.styleRules.filter((_, i) => i !== idx) })}
                      >
                        {rule}
                      </Tag>
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <Input size="small" placeholder="新增文风规则…" value={newStyleRule} onChange={setNewStyleRule} />
                    <Button
                      size="small"
                      onClick={() => {
                        if (!newStyleRule.trim()) return;
                        if (handleTune({ styleRules: [...selected.styleRules, newStyleRule.trim()] })) setNewStyleRule('');
                      }}
                    >
                      +
                    </Button>
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4 }}>安全护栏 ({selected.guardrails.length})</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 6 }}>
                    {selected.guardrails.map((g, idx) => (
                      <Tag
                        key={`${g}-${idx}`}
                        size="small"
                        color="green"
                        closable
                        onClose={() => handleTune({ guardrails: selected.guardrails.filter((_, i) => i !== idx) })}
                      >
                        {g}
                      </Tag>
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <Input size="small" placeholder="新增安全护栏…" value={newGuardrail} onChange={setNewGuardrail} />
                    <Button
                      size="small"
                      onClick={() => {
                        if (!newGuardrail.trim()) return;
                        if (handleTune({ guardrails: [...selected.guardrails, newGuardrail.trim()] })) setNewGuardrail('');
                      }}
                    >
                      +
                    </Button>
                  </div>
                </div>
              </div>

              {/* Few-Shot Samples CRUD */}
              <div style={{ padding: 10, borderRadius: 8, background: 'var(--ip-bg-surface-raised)' }}>
                <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
                  Few-Shot 调教样例（{selected.fewShotSamples.length} 组 · 直接影响 Golden Eval 禁用词回归）
                </div>
                {selected.fewShotSamples.map((s, idx) => (
                  <div
                    key={idx}
                    style={{
                      fontSize: 11,
                      padding: 6,
                      borderRadius: 6,
                      background: 'var(--ip-bg-surface)',
                      marginBottom: 6,
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: 8,
                    }}
                  >
                    <div>
                      <div style={{ color: 'var(--ip-text-muted)' }}>入：{s.input}</div>
                      <div>出：{s.output}</div>
                    </div>
                    <Button
                      size="small"
                      theme="borderless"
                      type="danger"
                      icon={<Trash2 size={12} />}
                      onClick={() =>
                        handleTune({ fewShotSamples: selected.fewShotSamples.filter((_, i) => i !== idx) })
                      }
                    />
                  </div>
                ))}
                <div style={{ display: 'grid', gap: 4 }}>
                  <Input size="small" placeholder="样例输入（如：带 AI 味的原句）" value={sampleIn} onChange={setSampleIn} />
                  <div style={{ display: 'flex', gap: 6 }}>
                    <Input size="small" placeholder="期望输出（你的理想改写范本）" value={sampleOut} onChange={setSampleOut} />
                    <Button
                      size="small"
                      type="primary"
                      onClick={() => {
                        if (!sampleIn.trim() || !sampleOut.trim()) return;
                        if (
                          handleTune({
                            fewShotSamples: [
                              ...selected.fewShotSamples,
                              { input: sampleIn.trim(), output: sampleOut.trim() },
                            ],
                          })
                        ) {
                          setSampleIn('');
                          setSampleOut('');
                        }
                      }}
                    >
                      + 样例
                    </Button>
                  </div>
                </div>
              </div>

              {/* Golden Eval Cases CRUD */}
              <div style={{ padding: 10, borderRadius: 8, background: 'var(--ip-bg-surface-raised)' }}>
                <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
                  Golden Eval 回归用例（{selected.evalCases.length} 条 · ≥80 分自动晋升 published）
                </div>
                <div style={{ display: 'grid', gap: 4, marginBottom: 6 }}>
                  {selected.evalCases.map((ec, idx) => (
                    <div
                      key={ec.id}
                      style={{
                        fontSize: 11,
                        padding: '5px 8px',
                        borderRadius: 6,
                        background: 'var(--ip-bg-surface)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 6,
                      }}
                    >
                      <span>
                        <b>{ec.id}</b> · 禁词:[{ec.forbiddenPatterns.join('/') || '无'}] · 期望:[{ec.expectedTraits.join('/')}]
                      </span>
                      <Button
                        size="small"
                        theme="borderless"
                        type="danger"
                        icon={<Trash2 size={12} />}
                        onClick={() => handleTune({ evalCases: selected.evalCases.filter((_, i) => i !== idx) })}
                      />
                    </div>
                  ))}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 6 }}>
                  <Input size="small" placeholder="评测输入句子" value={evalIn} onChange={setEvalIn} />
                  <Input size="small" placeholder="禁用词(逗号分隔)" value={evalForbidden} onChange={setEvalForbidden} />
                  <Button
                    size="small"
                    onClick={() => {
                      if (!evalIn.trim()) return;
                      const nextCase = {
                        id: `eval-${selected.evalCases.length + 1}`,
                        input: evalIn.trim(),
                        expectedTraits: evalTraits.split(/[,，]/).map((s) => s.trim()).filter(Boolean),
                        forbiddenPatterns: evalForbidden.split(/[,，]/).map((s) => s.trim()).filter(Boolean),
                      };
                      if (handleTune({ evalCases: [...selected.evalCases, nextCase] })) {
                        setEvalIn('');
                      }
                    }}
                  >
                    + 用例
                  </Button>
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
                版本快照：{assistantMarket.listVersions(selected.uid).length} · Lineage 血缘：{selected.lineage.length} 条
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

          {/* Right: Live Assistant Sandbox + Team Builder + Open AI Gateway */}
          <div style={{ display: 'grid', gap: 14, alignContent: 'start' }}>
            {/* Live Assistant Test Runner */}
            <PaperCard tilt={false} accent="cinnabar" padding={16}>
              <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                <FlaskConical size={15} style={{ color: 'var(--ip-accent-cinnabar)' }} />
                实时试跑当前助手「{selected.name}」（离线 0 Token / 在线 BYOK 双通道）
              </div>
              <TextArea
                value={sandboxInput}
                onChange={setSandboxInput}
                autosize={{ minRows: 2, maxRows: 4 }}
                placeholder="输入待润色/拆解/审稿的文本，立刻验证当前助手的实际表现…"
                style={{ marginBottom: 8 }}
              />
              <Button
                size="small"
                type="primary"
                theme="solid"
                loading={sandboxRunning}
                icon={<PlayCircle size={13} />}
                onClick={handleSandboxRun}
              >
                立即试跑当前助手
              </Button>
              {sandboxOutput && (
                <div
                  style={{
                    marginTop: 10,
                    padding: 10,
                    borderRadius: 8,
                    background: 'var(--ip-bg-surface-raised)',
                    border: '1px solid var(--ip-border-subtle)',
                    fontSize: 12,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, flexWrap: 'wrap', gap: 4 }}>
                    <Tag size="small" color="green">{sandboxOutput.mode}</Tag>
                    <span style={{ fontSize: 11, color: 'var(--ip-text-muted)' }}>{sandboxOutput.notes}</span>
                  </div>
                  <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.65 }}>{sandboxOutput.text}</div>
                </div>
              )}
            </PaperCard>

            {/* Customizable Team Builder */}
            <PaperCard tilt={false} accent="brass" padding={16}>
              <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Users size={15} style={{ color: 'var(--ip-accent-brass)' }} />
                组建助手团队 / 公司级协作接口
              </div>
              <div style={{ display: 'grid', gap: 8, marginBottom: 10 }}>
                <div style={{ display: 'flex', gap: 6 }}>
                  <Input size="small" style={{ flex: 1 }} value={teamName} onChange={setTeamName} placeholder="团队名称" />
                  <Select
                    size="small"
                    style={{ width: 136 }}
                    value={teamMode}
                    onChange={(v) => setTeamMode(v as AssistantTeam['mode'])}
                    optionList={[
                      { label: '公司级 API', value: 'company-api' },
                      { label: '工作室编剧室', value: 'studio-room' },
                      { label: 'MCP 桥接', value: 'mcp-bridge' },
                    ]}
                  />
                </div>
                <Select
                  size="small"
                  multiple
                  placeholder="挑选加入团队的助手成员"
                  value={teamMemberUids}
                  onChange={(v) => setTeamMemberUids(Array.isArray(v) ? v.map(String) : [])}
                  optionList={assistants.map((a) => ({ label: `${a.name} (${a.permission.level})`, value: a.uid }))}
                />
                <Button size="small" type="primary" onClick={handleCreateTeam}>
                  + 创建协作团队（{teamMemberUids.length} 位成员）
                </Button>
              </div>
              {assistantMarket.listTeams().map((t) => (
                <div key={t.uid} style={{ fontSize: 12, padding: '6px 8px', borderRadius: 6, background: 'var(--ip-bg-surface-raised)', marginBottom: 6 }}>
                  <b>{t.name}</b> · <Tag size="small" color="amber">{t.mode}</Tag> · {t.memberUids.length} 位成员 · <code>{t.mcpEndpoint}</code>
                </div>
              ))}
            </PaperCard>

            {/* Open AI Gateway Config (Supports ANY Model ID + Live Connectivity Ping) */}
            <PaperCard tilt={false} padding={16}>
              <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Cpu size={15} style={{ color: 'var(--ip-accent-cinnabar)' }} />
                AI 网关配置（OpenAI-Compatible BYOK · 任意模型自由切换）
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
                  placeholder="快捷选择预设模型（或在下方自由输入任意 Model ID）"
                  value={
                    AiGatewayAdapter.listSupportedModels().some((m) => m.model === gwConfig.preferredModel)
                      ? gwConfig.preferredModel
                      : undefined
                  }
                  onChange={(v) => updateAiGatewayConfig({ preferredModel: String(v) })}
                  optionList={AiGatewayAdapter.listSupportedModels().map((m) => ({
                    label: `${m.model} (${m.provider} · 闲¥${m.inputOffPeakPerM}/¥${m.outputOffPeakPerM})`,
                    value: m.model,
                  }))}
                />
                <Input
                  size="small"
                  prefix="Model ID"
                  placeholder="自由填写任意模型 ID（如 deepseek-chat / claude-sonnet-4 / gpt-4o / qwen4-max）"
                  value={gwConfig.preferredModel}
                  onChange={(v) => updateAiGatewayConfig({ preferredModel: v })}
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
                <Button size="small" icon={<Wifi size={13} />} loading={pingLoading} onClick={handleTestGateway}>
                  测试网关连通性
                </Button>
                {pingStatus && (
                  <div
                    style={{
                      padding: '7px 9px',
                      borderRadius: 7,
                      background: pingStatus.startsWith('✓') ? 'rgba(44,107,91,0.1)' : 'rgba(179,59,44,0.1)',
                      color: pingStatus.startsWith('✓') ? 'var(--ip-accent-jade)' : 'var(--ip-accent-cinnabar)',
                      fontSize: 11,
                    }}
                  >
                    {pingStatus}
                  </div>
                )}
              </div>
            </PaperCard>
          </div>
        </div>
      )}

      {showMcp && (
        <PaperCard tilt={false} padding={14}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 6 }}>
            <div style={{ fontWeight: 700, fontSize: 13 }}>MCP 兼容协议清单（protocolVersion 2025-03-26）</div>
            <div style={{ display: 'flex', gap: 6 }}>
              <Button
                size="small"
                icon={<Copy size={12} />}
                onClick={() => {
                  void navigator.clipboard?.writeText(mcpJson);
                  Toast.success('已复制 MCP Manifest JSON 到剪贴板');
                }}
              >
                复制 JSON
              </Button>
              <Button
                size="small"
                type="primary"
                icon={<Download size={12} />}
                onClick={() => {
                  const blob = new Blob([mcpJson], { type: 'application/json;charset=utf-8' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `mcp-manifest-${project.work.uid}.json`;
                  a.click();
                  URL.revokeObjectURL(url);
                  Toast.success('已下载 MCP Manifest JSON');
                }}
              >
                下载清单
              </Button>
            </div>
          </div>
          <pre className="ip-mono" style={{ margin: 0, fontSize: 11, maxHeight: 260, overflow: 'auto', padding: 10, borderRadius: 8, background: 'var(--ip-stage-bg)', color: '#e8e1d5' }}>
            {mcpJson}
          </pre>
        </PaperCard>
      )}
    </div>
  );
};
