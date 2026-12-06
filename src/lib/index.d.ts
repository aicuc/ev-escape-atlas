export type EscapeZoneArea = 'front' | 'rear' | 'glass' | 'trunk' | 'exterior';
export type VisualRenderMode = 'tactical' | 'xray' | 'blueprint';
export type GlassMaterialType = 'tempered' | 'laminated';

export interface VehicleReleaseSpec {
  zoneId: string;
  position: [number, number, number];
  pullVector: [number, number, number];
  mechanismType: string;
  mechanismLabel: string;
  shortTag: string;
  label: string;
  steps: string[];
  difficulty: number;
  blindFindability?: string;
  hiddenCoverWarning?: boolean;
  requiresTwoPulls?: boolean;
  warning?: string;
}

export interface VehicleGlassSpec {
  frontSide: GlassMaterialType;
  rearSide: GlassMaterialType;
  roof: GlassMaterialType;
  framelessDoors: boolean;
  bestStrikeTarget: string;
  toolTip: string;
}

export interface EvEscapeVehicle {
  id: string;
  brand: string;
  name: string;
  pinyin: string;
  category: '网约车高频' | '家用SUV' | '纯电轿车' | '家用MPV';
  bodyStyle: 'suv' | 'sedan' | 'mpv';
  gbStandardNote: string;
  exteriorHandle: {
    type: 'traditional' | 'flush-pop' | 'flip-lever' | 'pocket-semi';
    label: string;
    shortTag: string;
    rescueRating: string;
    zoneId: string;
    position: [number, number, number];
    frozenCrashBehavior: string;
    outsideOpenSteps: string[];
  };
  frontRelease: VehicleReleaseSpec;
  rearRelease: VehicleReleaseSpec;
  trunkRelease: {
    zoneId: string;
    position: [number, number, number];
    pullVector: [number, number, number];
    location: string;
    canFoldRearSeat: boolean;
    steps: string[];
  };
  glassSpec: VehicleGlassSpec;
  submersionGuide: string[];
  scenarios: string[];
  tags: string[];
  keywords: string[];
}

export declare const vehicles: readonly EvEscapeVehicle[];
export declare const vehiclesById: Readonly<Record<string, EvEscapeVehicle>>;
export declare const ESCAPE_SCENARIOS: ReadonlyArray<{
  id: string;
  label: string;
  shortLabel: string;
  badge: string;
  cameraPreset?: string;
  focusZone?: EscapeZoneArea;
  description: string;
}>;
export declare const CABIN_ZONES: Readonly<Record<string, unknown>>;
export declare const CAMERA_PRESETS: Readonly<Record<string, unknown>>;
export declare const MECHANISM_TYPES: Readonly<Record<string, unknown>>;
export declare const EXTERIOR_HANDLE_TYPES: Readonly<Record<string, unknown>>;

export declare function getVehicle(id: string): EvEscapeVehicle | null;
export declare function filterByScenario(
  scenarioId?: string,
  sourceList?: readonly EvEscapeVehicle[]
): EvEscapeVehicle[];
export declare function searchVehicles(
  query?: string,
  options?: {
    scenario?: string;
    favoritesOnly?: boolean;
    favoriteIds?: string[];
  }
): EvEscapeVehicle[];
export declare function getDatasetStats(): {
  totalVehicles: number;
  hiddenRearCount: number;
  laminatedFrontCount: number;
  laminatedAllSideCount: number;
  rideHailCount: number;
};

export declare class EscapeAtlasScene {
  constructor(container: HTMLElement, options?: Record<string, unknown>);
  setVisualMode(mode?: VisualRenderMode): void;
  setVehicle(vehicle: EvEscapeVehicle, options?: { preserveCamera?: boolean }): void;
  focusArea(area?: EscapeZoneArea, options?: { moveCamera?: boolean; openDoor?: boolean }): void;
  setCameraPreset(presetId?: string): void;
  resize(): void;
  dispose(): void;
}

export declare class EvEscapeViewerElement extends HTMLElement {
  setVehicle(vehicleId: string): boolean;
  focusZone(zone: EscapeZoneArea): void;
  setMode(mode: VisualRenderMode): void;
  getVehicle(): EvEscapeVehicle;
}

export declare function registerEvEscapeViewer(tagName?: string): boolean;
