import DOMPurify from 'dompurify';

export interface DownstreamPolicyAdvisory {
  platformId:
    | 'qidian'
    | 'fanqie'
    | 'steam'
    | 'patreon'
    | 'tavern'
    | 'jubensha'
    | 'vn-game'
    | 'screenplay-ip'
    | 'douyin-mini';
  platformName: string;
  policySummary: string;
  creatorSplit: string;
  exportAdvice: string;
  lastVerified: string;
}

/**
 * 下游平台政策提示单（D63 / §10.3）：
 * 仅在导出环节提示，绝不倒灌创作层限制创作者！
 */
export const DOWNSTREAM_POLICY_ADVISORIES: DownstreamPolicyAdvisory[] = [
  {
    platformId: 'qidian',
    platformName: '起点中文网',
    policySummary: '对 AI 参与正文实行严格限制（朱雀检测），辅助构思/大纲可，AI 代写正文存在下架/拒签风险。',
    creatorSplit: 'VIP 分成约 55%',
    exportAdvice: '若计划投递起点，建议切换“纯写模式”并导出创作过程档案留证；平台不替您限制创作，由您自行决定。',
    lastVerified: '2026-12-21',
  },
  {
    platformId: 'fanqie',
    platformName: '番茄小说',
    policySummary: '要求人工创作实质占比 ≥ 70%，重视原创表达与人工修订轨迹。',
    creatorSplit: '广告分成约 55%，打赏约 70%',
    exportAdvice: '导出时可参考过程档案（ProcessArchive）中人工修订占比与挑选路径记录，自行评估投稿。',
    lastVerified: '2026-12-21',
  },
  {
    platformId: 'steam',
    platformName: 'Steam（互动影游 / 视觉小说）',
    policySummary: '提交商店页须如实披露预生成/实时生成 AI 使用情况及安全保护措施。',
    creatorSplit: '70% 阶梯分成',
    exportAdvice: '单文件导出与市场商品页已内置 AI 披露字段模板，可直接复制填报 Steam 披露表。',
    lastVerified: '2026-12-21',
  },
  {
    platformId: 'patreon',
    platformName: 'Patreon（出海订阅）',
    policySummary: '允许 AI 辅助创作，但要求人类实质性编辑、清晰披露且版权清洁。',
    creatorSplit: '创作者 87%–90%',
    exportAdvice: '建议随发布包附带过程档案摘要与 AI 显式披露声明。',
    lastVerified: '2026-12-21',
  },
  {
    platformId: 'tavern',
    platformName: '酒馆生态（SillyTavern 等）',
    policySummary: '无平台内容审核，社区驱动；采用公开角色卡 PNG 与世界书 JSON 互通协议。',
    creatorSplit: '创作者直连 / 社区打赏',
    exportAdvice: '支持一键导出标准酒馆世界书 JSON 与 PNG 角色卡，回读无损。',
    lastVerified: '2026-12-21',
  },
  {
    platformId: 'jubensha',
    platformName: '剧本杀 / 线上推理发行',
    policySummary: '注重多角色信息均衡、时间线闭环与防剧透隔离，实体盒装与线上房间均要求可解性无硬伤。',
    creatorSplit: '发行分成 60%–85%',
    exportAdvice: '建议在导出前通过「可解性求解器」体检，并附带各角色私密线索与 DM 复盘手册。',
    lastVerified: '2026-12-22',
  },
  {
    platformId: 'vn-game',
    platformName: '文游 / 乙游（橙光 / 易次元等）',
    policySummary: '聚焦分支好感/数值阈值可达性、立绘与演出资源合规授权及多结局回放体验。',
    creatorSplit: '平台阶梯分成 50%–70%',
    exportAdvice: '可结合单文件离线 HTML 播放器试测全结局可达性与数值曲线，再导入目标引擎发布。',
    lastVerified: '2026-12-22',
  },
  {
    platformId: 'screenplay-ip',
    platformName: '影视编剧 / 互动短剧 IP',
    policySummary: '要求标准场号、内外景、对白与动作格式规范，并留存原创权属与修改过程记录。',
    creatorSplit: '版权买断 / 播放分账',
    exportAdvice: '直接通过 ScreenplayIR 导出标准 .fountain 与 Final Draft .fdx，并附带 ProcessArchive 过程档案作原创留证。',
    lastVerified: '2026-12-22',
  },
  {
    platformId: 'douyin-mini',
    platformName: '抖音小程序 / 站内闭环试玩',
    policySummary: '严格遵守站内闭环规范（禁止站外导流），支持短视频切片引流至小程序即时试玩与站内转化。',
    creatorSplit: '85/15 创作者分成轨',
    exportAdvice: '建议附带分享卡 SVG 与合规公示位备案字段，配合站内小程序试玩承接。',
    lastVerified: '2026-12-22',
  },
];

/** 安全 HTML 净化（Browser 使用 DOMPurify，Node 降级为标签剥离） */
export function sanitizeHtml(dirty: string): string {
  if (typeof window !== 'undefined' && typeof DOMPurify?.sanitize === 'function') {
    return DOMPurify.sanitize(dirty, { USE_PROFILES: { html: true } });
  }
  return dirty
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/\son\w+="[^"]*"/gi, '')
    .replace(/\son\w+='[^']*'/gi, '')
    .replace(/javascript:/gi, '');
}
