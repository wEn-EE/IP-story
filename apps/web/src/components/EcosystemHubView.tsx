import React, { useMemo, useRef, useState } from 'react';
import { Button, Input, Modal, Select, TabPane, Tabs, Tag, TextArea, Toast } from '@douyinfe/semi-ui';
import {
  CheckCircle2,
  Coins,
  Eye,
  MessageSquare,
  Package,
  Play,
  Plus,
  RotateCcw,
  Send,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  ThumbsUp,
  TrendingUp,
  Upload,
} from 'lucide-react';
import type {
  DlcAcceptanceGateReport,
  DlcBundle,
  FiveDimMatrix,
  ForumPost,
  MembershipTier,
  MountablePack,
  UID,
} from '@ip-hua/contracts';
import {
  BUILTIN_DLC_BUNDLES,
  DLC_MATRIX_REGISTRY,
  MountSystem,
  PLACEHOLDER_PRICING,
  ReverseFiatRedemptionForbiddenError,
  getDlcBundle,
  validateAllBuiltinDlcs,
  validateDlcBundle,
} from '@ip-hua/core';
import { PaperCard, UidChip } from '@ip-hua/ui';
import { useStudio } from '../state/studio-store.js';

export const EcosystemHubView: React.FC = () => {
  const {
    project,
    commerce,
    forum,
    mountSystem,
    activeSkinId,
    mountPack,
    activeDlcId,
    mountDlcBundle,
    applyDlcMapSkeleton,
    spawnPersonaFromDlcEmbryo,
    setActiveTab,
    jumpToUid,
    bumpRev,
  } = useStudio();
  const artFileInputRef = useRef<HTMLInputElement>(null);

  // 4-Layer DLC Matrix states
  const [dlcBatchFilter, setDlcBatchFilter] = useState<string>('all');
  const [dlcAudienceFilter, setDlcAudienceFilter] = useState<string>('all');
  const [dlcStatusFilter, setDlcStatusFilter] = useState<string>('all');
  const [evalReports, setEvalReports] = useState<Record<string, DlcAcceptanceGateReport>>({});
  const [inspectArtDlc, setInspectArtDlc] = useState<DlcBundle | null>(null);

  // Workshop / 5D DLC states
  const [matrixAudience, setMatrixAudience] = useState<string>('all');
  const [customSlotPackId, setCustomSlotPackId] = useState('pack-female-modern-orthodox-premium');
  const [customSlotId, setCustomSlotId] = useState('slot-avatar-protagonist');
  const [customSlotUrl, setCustomSlotUrl] = useState('');
  const [newPackName, setNewPackName] = useState('');
  const [newPackKind, setNewPackKind] = useState<MountablePack['packKind']>('resource-pack');
  const [newPackAud, setNewPackAud] = useState<FiveDimMatrix['audience']>('general');
  const [newPackPos, setNewPackPos] = useState<FiveDimMatrix['positioning']>('premium');
  const [newPackCult, setNewPackCult] = useState<FiveDimMatrix['culture']>('eastern');
  const [newPackEra, setNewPackEra] = useState<FiveDimMatrix['era']>('ancient');
  const [newPackMode, setNewPackMode] = useState<FiveDimMatrix['mode']>('unorthodox');
  const [newPackGenres, setNewPackGenres] = useState('新怪谈,民俗悬疑');

  // Market listing states (ANY UID from project!)
  const [selectedAssetUid, setSelectedAssetUid] = useState<string>(project.work.uid);
  const [listingTitle, setListingTitle] = useState(`${project.work.title} · 完整世界观包`);
  const [listingPoints, setListingPoints] = useState(50);
  const [listingCny, setListingCny] = useState(9.9);

  // Community forum states
  const [postFilter, setPostFilter] = useState<string>('all');
  const [postTitle, setPostTitle] = useState('');
  const [postBody, setPostBody] = useState('');
  const [postCategory, setPostCategory] = useState<ForumPost['category']>('showcase');
  const [postAttachedUid, setPostAttachedUid] = useState<string>(project.work.uid);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const balance = commerce.getPointsBalance('local-author');
  const membership = commerce.getMembership('local-author');
  const recon = commerce.reconcile();
  const orders = commerce.listOrders();
  const settlements = commerce.listSettlements();
  const pointsLedger = commerce.listPointsLedger('local-author');

  const allPacks = mountSystem.listPacks();
  const packs = mountSystem.listPacks(
    matrixAudience === 'all' ? undefined : { audience: matrixAudience as 'male' | 'female' | 'general' },
  );
  const dims = MountSystem.getMatrixDimensions();

  const filteredDlcMatrixEntries = useMemo(() => {
    return DLC_MATRIX_REGISTRY.entries.filter((entry) => {
      if (dlcBatchFilter !== 'all' && entry.batch !== dlcBatchFilter) return false;
      if (dlcAudienceFilter !== 'all' && entry.axes.audience !== dlcAudienceFilter) return false;
      if (dlcStatusFilter !== 'all' && entry.status !== dlcStatusFilter) return false;
      return true;
    });
  }, [dlcBatchFilter, dlcAudienceFilter, dlcStatusFilter]);

  const handleRunSingleDlcGate = (bundle: DlcBundle) => {
    const origin = getDlcBundle('dlc-00-origin');
    const originPassed = origin ? validateDlcBundle(origin, { originDlcPassed: true }).canPublishToWorkshop : false;
    const report = validateDlcBundle(bundle, {
      originDlcPassed: bundle.manifest.dlcId === 'dlc-00-origin' ? true : originPassed,
    });
    setEvalReports((prev) => ({ ...prev, [bundle.manifest.dlcId]: report }));
    if (report.canPublishToWorkshop) {
      Toast.success(
        `${bundle.manifest.name} 门禁 PASS：${report.assistantEval.passedCases}/${report.assistantEval.totalCases} (${Math.round(report.assistantEval.passRate * 100)}%) · 禁词 0 · 越权 0 · 版权 IP 0`,
      );
    } else {
      Toast.error(`门禁未通过：${report.blockers.join('；')}`);
    }
  };

  const handleRunAllDlcGates = () => {
    const { reports, allPassed } = validateAllBuiltinDlcs();
    const map: Record<string, DlcAcceptanceGateReport> = {};
    for (const r of reports) map[r.dlcId] = r;
    setEvalReports(map);
    if (allPassed) {
      Toast.success(`全部 ${reports.length} 套四层 DLC（140 条 Golden Cases）均通过 9 条红线验收门禁！`);
    } else {
      Toast.warning('存在未通过门禁的 DLC，请检查明细');
    }
  };

  const selectedPackForArt = allPacks.find((p) => p.id === customSlotPackId) ?? allPacks[0];

  const allProjectAssetOptions = useMemo(() => {
    const list: Array<{ label: string; value: string; type: 'work' | 'persona' | 'lore' | 'node' }> = [
      { label: `[作品根] ${project.work.title}`, value: project.work.uid, type: 'work' },
      ...project.personas.map((p) => ({
        label: `[人设卡] ${p.deep.identity.name}`,
        value: p.uid,
        type: 'persona' as const,
      })),
      ...project.loreEntries.map((l) => ({
        label: `[世界书] ${l.title}`,
        value: l.uid,
        type: 'lore' as const,
      })),
      ...project.narrativeGraph.nodes.slice(0, 12).map((n) => ({
        label: `[叙事节点] ${n.title}`,
        value: n.uid,
        type: 'node' as const,
      })),
    ];
    return list;
  }, [project]);

  const handleRechargeMock = (channel: 'mock' | 'alipay') => {
    const order = commerce.createOrder({
      idempotencyKey: `recharge-${Date.now()}`,
      buyerId: 'local-author',
      itemTitle: PLACEHOLDER_PRICING.pointsPack1000.label,
      channel,
      amountCny: PLACEHOLDER_PRICING.pointsPack1000.priceCny,
      pointsDelta: PLACEHOLDER_PRICING.pointsPack1000.points,
    });
    commerce.payOrder(order.uid);
    bumpRev();
    Toast.success(`已通过 ${channel} 模拟充值 ¥9.9 → 到账 1000 永久付费点数！`);
  };

  /** 模拟粉丝法币购买创作者作品，触发真实 85/15 法币结算轨（与点数轨物理分轨） */
  const handleSimulateFanFiatPurchase = (title: string, amountCny: number, itemUid?: UID) => {
    const order = commerce.createOrder({
      idempotencyKey: `fan-fiat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      buyerId: `fan-${Math.floor(1000 + Math.random() * 9000)}`,
      itemUid,
      itemTitle: title,
      channel: 'alipay',
      amountCny,
      pointsDelta: 0,
    });
    const res = commerce.payOrder(order.uid, 'local-author');
    bumpRev();
    Toast.success(
      `粉丝法币订单 ¥${amountCny} 成交！创作者实得 85% = ¥${res.settlement?.creatorShareCny ?? 0}，平台技术费 15% = ¥${res.settlement?.platformFeeCny ?? 0}`,
    );
  };

  const handleRefundOrder = (orderUid: UID) => {
    try {
      commerce.refundOrder(orderUid);
      bumpRev();
      Toast.info(`订单 ${orderUid} 已完成 7 天无理由退款`);
    } catch (err) {
      Toast.error(err instanceof Error ? err.message : '退款失败');
    }
  };

  const handleUpgrade = (tier: MembershipTier) => {
    commerce.upgradeMembership('local-author', tier, 'alipay');
    forum.trackFunnelEvent({
      eventName: 'membership_upgraded',
      channel: 'douyin-miniprogram',
      workUid: project.work.uid,
      properties: { tier },
    });
    bumpRev();
    Toast.success(`已切换至 ${tier} 会员，权益与赠送点数即时生效（无诱导续费，随时可取消）`);
  };

  const handleTestReverseRedeem = () => {
    try {
      commerce.attemptRedeemPointsToFiat();
    } catch (err) {
      if (err instanceof ReverseFiatRedemptionForbiddenError) {
        Toast.info(err.message);
      }
    }
  };

  const handlePublishAssetUid = () => {
    const assetOpt =
      allProjectAssetOptions.find((a) => a.value === selectedAssetUid) ?? allProjectAssetOptions[0];
    commerce.listAssetOnMarket({
      assetUid: assetOpt.value as UID,
      assetType: assetOpt.type,
      title: listingTitle.trim() || assetOpt.label,
      description: project.work.logline || '创世新作原创 UID 资产包',
      sellerId: 'local-author',
      pricePoints: Math.max(0, Number(listingPoints) || 0),
      priceCny: Math.max(0, Number(listingCny) || 0),
      aiDisclosure: {
        usesAi: project.processArchive.aiDisclosure.models.length > 0,
        models: project.processArchive.aiDisclosure.models,
        humanContributionNote: `人工主导占比 ${Math.round(project.processArchive.aiDisclosure.humanContributionRatio * 100)}%`,
      },
      derivedFrom: [],
      tags: [...project.work.genreTags, assetOpt.type],
    });
    bumpRev();
    Toast.success(`已将 ${assetOpt.value} 上架至 UID 万物市场！`);
  };

  const handleLocalArtUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedPackForArt) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result ?? '');
      if (!dataUrl) return;
      try {
        const targetSlot =
          selectedPackForArt.artSlots.find((s) => s.slotId === customSlotId)?.slotId ??
          selectedPackForArt.artSlots[0]?.slotId;
        if (!targetSlot) {
          Toast.warning('所选包暂无美术槽位');
          return;
        }
        mountSystem.mountArtAsset(selectedPackForArt.id, targetSlot, dataUrl);
        bumpRev();
        Toast.success(`已将本地图片「${file.name}」热挂载至 ${selectedPackForArt.name} / ${targetSlot}！`);
      } catch (err) {
        Toast.error(err instanceof Error ? err.message : '挂载失败');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleCreateCustomPack = () => {
    if (!newPackName.trim()) {
      Toast.warning('请输入自定义 DLC 包名称');
      return;
    }
    const id = `pack-custom-${Date.now()}`;
    const placeholderSvg =
      'data:image/svg+xml;utf8,' +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 300"><rect width="240" height="300" fill="#1b1f2a"/><rect x="12" y="12" width="216" height="276" rx="10" fill="none" stroke="#d4a65a" stroke-width="2"/><text x="120" y="148" fill="#f5d696" font-size="16" text-anchor="middle">${newPackName.trim().slice(0, 10)}</text><text x="120" y="174" fill="#9ca3af" font-size="11" text-anchor="middle">CUSTOM 5D DLC SLOT</text></svg>`,
      );
    mountSystem.createCustomPack({
      id,
      name: newPackName.trim(),
      packKind: newPackKind,
      version: '0.1.0',
      description: `创作者自建五维组合包：${newPackAud} / ${newPackPos} / ${newPackCult} / ${newPackEra} / ${newPackMode}`,
      isPlaceholderArt: true,
      themeTokens: {},
      recommendedAssistantUids: [],
      matrix: {
        audience: newPackAud,
        positioning: newPackPos,
        culture: newPackCult,
        era: newPackEra,
        mode: newPackMode,
        subGenres: newPackGenres.split(/[,，、\s]+/).map((s) => s.trim()).filter(Boolean),
      },
      artSlots: [
        {
          slotId: 'slot-custom-cover',
          kind: 'stage-bg',
          recommendedSpec: '1024x1280 PNG/WebP/SVG（支持本地热替换）',
          placeholderSvg,
        },
      ],
    });
    setNewPackName('');
    setCustomSlotPackId(id);
    setCustomSlotId('slot-custom-cover');
    bumpRev();
    Toast.success(`已创建自定义五维 DLC 包「${newPackName.trim()}」！`);
  };

  const handleCreatePost = () => {
    if (!postTitle.trim() || !postBody.trim()) {
      Toast.warning('请填写讨论标题与内容');
      return;
    }
    forum.createPost({
      title: postTitle.trim(),
      category: postCategory,
      authorName: '本地创作者',
      body: postBody.trim(),
      attachedUids: postAttachedUid ? [postAttachedUid as UID] : [project.work.uid],
    });
    commerce.grantFreePoints('local-author', 30, '社区分享/评审贡献奖励', `post-reward-${Date.now()}`);
    setPostTitle('');
    setPostBody('');
    bumpRev();
    Toast.success('发帖成功！社区贡献奖励 +30 免费算力点数已到账');
  };

  const handleReplyPost = (postUid: UID) => {
    const text = (replyDrafts[postUid] ?? '').trim();
    if (!text) return;
    forum.replyPost(postUid, '本地创作者', text);
    commerce.grantFreePoints('local-author', 10, '社区互动互评奖励', `reply-reward-${postUid}-${Date.now()}`);
    setReplyDrafts((prev) => ({ ...prev, [postUid]: '' }));
    bumpRev();
    Toast.success('回复已发布！互评贡献 +10 免费点数');
  };

  const filteredPosts = forum.listPosts(
    postFilter === 'all' ? undefined : (postFilter as ForumPost['category']),
  );

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div>
        <h2 className="ip-serif" style={{ margin: 0, fontSize: 22 }}>
          生态中心 · 创意工坊与五维 DLC 挂载（P7 门禁）· 商业五中心 · UID 市场 · 社区讨论区
        </h2>
        <div style={{ fontSize: 12, color: 'var(--ip-text-muted)' }}>
          不挣最后一个铜板，平台生态式共赢（85/15 创作者法币分成轨 + 点数不逆兑法币 + 社区能量与官方策展并重）
        </div>
      </div>

      <Tabs type="card">
        {/* TAB 1: 4-Layer DLC Matrix + Mod/DLC Mounting System & P7 Art Slot Gate */}
        <TabPane tab={<span><Package size={14} style={{ verticalAlign: -2, marginRight: 5 }} />四层 DLC 矩阵 & 创意工坊 (P0–P4)</span>} itemKey="workshop">
          <div style={{ display: 'grid', gap: 14, marginTop: 12 }}>
            {/* 4-Layer Complete DLC Control Center */}
            <PaperCard tilt={false} accent="cinnabar" padding={16}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <div>
                  <div className="ip-serif" style={{ fontWeight: 700, fontSize: 16, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Sparkles size={16} style={{ color: 'var(--ip-accent-cinnabar)' }} />
                    四层完整 DLC 矩阵与上架红线门禁（美术层 + 地图/人物资源包 + ≥20例风格助手 + 内置隐藏套路卡）
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--ip-text-secondary)', marginTop: 3 }}>
                    已齐备四层 <b>{BUILTIN_DLC_BUNDLES.length}</b> 套（P0 原皮先行 + P1 都会心动/都市棋局/朱墙深锁 + P4 哥特重工/日式校园/中式梦核），规划中 <b>{DLC_MATRIX_REGISTRY.entries.length - BUILTIN_DLC_BUNDLES.length}</b> 套；未生图光栅资产诚实标注「待生产槽位」。
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                  <Select
                    size="small"
                    style={{ width: 96 }}
                    value={dlcBatchFilter}
                    onChange={(v) => setDlcBatchFilter(String(v))}
                    optionList={[
                      { label: '全部批次', value: 'all' },
                      { label: 'P0 原皮', value: 'P0' },
                      { label: 'P1 首批', value: 'P1' },
                      { label: 'P2 补全', value: 'P2' },
                      { label: 'P3 艺术/变格', value: 'P3' },
                      { label: 'P4 特殊主题', value: 'P4' },
                    ]}
                  />
                  <Select
                    size="small"
                    style={{ width: 96 }}
                    value={dlcAudienceFilter}
                    onChange={(v) => setDlcAudienceFilter(String(v))}
                    optionList={[
                      { label: '全部频向', value: 'all' },
                      { label: '通用向', value: 'general' },
                      { label: '女频向', value: 'female' },
                      { label: '男频向', value: 'male' },
                    ]}
                  />
                  <Select
                    size="small"
                    style={{ width: 104 }}
                    value={dlcStatusFilter}
                    onChange={(v) => setDlcStatusFilter(String(v))}
                    optionList={[
                      { label: '全部状态', value: 'all' },
                      { label: '已齐备四层', value: 'ready' },
                      { label: '规划中', value: 'planned' },
                    ]}
                  />
                  <Button size="small" type="primary" theme="solid" icon={<Play size={13} />} onClick={handleRunAllDlcGates}>
                    全量跑 140 例门禁
                  </Button>
                </div>
              </div>
            </PaperCard>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(330px, 1fr))', gap: 14 }}>
              {filteredDlcMatrixEntries.map((entry) => {
                const bundle = getDlcBundle(entry.dlcId);
                const isMounted = activeDlcId === entry.dlcId;
                const gate = evalReports[entry.dlcId];

                if (!bundle) {
                  return (
                    <PaperCard key={entry.dlcId} tilt={false} padding={14} style={{ opacity: 0.85 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                        <Tag size="small" color="grey">{entry.batch} · 规划中</Tag>
                        <Tag size="small" color="white">
                          {entry.axes.audience} / {entry.axes.tier} / {entry.axes.era} / {entry.axes.mysteryMode}
                        </Tag>
                      </div>
                      <div className="ip-serif" style={{ fontWeight: 700, fontSize: 15 }}>{entry.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--ip-text-secondary)', marginTop: 6 }}>{entry.summary}</div>
                      <div style={{ fontSize: 11, color: 'var(--ip-text-muted)', marginTop: 8 }}>
                        状态：规划矩阵登记（不伪造已上架）
                      </div>
                    </PaperCard>
                  );
                }

                const pal = bundle.artPack.paletteLock;
                return (
                  <PaperCard key={entry.dlcId} tilt accent={isMounted ? 'cinnabar' : bundle.manifest.batch === 'P0' ? 'brass' : 'none'} padding={16}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}>
                      <div style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
                        <Tag size="small" color={bundle.manifest.batch === 'P0' ? 'green' : bundle.manifest.batch === 'P4' ? 'purple' : 'amber'}>
                          {bundle.manifest.batch} · {bundle.manifest.pricing.isFreeHook ? '免费原皮' : `${bundle.manifest.pricing.bundlePoints}点整包`}
                        </Tag>
                        {bundle.manifest.axes.specialTheme && (
                          <Tag size="small" color="violet">{bundle.manifest.axes.specialTheme}</Tag>
                        )}
                      </div>
                      <Tag size="small" color={gate ? (gate.canPublishToWorkshop ? 'green' : 'red') : 'blue'}>
                        {gate
                          ? `门禁 ${gate.canPublishToWorkshop ? 'PASS' : 'FAIL'} (${Math.round(gate.assistantEval.passRate * 100)}%)`
                          : '四层齐备 · 离线可用'}
                      </Tag>
                    </div>

                    <div className="ip-serif" style={{ fontWeight: 700, fontSize: 16 }}>{bundle.manifest.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--ip-text-secondary)', margin: '4px 0 10px' }}>
                      {bundle.manifest.subtitle}
                    </div>

                    {/* Live HEX Palette Lock Swatches */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10, fontSize: 11, color: 'var(--ip-text-muted)' }}>
                      <span>色彩锁：</span>
                      {[pal.paperBase, pal.inkLine, pal.primary, pal.secondary, pal.accent].map((hex) => (
                        <span
                          key={hex}
                          title={hex}
                          style={{
                            width: 16,
                            height: 16,
                            borderRadius: 4,
                            background: hex,
                            border: '1px solid rgba(128,128,128,0.45)',
                            display: 'inline-block',
                          }}
                        />
                      ))}
                      <span className="ip-mono" style={{ fontSize: 10 }}>±{pal.tolerancePct}%</span>
                    </div>

                    {/* 4-Layer Status Breakdown */}
                    <div
                      style={{
                        display: 'grid',
                        gap: 4,
                        fontSize: 11,
                        padding: '8px 10px',
                        borderRadius: 8,
                        background: 'var(--ip-bg-surface-raised)',
                        border: '1px solid var(--ip-border-subtle)',
                        marginBottom: 10,
                      }}
                    >
                      <div>🎨 美术层：{bundle.manifest.mountedArtSlotCount} 已挂载 / <b>{bundle.manifest.pendingArtSlotCount} 待生产槽位</b>（全 ≤512 字提示词）</div>
                      <div>🗺️ 资源包：{bundle.mapSkeletons.length} 套可手绘地图骨架 · {bundle.personaEmbryos.length} 个 26 项人物胚子</div>
                      <div>✍️ 风格助手：<b>{bundle.assistant.name}</b>（{bundle.assistant.goldenCases.length} 条 Golden Cases · 槽位 {bundle.assistant.engineSlots.join('/')}）</div>
                      <div>🔒 隐藏套路卡：仅露「定人/定场/定局/定钩」四模块（原文严密封闭）</div>
                    </div>

                    {gate && (
                      <div
                        className="ip-mono"
                        style={{
                          fontSize: 11,
                          padding: '6px 8px',
                          borderRadius: 6,
                          background: gate.canPublishToWorkshop ? 'rgba(44,107,91,0.12)' : 'rgba(179,59,44,0.12)',
                          marginBottom: 10,
                        }}
                      >
                        评测：{gate.assistantEval.passedCases}/{gate.assistantEval.totalCases} PASS · 禁词 {gate.assistantEval.totalForbiddenHits} · 越权 {gate.assistantEval.totalBeliefLeaks} · IP 混入 {gate.copyrightHits.length} · 跨支一致 {gate.assistantEval.crossBranchConsistencyScore}
                      </div>
                    )}

                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <Button
                        size="small"
                        type={isMounted ? 'tertiary' : 'primary'}
                        theme="solid"
                        onClick={() => mountDlcBundle(bundle.manifest.dlcId)}
                      >
                        {isMounted ? '✓ 当前已挂载整套' : '一键挂载整套 DLC'}
                      </Button>
                      <Button size="small" icon={<Play size={12} />} onClick={() => handleRunSingleDlcGate(bundle)}>
                        跑 20 例门禁
                      </Button>
                      <Button size="small" icon={<Eye size={12} />} onClick={() => setInspectArtDlc(bundle)}>
                        美术槽位
                      </Button>
                    </div>
                    <div style={{ display: 'flex', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
                      <Button
                        size="small"
                        type="tertiary"
                        onClick={() => {
                          applyDlcMapSkeleton(bundle.mapSkeletons[0]!.skeletonId, bundle.manifest.dlcId);
                          setActiveTab('map');
                        }}
                      >
                        载入首张地图骨架
                      </Button>
                      <Button
                        size="small"
                        type="tertiary"
                        onClick={() => {
                          spawnPersonaFromDlcEmbryo(bundle.personaEmbryos[0]!.embryoId, undefined, bundle.manifest.dlcId);
                          setActiveTab('persona');
                        }}
                      >
                        孵化首个胚子
                      </Button>
                    </div>
                  </PaperCard>
                );
              })}
            </div>

            {/* Legacy / Custom Skin & P7 Slot Hot-Swap */}
            <PaperCard tilt={false} accent="jade" padding={14}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>工作台经典皮肤与自定义 Mod 槽位热替换（P7）</div>
                  <div style={{ fontSize: 12, color: 'var(--ip-text-secondary)' }}>
                    五维交叉：{dims.audience.length} 受众 × {dims.positioning.length} 定位 × {dims.culture.length} 文化 × {dims.era.length} 时代 × {dims.mode.length} 本格变格 = 162 槽位接口 + 特化标签（{dims.specializations.join(' / ')}）
                  </div>
                </div>
                <Select
                  size="small"
                  value={matrixAudience}
                  onChange={(v) => setMatrixAudience(String(v))}
                  optionList={[
                    { label: '全部维度', value: 'all' },
                    { label: '女频向', value: 'female' },
                    { label: '男频向', value: 'male' },
                    { label: '通用向', value: 'general' },
                  ]}
                />
              </div>
            </PaperCard>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 14 }}>
              {packs.map((pack) => {
                const validation = mountSystem.validatePackSlots(pack.id);
                const isActive = activeSkinId === pack.id;
                return (
                  <PaperCard key={pack.id} tilt accent={isActive ? 'cinnabar' : 'none'} padding={16}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <Tag size="small" color="amber">{pack.packKind}</Tag>
                      <Tag size="small" color={validation.valid ? 'green' : 'red'}>
                        槽位校验：{validation.valid ? '通过' : '缺失'} ({validation.placeholderSlots}占位/{validation.mountedSlots}实装)
                      </Tag>
                    </div>
                    <div className="ip-serif" style={{ fontWeight: 700, fontSize: 16 }}>{pack.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--ip-text-secondary)', margin: '6px 0 8px' }}>{pack.description}</div>
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 10 }}>
                      {pack.matrix.subGenres.map((g) => (
                        <Tag key={g} size="small" color="white">{g}</Tag>
                      ))}
                    </div>

                    {pack.artSlots.length > 0 && (
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
                        {pack.artSlots.slice(0, 2).map((slot) => (
                          <div key={slot.slotId} style={{ textAlign: 'center', fontSize: 10, color: 'var(--ip-text-muted)' }}>
                            <div className="ip-portrait-frame" style={{ height: 112, border: '1px solid var(--ip-border-strong)' }}>
                              <img src={slot.mountedUrl || slot.placeholderSvg} alt={slot.slotId} />
                            </div>
                            <div style={{ marginTop: 3 }}>{slot.slotId}</div>
                          </div>
                        ))}
                      </div>
                    )}

                    <div style={{ display: 'flex', gap: 6 }}>
                      <Button block size="small" type={isActive ? 'tertiary' : 'primary'} theme="solid" onClick={() => mountPack(pack.id)}>
                        {isActive ? '✓ 当前已挂载' : '一键热挂载生效'}
                      </Button>
                    </div>
                  </PaperCard>
                );
              })}
            </div>

            {/* P7 Art Hot-Swap: Local Image Upload + URL Drop-In */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 14 }}>
              <PaperCard tilt={false} padding={14}>
                <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>
                  P7 美术资产热替换（本地图片直传或 URL 挂载，零代码换皮）
                </div>
                <div style={{ display: 'grid', gap: 8 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                    <Select
                      size="small"
                      value={selectedPackForArt?.id}
                      onChange={(v) => {
                        const nextId = String(v);
                        setCustomSlotPackId(nextId);
                        const nextPack = allPacks.find((p) => p.id === nextId);
                        if (nextPack?.artSlots[0]) setCustomSlotId(nextPack.artSlots[0].slotId);
                      }}
                      optionList={allPacks.filter((p) => p.artSlots.length > 0).map((p) => ({ label: p.name, value: p.id }))}
                    />
                    <Select
                      size="small"
                      value={customSlotId}
                      onChange={(v) => setCustomSlotId(String(v))}
                      optionList={(selectedPackForArt?.artSlots ?? []).map((s) => ({ label: s.slotId, value: s.slotId }))}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <input
                      ref={artFileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/svg+xml"
                      style={{ display: 'none' }}
                      onChange={handleLocalArtUpload}
                    />
                    <Button size="small" type="primary" theme="solid" icon={<Upload size={13} />} onClick={() => artFileInputRef.current?.click()}>
                      上传本地图片挂载
                    </Button>
                    <Input
                      size="small"
                      style={{ flex: 1, minWidth: 160 }}
                      value={customSlotUrl}
                      onChange={setCustomSlotUrl}
                      placeholder="或粘贴图片 URL/DataURI…"
                    />
                    <Button
                      size="small"
                      onClick={() => {
                        if (!customSlotUrl.trim() || !selectedPackForArt) return;
                        mountSystem.mountArtAsset(selectedPackForArt.id, customSlotId, customSlotUrl.trim());
                        bumpRev();
                        Toast.success(`已通过 URL 热挂载到 ${customSlotId}`);
                      }}
                    >
                      URL 挂载
                    </Button>
                  </div>
                </div>
              </PaperCard>

              {/* Custom 5D DLC Pack Builder */}
              <PaperCard tilt={false} accent="brass" padding={14}>
                <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>
                  创建自定义五维 DLC 包（162 组合开放接口）
                </div>
                <div style={{ display: 'grid', gap: 6 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 6 }}>
                    <Input size="small" placeholder="自定义 DLC 名称（如：赛博修仙器物包）" value={newPackName} onChange={setNewPackName} />
                    <Select
                      size="small"
                      style={{ width: 120 }}
                      value={newPackKind}
                      onChange={(v) => setNewPackKind(v as MountablePack['packKind'])}
                      optionList={[
                        { label: '资源包', value: 'resource-pack' },
                        { label: '人物包', value: 'character-pack' },
                        { label: '操作包', value: 'operation-pack' },
                        { label: '皮肤包', value: 'skin' },
                        { label: '综合 DLC', value: 'dlc-bundle' },
                      ]}
                    />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 4 }}>
                    <Select size="small" value={newPackAud} onChange={(v) => setNewPackAud(v as FiveDimMatrix['audience'])} optionList={dims.audience.map((x) => ({ label: x, value: x }))} />
                    <Select size="small" value={newPackPos} onChange={(v) => setNewPackPos(v as FiveDimMatrix['positioning'])} optionList={dims.positioning.map((x) => ({ label: x, value: x }))} />
                    <Select size="small" value={newPackCult} onChange={(v) => setNewPackCult(v as FiveDimMatrix['culture'])} optionList={dims.culture.map((x) => ({ label: x, value: x }))} />
                    <Select size="small" value={newPackEra} onChange={(v) => setNewPackEra(v as FiveDimMatrix['era'])} optionList={dims.era.map((x) => ({ label: x, value: x }))} />
                    <Select size="small" value={newPackMode} onChange={(v) => setNewPackMode(v as FiveDimMatrix['mode'])} optionList={dims.mode.map((x) => ({ label: x, value: x }))} />
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <Input size="small" prefix="特化标签" value={newPackGenres} onChange={setNewPackGenres} />
                    <Button size="small" type="primary" icon={<Plus size={13} />} onClick={handleCreateCustomPack}>
                      创建 DLC
                    </Button>
                  </div>
                </div>
              </PaperCard>
            </div>
          </div>
        </TabPane>

        {/* TAB 2: Commerce 5-Center & Points Economy + Real Ledgers */}
        <TabPane tab={<span><Coins size={14} style={{ verticalAlign: -2, marginRight: 5 }} />商业五中心 & 会员点数</span>} itemKey="commerce">
          <div style={{ display: 'grid', gap: 14, marginTop: 12 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14 }}>
              <PaperCard tilt={false} accent="brass" padding={16}>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 8 }}>点数钱包（D57 分轨铁律）</div>
                <div className="ip-mono" style={{ fontSize: 28, fontWeight: 700, color: 'var(--ip-accent-cinnabar)' }}>
                  {balance.total} <span style={{ fontSize: 13, color: 'var(--ip-text-muted)' }}>点数</span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--ip-text-secondary)', margin: '6px 0 12px' }}>
                  永久付费点数：<b>{balance.paid}</b> · 活动/评审免费点数（90天有效）：<b>{balance.free}</b>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <Button size="small" type="primary" theme="solid" onClick={() => handleRechargeMock('alipay')}>
                    支付宝充值 ¥9.9 (1000点 Mock)
                  </Button>
                  <Button size="small" onClick={handleTestReverseRedeem}>
                    校验“禁逆兑法币”铁律
                  </Button>
                </div>
              </PaperCard>

              <PaperCard tilt={false} padding={16}>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 8 }}>会员权益（深度模式永久免费 · 无诱导）</div>
                <div style={{ fontSize: 12, marginBottom: 10 }}>
                  当前档位：<Tag color="amber">{membership.tier}</Tag> 状态：<Tag color="green">{membership.state}</Tag> · BYOK：已开放 · OpenAPI：{membership.openApiEnabled ? '已开通' : '升级后开通'}
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <Button size="small" onClick={() => handleUpgrade('monthly')}>月卡 ¥28</Button>
                  <Button size="small" type="primary" onClick={() => handleUpgrade('yearly')}>年卡 ¥268</Button>
                  <Button size="small" onClick={() => handleUpgrade('team')}>团队席 ¥68</Button>
                  <Button
                    size="small"
                    type="danger"
                    onClick={() => {
                      commerce.cancelMembership('local-author');
                      bumpRev();
                      Toast.info('已一键取消自动续费（含 7 天宽限期，无任何隐藏挽留陷阱）');
                    }}
                  >
                    一键取消
                  </Button>
                </div>
              </PaperCard>

              <PaperCard tilt={false} accent="jade" padding={16}>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <ShieldCheck size={15} style={{ color: 'var(--ip-accent-jade)' }} />
                  五中心实时对账 & 85/15 结算轨
                </div>
                <div className="ip-mono" style={{ fontSize: 12, display: 'grid', gap: 4, marginBottom: 10 }}>
                  <div>账本平衡：{recon.balanced ? '✓ BALANCED' : '✗ MISMATCH'}</div>
                  <div>累计订单：{recon.ordersCount} 笔 · 实收总额 ¥{recon.totalGrossCny}</div>
                  <div>创作者法币分成(85%)：¥{recon.totalCreatorShareCny}</div>
                  <div>平台技术费(15%)：¥{recon.totalPlatformFeeCny}</div>
                </div>
                <Button
                  size="small"
                  type="primary"
                  onClick={() => handleSimulateFanFiatPurchase(`${project.work.title} · 粉丝支持直购`, 19.9, project.work.uid)}
                >
                  模拟粉丝法币直购 ¥19.9（跑通 85/15 结算）
                </Button>
              </PaperCard>
            </div>

            {/* Live Orders + 85/15 Settlements + Points Ledger Tables */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 14 }}>
              <PaperCard tilt={false} padding={14}>
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8 }}>订单中心流水（{orders.length} 笔 · 支持 7 天退款）</div>
                <div style={{ display: 'grid', gap: 6, maxHeight: 200, overflowY: 'auto' }} className="ip-scroll">
                  {orders.length === 0 ? (
                    <div style={{ fontSize: 12, color: 'var(--ip-text-muted)' }}>暂无订单。点击上方充值、升级会员或模拟粉丝直购即可实时生成订单。</div>
                  ) : (
                    [...orders].reverse().map((o) => (
                      <div
                        key={o.uid}
                        style={{
                          fontSize: 11,
                          padding: '6px 8px',
                          borderRadius: 6,
                          background: 'var(--ip-bg-surface-raised)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 6,
                        }}
                      >
                        <div>
                          <b>{o.itemTitle}</b> · ¥{o.amountCny} ({o.channel})
                          <div style={{ color: 'var(--ip-text-muted)' }}>
                            {o.uid} · 状态：<Tag size="small" color={o.state === 'paid' ? 'green' : 'grey'}>{o.state}</Tag>
                          </div>
                        </div>
                        {o.state === 'paid' && (
                          <Button size="small" icon={<RotateCcw size={11} />} onClick={() => handleRefundOrder(o.uid)}>
                            7天退款
                          </Button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </PaperCard>

              <PaperCard tilt={false} padding={14}>
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8 }}>创作者 85/15 法币结算流水（{settlements.length} 笔）</div>
                <div style={{ display: 'grid', gap: 6, maxHeight: 200, overflowY: 'auto' }} className="ip-scroll">
                  {settlements.length === 0 ? (
                    <div style={{ fontSize: 12, color: 'var(--ip-text-muted)' }}>暂无法币结算记录。点击「模拟粉丝法币直购」或在 UID 市场走法币购买即可生成 85/15 分成明细。</div>
                  ) : (
                    [...settlements].reverse().map((s) => (
                      <div
                        key={s.uid}
                        className="ip-mono"
                        style={{ fontSize: 11, padding: '6px 8px', borderRadius: 6, background: 'var(--ip-bg-surface-raised)' }}
                      >
                        <div>
                          毛额 ¥{s.grossCny} → <b style={{ color: 'var(--ip-accent-jade)' }}>创作者 ¥{s.creatorShareCny} (85%)</b> · 平台 ¥{s.platformFeeCny} (15%)
                        </div>
                        <div style={{ color: 'var(--ip-text-muted)' }}>
                          源订单 {s.sourceOrderUid} · {s.state}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </PaperCard>

              <PaperCard tilt={false} padding={14}>
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8 }}>点数收支账本（{pointsLedger.length} 条 · 优先扣免费点）</div>
                <div style={{ display: 'grid', gap: 6, maxHeight: 200, overflowY: 'auto' }} className="ip-scroll">
                  {[...pointsLedger].reverse().map((e) => (
                    <div
                      key={e.id}
                      style={{
                        fontSize: 11,
                        padding: '6px 8px',
                        borderRadius: 6,
                        background: 'var(--ip-bg-surface-raised)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: 6,
                      }}
                    >
                      <span>
                        <Tag size="small" color={e.bucket === 'paid_points' ? 'amber' : 'blue'}>
                          {e.bucket === 'paid_points' ? '永久付费' : '90天免费'}
                        </Tag>{' '}
                        {e.reason}
                      </span>
                      <b style={{ color: e.delta >= 0 ? 'var(--ip-accent-jade)' : 'var(--ip-accent-cinnabar)' }}>
                        {e.delta >= 0 ? `+${e.delta}` : e.delta}
                      </b>
                    </div>
                  ))}
                </div>
              </PaperCard>
            </div>
          </div>
        </TabPane>

        {/* TAB 3: UID Marketplace (List ANY UID + Buy with Points OR Fiat 85/15) */}
        <TabPane tab={<span><ShoppingBag size={14} style={{ verticalAlign: -2, marginRight: 5 }} />万物 UID 市场</span>} itemKey="market">
          <div style={{ display: 'grid', gap: 14, marginTop: 12 }}>
            <PaperCard tilt={false} padding={14}>
              <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8 }}>
                一键上架任意 UID 资产（作品根 / 人设卡 / 世界书 / 叙事节点皆可上架，自动附带 AI 披露）
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <Select
                  size="small"
                  style={{ minWidth: 200 }}
                  value={selectedAssetUid}
                  onChange={(v) => {
                    const uid = String(v);
                    setSelectedAssetUid(uid);
                    const found = allProjectAssetOptions.find((a) => a.value === uid);
                    if (found) setListingTitle(`${found.label} · 授权包`);
                  }}
                  optionList={allProjectAssetOptions.map((a) => ({ label: a.label, value: a.value }))}
                />
                <Input size="small" style={{ flex: 1, minWidth: 180 }} value={listingTitle} onChange={setListingTitle} />
                <Input size="small" type="number" style={{ width: 105 }} prefix="点数" value={String(listingPoints)} onChange={(v) => setListingPoints(Number(v))} />
                <Input size="small" type="number" style={{ width: 105 }} prefix="¥法币" value={String(listingCny)} onChange={(v) => setListingCny(Number(v))} />
                <Button size="small" type="primary" theme="solid" onClick={handlePublishAssetUid}>
                  上架此 UID
                </Button>
              </div>
            </PaperCard>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
              {commerce.listMarketListings().map((item) => (
                <PaperCard key={item.uid} tilt padding={16}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <UidChip uid={item.assetUid} label={item.assetType} onJump={jumpToUid} compact />
                    <Tag size="small" color={item.aiDisclosure.usesAi ? 'amber' : 'green'}>
                      {item.aiDisclosure.usesAi ? '含 AI 披露' : '纯人工'}
                    </Tag>
                  </div>
                  <div className="ip-serif" style={{ fontWeight: 700, fontSize: 15, margin: '4px 0' }}>{item.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--ip-text-secondary)', marginBottom: 8 }}>{item.description}</div>
                  <div style={{ fontSize: 11, color: 'var(--ip-text-muted)', marginBottom: 10 }}>
                    披露：{item.aiDisclosure.humanContributionNote} · 已售 {item.salesCount}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                    <Button
                      size="small"
                      type="primary"
                      onClick={() => {
                        const res = commerce.purchaseListingWithPoints(item.uid, 'local-author');
                        if (!res.ok) Toast.error(res.error || '购买失败');
                        else {
                          bumpRev();
                          Toast.success(`已用 ${item.pricePoints} 点数购入「${item.title}」！`);
                        }
                      }}
                    >
                      {item.pricePoints} 点兑换
                    </Button>
                    <Button
                      size="small"
                      onClick={() => handleSimulateFanFiatPurchase(item.title, item.priceCny || 9.9, item.assetUid)}
                    >
                      ¥{item.priceCny || 9.9} 法币支持
                    </Button>
                  </div>
                </PaperCard>
              ))}
            </div>
          </div>
        </TabPane>

        {/* TAB 4: Community Forum (Category Filter + Inline Replies + Any UID Attach) */}
        <TabPane tab={<span><MessageSquare size={14} style={{ verticalAlign: -2, marginRight: 5 }} />社区讨论区 & 合规漏斗</span>} itemKey="community">
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 12 }}>
            {[
              { key: 'all', label: '全部帖子' },
              { key: 'official-guide', label: '官方策展' },
              { key: 'showcase', label: '试玩展示' },
              { key: 'process-exhibit', label: '过程档案展' },
              { key: 'worldbuilding', label: '世界观探讨' },
              { key: 'critique', label: '求评/互评' },
            ].map((cat) => (
              <Button
                key={cat.key}
                size="small"
                type={postFilter === cat.key ? 'primary' : 'tertiary'}
                theme={postFilter === cat.key ? 'solid' : 'light'}
                onClick={() => setPostFilter(cat.key)}
              >
                {cat.label}
              </Button>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16, marginTop: 12 }}>
            <div style={{ display: 'grid', gap: 12 }}>
              {filteredPosts.length === 0 ? (
                <PaperCard tilt={false} padding={16}>
                  <div style={{ fontSize: 12, color: 'var(--ip-text-muted)' }}>该分类下暂无帖子，欢迎在右侧发布第一条讨论！</div>
                </PaperCard>
              ) : (
                filteredPosts.map((post) => (
                  <PaperCard key={post.uid} tilt={false} accent={post.isOfficialCurated ? 'brass' : 'none'} padding={16}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                        {post.isOfficialCurated && <Tag size="small" color="amber">官方策展</Tag>}
                        <Tag size="small">{post.category}</Tag>
                        <span style={{ fontSize: 12, color: 'var(--ip-text-muted)' }}>{post.authorName}</span>
                      </div>
                      <Button
                        size="small"
                        theme="borderless"
                        icon={<ThumbsUp size={13} />}
                        onClick={() => {
                          forum.upvotePost(post.uid);
                          bumpRev();
                        }}
                      >
                        {post.upvotes}
                      </Button>
                    </div>
                    <div className="ip-serif" style={{ fontWeight: 700, fontSize: 16, marginBottom: 6 }}>{post.title}</div>
                    <div style={{ fontSize: 13, color: 'var(--ip-text-secondary)', lineHeight: 1.7 }}>{post.body}</div>
                    {post.attachedUids.length > 0 && (
                      <div style={{ marginTop: 8, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {post.attachedUids.map((u) => <UidChip key={u} uid={u} onJump={jumpToUid} compact />)}
                      </div>
                    )}
                    {post.replies.length > 0 && (
                      <div style={{ marginTop: 10, paddingTop: 8, borderTop: '1px dashed var(--ip-border-subtle)', fontSize: 12, display: 'grid', gap: 4 }}>
                        {post.replies.map((r) => (
                          <div key={r.id} style={{ color: 'var(--ip-text-secondary)' }}>
                            <b>{r.authorName}</b>：{r.body}
                          </div>
                        ))}
                      </div>
                    )}
                    {/* Inline Reply Box */}
                    <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
                      <Input
                        size="small"
                        placeholder="写下你的评审或讨论回复（+10 免费算力点数）…"
                        value={replyDrafts[post.uid] ?? ''}
                        onChange={(v) => setReplyDrafts((prev) => ({ ...prev, [post.uid]: v }))}
                        onEnterPress={() => handleReplyPost(post.uid)}
                      />
                      <Button size="small" icon={<Send size={12} />} onClick={() => handleReplyPost(post.uid)}>
                        回复
                      </Button>
                    </div>
                  </PaperCard>
                ))
              )}
            </div>

            <div style={{ display: 'grid', gap: 14, alignContent: 'start' }}>
              <PaperCard tilt={false} padding={16}>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 8 }}>发布创作讨论 / 过程展（+30 免费算力点数）</div>
                <div style={{ display: 'grid', gap: 8 }}>
                  <Select
                    size="small"
                    value={postCategory}
                    onChange={(v) => setPostCategory(v as ForumPost['category'])}
                    optionList={[
                      { label: '作品试玩展示', value: 'showcase' },
                      { label: '创作过程档案展', value: 'process-exhibit' },
                      { label: '世界观/反套路探讨', value: 'worldbuilding' },
                      { label: '求评/互评', value: 'critique' },
                    ]}
                  />
                  <Select
                    size="small"
                    prefix="附带 UID"
                    value={postAttachedUid}
                    onChange={(v) => setPostAttachedUid(String(v))}
                    optionList={allProjectAssetOptions.map((a) => ({ label: a.label, value: a.value }))}
                  />
                  <Input size="small" placeholder="讨论标题" value={postTitle} onChange={setPostTitle} />
                  <TextArea placeholder="分享你的设定思路、过程档案或试玩包体验…" value={postBody} onChange={setPostBody} autosize={{ minRows: 3, maxRows: 6 }} />
                  <Button type="primary" theme="solid" size="small" onClick={handleCreatePost}>
                    发布到讨论区（附带超链 UID）
                  </Button>
                </div>
              </PaperCard>

              <PaperCard tilt={false} accent="jade" padding={16}>
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5 }}>
                  <TrendingUp size={14} style={{ color: 'var(--ip-accent-jade)' }} />
                  P6 合规增长漏斗（D59：零站外导流）
                </div>
                <div style={{ fontSize: 11, color: 'var(--ip-text-secondary)', lineHeight: 1.6, marginBottom: 8 }}>
                  • 通道 A：抖音小程序承接 Demo 试玩 + 站内付费闭环<br />
                  • 通道 B：企业号留资组件（线索合规沉淀）<br />
                  • 北极星目标：约 200 名核心付费共创粉丝
                </div>
                <div style={{ fontSize: 11, color: 'var(--ip-accent-jade)' }}>
                  <CheckCircle2 size={12} style={{ verticalAlign: -2, marginRight: 4 }} />
                  当前已上报埋点事件：{forum.listFunnelEvents().length} 条（Umami 兼容格式）
                </div>
              </PaperCard>
            </div>
          </div>
        </TabPane>
      </Tabs>

      {/* 4-Layer DLC Art Slots & <=512-char Prompts Inspector Modal */}
      <Modal
        title={inspectArtDlc ? `${inspectArtDlc.manifest.name} · 美术层槽位清单与可执行生图提示词（≤512 字符）` : '美术槽位'}
        visible={Boolean(inspectArtDlc)}
        onCancel={() => setInspectArtDlc(null)}
        footer={null}
        width={760}
      >
        {inspectArtDlc && (
          <div style={{ display: 'grid', gap: 12, maxHeight: '72vh', overflowY: 'auto', paddingRight: 4 }}>
            <div style={{ fontSize: 12, padding: 10, borderRadius: 8, background: 'var(--ip-bg-surface-raised)', border: '1px solid var(--ip-border-subtle)' }}>
              <div><b>全局风格锚</b>：{inspectArtDlc.artPack.globalStyleAnchor}</div>
              <div style={{ marginTop: 4 }}><b>色彩锁</b>：{inspectArtDlc.artPack.paletteLock.lockName}（容差 ±{inspectArtDlc.artPack.paletteLock.tolerancePct}%）· <b>同源盲测</b>：{inspectArtDlc.artPack.blindTestMethod}</div>
              <div style={{ marginTop: 4 }}><b>动效白名单</b>：{inspectArtDlc.artPack.motionWhitelist.join(' / ')}</div>
            </div>
            {inspectArtDlc.artPack.slots.map((slot) => (
              <div
                key={slot.slotId}
                style={{
                  padding: 10,
                  borderRadius: 8,
                  border: '1px solid var(--ip-border-subtle)',
                  background: 'var(--ip-bg-surface)',
                  display: 'grid',
                  gap: 4,
                  fontSize: 12,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                  <span style={{ fontWeight: 700 }}>{slot.label} <span className="ip-mono" style={{ fontSize: 11, color: 'var(--ip-text-muted)' }}>({slot.slotId})</span></span>
                  <div style={{ display: 'flex', gap: 5 }}>
                    <Tag size="small" color={slot.productionStatus === 'mounted' ? 'green' : 'amber'}>
                      {slot.productionStatus}
                    </Tag>
                    <Tag size="small" color="white">{slot.category} · {slot.aspectRatio}</Tag>
                    <Tag size="small" color="blue">{slot.prompt.length} / 512 字</Tag>
                  </div>
                </div>
                <div className="ip-mono" style={{ fontSize: 11, color: 'var(--ip-text-secondary)', lineHeight: 1.55 }}>
                  {slot.prompt}
                </div>
                <div style={{ fontSize: 11, color: 'var(--ip-text-muted)' }}>
                  种子策略：{slot.seedStrategy} ｜ 盲测标准：{slot.blindTestNote}
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
};
