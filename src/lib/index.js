export {
  CABIN_ZONES,
  CAMERA_PRESETS,
  ESCAPE_SCENARIOS,
  EXTERIOR_HANDLE_TYPES,
  MECHANISM_TYPES,
  filterByScenario,
  getDatasetStats,
  getVehicle,
  searchVehicles,
  vehicles,
  vehiclesById,
} from '../data/index.js';

export { createEvCabinModel } from '../scene/car-model.js';
export { EscapeAtlasScene } from '../scene/escape-scene.js';
export { EvEscapeViewerElement, registerEvEscapeViewer } from './ev-escape-viewer.js';
