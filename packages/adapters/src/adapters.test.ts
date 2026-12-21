import { describe, expect, it } from 'vitest';
import { createUid, plantWorldTree, TokenMeter } from '@ip-hua/core';
import {
  AiGatewayAdapter,
  autoLayoutNarrativeGraph,
  buildShareCardSvg,
  buildStandalonePlayerHtml,
  CommunityForumAdapter,
  DOWNSTREAM_POLICY_ADVISORIES,
  encodePersonaToTavernPng,
  exportAuthorPackageZip,
  exportLorebookToTavernJson,
  exportNarrativeToFountain,
  generateProceduralMap,
  IdbStorageAdapter,
  importAuthorPackageZip,
  importAzgaarJsonToMapDocument,
  importFountainToNarrativeGraph,
  importTavernJsonToLorebook,
  InkNarrativeRuntime,
  MultiFacetSearchAdapter,
  parseTavernPngCharaChunk,
  sanitizeHtml,
} from './index.js';

describe('@ip-hua/adapters seam verification & benchmarks', () => {
  it('supports pinyin/full-text search AND queries 10,000 entries in <100ms', () => {
    const project = plantWorldTree({ templateId: 'tpl-female-modern-orthodox' });
    const search = new MultiFacetSearchAdapter();
    search.indexProject(project);

    // Pinyin initial match: "szw" -> "沈知微"
    const pyHits = search.search('szw');
    expect(pyHits.some((h) => h.title === '沈知微')).toBe(true);

    // Full-text + canon filter
    const dreamHits = search.search('火场', { canonLevel: 'dream' });
    expect(dreamHits.length).toBeGreaterThanOrEqual(1);

    // Benchmark 10,000 entries (<100ms per query, §6.1 acceptance)
    const bench = new MultiFacetSearchAdapter();
    const docs = Array.from({ length: 10000 }, (_, i) => ({
      uid: createUid('lore', `bench-${i}`),
      type: 'lore' as const,
      title: i === 5432 ? '临江梅雨火漆密信档案' : `架空世界词条编号_${i}`,
      body: i === 5432 ? '记录九年前旧书楼失火与码头红契的关键物证' : `这是第 ${i} 条用于性能压测的世界书设定内容。`,
      tags: i % 2 === 0 ? '世界书 正史' : '人物 支线',
      canonLevel: 'canonical' as const,
    }));
    bench.addDocuments(docs, true);

    const t0 = performance.now();
    const res = bench.search('火漆密信');
    const elapsedMs = performance.now() - t0;
    expect(res.length).toBeGreaterThanOrEqual(1);
    expect(res[0].title).toContain('火漆密信');
    expect(elapsedMs).toBeLessThan(100);
  });

  it('round-trips Author ZIP package and IdbStorageAdapter fallback cleanly', async () => {
    const project = plantWorldTree({ templateId: 'tpl-female-modern-orthodox' });
    const storage = new IdbStorageAdapter();
    await storage.saveProject(project);
    const loaded = await storage.loadProject(project.work.uid);
    expect(loaded?.work.title).toBe(project.work.title);

    const zipBytes = await exportAuthorPackageZip(project);
    const restored = await importAuthorPackageZip(zipBytes);
    expect(restored.project.work.uid).toBe(project.work.uid);
    expect(restored.project.personas).toHaveLength(project.personas.length);
  });

  it('generates procedural world map with deep geography in <10s, imports Azgaar JSON, and runs elkjs layout', async () => {
    const project = plantWorldTree({ templateId: 'tpl-female-modern-orthodox' });
    const t0 = performance.now();
    const map = generateProceduralMap({ workUid: project.work.uid, seed: 2026, depthMode: 'deep' });
    expect(performance.now() - t0).toBeLessThan(1000);
    expect(map.regions.length).toBeGreaterThanOrEqual(3);
    expect(map.regions[0].monsoonPattern.length).toBeGreaterThan(0);
    expect(map.pois.length).toBeGreaterThanOrEqual(4);

    const azgaarSample = JSON.stringify({
      info: { mapName: 'Azgaar Test Realm', seed: '991', width: 1200, height: 800 },
      pack: {
        states: [{ i: 1, name: '北境王国', color: '#aabbcc', pole: [300, 200] }],
        burgs: [{ i: 1, name: '白霜港', x: 320, y: 210, population: 42, port: 1 }],
      },
    });
    const importedMap = importAzgaarJsonToMapDocument(project.work.uid, azgaarSample);
    expect(importedMap.title).toBe('Azgaar Test Realm');
    expect(importedMap.pois[0].name).toBe('白霜港');

    const laidOut = await autoLayoutNarrativeGraph(project.narrativeGraph);
    expect(laidOut.nodes).toHaveLength(project.narrativeGraph.nodes.length);
  });

  it('executes NarrativeGraph on inkjs runtime and round-trips Fountain screenplay format', () => {
    const project = plantWorldTree({ templateId: 'tpl-female-modern-orthodox' });
    const runtime = new InkNarrativeRuntime(project.narrativeGraph);
    const step1 = runtime.step();
    expect(step1.text).toContain('第九封信');
    expect(step1.choices.length).toBeGreaterThanOrEqual(2);

    const step2 = runtime.choose(0);
    expect(step2.text).toContain('会客厅');
    const step3 = runtime.choose(0);
    expect(step3.text).toContain('快照');

    const fountain = exportNarrativeToFountain(project.work.title, project.narrativeGraph);
    expect(fountain).toContain('INT.');
    const reimported = importFountainToNarrativeGraph(project.work.uid, fountain);
    expect(reimported.nodes.length).toBe(project.narrativeGraph.nodes.length);
  });

  it('round-trips SillyTavern Lorebook JSON and PNG Character Card cleanly', () => {
    const project = plantWorldTree({ templateId: 'tpl-female-modern-orthodox' });
    const tavernLore = exportLorebookToTavernJson(project.work.title, project.loreEntries);
    const roundTripped = importTavernJsonToLorebook(project.work.uid, JSON.stringify(tavernLore));
    expect(roundTripped).toHaveLength(project.loreEntries.length);
    expect(roundTripped[0].title).toBe(project.loreEntries[0].title);
    expect(roundTripped[0].keys).toEqual(project.loreEntries[0].keys);
    expect(roundTripped[0].content).toBe(project.loreEntries[0].content);

    const pngBytes = encodePersonaToTavernPng(project.personas[0]);
    const decodedCard = parseTavernPngCharaChunk(pngBytes);
    expect(decodedCard?.data.name).toBe('沈知微');
  });

  it('exports self-contained single-file HTML player with AI disclosure & play:// sandbox + SVG share card', async () => {
    const project = plantWorldTree({ templateId: 'tpl-female-modern-orthodox' });
    const html = buildStandalonePlayerHtml(project);
    expect(html).toContain('play://');
    expect(html).toContain('AI 生成与合规公示位');
    expect(html).toContain(project.work.uid);
    expect(html).not.toContain('https://cdn');

    const svg = buildShareCardSvg(project);
    expect(svg).toContain('<svg');
    expect(svg).toContain('纸上迷城');

    // AI gateway budget fuse + downstream advisory + sanitize + forum funnel
    const meter = new TokenMeter({ softLimitCny: 0.001, warnLimitCny: 0.002, hardFuseCny: 0.003 });
    meter.recordUsage({
      work: project.work.uid,
      actor: 'test',
      purpose: 'fuse-test',
      module: 'narrative',
      model: 'kimi-k3.1-pro',
      tokensIn: 500,
      tokensOut: 500,
    });
    const gw = new AiGatewayAdapter({}, { tokenMeter: meter, workUid: project.work.uid });
    expect(gw.selectModelForTask('chinese-creative').blockedByBudget).toBe(true);
    expect(DOWNSTREAM_POLICY_ADVISORIES.length).toBeGreaterThanOrEqual(5);
    expect(sanitizeHtml('<p>safe</p><script>alert(1)</script>')).not.toContain('<script>');

    const forum = new CommunityForumAdapter();
    expect(forum.listPosts().length).toBeGreaterThanOrEqual(3);
    const ev = forum.trackFunnelEvent({ eventName: 'player_exported', channel: 'web-demo', workUid: project.work.uid, properties: {} });
    expect(ev.eventName).toBe('player_exported');
  });
});
