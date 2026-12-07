import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import * as sdk from '../src/lib/index.js';
import * as T from '../src/vendor/three.module.js';
import { UI_STRINGS, getActionFlowChips, localizeVehicle } from '../src/ui/i18n.js';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const VALID_CATEGORIES = new Set(['网约车高频', '家用SUV', '纯电轿车', '家用MPV']);
const VALID_BODY_STYLES = new Set(['suv', 'sedan', 'mpv']);
const VALID_GLASS = new Set(['tempered', 'laminated']);

function assertValidCoord(coord, label) {
  assert.ok(Array.isArray(coord) && coord.length === 3, `${label} must be a [x,y,z] tuple`);
  const [x, y, z] = coord;
  assert.ok(
    Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z),
    `${label} coordinates must be finite`
  );
  assert.ok(x >= -0.98 && x <= 0.98, `${label} X=${x} out of EV cabin width bounds`);
  assert.ok(y >= 0.08 && y <= 1.56, `${label} Y=${y} out of EV cabin height bounds`);
  assert.ok(z >= -2.35 && z <= 2.35, `${label} Z=${z} out of EV cabin length bounds`);
}

test('Dataset contains 36 global & domestic EV models with complete schemas', () => {
  assert.equal(sdk.vehicles.length, 36, `Expected 36 vehicles, got ${sdk.vehicles.length}`);

  for (const globalId of [
    'rivian-r1s-r1t',
    'hyundai-ioniq-5',
    'kia-ev6',
    'ford-mustang-mach-e',
  ]) {
    assert.ok(sdk.getVehicle(globalId), `Missing global EV model: ${globalId}`);
  }

  const seenIds = new Set();
  for (const v of sdk.vehicles) {
    assert.ok(v.id && /^[a-z0-9-]+$/.test(v.id), `Invalid vehicle id: ${v.id}`);
    assert.ok(!seenIds.has(v.id), `Duplicate vehicle id: ${v.id}`);
    seenIds.add(v.id);

    assert.equal(sdk.getVehicle(v.id), v);
    assert.equal(sdk.vehiclesById[v.id], v);

    assert.ok(v.brand.length > 0, `${v.id} missing brand`);
    assert.ok(v.name.length > 0, `${v.id} missing name`);
    assert.ok(VALID_CATEGORIES.has(v.category), `${v.id} invalid category: ${v.category}`);
    assert.ok(VALID_BODY_STYLES.has(v.bodyStyle), `${v.id} invalid bodyStyle: ${v.bodyStyle}`);

    // Exterior handle check
    assert.ok(
      v.exteriorHandle.type in sdk.EXTERIOR_HANDLE_TYPES,
      `${v.id} invalid exteriorHandle.type`
    );
    assert.ok(v.exteriorHandle.outsideOpenSteps.length >= 1, `${v.id} missing outsideOpenSteps`);
    assertValidCoord(v.exteriorHandle.position, `${v.id}.exteriorHandle`);

    // Front release check
    assert.ok(v.frontRelease.zoneId in sdk.CABIN_ZONES, `${v.id} invalid frontRelease.zoneId`);
    assert.ok(
      v.frontRelease.mechanismType in sdk.MECHANISM_TYPES,
      `${v.id} invalid frontRelease.mechanismType`
    );
    assert.ok(
      Number.isInteger(v.frontRelease.difficulty) &&
        v.frontRelease.difficulty >= 1 &&
        v.frontRelease.difficulty <= 5,
      `${v.id} frontRelease.difficulty must be integer 1..5`
    );
    assert.ok(v.frontRelease.steps.length >= 1, `${v.id} missing frontRelease.steps`);
    assertValidCoord(v.frontRelease.position, `${v.id}.frontRelease`);

    // Rear release check
    assert.ok(v.rearRelease.zoneId in sdk.CABIN_ZONES, `${v.id} invalid rearRelease.zoneId`);
    assert.ok(
      v.rearRelease.mechanismType in sdk.MECHANISM_TYPES,
      `${v.id} invalid rearRelease.mechanismType`
    );
    assert.ok(
      Number.isInteger(v.rearRelease.difficulty) &&
        v.rearRelease.difficulty >= 1 &&
        v.rearRelease.difficulty <= 5,
      `${v.id} rearRelease.difficulty must be integer 1..5`
    );
    assert.ok(v.rearRelease.steps.length >= 1, `${v.id} missing rearRelease.steps`);
    assert.ok(typeof v.rearRelease.warning === 'string' && v.rearRelease.warning.length > 8);
    assertValidCoord(v.rearRelease.position, `${v.id}.rearRelease`);

    // Trunk & Glass & Submersion checks
    assert.ok(v.trunkRelease.steps.length >= 1, `${v.id} missing trunkRelease.steps`);
    assertValidCoord(v.trunkRelease.position, `${v.id}.trunkRelease`);

    assert.ok(VALID_GLASS.has(v.glassSpec.frontSide), `${v.id} invalid frontSide glass`);
    assert.ok(VALID_GLASS.has(v.glassSpec.rearSide), `${v.id} invalid rearSide glass`);
    assert.ok(VALID_GLASS.has(v.glassSpec.roof), `${v.id} invalid roof glass`);
    assert.ok(v.glassSpec.bestStrikeTarget.length > 10, `${v.id} missing bestStrikeTarget`);

    assert.ok(v.submersionGuide.length >= 2, `${v.id} missing submersionGuide steps`);
    assert.ok(Array.isArray(v.tags) && v.tags.length >= 2, `${v.id} missing tags`);
    assert.ok(Array.isArray(v.keywords) && v.keywords.length >= 2, `${v.id} missing keywords`);
  }
});

