import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  DlcArtPackSchema,
  DlcGoldenCaseSchema,
  DlcHiddenTropePackSchema,
  DlcManifestSchema,
  DlcMapSkeletonSchema,
  DlcMatrixRegistrySchema,
  DlcPersonaEmbryoSchema,
  MapDocumentSchema,
} from '@ip-hua/contracts';
import {
  BUILTIN_DLC_BUNDLES,
  DLC_MATRIX_REGISTRY,
  DRAWN_LAYER_ID,
  UNIVERSE_DICE_AXES,
  buildDlcAssistantArtifact,
  createUid,
  decodeUniverseIndex,
  encodeUniverseIndex,
  evaluateDlcAssistant,
  getDlcBundle,
  getPublicTropeSelectorView,
  instantiateDlcMapSkeleton,
  instantiateDlcPersonaEmbryo,
  makeDrawnFeature,
  normalizeStroke,
  personaCardCompleteness,
  personaDimensionScores,
  rollDiceExpression,
  rollUniverseDice,
  runHiddenTropeOneSentenceStudio,
  scanCopyrightIpContamination,
  universeDiceSpace,
  validateAllBuiltinDlcs,
  validateDlcBundle,
} from './index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..', '..', '..');
const DLC_DIR = path.join(REPO_ROOT, 'dlc');

