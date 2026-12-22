import { describe, expect, it } from 'vitest';
import {
  JOURNEY_TO_THE_WEST_SAMPLE,
  createUid,
  decomposeNovelToWorldTree,
  validateNarrativeAndTimeline,
} from './index.js';

describe('Long-form Chinese Novel Decomposer (《西游记》 real-world regression)', () => {
  it('decomposes single-newline 5-chapter 《西游记》 into chapter hierarchy, scene beats, What-If branches, personas, POIs, lore, relations & timeline', () => {
    const workUid = createUid('work');
    const result = decomposeNovelToWorldTree({
      workUid,
      rawText: JOURNEY_TO_THE_WEST_SAMPLE,
      generateWhatIfBranches: true,
      maxSceneChars: 240,
    });

    // 1. All 5 classical chapters recognized cleanly
    expect(result.chapters).toHaveLength(5);
    expect(result.chapters.map((c) => c.chapterTag)).toEqual(['第一回', '第二回', '第三回', '第四回', '第五回']);

    // 2. Real branching narrative tree (not a single collapsed blob and not purely flat linear!)
    expect(result.narrativeGraph.nodes.length).toBeGreaterThanOrEqual(10);
    expect(result.stats.whatIfBranchesCount).toBeGreaterThanOrEqual(3);
    expect(result.narrativeGraph.edges.length).toBeGreaterThanOrEqual(result.narrativeGraph.nodes.length - 1);
    expect(result.narrativeGraph.entryNodeUid).toBe(result.narrativeGraph.nodes[0].uid);

    // 3. Zero dangling edges
    const diags = validateNarrativeAndTimeline(result.narrativeGraph, result.timeline);
    expect(diags.filter((d) => d.code === 'DANGLING_EDGE')).toHaveLength(0);

    // 4. Key Journey to the West characters extracted (ZERO stopword/verb garbage!)
    const names = result.personas.map((p) => p.deep.identity.name);
    expect(names.some((n) => n.includes('孙悟空'))).toBe(true);
    expect(names.some((n) => n.includes('东海龙王') || n.includes('太白金星') || n.includes('玉皇大帝') || n.includes('须菩提祖师'))).toBe(true);
    expect(names.some((n) => /不如降|顿时怒|挥棒|金箍棒|献计/.test(n))).toBe(false);

    // 5. Key locations extracted cleanly & bound to narrative nodes
    const poiNames = result.pois.map((p) => p.name);
    expect(poiNames).toContain('花果山');
    expect(poiNames).toContain('水帘洞');
    expect(poiNames.some((n) => /离开|跃入|滨花果山山|众猴在/.test(n))).toBe(false);
    expect(result.bindings.length).toBeGreaterThan(0);

    // 6. Signature artifacts/abilities extracted cleanly to Worldbook Lore
    const loreTitles = result.loreEntries.map((l) => l.title);
    expect(loreTitles.some((t) => t === '如意金箍棒' || t === '定海神针铁' || t === '筋斗云' || t === '七十二变')).toBe(true);
    expect(loreTitles.some((t) => /遂掣出|孙悟空驾|令其看管/.test(t))).toBe(false);

    // 7. Co-occurrence relations & timeline generated
    expect(result.timeline).toHaveLength(5);
  });

  it('splits single-newline text WITHOUT chapter headings or blank lines into multiple beats cleanly', () => {
    const workUid = createUid('work');
    const denseText = [
      '孙悟空在花果山操练群猴，忽听水帘洞外狂风大作，混世魔王带兵闯山。',
      '悟空纵身跃出，喝道：“何方妖怪，敢来撒野！”两人战了三十回合。',
      '次日悟空自思无称手兵器，驾筋斗云直奔东海龙宫向龙王借宝。',
      '东海龙王捧出大捍刀，悟空嫌轻，直指海中发光的定海神针如意金箍棒。',
    ].join('\n');

    const res = decomposeNovelToWorldTree({
      workUid,
      rawText: denseText,
      maxSceneChars: 75,
      generateWhatIfBranches: true,
    });

    expect(res.narrativeGraph.nodes.length).toBeGreaterThanOrEqual(3);
    expect(res.narrativeGraph.edges.length).toBeGreaterThanOrEqual(2);
  });
});
