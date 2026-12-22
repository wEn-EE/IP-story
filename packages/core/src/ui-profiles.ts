import type { SceneProfileId, UiProfile } from '@ip-hua/contracts';

/**
 * D73 / §6: 创作场景 UI Profile 分级制配置表
 * 核心原则：写剧本杀的不出番茄网文政策；写酒馆卡的聚焦人设+世界书+对话；写影视剧本的直达 ScreenplayIR！
 */
export const BUILTIN_UI_PROFILES: Record<SceneProfileId, UiProfile> = {
  all: {
    id: 'all',
    name: '全能世界树工作室',
    badge: '全模块',
    description: '完整展示枝干创作、历史台账、八场景试玩、AI 人才市场与工坊社区全部模块。',
    defaultTab: 'tree',
    defaultFormat: 'interactive-choices',
    allowedPolicyPlatformIds: [], // empty => show all
    featuredTabs: ['tree', 'narrative', 'persona', 'world', 'map', 'player-export'],
    hiddenTabs: [],
    recommendedAssistantRoles: ['style-polisher', 'narrative-director', 'extractor', 'critic'],
    animTier: 'lite',
    density: 'standard',
  },
  'interactive-script': {
    id: 'interactive-script',
    name: '互动剧本 / 影游',
    badge: '互动剧',
    description: '聚焦分支叙事树、实体快照链、四引擎平行 N 稿与单文件互动剧场试玩。',
    defaultTab: 'narrative',
    defaultFormat: 'interactive-choices',
    allowedPolicyPlatformIds: ['interactive-film', 'steam', 'douyin-mini'],
    featuredTabs: ['narrative', 'persona', 'player-export', 'history-ledger'],
    hiddenTabs: [],
    recommendedAssistantRoles: ['narrative-director', 'style-polisher'],
    animTier: 'lite',
    density: 'standard',
  },
  novel: {
    id: 'novel',
    name: '长篇小说 / 网文',
    badge: '长文',
    description: '聚焦章回拆书、世界书、大纲年表、去 AI 味文笔引擎与网文渠道导出。',
    defaultTab: 'narrative',
    defaultFormat: 'prose',
    allowedPolicyPlatformIds: ['qidian', 'fanqie', 'jinjiang'],
    featuredTabs: ['narrative', 'world', 'relation-timeline', 'persona'],
    hiddenTabs: [],
    recommendedAssistantRoles: ['style-polisher', 'critic', 'extractor'],
    animTier: 'lite',
    density: 'spacious',
  },
  'murder-mystery': {
    id: 'murder-mystery',
    name: '剧本杀 / 推理盒装',
    badge: '剧本杀',
    description: '聚焦人物秘密与知识边界、三条时间线、可解性求解器与单人/多人剧本杀房间（绝不显示网文政策）。',
    defaultTab: 'persona',
    defaultFormat: 'murder-mystery',
    allowedPolicyPlatformIds: ['jubensha'],
    featuredTabs: ['persona', 'relation-timeline', 'narrative', 'player-export'],
    hiddenTabs: [],
    recommendedAssistantRoles: ['narrative-director', 'critic'],
    animTier: 'lite',
    density: 'compact',
  },
  'tavern-card': {
    id: 'tavern-card',
    name: '酒馆 AI 角色卡',
    badge: '酒馆卡',
    description: '聚焦人物大卡活化七机制（语言指纹/知识边界/独白）、酒馆世界书互通与自由群聊沙箱。',
    defaultTab: 'persona',
    defaultFormat: 'tavern-dialogue',
    allowedPolicyPlatformIds: ['tavern'],
    featuredTabs: ['persona', 'world', 'player-export', 'assistants'],
    hiddenTabs: ['map'],
    recommendedAssistantRoles: ['style-polisher', 'extractor'],
    animTier: 'full',
    density: 'standard',
  },
  'visual-novel': {
    id: 'visual-novel',
    name: '文游 / 乙游演出',
    badge: '文游',
    description: '聚焦大卡立绘槽、情绪数值化状态机、条件分支锁与结局/成就图鉴收集。',
    defaultTab: 'persona',
    defaultFormat: 'interactive-choices',
    allowedPolicyPlatformIds: ['vn-game', 'steam', 'douyin-mini'],
    featuredTabs: ['persona', 'narrative', 'player-export', 'ecosystem'],
    hiddenTabs: [],
    recommendedAssistantRoles: ['style-polisher', 'narrative-director'],
    animTier: 'full',
    density: 'standard',
  },
  screenplay: {
    id: 'screenplay',
    name: '影视标准剧本',
    badge: '编剧',
    description: '聚焦 ScreenplayIR 标准剧本编排、自然语言→剧本改编与 Fountain / FDX 双向导出。',
    defaultTab: 'narrative',
    defaultFormat: 'screenplay',
    allowedPolicyPlatformIds: ['screenplay-ip', 'interactive-film'],
    featuredTabs: ['narrative', 'persona', 'relation-timeline', 'player-export'],
    hiddenTabs: [],
    recommendedAssistantRoles: ['narrative-director', 'style-polisher'],
    animTier: 'off',
    density: 'compact',
  },
};

export function listUiProfiles(): UiProfile[] {
  return Object.values(BUILTIN_UI_PROFILES);
}

export function getUiProfile(id: SceneProfileId): UiProfile {
  return BUILTIN_UI_PROFILES[id] ?? BUILTIN_UI_PROFILES.all;
}

/** 按当前创作场景过滤下游政策提示单（D73：写剧本杀的永不看到番茄/起点政策！） */
export function filterPoliciesForProfile<T extends { platformId: string; platformName?: string }>(
  advisories: T[],
  profile: UiProfile,
): T[] {
  if (!profile.allowedPolicyPlatformIds.length) return advisories;
  const filtered = advisories.filter((a) =>
    profile.allowedPolicyPlatformIds.some(
      (allowed) =>
        a.platformId.toLowerCase().includes(allowed.toLowerCase()) ||
        (a.platformName ?? '').toLowerCase().includes(allowed.toLowerCase()),
    ),
  );
  // Fallback if platform IDs in adapter use different slugs (match by semantic keywords)
  if (filtered.length > 0) return filtered;

  const kwByProfile: Record<SceneProfileId, RegExp> = {
    all: /.*/,
    'interactive-script': /互动|影游|Steam|抖音|短剧/i,
    novel: /起点|番茄|晋江|网文|小说/i,
    'murder-mystery': /剧本杀|推理|桌游|百变/i,
    'tavern-card': /酒馆|SillyTavern|角色卡/i,
    'visual-novel': /文游|乙游|橙光|易次元|Steam|互动/i,
    screenplay: /编剧|影视|剧本|IP/i,
  };
  const re = kwByProfile[profile.id];
  return advisories.filter((a) => re.test(`${a.platformId} ${a.platformName ?? ''}`));
}
