import MiniSearch from 'minisearch';
import { pinyin } from 'pinyin-pro';
import type { CanonLevel, UID } from '@ip-hua/contracts';
import { segmentChineseText, type ProjectWorkspaceData } from '@ip-hua/core';

export interface SearchDocument {
  id: string;
  uid: UID;
  type: 'persona' | 'lore' | 'faction' | 'poi' | 'node' | 'timeline' | 'relation';
  title: string;
  body: string;
  tags: string;
  canonLevel: CanonLevel | 'canonical';
  pinyinFull: string;
  pinyinFirst: string;
}

export interface SearchFilter {
  type?: SearchDocument['type'];
  tag?: string;
  canonLevel?: CanonLevel;
  limit?: number;
}

export interface SearchHit {
  uid: UID;
  type: SearchDocument['type'];
  title: string;
  snippet: string;
  tags: string[];
  canonLevel: string;
  score: number;
}

/**
 * 多线头多途径检索引擎（§6.1 / D55）：
 * - MiniSearch 全文倒排 + 浏览器/Node 原生 Intl.Segmenter 中文分词
 * - pinyin-pro 拼音全拼与首字母检索（如搜 "szw" 命中 "沈知微"）
 * - 支持按类型、标签、canon 层级、UID 精准检索，1 万词条 <100ms
 */
export class MultiFacetSearchAdapter {
  private miniSearch: MiniSearch<SearchDocument>;
  private docs = new Map<string, SearchDocument>();

  constructor() {
    this.miniSearch = new MiniSearch<SearchDocument>({
      fields: ['title', 'body', 'tags', 'uid', 'pinyinFull', 'pinyinFirst'],
      storeFields: ['uid', 'type', 'title', 'body', 'tags', 'canonLevel'],
      tokenize: (text) => {
        const lower = text.toLowerCase();
        const segs = segmentChineseText(lower);
        // Also emit CJK 2-grams for substring recall without bloating index
        const extra: string[] = [];
        for (const s of segs) {
          if (s.length > 2 && /[\u4e00-\u9fa5]/.test(s)) {
            for (let i = 0; i < s.length - 1; i++) {
              extra.push(s.slice(i, i + 2));
            }
          }
        }
        return Array.from(new Set([...segs, ...extra]));
      },
      searchOptions: {
        boost: { title: 4, uid: 5, tags: 3, pinyinFirst: 2.5, pinyinFull: 2 },
        prefix: true,
        fuzzy: 0.2,
      },
    });
  }

  addDocuments(items: Array<Omit<SearchDocument, 'id' | 'pinyinFull' | 'pinyinFirst'>>, skipPinyin = false): void {
    const prepared: SearchDocument[] = items.map((item) => {
      const pyFull = skipPinyin ? '' : pinyin(item.title, { toneType: 'none', type: 'array' }).join('');
      const pyFirst = skipPinyin ? '' : pinyin(item.title, { pattern: 'first', toneType: 'none', type: 'array' }).join('');
      const doc: SearchDocument = {
        ...item,
        id: item.uid,
        pinyinFull: pyFull.toLowerCase(),
        pinyinFirst: pyFirst.toLowerCase(),
      };
      this.docs.set(doc.id, doc);
      return doc;
    });
    this.miniSearch.addAll(prepared);
  }

