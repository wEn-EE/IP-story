import React, { useState } from 'react';
import { Button, Input, Select, TabPane, Tabs, Tag, TextArea, Toast } from '@douyinfe/semi-ui';
import { CheckCircle2, Coins, MessageSquare, Package, ShieldCheck, ShoppingBag, ThumbsUp, TrendingUp } from 'lucide-react';
import type { ForumPost, MembershipTier } from '@ip-hua/contracts';
import { MountSystem, PLACEHOLDER_PRICING, ReverseFiatRedemptionForbiddenError } from '@ip-hua/core';
import { PaperCard, UidChip } from '@ip-hua/ui';
import { useStudio } from '../state/studio-store.js';

export const EcosystemHubView: React.FC = () => {
  const { project, commerce, forum, mountSystem, activeSkinId, mountPack, jumpToUid, bumpRev } = useStudio();

  const [postTitle, setPostTitle] = useState('');
  const [postBody, setPostBody] = useState('');
  const [postCategory, setPostCategory] = useState<ForumPost['category']>('showcase');
  const [matrixAudience, setMatrixAudience] = useState<string>('all');
  const [customSlotUrl, setCustomSlotUrl] = useState('');
  const [listingTitle, setListingTitle] = useState(`${project.work.title} · 完整世界观包`);
  const [listingPoints, setListingPoints] = useState(50);

  const balance = commerce.getPointsBalance('local-author');
  const membership = commerce.getMembership('local-author');
  const recon = commerce.reconcile();
  const packs = mountSystem.listPacks(
    matrixAudience === 'all' ? undefined : { audience: matrixAudience as 'male' | 'female' | 'general' },
  );
  const dims = MountSystem.getMatrixDimensions();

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

  const handleUpgrade = (tier: MembershipTier) => {
    commerce.upgradeMembership('local-author', tier, 'alipay');
    forum.trackFunnelEvent({ eventName: 'membership_upgraded', channel: 'douyin-miniprogram', workUid: project.work.uid, properties: { tier } });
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

  const handlePublishCurrentWorkUid = () => {
    commerce.listAssetOnMarket({
      assetUid: project.work.uid,
      assetType: 'work',
      title: listingTitle,
      description: project.work.logline || '创世新作原创 UID 资产包',
      sellerId: 'local-author',
      pricePoints: Number(listingPoints) || 50,
      priceCny: 9.9,
      aiDisclosure: {
        usesAi: project.processArchive.aiDisclosure.models.length > 0,
        models: project.processArchive.aiDisclosure.models,
        humanContributionNote: `人工主导占比 ${Math.round(project.processArchive.aiDisclosure.humanContributionRatio * 100)}%`,
      },
      derivedFrom: [],
      tags: project.work.genreTags,
    });
    bumpRev();
    Toast.success(`已将 ${project.work.uid} 上架至 UID 万物市场！`);
  };

  const handleCreatePost = () => {
    if (!postTitle.trim() || !postBody.trim()) return;
    forum.createPost({
      title: postTitle.trim(),
      category: postCategory,
      authorName: '本地创作者',
      body: postBody.trim(),
      attachedUids: [project.work.uid],
    });
    // 社区贡献赚取免费点数（§11.2：不花钱也能拿算力）
    commerce.grantFreePoints('local-author', 30, '社区分享/评审贡献奖励', `post-reward-${Date.now()}`);
    setPostTitle('');
    setPostBody('');
    bumpRev();
    Toast.success('发帖成功！社区贡献奖励 +30 免费算力点数已到账');
  };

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
        {/* TAB 1: Mod/DLC Mounting System & P7 Art Slot Gate */}
        <TabPane tab={<span><Package size={14} style={{ verticalAlign: -2, marginRight: 5 }} />创意工坊 & 五维 DLC 挂载 (P7)</span>} itemKey="workshop">
          <div style={{ display: 'grid', gap: 14, marginTop: 12 }}>
            <PaperCard tilt={false} accent="jade" padding={14}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>五维 DLC 矩阵与美术占位槽位停止门禁（P7）</div>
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
                              <img
                                src={slot.mountedUrl || slot.placeholderSvg}
                                alt={slot.slotId}
                              />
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

            {/* Test custom art drop-in onto placeholder slot */}
            <PaperCard tilt={false} padding={14}>
              <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
                P7 美术资产热替换验证（填入任意图片 URL/DataURI 挂载到主角立绘槽位，证明程序与美术彻底解耦）：
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <Input
                  size="small"
                  value={customSlotUrl}
                  onChange={setCustomSlotUrl}
                  placeholder="输入自定义 PNG/WebP/SVG URL 进行槽位实装测试…"
                />
                <Button
                  size="small"
                  type="primary"
                  onClick={() => {
                    if (!customSlotUrl.trim()) return;
                    mountSystem.mountArtAsset('pack-female-modern-orthodox-premium', 'slot-avatar-protagonist', customSlotUrl.trim());
                    bumpRev();
                    Toast.success('自定义美术资源已热挂载到 slot-avatar-protagonist！');
                  }}
                >
                  挂载到主角槽位
                </Button>
              </div>
            </PaperCard>
          </div>
        </TabPane>

        {/* TAB 2: Commerce 5-Center & Points Economy */}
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
                <div className="ip-mono" style={{ fontSize: 12, display: 'grid', gap: 4 }}>
                  <div>账本平衡：{recon.balanced ? '✓ BALANCED' : '✗ MISMATCH'}</div>
                  <div>累计订单：{recon.ordersCount} 笔 · 总额 ¥{recon.totalGrossCny}</div>
                  <div>创作者法币分成(85%)：¥{recon.totalCreatorShareCny}</div>
                  <div>平台技术费(15%)：¥{recon.totalPlatformFeeCny}</div>
                  <div>支付通道：Mock ✓ · 支付宝优先 ✓ · 微信/抖音预留接口 ✓</div>
                </div>
              </PaperCard>
            </div>
          </div>
        </TabPane>

        {/* TAB 3: UID Marketplace */}
        <TabPane tab={<span><ShoppingBag size={14} style={{ verticalAlign: -2, marginRight: 5 }} />万物 UID 市场</span>} itemKey="market">
          <div style={{ display: 'grid', gap: 14, marginTop: 12 }}>
            <PaperCard tilt={false} padding={14}>
              <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8 }}>一键上架当前作品 UID（一切有 UID 的资产皆可交易，附带 AI 披露字段）</div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <Input size="small" style={{ flex: 1, minWidth: 200 }} value={listingTitle} onChange={setListingTitle} />
                <Input size="small" type="number" style={{ width: 120 }} prefix="点数" value={String(listingPoints)} onChange={(v) => setListingPoints(Number(v))} />
                <Button size="small" type="primary" theme="solid" onClick={handlePublishCurrentWorkUid}>
                  上架 {project.work.uid}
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
                  <Button
                    block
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
                    {item.pricePoints} 点数获取授权
                  </Button>
                </PaperCard>
              ))}
            </div>
          </div>
        </TabPane>

        {/* TAB 4: Community Forum + Compliant Funnel */}
        <TabPane tab={<span><MessageSquare size={14} style={{ verticalAlign: -2, marginRight: 5 }} />社区讨论区 & 合规漏斗</span>} itemKey="community">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16, marginTop: 12 }}>
            <div style={{ display: 'grid', gap: 12 }}>
              {forum.listPosts().map((post) => (
                <PaperCard key={post.uid} tilt={false} accent={post.isOfficialCurated ? 'brass' : 'none'} padding={16}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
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
                    <div style={{ marginTop: 8, display: 'flex', gap: 6 }}>
                      {post.attachedUids.map((u) => <UidChip key={u} uid={u} onJump={jumpToUid} compact />)}
                    </div>
                  )}
                  {post.replies.length > 0 && (
                    <div style={{ marginTop: 10, paddingTop: 8, borderTop: '1px dashed var(--ip-border-subtle)', fontSize: 12 }}>
                      {post.replies.map((r) => (
                        <div key={r.id} style={{ color: 'var(--ip-text-secondary)' }}>
                          <b>{r.authorName}</b>：{r.body}
                        </div>
                      ))}
                    </div>
                  )}
                </PaperCard>
              ))}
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
                  <Input size="small" placeholder="讨论标题" value={postTitle} onChange={setPostTitle} />
                  <TextArea placeholder="分享你的设定思路、过程档案或试玩包体验…" value={postBody} onChange={setPostBody} autosize={{ minRows: 3, maxRows: 6 }} />
                  <Button type="primary" theme="solid" size="small" onClick={handleCreatePost}>
                    发布到讨论区（附当前作品 UID）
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
    </div>
  );
};
