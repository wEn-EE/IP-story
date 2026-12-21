import { describe, expect, it } from 'vitest';
import type { MountablePack } from '@ip-hua/contracts';
import {
  ContentAddressedStore,
  MountSystem,
  NamespaceIsolationError,
  TokenMeter,
  VersionDagEngine,
  commitCandidatePick,
  plantWorldTree,
  rollStateMachineDice,
  runFourEnginePipeline,
  scanAiFlavor,
} from '@ip-hua/core';
import {
  buildShareCardSvg,
  buildStandalonePlayerHtml,
  exportAuthorPackageZip,
  exportLorebookToTavernJson,
  generateProceduralMap,
  importAuthorPackageZip,
  importTavernJsonToLorebook,
  InkNarrativeRuntime,
} from './index.js';

const TEST_SKIN_PACK: MountablePack = {
  uid: 'sz:skin:pack_female_modern_01',
  id: 'pack-female-modern-orthodox-premium',
  name: '纸上造物 · 梅雨宣笺',
  packKind: 'skin',
  version: '1.0.0',
  matrix: { audience: 'female', positioning: 'premium', culture: 'eastern', era: 'modern', mode: 'orthodox', subGenres: ['言情'] },
  description: '测试挂载皮肤包',
  isPlaceholderArt: true,
  themeTokens: { '--ip-bg-canvas': '#f5f0e5' },
  artSlots: [{ slotId: 'slot-avatar-protagonist', kind: 'avatar', recommendedSpec: '512x768', placeholderSvg: 'data:image/svg+xml,<svg/>' }],
  recommendedAssistantUids: [],
};

describe('§15 Golden Path 10-Step End-to-End Acceptance', () => {
  it('completes all 10 golden-path steps cleanly offline with zero crashes and full isolation', async () => {
    const store = new ContentAddressedStore();
    const dag = new VersionDagEngine();
    const meter = new TokenMeter();
    const mount = new MountSystem([TEST_SKIN_PACK]);

    // Step 1: 种树开档
    const project = plantWorldTree({ templateId: 'tpl-female-modern-orthodox' });
    store.put({ uid: project.work.uid, type: 'work', title: project.work.title, payload: project.work, namespace: 'author://' }, 'author://');
    const c1 = dag.commit({ work: project.work.uid, message: '种树开档', stateData: project as unknown as Record<string, unknown> });

    // Step 2: 风格包挂载 + P7 美术占位槽位校验
    const mountedSkin = mount.mountPack('pack-female-modern-orthodox-premium');
    expect(mountedSkin.id).toBe('pack-female-modern-orthodox-premium');
    const slotCheck = mount.validatePackSlots(mountedSkin.id);
    expect(slotCheck.valid).toBe(true);
    expect(slotCheck.placeholderSlots).toBeGreaterThan(0);

    // Step 3: 人设（深度）校验
    expect(project.personas[0].depthMode).toBe('deep');
    expect(project.personas[0].deep.bigFive.C).toBeGreaterThan(0);

    // Step 4: 世界书 + 酒馆 JSON 双向回读一致
    const tavernJson = exportLorebookToTavernJson(project.work.title, project.loreEntries);
    const reRead = importTavernJsonToLorebook(project.work.uid, tavernJson);
    expect(reRead.map((e) => e.title)).toEqual(project.loreEntries.map((e) => e.title));

    // Step 5: 10 秒内生成可用地图（深度地理学）
    const tMap = performance.now();
    const genMap = generateProceduralMap({ workUid: project.work.uid, seed: 20261221, depthMode: 'deep' });
    expect(performance.now() - tMap).toBeLessThan(10000);
    project.mapDoc = genMap;

    // Step 6: 地点绑节点
    const targetPoi = project.mapDoc.pois[0];
    const targetNode = project.narrativeGraph.nodes[0];
    project.mapDoc.bindings.push({ locationUid: targetPoi.uid, target: targetNode.uid, kind: 'node', label: targetNode.title });
    targetNode.locationUid = targetPoi.uid;
    expect(project.mapDoc.bindings.some((b) => b.locationUid === targetPoi.uid && b.target === targetNode.uid)).toBe(true);

    // Step 7: 叙事树三节点+ + 四引擎平行 3 稿 + 人挑留档 + AI 味扫描零模型调用
    expect(project.narrativeGraph.nodes.length).toBeGreaterThanOrEqual(3);
    const pool = await runFourEnginePipeline({
      workUid: project.work.uid,
      node: targetNode,
      personas: project.personas,
      loreEntries: project.loreEntries,
      mapDoc: project.mapDoc,
      n: 3,
      tokenMeter: meter,
    });
    expect(pool.candidates).toHaveLength(3);
    const pick = commitCandidatePick({
      pool,
      chosenCandidateId: pool.candidates[0].id,
      editedText: pool.candidates[0].text + '\n雨声忽然停了半拍。',
      archive: project.processArchive,
      versionDag: dag,
      workStateSnapshot: project as unknown as Record<string, unknown>,
    });
    project.candidatePools.push(pick.updatedPool);
    project.processArchive = pick.updatedArchive;
    targetNode.body = pick.finalText;

    const flavor = scanAiFlavor(targetNode.body);
    expect(flavor.zeroModelCall).toBe(true);

    // Step 8: 试玩骰子（inkjs + 状态机骰子 + 破坏性隔离）
    const rt = new InkNarrativeRuntime(project.narrativeGraph);
    const firstTurn = rt.step();
    expect(firstTurn.choices.length).toBeGreaterThanOrEqual(1);
    const secondTurn = rt.choose(0);
    expect(secondTurn.text.length).toBeGreaterThan(0);

    const dice = rollStateMachineDice({
      nodeUid: targetNode.uid,
      stateObject: { turn: 1 },
      candidates: [
        { id: 'c1', label: '分支A', weight: 1 },
        { id: 'c2', label: '分支B', weight: 2 },
      ],
      seed: 88,
    });
    expect(dice.candidates).toHaveLength(2);

    // Destructive isolation check: play:// cannot overwrite author://
    expect(() =>
      store.put({ uid: project.work.uid, type: 'work', payload: { hacked: true }, namespace: 'play://' }, 'play://'),
    ).toThrow(NamespaceIsolationError);

    // Step 9: 历史树回滚（≤2 次点击，diff 可见）
    const rolled = dag.rollbackToVersion(c1.version.uid);
    expect(rolled.diffFromPreviousHead.unifiedPatch.length).toBeGreaterThan(0);
    expect(meter.listTokenRecords(project.work.uid).length).toBeGreaterThan(0);

    // Step 10: 单文件播放器导出 + 分享卡 + 作者 ZIP 回读
    const playerHtml = buildStandalonePlayerHtml(project);
    expect(playerHtml).toContain('<!DOCTYPE html>');
    expect(playerHtml).toContain('AI 生成与合规公示位');
    expect(playerHtml).toContain(project.work.publicDisclosure.registrationCode);

    const shareSvg = buildShareCardSvg(project);
    expect(shareSvg).toContain('<svg');

    const zipBytes = await exportAuthorPackageZip(project);
    const zipRestored = await importAuthorPackageZip(zipBytes);
    expect(zipRestored.project.work.uid).toBe(project.work.uid);
    expect(zipRestored.project.processArchive.picks).toHaveLength(1);
  });
});