test('Search ranking & scenario filters resolve exact models, pinyin, and pain-points', () => {
  const modelY = sdk.searchVehicles('Model Y');
  assert.ok(modelY.length >= 1);
  assert.equal(modelY[0].id, 'tesla-model-y');

  const su7ByPinyin = sdk.searchVehicles('su7');
  assert.equal(su7ByPinyin[0].id, 'xiaomi-su7');

  const aionResults = sdk.searchVehicles('埃安');
  assert.ok(aionResults.some((v) => v.id === 'gac-aion-s'));
  assert.ok(aionResults.some((v) => v.id === 'gac-aion-y'));

  const rubberMatCars = sdk.searchVehicles('胶垫');
  assert.ok(rubberMatCars.length >= 5, 'Should match multiple cars hiding cords under door mats');
  assert.ok(rubberMatCars.some((v) => v.id === 'tesla-model-y'));

  const laminatedCars = sdk.searchVehicles('夹胶玻璃');
  assert.ok(laminatedCars.length >= 8);

  // Global & English search queries
  assert.equal(sdk.searchVehicles('Rivian')[0].id, 'rivian-r1s-r1t');
  assert.equal(sdk.searchVehicles('IONIQ')[0].id, 'hyundai-ioniq-5');
  assert.equal(sdk.searchVehicles('EV6')[0].id, 'kia-ev6');
  assert.equal(sdk.searchVehicles('Mach-E')[0].id, 'ford-mustang-mach-e');
  assert.ok(sdk.searchVehicles('laminated').length >= 15);
  assert.ok(sdk.searchVehicles('rubber mat').some((v) => v.id === 'tesla-model-y'));

  const favFiltered = sdk.searchVehicles('', {
    favoritesOnly: true,
    favoriteIds: ['byd-yuan-plus', 'denza-d9'],
  });
  assert.equal(favFiltered.length, 2);

  for (const scenario of sdk.ESCAPE_SCENARIOS) {
    const matches = sdk.filterByScenario(scenario.id);
    assert.ok(matches.length >= 4, `Scenario ${scenario.id} returned too few vehicles`);
  }
});

test('Procedural 3D EV Cabin model registers all 18 zones and animates mechanisms cleanly', () => {
  const cabin = sdk.createEvCabinModel();
  assert.ok(cabin.root.isGroup);

  for (const zoneId of Object.keys(sdk.CABIN_ZONES)) {
    assert.ok(
      cabin.interactiveTargets.has(zoneId),
      `3D cabin model is missing interactive target mesh for zone: ${zoneId}`
    );
    const worldPos = cabin.getZoneWorldPosition(zoneId);
    assert.ok(Number.isFinite(worldPos.x) && Number.isFinite(worldPos.y) && Number.isFinite(worldPos.z));
  }

  // Test SUV hidden-flap door opening
  const modelY = sdk.getVehicle('tesla-model-y');
  cabin.applyVehicle(modelY);
  cabin.setVisualMode('xray');
  cabin.triggerEscapeAction('rear');
  cabin.updateAnimation(0.4);

  const openedRearPos = cabin.getZoneWorldPosition(modelY.rearRelease.zoneId);
  assert.ok(
    openedRearPos.x > modelY.rearRelease.position[0],
    'Opening left rear door must swing release zone outward along +X'
  );

  // Test MPV sliding door translation
  const denza = sdk.getVehicle('denza-d9');
  cabin.applyVehicle(denza);
  cabin.triggerEscapeAction('rear');
  cabin.updateAnimation(0.5);
  const slidRearPos = cabin.getZoneWorldPosition(denza.rearRelease.zoneId);
  assert.ok(
    slidRearPos.z < denza.rearRelease.position[2],
    'Opening MPV sliding door must translate door rearward along -Z'
  );
});

