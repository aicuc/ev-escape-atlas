import {
  CABIN_ZONES,
  CAMERA_PRESETS,
  ESCAPE_SCENARIOS,
  EXTERIOR_HANDLE_TYPES,
  MECHANISM_TYPES,
} from './zones.js';
import { vehicles } from './vehicles.js';

export {
  CABIN_ZONES,
  CAMERA_PRESETS,
  ESCAPE_SCENARIOS,
  EXTERIOR_HANDLE_TYPES,
  MECHANISM_TYPES,
  vehicles,
};

export const vehiclesById = Object.freeze(
  Object.fromEntries(vehicles.map((vehicle) => [vehicle.id, vehicle]))
);

export function getVehicle(id) {
  if (!id || typeof id !== 'string') return null;
  const normalized = id.trim().toLowerCase();
  return vehiclesById[normalized] || null;
}

export function filterByScenario(scenarioId = 'all', sourceList = vehicles) {
  if (!scenarioId || scenarioId === 'all') {
    return [...sourceList];
  }
  return sourceList.filter(
    (vehicle) => Array.isArray(vehicle.scenarios) && vehicle.scenarios.includes(scenarioId)
  );
}

function buildSearchCorpus(vehicle) {
  const glassTerms = [
    vehicle.glassSpec.frontSide === 'laminated'
      ? '前排双层夹胶玻璃 夹胶窗 难破窗 laminated acoustic glass'
      : '前排单层钢化玻璃 钢化窗 tempered glass',
    vehicle.glassSpec.rearSide === 'laminated'
      ? '后排双层夹胶玻璃 全车夹胶 all laminated'
      : '后排单层钢化玻璃 易破窗 rear tempered',
    vehicle.glassSpec.framelessDoors ? '无框车门 frameless' : '有框车门 framed',
  ].join(' ');

  const coverTerms = vehicle.rearRelease.hiddenCoverWarning
    ? '胶垫 盖板 暗格 隐藏拉索 后排打不开 储物槽底 rubber mat hidden flap cord trim'
    : 'intuitive lever';

  const catEn =
    vehicle.category === '网约车高频'
      ? 'ride-hail taxi uber didi'
      : vehicle.bodyStyle;

  return {
    primary: `${vehicle.id} ${vehicle.name} ${vehicle.brand}`.toLowerCase(),
    pinyin: `${vehicle.pinyin} ${catEn}`.toLowerCase(),
    tagsAndKeywords: [
      vehicle.category,
      ...vehicle.tags,
      ...vehicle.keywords,
      vehicle.exteriorHandle.label,
      vehicle.frontRelease.label,
      vehicle.rearRelease.label,
      glassTerms,
      coverTerms,
    ]
      .join(' ')
      .toLowerCase(),
    deepText: [
      vehicle.gbStandardNote,
      vehicle.rearRelease.warning,
      vehicle.glassSpec.bestStrikeTarget,
      ...vehicle.frontRelease.steps,
      ...vehicle.rearRelease.steps,
      ...vehicle.submersionGuide,
    ]
      .join(' ')
      .toLowerCase(),
  };
}

const searchIndex = new Map(
  vehicles.map((vehicle) => [vehicle.id, buildSearchCorpus(vehicle)])
);

export function searchVehicles(
  query = '',
  { scenario = 'all', favoritesOnly = false, favoriteIds = [] } = {}
) {
  let pool = filterByScenario(scenario, vehicles);

  if (favoritesOnly) {
    const favSet = new Set(favoriteIds);
    pool = pool.filter((vehicle) => favSet.has(vehicle.id));
  }

  const trimmed = String(query || '').trim().toLowerCase();
  if (!trimmed) {
    return pool;
  }

  const tokens = trimmed.split(/\s+/).filter(Boolean);
  const scored = [];

  for (const vehicle of pool) {
    const corpus = searchIndex.get(vehicle.id);
    let totalScore = 0;
    let matchedAllTokens = true;

    for (const token of tokens) {
      let tokenScore = 0;
      if (vehicle.id === token) {
        tokenScore += 1000;
      } else if (vehicle.name.toLowerCase() === token) {
        tokenScore += 850;
      } else if (vehicle.name.toLowerCase().includes(token)) {
        tokenScore += 480;
      } else if (vehicle.brand.toLowerCase().includes(token)) {
        tokenScore += 340;
      }

      if (corpus.pinyin.split(/\s+/).includes(token)) {
        tokenScore += 300;
      } else if (corpus.pinyin.includes(token)) {
        tokenScore += 180;
      }

      if (corpus.tagsAndKeywords.includes(token)) {
        tokenScore += 160;
      }

      if (corpus.deepText.includes(token)) {
        tokenScore += 65;
      }

      if (tokenScore === 0) {
        matchedAllTokens = false;
        break;
      }
      totalScore += tokenScore;
    }

    if (matchedAllTokens && totalScore > 0) {
      scored.push({ vehicle, score: totalScore });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.vehicle.id.localeCompare(b.vehicle.id));
  return scored.map((entry) => entry.vehicle);
}

export function getDatasetStats() {
  const hiddenRearCount = vehicles.filter((v) => v.rearRelease.hiddenCoverWarning).length;
  const laminatedFrontCount = vehicles.filter((v) => v.glassSpec.frontSide === 'laminated').length;
  const laminatedAllSideCount = vehicles.filter(
    (v) => v.glassSpec.frontSide === 'laminated' && v.glassSpec.rearSide === 'laminated'
  ).length;
  const rideHailCount = vehicles.filter((v) => v.scenarios.includes('ride-hail')).length;

  return {
    totalVehicles: vehicles.length,
    hiddenRearCount,
    laminatedFrontCount,
    laminatedAllSideCount,
    rideHailCount,
  };
}