  indexProject(project: ProjectWorkspaceData): void {
    this.clear();
    const batch: Array<Omit<SearchDocument, 'id' | 'pinyinFull' | 'pinyinFirst'>> = [];

    for (const p of project.personas) {
      batch.push({
        uid: p.uid,
        type: 'persona',
        title: p.deep.identity.name,
        body: [
          p.deep.identity.occupation,
          p.deep.temperamentBase,
          p.deep.trauma,
          p.deep.motivation,
          p.expressive.freeformBio,
          p.expressive.mbti ?? '',
          p.expressive.zodiac ?? '',
          p.expressive.tarot ?? '',
        ].join(' '),
        tags: [...p.tags, ...p.expressive.archetypeTags].join(' '),
        canonLevel: 'canonical',
      });
    }

    for (const l of project.loreEntries) {
      batch.push({
        uid: l.uid,
        type: 'lore',
        title: l.title,
        body: `${l.content} ${l.keys.join(' ')}`,
        tags: [l.category, ...l.keys].join(' '),
        canonLevel: l.canonLevel,
      });
    }

    for (const f of project.factions) {
      batch.push({
        uid: f.uid,
        type: 'faction',
        title: f.name,
        body: `${f.summary} ${f.regimeType} ${f.economicBase} ${f.fiscalSystem}`,
        tags: '势力 政治经济学',
        canonLevel: 'canonical',
      });
    }

    for (const poi of project.mapDoc.pois) {
      batch.push({
        uid: poi.uid,
        type: 'poi',
        title: poi.name,
        body: `${poi.description} ${poi.architectureStyle ?? ''}`,
        tags: `地图 ${poi.kind}`,
        canonLevel: 'canonical',
      });
    }

    for (const n of project.narrativeGraph.nodes) {
      batch.push({
        uid: n.uid,
        type: 'node',
        title: n.title,
        body: `${n.summary} ${n.body} ${n.storyTimeLabel}`,
        tags: [n.kind, n.format, ...n.tags].join(' '),
        canonLevel: n.canonLevel,
      });
    }

    for (const t of project.timeline) {
      batch.push({
        uid: t.uid,
        type: 'timeline',
        title: t.title,
        body: `${t.description} ${t.storyTime}`,
        tags: '年表 时序',
        canonLevel: t.canonLevel,
      });
    }

    this.addDocuments(batch);
  }

  search(query: string, filter?: SearchFilter): SearchHit[] {
    const q = query.trim();
    const limit = filter?.limit ?? 30;

    if (!q) {
      return Array.from(this.docs.values())
        .filter((d) => this.matchesFilter(d, filter))
        .slice(0, limit)
        .map((d) => ({
          uid: d.uid,
          type: d.type,
          title: d.title,
          snippet: d.body.slice(0, 90),
          tags: d.tags.split(/\s+/).filter(Boolean),
          canonLevel: d.canonLevel,
          score: 1,
        }));
    }

    // Direct exact UID shortcut
    const direct = this.docs.get(q);
    if (direct && this.matchesFilter(direct, filter)) {
      return [
        {
          uid: direct.uid,
          type: direct.type,
          title: direct.title,
          snippet: direct.body.slice(0, 90),
          tags: direct.tags.split(/\s+/).filter(Boolean),
          canonLevel: direct.canonLevel,
          score: 100,
        },
      ];
    }

    const raw = this.miniSearch.search(q, {
      filter: (res) => {
        const doc = this.docs.get(res.id);
        return doc ? this.matchesFilter(doc, filter) : false;
      },
    });

    return raw.slice(0, limit).map((r) => {
      const doc = this.docs.get(r.id)!;
      return {
        uid: doc.uid,
        type: doc.type,
        title: doc.title,
        snippet: doc.body.slice(0, 100),
        tags: doc.tags.split(/\s+/).filter(Boolean),
        canonLevel: doc.canonLevel,
        score: Number(r.score.toFixed(2)),
      };
    });
  }

  private matchesFilter(doc: SearchDocument, filter?: SearchFilter): boolean {
    if (!filter) return true;
    if (filter.type && doc.type !== filter.type) return false;
    if (filter.canonLevel && doc.canonLevel !== filter.canonLevel) return false;
    if (filter.tag && !doc.tags.toLowerCase().includes(filter.tag.toLowerCase())) return false;
    return true;
  }

  clear(): void {
    this.miniSearch.removeAll();
    this.docs.clear();
  }

  get size(): number {
    return this.docs.size;
  }
}