test('data/ev-escape-atlas.json is synchronized with live SDK dataset', () => {
  const jsonPath = path.join(ROOT_DIR, 'data', 'ev-escape-atlas.json');
  assert.ok(fs.existsSync(jsonPath), 'data/ev-escape-atlas.json must exist');

  const exported = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  assert.equal(exported.vehicles.length, sdk.vehicles.length);
  assert.deepEqual(exported.stats, sdk.getDatasetStats());
  assert.deepEqual(exported.vehicles[0], sdk.vehicles[0]);
  assert.deepEqual(
    exported.vehicles[exported.vehicles.length - 1],
    sdk.vehicles[sdk.vehicles.length - 1]
  );
});

test('Public Library SDK & TypeScript declarations expose Web Component and Scene APIs', () => {
  assert.equal(typeof sdk.EscapeAtlasScene, 'function');
  assert.equal(typeof sdk.EvEscapeViewerElement, 'function');
  assert.equal(typeof sdk.registerEvEscapeViewer, 'function');
  assert.equal(typeof sdk.getVehicle, 'function');
  assert.equal(typeof sdk.searchVehicles, 'function');
  assert.equal(typeof sdk.filterByScenario, 'function');

  const dtsPath = path.join(ROOT_DIR, 'src', 'lib', 'index.d.ts');
  assert.ok(fs.existsSync(dtsPath), 'TypeScript declaration file src/lib/index.d.ts must exist');
});

test('Bilingual EN/ZH i18n localizes all 36 EVs and UI dictionaries cleanly', () => {
  assert.deepEqual(Object.keys(UI_STRINGS.zh), Object.keys(UI_STRINGS.en));

  for (const rawV of sdk.vehicles) {
    const enV = localizeVehicle(rawV, 'en');
    assert.ok(enV.name && !/[\u4e00-\u9fa5]/.test(enV.name), `${rawV.id} English name has CJK: ${enV.name}`);
    assert.ok(enV.category && !/[\u4e00-\u9fa5]/.test(enV.category), `${rawV.id} English category has CJK`);
    assert.ok(enV.frontRelease.label.length > 8);
    assert.ok(enV.rearRelease.label.length > 8);
    assert.ok(enV.frontRelease.steps.length >= 1);
    assert.ok(enV.rearRelease.steps.length >= 1);
    assert.ok(enV.submersionGuide.length === 3);

    for (const area of ['front', 'rear', 'glass', 'trunk', 'exterior']) {
      const zhFlow = getActionFlowChips(rawV, area, 'zh');
      const enFlow = getActionFlowChips(rawV, area, 'en');
      assert.equal(zhFlow.chips.length, 3);
      assert.equal(enFlow.chips.length, 3);
    }
  }
});

test('v1.2.0 3D Glass Hammer Sandbox & Flood Water-Pressure physics behave accurately', () => {
  const cabin = sdk.createEvCabinModel();

  // 1. Laminated rear window (Tesla Model Y) bounces hammer even at corner
  const modelY = sdk.getVehicle('tesla-model-y');
  cabin.applyVehicle(modelY);
  const rearWin = cabin.interactiveTargets.get('rear-side-glass');
  const cornerHitPt = new T.Vector3(0.84, 1.29, -0.88);

  const lamRes = cabin.strikeGlassPane(rearWin, cornerHitPt);
  assert.equal(lamRes.outcome, 'laminated-bounce');
  assert.equal(rearWin.visible, true);

  // 2. Tempered rear window (BYD Han EV): center bounces, corner shatters!
  const hanEv = sdk.getVehicle('byd-han-ev');
  cabin.applyVehicle(hanEv);

  const centerPt = new T.Vector3(0.84, 1.13, -0.52);
  const centerRes = cabin.strikeGlassPane(rearWin, centerPt);
  assert.equal(centerRes.outcome, 'tempered-center-bounce');
  assert.equal(rearWin.visible, true);

  const shatterRes = cabin.strikeGlassPane(rearWin, cornerHitPt);
  assert.equal(shatterRes.outcome, 'tempered-shatter');
  assert.equal(rearWin.visible, false);

  cabin.updateAnimation(0.2);
  cabin.resetGlassState();
  assert.equal(rearWin.visible, true);

  // 3. Flood water-pressure physics: golden -> locked -> equalized
  const golden = cabin.setFloodLevel(15);
  assert.equal(golden.phase, 'golden');
  assert.equal(cabin.triggerEscapeAction('front').blockedByWater, false);

  const locked = cabin.setFloodLevel(60);
  assert.equal(locked.phase, 'locked');
  assert.ok(locked.doorPressureKg >= 300);
  assert.equal(cabin.triggerEscapeAction('front').blockedByWater, true);

  const equalized = cabin.setFloodLevel(95);
  assert.equal(equalized.phase, 'equalized');
  assert.equal(cabin.triggerEscapeAction('front').blockedByWater, false);
});
