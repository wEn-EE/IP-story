import type { ForumPost, FunnelEvent, UID } from '@ip-hua/contracts';
import { createUid } from '@ip-hua/core';

/**
 * 社区讨论区适配器（Apache Answer REST/MCP 契约兼容 + 本地可交互 Mock 社区）
 * 社区气质：既有社区能量，又有官方策展导向，拒绝腾讯式噪音弹窗（§6.1 / §18）
 */
export class CommunityForumAdapter {
  private posts: ForumPost[] = [];
  private funnelEvents: FunnelEvent[] = [];

  constructor() {
    this.seedInitialPosts();
  }

  private seedInitialPosts(): void {
    const now = new Date().toISOString();
    this.posts = [
      {
        uid: createUid('post', 'official-curation-01'),
        title: '【官方策展】“挑选即创作”：如何用平行 3 稿 + 过程档案打造精品现代悬疑？',
        category: 'official-guide',
        authorId: 'official-curator',
        authorName: '世界树策展编辑部',
        isOfficialCurated: true,
        body: '不要让 AI 一锤定音。把人物状态机的愤怒/谨慎调到你想要的档位，一次性拉出 3 稿不同切入点的候选，挑出最有呼吸感的一段再亲手改三句——你的挑选路径与 diff 都会自动落入过程档案，既能复盘也能当作品展分享给读者。',
        attachedUids: [],
        upvotes: 142,
        replies: [
          {
            id: 'r1',
            authorName: '苏叶（女频作者）',
            body: '实测把沈知微的谨慎拉到 17 再跑 3 稿，出来的台词留白感比直接让大模型瞎写强太多了！',
            createdAt: now,
          },
        ],
        createdAt: now,
      },
      {
        uid: createUid('post', 'community-antitrope-02'),
        title: '【创作讨论】男频反套路讨论：开局把系统典当给反派后，怎么用双时序埋暗线？',
        category: 'worldbuilding',
        authorId: 'creator-linmo',
        authorName: '林墨',
        isOfficialCurated: false,
        body: '分享一个省 token 打法：先把主轴时序和叙事时序排好，用程序性校验器把断链和死胡同扫干净，真正动笔写高潮对峙才开 LLM 润色，一万字成本不到三毛钱。',
        attachedUids: [],
        upvotes: 89,
        replies: [],
        createdAt: now,
      },
      {
        uid: createUid('post', 'process-exhibit-03'),
        title: '【过程展】《纸上迷城》第一幕我是怎么从 3 稿里缝合出最终定稿的',
        category: 'process-exhibit',
        authorId: 'creator-zhiwei',
        authorName: '青瓷修复师',
        isOfficialCurated: true,
        body: '读者总好奇悬疑反转是怎么想出来的。把过程档案发到讨论区后，好几个读者在评论区反向安利了我的单文件试玩包！参与优质评审还能领免费算力点数。',
        attachedUids: [],
        upvotes: 67,
        replies: [],
        createdAt: now,
      },
    ];
  }

  listPosts(category?: ForumPost['category']): ForumPost[] {
    return this.posts
      .filter((p) => !category || p.category === category)
      .map((p) => structuredClone(p));
  }

  createPost(input: {
    title: string;
    category: ForumPost['category'];
    authorName: string;
    body: string;
    attachedUids?: UID[];
  }): ForumPost {
    const post: ForumPost = {
      uid: createUid('post'),
      title: input.title,
      category: input.category,
      authorId: 'local-author',
      authorName: input.authorName,
      isOfficialCurated: false,
      body: input.body,
      attachedUids: input.attachedUids ?? [],
      upvotes: 1,
      replies: [],
      createdAt: new Date().toISOString(),
    };
    this.posts.unshift(post);
    return structuredClone(post);
  }

  replyPost(postUid: UID, authorName: string, body: string): ForumPost | null {
    const post = this.posts.find((p) => p.uid === postUid);
    if (!post) return null;
    post.replies.push({
      id: `reply_${post.replies.length + 1}`,
      authorName,
      body,
      createdAt: new Date().toISOString(),
    });
    return structuredClone(post);
  }

  upvotePost(postUid: UID): number {
    const post = this.posts.find((p) => p.uid === postUid);
    if (!post) return 0;
    post.upvotes += 1;
    return post.upvotes;
  }

  /** 合规漏斗埋点（Umami 兼容格式，D59：仅站内闭环小程序+企业号留资，严禁站外导流） */
  trackFunnelEvent(event: Omit<FunnelEvent, 'timestamp'>): FunnelEvent {
    const full: FunnelEvent = {
      ...event,
      timestamp: new Date().toISOString(),
    };
    this.funnelEvents.push(full);
    return full;
  }

  listFunnelEvents(): FunnelEvent[] {
    return this.funnelEvents.map((e) => structuredClone(e));
  }
}
