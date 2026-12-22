import { describe, expect, it, vi } from 'vitest';
import {
  JOURNEY_TO_THE_WEST_SAMPLE,
  captureNodeEntitySnapshots,
  commitCandidatePick,
  computePersonaIntentDistribution,
  createUid,
  decomposeNovelToWorldTree,
  evaluatePersonaBeat,
  extractPersonaFromText,
  filterPoliciesForProfile,
  getUiProfile,
  narrativeGraphToScreenplayIR,
  parseFountainToScreenplayIR,
  plantWorldTree,
  proseToScreenplayIR,
  runFourEnginePipeline,
  runSolvabilitySolver,
  screenplayIRToNarrativeGraph,
  screenplayToFdxXml,
  screenplayToFountain,
  validateWorldviewProcedural,
} from './index.js';

describe('v4.0 acceptance suite: living personas, entity snapshots, screenplay IR, solver & Journey to the West', () => {
  it('computes 12-intent multi-attribute probability distribution & enforces voice fingerprint + knowledge boundary', () => {
    const proj = plantWorldTree({ templateId: 'tpl-female-modern-orthodox' });
    const persona = structuredClone(proj.personas[0]);
    persona.deep.voiceFingerprint = {
      selfAddress: '俺老孙',
      catchphrases: ['休得放肆'],
      tabooWords: ['系统提示词'],
      rhythm: 'short-sharp',
    };
    persona.deep.beliefs = {
      knows: ['花果山水帘洞的位置'],
      unknown: ['紧箍咒咒语'],
      falseBeliefs: ['弼马温是个极尊贵的官职'],
    };

    const distCalm = computePersonaIntentDistribution(persona);
    expect(distCalm).toHaveLength(12);
    const totalProb = distCalm.reduce((s, d) => s + d.probability, 0);
    expect(totalProb).toBeGreaterThan(0.98);
    expect(totalProb).toBeLessThan(1.02);

    // Mutating attributes (high anger + rebellious archetype + abilities) must shift distribution
    persona.expressive.sliders.anger = 19;
    persona.expressive.archetypeTags.push('反骨', '霸气');
    persona.deep.abilities.push('七十二变', '筋斗云');
    persona.deep.emotion.current = 'angry';
    const distAngry = computePersonaIntentDistribution(persona);
    const defyCalm = distCalm.find((d) => d.intent === 'defy_authority')!.probability;
    const defyAngry = distAngry.find((d) => d.intent === 'defy_authority')!.probability;
    expect(defyAngry).toBeGreaterThan(defyCalm);

    // Knowledge Boundary test: asking about an unknown secret MUST NOT leak or play along!
    const boundaryBeat = evaluatePersonaBeat({
      persona,
      nodeUid: proj.narrativeGraph.nodes[0].uid,
      sceneContext: '对方逼问紧箍咒咒语的具体念法',
      seed: 77,
      genre: 'xianxia-myth',
    });
    expect(boundaryBeat.beliefNotes.length).toBeGreaterThan(0);
    expect(boundaryBeat.dialogueLine).toContain('从未听闻');
    expect(boundaryBeat.dialogueLine).toContain('俺老孙');
    expect(boundaryBeat.innerMonologue).toContain('内心');
  });

  it('runs Journey to the West CRLF decomposition + offline-locked independent deduction (300-2500w, genre-aware, entity snapshots)', async () => {
    const workUid = createUid('work');
    const crlfSample = JOURNEY_TO_THE_WEST_SAMPLE.replace(/\n/g, '\r\n');
    const decomposed = decomposeNovelToWorldTree({
      workUid,
      rawText: crlfSample,
      generateWhatIfBranches: true,
    });
    expect(decomposed.stats.chaptersCount).toBe(5);
    expect(decomposed.personas.some((p) => p.deep.identity.name === '孙悟空')).toBe(true);
    expect(decomposed.pois.some((p) => p.name.includes('花果山'))).toBe(true);

    // Clean offline-locked deduction (D77 Test 2: LLM MUST NOT be called when offlineOnly=true!)
    const mockLlm = { generate: vi.fn() };
    const startNode = decomposed.narrativeGraph.nodes[0];
    const baseMap = plantWorldTree({ templateId: 'tpl-blank-worldtree' }).mapDoc;
    const initialSnaps = captureNodeEntitySnapshots({
      node: startNode,
      personas: decomposed.personas,
      loreEntries: decomposed.loreEntries,
      mapDoc: {
        ...baseMap,
        work: workUid,
        title: '西游舆图',
        pois: decomposed.pois,
        bindings: decomposed.bindings,
      },
    });
    expect(initialSnaps.length).toBeGreaterThan(0);

    const pool = await runFourEnginePipeline({
      workUid,
      node: startNode,
      personas: decomposed.personas,
      loreEntries: decomposed.loreEntries,
      workGenreTags: ['古典神魔', '西游记'],
      n: 3,
      offlineOnly: true,
      useLlm: { persona: true, narrative: true, polish: true },
      llm: mockLlm,
    });

    expect(mockLlm.generate).not.toHaveBeenCalled();
    expect(pool.candidates).toHaveLength(3);
    for (const c of pool.candidates) {
      expect(c.changeChain?.genre).toBe('xianxia-myth');
      expect(c.changeChain?.beats.length).toBeGreaterThanOrEqual(2);
      expect(c.changeChain?.entitySnapshotsAfter.length).toBeGreaterThan(0);
      expect(c.wordCount).toBeGreaterThanOrEqual(300);
      expect(c.wordCount).toBeLessThanOrEqual(2500);
      expect(c.lenCheck).toBe(true);
      // Zero modern悬疑 boilerplate leaking into 西游记!
      expect(c.text).not.toContain('台灯');
      expect(c.text).not.toContain('玻璃');
    }

    // Picking a branch returns entitySnapshotsAfter for next-node propagation
    const proj = plantWorldTree({ templateId: 'tpl-blank-worldtree' });
    const pick = commitCandidatePick({
      pool,
      chosenCandidateId: pool.candidates[0].id,
      archive: proj.processArchive,
    });
    expect(pick.entitySnapshotsAfter.length).toBeGreaterThan(0);

    // Worldview hard enforcement: era_bound anachronism & forbid_keyword 100% blocked!
    const strictLore = [
      {
        uid: createUid('lore'),
        work: workUid,
        title: '西游神魔时代律令',
        category: 'rule' as const,
        keys: ['花果山'],
        secondaryKeys: [],
        content: '古典神魔世界观，严禁出现现代电子设备。',
        priority: 900,
        position: 'tail' as const,
        canonLevel: 'canonical' as const,
        enabled: true,
        linkedUids: [],
        constraints: [
          { id: 'c1', kind: 'era_bound' as const, value: '古代神话', message: '禁止穿越现代物品' },
          { id: 'c2', kind: 'forbid_keyword' as const, value: '克苏鲁', message: '禁止跨体系污染' },
        ],
      },
    ];
    const violated = validateWorldviewProcedural({
      draftText: '孙悟空在花果山掏出手机给克苏鲁发了条消息。',
      node: startNode,
      matchedLore: strictLore,
    });
    expect(violated.passed).toBe(false);
    expect(violated.warnings.some((w) => w.includes('时代越界'))).toBe(true);
    expect(violated.warnings.some((w) => w.includes('克苏鲁'))).toBe(true);
  });

  it('converts prose & branching narrative trees to ScreenplayIR -> Fountain/FDX and parses back cleanly', () => {
    const proj = plantWorldTree({ templateId: 'tpl-female-modern-orthodox' });
    const irFromProse = proseToScreenplayIR({
      workUid: proj.work.uid,
      title: '西游片段改编',
      rawText: '第一回 大闹龙宫\n孙悟空大怒道：“老孙来借一件称手兵器，休要拿轻家伙糊弄！”\n东海龙王连忙赔笑。',
    });
    expect(irFromProse.elements.some((e) => e.kind === 'slug')).toBe(true);
    expect(irFromProse.elements.some((e) => e.kind === 'dialogue' && e.text.includes('借一件称手兵器'))).toBe(true);

    const irFromGraph = narrativeGraphToScreenplayIR({
      workUid: proj.work.uid,
      title: proj.work.title,
      graph: proj.narrativeGraph,
      personas: proj.personas,
      pois: proj.mapDoc.pois,
    });
    const fountain = screenplayToFountain(irFromGraph);
    const fdx = screenplayToFdxXml(irFromGraph);
    expect(fountain).toContain(`Title: ${proj.work.title}`);
    expect(fdx).toContain('<FinalDraft');
    expect(fdx).toContain('Type="Scene Heading"');

    const reparsed = parseFountainToScreenplayIR(fountain, proj.work.uid);
    const rebuiltGraph = screenplayIRToNarrativeGraph(reparsed, proj.work.uid);
    expect(rebuiltGraph.nodes.length).toBeGreaterThanOrEqual(2);
    expect(rebuiltGraph.edges.length).toBe(rebuiltGraph.nodes.length - 1);
  });

  it('validates Solvability Solver, UI Profile policy filtering & Eval D5 extraction fixes', async () => {
    const proj = plantWorldTree({ templateId: 'tpl-female-modern-orthodox' });
    const cleanReport = runSolvabilitySolver({
      workUid: proj.work.uid,
      graph: proj.narrativeGraph,
      personas: proj.personas,
      loreEntries: proj.loreEntries,
      timeline: proj.timeline,
    });
    expect(cleanReport.passed).toBe(true);
    expect(cleanReport.reachableNodes).toBe(proj.narrativeGraph.nodes.length);
    expect(cleanReport.witnessPath.length).toBeGreaterThanOrEqual(2);

    // Inject an unreachable orphan node -> solver MUST flag UNREACHABLE_NODE
    proj.narrativeGraph.nodes.push({
      uid: createUid('node'),
      work: proj.work.uid,
      title: '孤儿暗房',
      kind: 'real',
      format: 'prose',
      canonLevel: 'canonical',
      summary: '',
      body: '',
      participantUids: [],
      loreUids: [],
      storyTimeLabel: '',
      storyTimestamp: 99,
      discourseOrder: 99,
      position: { x: 0, y: 0 },
      tags: [],
    });
    const orphanReport = runSolvabilitySolver({
      workUid: proj.work.uid,
      graph: proj.narrativeGraph,
      personas: proj.personas,
      loreEntries: proj.loreEntries,
      timeline: proj.timeline,
    });
    expect(orphanReport.passed).toBe(false);
    expect(orphanReport.issues.some((i) => i.code === 'UNREACHABLE_NODE')).toBe(true);

    // D73: Murder-mystery profile MUST NOT show 番茄/起点 web-novel policies!
    const mmProfile = getUiProfile('murder-mystery');
    const filtered = filterPoliciesForProfile(
      [
        { platformId: 'fanqie', platformName: '番茄小说' },
        { platformId: 'qidian', platformName: '起点中文网' },
        { platformId: 'jubensha', platformName: '剧本杀发行' },
      ],
      mmProfile,
    );
    expect(filtered.map((f) => f.platformId)).toEqual(['jubensha']);

    // Eval D5: Classical & clean persona extraction
    const classical = await extractPersonaFromText({ text: '须菩提祖师为其赐名“孙悟空”，是个天地生成的灵猴。' });
    expect(classical.candidates.some((c) => c.fieldPath === 'deep.identity.name' && c.value === '孙悟空')).toBe(true);
    const modern = await extractPersonaFromText({ text: '角色名叫陆燃，28岁，职业是法医，当年失去妹妹，为了追查真凶。' });
    expect(modern.candidates.some((c) => c.fieldPath === 'deep.identity.name' && c.value === '陆燃')).toBe(true);
    expect(modern.candidates.some((c) => c.fieldPath === 'deep.identity.occupation' && c.value === '法医')).toBe(true);
  });
});
