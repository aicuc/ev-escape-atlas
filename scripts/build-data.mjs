/**
 * Generates deterministic data/ev-escape-atlas.json from src/data/index.js.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CABIN_ZONES,
  CAMERA_PRESETS,
  ESCAPE_SCENARIOS,
  EXTERIOR_HANDLE_TYPES,
  MECHANISM_TYPES,
  getDatasetStats,
  vehicles,
} from '../src/data/index.js';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT_PATH = path.join(ROOT_DIR, 'data', 'ev-escape-atlas.json');

const payload = {
  schemaVersion: '1.0.0',
  project: 'PoMen (破门) — 3D EV Emergency Mechanical Release, Cabin Escape & Glass Strike Atlas',
  standardReference: 'GB 48001—2026 汽车车门把手安全技术要求 (Educational Reference)',
  disclaimer:
    '仅供公众应急安全科普演练参考；不同年款、批次及选装配置可能存在差异，请务必以随车《用户手册》及实车门锁标识为准。',
  stats: getDatasetStats(),
  scenarios: ESCAPE_SCENARIOS,
  mechanismTypes: MECHANISM_TYPES,
  exteriorHandleTypes: EXTERIOR_HANDLE_TYPES,
  cabinZones: CABIN_ZONES,
  cameraPresets: CAMERA_PRESETS,
  vehicles,
};

fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
fs.writeFileSync(OUTPUT_PATH, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');

console.log(
  `Built data/ev-escape-atlas.json (${vehicles.length} EV models, ${Object.keys(CABIN_ZONES).length} 3D cabin zones).`
);