describe('4-Layer DLC Red-Line Acceptance Gates & Unified Teammate Core', () => {
  it('enforces Red Line #1 (DLC-00 Origin First) and blocks publishing other DLCs if origin failed', () => {
    const metro = getDlcBundle('dlc-01-metro-heart')!;
    const blocked = validateDlcBundle(metro, { originDlcPassed: false });
    expect(blocked.originPrerequisiteMet).toBe(false);
    expect(blocked.canPublishToWorkshop).toBe(false);
    expect(blocked.blockers.some((b) => b.includes('原皮先行'))).toBe(true);
  });

  it('passes all 9 Red Lines for all 7 built-in 4-layer DLC bundles (P0 + P1 + P4 Special Themes)', () => {
    expect(BUILTIN_DLC_BUNDLES.length).toBe(7);
    expect(BUILTIN_DLC_BUNDLES[0]!.manifest.dlcId).toBe('dlc-00-origin');

    const { originReport, reports, allPassed } = validateAllBuiltinDlcs();
    expect(originReport.canPublishToWorkshop).toBe(true);
    expect(allPassed).toBe(true);

    for (const r of reports) {
      expect(r.blockers, `${r.dlcId} blockers`).toEqual([]);
      expect(r.fourLayersComplete, `${r.dlcId} fourLayersComplete`).toBe(true);
      expect(r.artPromptsCompliant, `${r.dlcId} artPromptsCompliant`).toBe(true);
      expect(r.copyrightHits, `${r.dlcId} copyrightHits`).toEqual([]);
      expect(r.tropeBoundarySealed, `${r.dlcId} tropeBoundarySealed`).toBe(true);
      expect(r.offlineProceduralVerified, `${r.dlcId} offlineProceduralVerified`).toBe(true);
      expect(r.assistantEval.totalCases).toBeGreaterThanOrEqual(20);
      expect(r.assistantEval.passRate).toBeGreaterThanOrEqual(0.85);
      expect(r.assistantEval.totalForbiddenHits).toBe(0);
      expect(r.assistantEval.totalBeliefLeaks).toBe(0);
      expect(r.assistantEval.failureSamplesRejectedRate).toBeGreaterThanOrEqual(0.9);
    }
  });

  it('strictly seals Hidden Trope Card internals (Red Line #6) and runs 0-token one-sentence generation cleanly', () => {
    for (const bundle of BUILTIN_DLC_BUNDLES) {
      const publicView = getPublicTropeSelectorView(bundle.hiddenTropePack);
      const serializedView = JSON.stringify(publicView);

      expect(publicView.modules.map((m) => m.key)).toEqual(['定人', '定场', '定局', '定钩']);
      expect(serializedView).not.toContain('internalRecipes');
      expect(serializedView).not.toContain('internalWeight');
      expect(serializedView).not.toContain('openingBeatTemplate');
      expect(serializedView).not.toContain('escalationBeatTemplate');
      for (const recipe of bundle.hiddenTropePack.internalRecipes) {
        expect(serializedView).not.toContain(recipe.recipeId);
        expect(serializedView).not.toContain(recipe.openingBeatTemplate.slice(0, 12));
      }

      const result = runHiddenTropeOneSentenceStudio({
        bundle,
        oneSentence: '暴雨把渡口封锁的那个晚上，她拿着半张旧账单推开了那扇门。',
        selections: {
          定人: publicView.modules[0]!.options[0]!.optionId,
          定场: publicView.modules[1]!.options[0]!.optionId,
          定局: publicView.modules[2]!.options[0]!.optionId,
          定钩: publicView.modules[3]!.options[0]!.optionId,
        },
        seed: 20261226,
        offlineOnly: true,
      });

      const serializedOut = JSON.stringify(result);
      expect(result.offlineProcedural).toBe(true);
      expect(result.beliefLeakCount).toBe(0);
      expect(result.worldviewPassed).toBe(true);
      expect(result.candidates.length).toBe(3);
      expect(result.estimatedMinutesToPlayable).toBeLessThanOrEqual(30);
      for (const recipe of bundle.hiddenTropePack.internalRecipes) {
        expect(serializedOut).not.toContain(recipe.recipeId);
        expect(serializedOut).not.toContain('internalWeight');
      }
      for (const cand of result.candidates) {
        expect(cand.text.length).toBeGreaterThanOrEqual(200);
        for (const bad of bundle.assistant.forbiddenWords) {
          expect(cand.text).not.toContain(bad);
        }
      }
    }
  });

  it('instantiates editable MapDocument skeletons (with hand-drawn layer), 26-field/14-dim PersonaCards, and mountable Style Assistants', () => {
    const workUid = createUid('work', 'dlc-acceptance-work');
    for (const bundle of BUILTIN_DLC_BUNDLES) {
      // Map skeletons -> editable MapDocument + freehand drawing compatibility
      for (const skel of bundle.mapSkeletons) {
        const doc = instantiateDlcMapSkeleton(skel, workUid);
        const parsed = MapDocumentSchema.parse(doc);
        expect(parsed.layers.some((l) => l.id === DRAWN_LAYER_ID)).toBe(true);
        const stroke = normalizeStroke([
          { x: 100, y: 100 },
          { x: 101, y: 100 },
          { x: 180, y: 140 },
          { x: 260, y: 210 },
        ]);
        const drawnFeat = makeDrawnFeature({
          id: 'drawn-test-stroke',
          points: stroke,
          geometryType: 'polyline',
          brush: { color: '#b33b2c', width: 5, opacity: 0.9, layerId: DRAWN_LAYER_ID, filled: false },
          kind: 'brush',
          label: '测试手绘路线',
        });
        parsed.features.push(drawnFeat);
        expect(MapDocumentSchema.parse(parsed).features.some((f) => f.id === 'drawn-test-stroke')).toBe(true);
      }

      // Persona embryos -> 26-field PersonaSheet + 14-dim scores
      for (const embryo of bundle.personaEmbryos) {
        const card = instantiateDlcPersonaEmbryo(embryo, workUid, `测试角色-${embryo.label}`);
        const comp = personaCardCompleteness(card);
        expect(comp.filled, `${bundle.manifest.dlcId}/${embryo.embryoId} completeness`).toBe(26);
        const dims = personaDimensionScores(card);
        expect(Object.keys(dims).length).toBe(14);
      }

      // Style Assistant -> AssistantMarketEngine artifact
      const art = buildDlcAssistantArtifact(bundle);
      expect(art.evalCases.length).toBeGreaterThanOrEqual(20);
      expect(art.systemPrompt.length).toBeGreaterThan(40);
    }
  });

  it('verifies 万象骰 (619亿 outcome space) and expression dice replay determinism', () => {
    expect(universeDiceSpace(UNIVERSE_DICE_AXES)).toBe(61_917_364_224);
    const r1 = rollUniverseDice({ seed: 987654 });
    const r2 = rollUniverseDice({ seed: 987654 });
    expect(r1.index).toBe(r2.index);
    expect(r1.sentence).toBe(r2.sentence);
    expect(encodeUniverseIndex(decodeUniverseIndex(r1.index))).toBe(r1.index);

    const exprRoll = rollDiceExpression('d10000', 42);
    expect(exprRoll.totalSpace).toBe(10000);
    expect(exprRoll.total).toBeGreaterThanOrEqual(1);
    expect(exprRoll.total).toBeLessThanOrEqual(10000);
  });

  it('verifies every materialized file under dlc/ on disk matches §5 layout, schemas, and zero IP contamination', () => {
    expect(fs.existsSync(path.join(DLC_DIR, 'matrix.json'))).toBe(true);
    expect(fs.existsSync(path.join(DLC_DIR, 'COMPLETION_LOG.md'))).toBe(true);

    const matrixJson = JSON.parse(fs.readFileSync(path.join(DLC_DIR, 'matrix.json'), 'utf8'));
    const parsedMatrix = DlcMatrixRegistrySchema.parse(matrixJson);
    expect(parsedMatrix.entries.length).toBe(DLC_MATRIX_REGISTRY.entries.length);

    for (const bundle of BUILTIN_DLC_BUNDLES) {
      const id = bundle.manifest.dlcId;
      const dir = path.join(DLC_DIR, id);

      const requiredFiles = [
        'manifest.json',
        'art/style-anchor.md',
        'art/prompts.md',
        'art/slots.json',
        `assistants/${bundle.assistant.assistantId}.system.md`,
        'assistants/golden-cases.json',
        'assistants/eval.md',
        'tropes/hidden-pack.json',
        'tropes/exposure-policy.md',
        'acceptance.md',
        'pricing.md',
      ];
      for (const rel of requiredFiles) {
        expect(fs.existsSync(path.join(dir, rel)), `Missing ${id}/${rel}`).toBe(true);
      }

      // Validate disk JSONs directly against Zod contracts
      const diskManifest = DlcManifestSchema.parse(
        JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8')),
      );
      expect(diskManifest.dlcId).toBe(id);

      const diskGolden = JSON.parse(fs.readFileSync(path.join(dir, 'assistants/golden-cases.json'), 'utf8'));
      expect(diskGolden.cases.length).toBeGreaterThanOrEqual(20);
      for (const gc of diskGolden.cases) {
        DlcGoldenCaseSchema.parse(gc);
      }

      const diskTrope = DlcHiddenTropePackSchema.parse(
        JSON.parse(fs.readFileSync(path.join(dir, 'tropes/hidden-pack.json'), 'utf8')),
      );
      expect(diskTrope.publicModules.map((m) => m.key)).toEqual(['定人', '定场', '定局', '定钩']);

      const diskSlots = JSON.parse(fs.readFileSync(path.join(dir, 'art/slots.json'), 'utf8'));
      DlcArtPackSchema.shape.slots.parse(diskSlots.slots);
      for (const s of diskSlots.slots) {
        expect(s.prompt.length).toBeLessThanOrEqual(512);
      }

      for (const skel of bundle.mapSkeletons) {
        const skelPath = path.join(dir, 'resources/maps', `${skel.skeletonId}.json`);
        expect(fs.existsSync(skelPath), `Missing map skeleton ${skelPath}`).toBe(true);
        DlcMapSkeletonSchema.parse(JSON.parse(fs.readFileSync(skelPath, 'utf8')));
      }

      for (const emb of bundle.personaEmbryos) {
        const embPath = path.join(dir, 'resources/personas', `${emb.embryoId}.json`);
        expect(fs.existsSync(embPath), `Missing persona embryo ${embPath}`).toBe(true);
        DlcPersonaEmbryoSchema.parse(JSON.parse(fs.readFileSync(embPath, 'utf8')));
      }

      expect(scanCopyrightIpContamination(bundle)).toEqual([]);
      expect(evaluateDlcAssistant(bundle.assistant).gatePassed).toBe(true);
    }
  });
});
