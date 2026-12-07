/**
 * PoMen (破门) — Articulated Procedural 3D EV Cutaway Cabin & Rescue Mechanisms
 * Pure Three.js procedural geometry with zero external GLB network requests.
 */
import * as T from '../vendor/three.module.js';
import { CABIN_ZONES } from '../data/zones.js';

const FRONT_HINGE = new T.Vector3(0.88, 0, 0.96);
const REAR_HINGE = new T.Vector3(0.88, 0, -0.06);
const TAILGATE_HINGE = new T.Vector3(0, 1.38, -1.58);
const REAR_BACKREST_PIVOT = new T.Vector3(0.42, 0.52, -0.92);

function toLocal(worldArr, originVec) {
  return new T.Vector3(
    worldArr[0] - originVec.x,
    worldArr[1] - originVec.y,
    worldArr[2] - originVec.z
  );
}

export function createEvCabinModel() {
  const root = new T.Group();
  root.name = 'PoMenEvCabin';

  // Shared materials mutated cleanly across visual modes ('tactical' | 'xray' | 'blueprint')
  const mats = {
    chassis: new T.MeshStandardMaterial({
      color: 0x101521,
      roughness: 0.65,
      metalness: 0.45,
    }),
    batteryPack: new T.MeshStandardMaterial({
      color: 0x182032,
      emissive: 0x1f1208,
      emissiveIntensity: 0.35,
      roughness: 0.5,
      metalness: 0.6,
    }),
    hvBusbar: new T.MeshBasicMaterial({
      color: 0xff5a1f,
      transparent: true,
      opacity: 0.72,
    }),
    bodyShell: new T.MeshPhysicalMaterial({
      color: 0x1b2538,
      roughness: 0.28,
      metalness: 0.35,
      transparent: true,
      opacity: 0.28,
      side: T.DoubleSide,
      depthWrite: false,
    }),
    bodyWire: new T.LineBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.34,
    }),
    doorOuter: new T.MeshPhysicalMaterial({
      color: 0x1e293b,
      roughness: 0.32,
      metalness: 0.4,
      transparent: true,
      opacity: 0.48,
      side: T.DoubleSide,
      depthWrite: false,
    }),
    doorTrim: new T.MeshStandardMaterial({
      color: 0x172030,
      roughness: 0.72,
      metalness: 0.18,
    }),
    armrest: new T.MeshStandardMaterial({
      color: 0x233047,
      roughness: 0.55,
      metalness: 0.22,
    }),
    seatLeather: new T.MeshStandardMaterial({
      color: 0x1b2434,
      roughness: 0.68,
      metalness: 0.12,
    }),
    chromeSteel: new T.MeshStandardMaterial({
      color: 0xdbeafe,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.15,
      roughness: 0.22,
      metalness: 0.88,
    }),
    tire: new T.MeshStandardMaterial({
      color: 0x0b0f17,
      roughness: 0.88,
      metalness: 0.1,
    }),
    alloyRim: new T.MeshStandardMaterial({
      color: 0x64748b,
      roughness: 0.32,
      metalness: 0.78,
    }),
    frontGlass: new T.MeshPhysicalMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.2,
      roughness: 0.1,
      side: T.DoubleSide,
      depthWrite: false,
    }),
    rearGlass: new T.MeshPhysicalMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.2,
      roughness: 0.1,
      side: T.DoubleSide,
      depthWrite: false,
    }),
    canopyGlass: new T.MeshPhysicalMaterial({
      color: 0x1e3a5f,
      transparent: true,
      opacity: 0.16,
      roughness: 0.12,
      side: T.DoubleSide,
      depthWrite: false,
    }),
    flapRubber: new T.MeshStandardMaterial({
      color: 0x293548,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.2,
      roughness: 0.85,
    }),
    rescueCord: new T.MeshStandardMaterial({
      color: 0xff5a1f,
      emissive: 0xff5a1f,
      emissiveIntensity: 0.65,
      roughness: 0.35,
    }),
    electricBtn: new T.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.4,
      roughness: 0.3,
    }),
    temperedStrike: new T.MeshBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.92,
      side: T.DoubleSide,
    }),
    laminatedCross: new T.MeshBasicMaterial({
      color: 0xef4444,
      transparent: true,
      opacity: 0.86,
      side: T.DoubleSide,
    }),
  };

  const interactiveTargets = new Map();
  const cabinHitSurfaces = [];
  const edgeLines = [];

  function addEdgeWire(mesh, material = mats.bodyWire) {
    const edges = new T.EdgesGeometry(mesh.geometry, 24);
    const line = new T.LineSegments(edges, material);
    mesh.add(line);
    edgeLines.push(line);
    return line;
  }

  function registerZoneMesh(zoneId, mesh) {
    mesh.userData.zoneId = zoneId;
    interactiveTargets.set(zoneId, mesh);
    return mesh;
  }

  // 1. Skateboard Chassis & HV Battery Floorpan
  const chassisGroup = new T.Group();
  const floorPan = new T.Mesh(new T.BoxGeometry(1.74, 0.10, 4.18), mats.chassis);
  floorPan.position.set(0, 0.20, 0);
  chassisGroup.add(floorPan);
  cabinHitSurfaces.push(floorPan);
  addEdgeWire(floorPan);

  const batteryPack = new T.Mesh(new T.BoxGeometry(1.44, 0.08, 2.56), mats.batteryPack);
  batteryPack.position.set(0, 0.12, -0.02);
  chassisGroup.add(batteryPack);

  const hvLine = new T.Mesh(new T.BoxGeometry(0.05, 0.02, 2.50), mats.hvBusbar);
  hvLine.position.set(0, 0.165, -0.02);
  chassisGroup.add(hvLine);

  // 4 Wheels & Tires
  const wheelCoords = [
    [0.86, 0.33, 1.40],
    [-0.86, 0.33, 1.40],
    [0.86, 0.33, -1.40],
    [-0.86, 0.33, -1.40],
  ];
  const tireGeo = new T.CylinderGeometry(0.33, 0.33, 0.21, 24);
  tireGeo.rotateZ(Math.PI / 2);
  const rimGeo = new T.CylinderGeometry(0.21, 0.21, 0.22, 16);
  rimGeo.rotateZ(Math.PI / 2);

  for (const [wx, wy, wz] of wheelCoords) {
    const wGroup = new T.Group();
    wGroup.position.set(wx, wy, wz);
    const tire = new T.Mesh(tireGeo, mats.tire);
    const rim = new T.Mesh(rimGeo, mats.alloyRim);
    wGroup.add(tire, rim);
    chassisGroup.add(wGroup);
  }
  root.add(chassisGroup);

  // 2. Aerodynamic EV Upper Body Shell, Pillars & Lightbars
  const bodyGroup = new T.Group();

  // Front nose / frunk
  const frontHood = new T.Mesh(new T.BoxGeometry(1.72, 0.44, 1.12), mats.bodyShell);
  frontHood.position.set(0, 0.56, 1.62);
  frontHood.rotation.x = 0.11;
  addEdgeWire(frontHood);
  bodyGroup.add(frontHood);

  // Front DRL Cyan Lightbar
  const drlBar = new T.Mesh(
    new T.BoxGeometry(1.56, 0.035, 0.04),
    new T.MeshBasicMaterial({ color: 0x22d3ee })
  );
  drlBar.position.set(0, 0.64, 2.18);
  bodyGroup.add(drlBar);

  // Rear Bumper + Tail Lightbar
  const rearLower = new T.Mesh(new T.BoxGeometry(1.72, 0.48, 0.62), mats.bodyShell);
  rearLower.position.set(0, 0.52, -1.94);
  addEdgeWire(rearLower);
  bodyGroup.add(rearLower);

  const tailBar = new T.Mesh(
    new T.BoxGeometry(1.58, 0.04, 0.04),
    new T.MeshBasicMaterial({ color: 0xff3b30 })
  );
  tailBar.position.set(0, 0.84, -2.23);
  bodyGroup.add(tailBar);

  // B-Pillars (Left & Right)
  const bPillarGeo = new T.BoxGeometry(0.06, 1.08, 0.12);
  const leftBPillar = new T.Mesh(bPillarGeo, mats.chassis);
  leftBPillar.position.set(0.84, 0.84, -0.06);
  const rightBPillar = new T.Mesh(bPillarGeo, mats.chassis);
  rightBPillar.position.set(-0.84, 0.84, -0.06);
  bodyGroup.add(leftBPillar, rightBPillar);

  // Roof Rails & Panoramic Roof Canopy
  const greenhouseGroup = new T.Group();
  const leftRoofRail = new T.Mesh(new T.BoxGeometry(0.06, 0.06, 2.10), mats.chassis);
  leftRoofRail.position.set(0.76, 1.44, -0.18);
  const rightRoofRail = new T.Mesh(new T.BoxGeometry(0.06, 0.06, 2.10), mats.chassis);
  rightRoofRail.position.set(-0.76, 1.44, -0.18);
  greenhouseGroup.add(leftRoofRail, rightRoofRail);

  // A-Pillars
  const aPillarGeo = new T.BoxGeometry(0.06, 0.72, 0.07);
  for (const side of [1, -1]) {
    const aPillar = new T.Mesh(aPillarGeo, mats.chassis);
    aPillar.position.set(side * 0.79, 1.13, 0.98);
    aPillar.rotation.x = -0.58;
    aPillar.rotation.z = side * 0.12;
    greenhouseGroup.add(aPillar);

    const cPillar = new T.Mesh(new T.BoxGeometry(0.06, 0.68, 0.10), mats.chassis);
    cPillar.position.set(side * 0.78, 1.15, -1.42);
    cPillar.rotation.x = 0.56;
    cPillar.rotation.z = side * 0.10;
    greenhouseGroup.add(cPillar);
  }

  // Front Laminated Windshield
  const windshield = new T.Mesh(new T.PlaneGeometry(1.50, 0.76), mats.canopyGlass);
  windshield.position.set(0, 1.13, 1.00);
  windshield.rotation.x = -0.94;
  windshield.userData.glassPane = { id: 'windshield', width: 1.50, height: 0.76, planeAxis: 'xy' };
  addEdgeWire(windshield);
  greenhouseGroup.add(windshield);

  // Panoramic Roof Glass
  const roofCanopy = new T.Mesh(new T.PlaneGeometry(1.44, 1.96), mats.canopyGlass);
  roofCanopy.position.set(0, 1.46, -0.18);
  roofCanopy.rotation.x = -Math.PI / 2;
  roofCanopy.userData.glassPane = { id: 'roof', width: 1.44, height: 1.96, planeAxis: 'xy' };
  addEdgeWire(roofCanopy);
  greenhouseGroup.add(roofCanopy);

  // Right-side closed door panels for silhouette completeness
  const rightSideBody = new T.Mesh(new T.BoxGeometry(0.07, 0.68, 2.02), mats.bodyShell);
  rightSideBody.position.set(-0.85, 0.62, -0.04);
  addEdgeWire(rightSideBody);
  bodyGroup.add(rightSideBody, greenhouseGroup);
  root.add(bodyGroup);

  // 3. Dashboard, Steering Wheel & Center Console
  const cockpitGroup = new T.Group();
  const dash = new T.Mesh(new T.BoxGeometry(1.56, 0.38, 0.44), mats.doorTrim);
  dash.position.set(0, 0.74, 0.98);
  cockpitGroup.add(dash);

  const centerScreen = new T.Mesh(
    new T.BoxGeometry(0.36, 0.22, 0.03),
    new T.MeshStandardMaterial({
      color: 0x0f172a,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.25,
      roughness: 0.2,
    })
  );
  centerScreen.position.set(0.0, 0.92, 0.80);
  cockpitGroup.add(centerScreen);

  const steeringWheel = new T.Mesh(new T.TorusGeometry(0.16, 0.022, 12, 28), mats.armrest);
  steeringWheel.position.set(0.42, 0.86, 0.70);
  steeringWheel.rotation.x = -0.32;
  cockpitGroup.add(steeringWheel);

  const centerConsole = new T.Mesh(new T.BoxGeometry(0.28, 0.34, 1.08), mats.armrest);
  centerConsole.position.set(0, 0.44, 0.36);
  cockpitGroup.add(centerConsole);
  cabinHitSurfaces.push(centerConsole);
  root.add(cockpitGroup);

  // 4. 4 Bucket Seats + Removable Headrest Steel Prongs + Foldable Rear Backrest
  const seatsGroup = new T.Group();
  function createSeat({ x, z, isFrontDriver = false, foldableRear = false }) {
    const seatGroup = new T.Group();
    const cushion = new T.Mesh(new T.BoxGeometry(0.48, 0.14, 0.50), mats.seatLeather);
    cushion.position.set(x, 0.40, z);
    seatGroup.add(cushion);

    const backrestHolder = new T.Group();
    if (foldableRear) {
      backrestHolder.position.copy(REAR_BACKREST_PIVOT);
    } else {
      backrestHolder.position.set(x, 0.52, z - 0.18);
    }

    const backrest = new T.Mesh(new T.BoxGeometry(0.46, 0.54, 0.12), mats.seatLeather);
    backrest.position.set(foldableRear ? x - REAR_BACKREST_PIVOT.x : 0, 0.26, 0);
    backrest.rotation.x = -0.14;
    backrestHolder.add(backrest);

    // Dual Chrome Steel Headrest Prongs
    const prongGroup = new T.Group();
    const localX = foldableRear ? x - REAR_BACKREST_PIVOT.x : 0;
    for (const px of [-0.08, 0.08]) {
      const rod = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.18, 10), mats.chromeSteel);
      rod.position.set(localX + px, 0.56, -0.03);
      prongGroup.add(rod);
    }
    const headrest = new T.Mesh(new T.BoxGeometry(0.26, 0.16, 0.10), mats.armrest);
    headrest.position.set(localX, 0.66, -0.04);
    prongGroup.add(headrest);

    if (isFrontDriver) {
      const prongHit = new T.Mesh(
        new T.BoxGeometry(0.30, 0.24, 0.16),
        new T.MeshBasicMaterial({ visible: false })
      );
      prongHit.position.copy(toLocal(CABIN_ZONES['headrest-prong'].position, backrestHolder.position));
      registerZoneMesh('headrest-prong', prongHit);
      backrestHolder.add(prongHit);
    }

    backrestHolder.add(prongGroup);
    seatGroup.add(backrestHolder);
    return { seatGroup, backrestHolder, prongGroup };
  }

  const flSeat = createSeat({ x: 0.42, z: 0.36, isFrontDriver: true });
  const frSeat = createSeat({ x: -0.42, z: 0.36 });
  const rlSeat = createSeat({ x: 0.42, z: -0.68, foldableRear: true });
  const rrSeat = createSeat({ x: -0.42, z: -0.68 });
  seatsGroup.add(flSeat.seatGroup, frSeat.seatGroup, rlSeat.seatGroup, rrSeat.seatGroup);
  root.add(seatsGroup);

  // Helper to build Glass Strike Overlays (4 Emerald Corners vs Crimson Laminated Crosshatch)
  function createGlassOverlay(width, height) {
    const group = new T.Group();
    const temperedGroup = new T.Group();
    const cornerOffsets = [
      [-width * 0.38, height * 0.34],
      [width * 0.38, height * 0.34],
      [-width * 0.38, -height * 0.34],
      [width * 0.38, -height * 0.34],
    ];
    for (const [cx, cy] of cornerOffsets) {
      const ring = new T.Mesh(new T.RingGeometry(0.026, 0.042, 20), mats.temperedStrike);
      ring.position.set(0, cy, cx);
      ring.rotation.y = Math.PI / 2;
      const dot = new T.Mesh(new T.CircleGeometry(0.012, 14), mats.temperedStrike);
      dot.position.set(0, cy, cx);
      dot.rotation.y = Math.PI / 2;
      temperedGroup.add(ring, dot);
    }

    const laminatedGroup = new T.Group();
    const diagLen = Math.hypot(width * 0.82, height * 0.78);
    const barGeo = new T.PlaneGeometry(diagLen, 0.024);
    const angle = Math.atan2(height * 0.78, width * 0.82);

    const bar1 = new T.Mesh(barGeo, mats.laminatedCross);
    bar1.rotation.y = Math.PI / 2;
    bar1.rotation.x = angle;

    const bar2 = new T.Mesh(barGeo, mats.laminatedCross);
    bar2.rotation.y = Math.PI / 2;
    bar2.rotation.x = -angle;

    const borderFrame = new T.LineSegments(
      new T.EdgesGeometry(new T.BoxGeometry(0.008, height * 0.86, width * 0.88)),
      new T.LineBasicMaterial({ color: 0xef4444 })
    );
    laminatedGroup.add(bar1, bar2, borderFrame);

    group.add(temperedGroup, laminatedGroup);
    return { group, temperedGroup, laminatedGroup };
  }

  // 5. Articulated Front Left Door (Driver Door)
  const frontDoorPivot = new T.Group();
  frontDoorPivot.position.copy(FRONT_HINGE);

  const frontOuterSkin = new T.Mesh(new T.BoxGeometry(0.05, 0.66, 0.98), mats.doorOuter);
  frontOuterSkin.position.set(-0.01, 0.61, -0.50);
  addEdgeWire(frontOuterSkin);
  frontDoorPivot.add(frontOuterSkin);

  const frontInnerCard = new T.Mesh(new T.BoxGeometry(0.06, 0.60, 0.92), mats.doorTrim);
  frontInnerCard.position.set(-0.06, 0.60, -0.50);
  frontDoorPivot.add(frontInnerCard);
  cabinHitSurfaces.push(frontInnerCard);

  const frontArmrest = new T.Mesh(new T.BoxGeometry(0.09, 0.06, 0.56), mats.armrest);
  frontArmrest.position.set(-0.10, 0.66, -0.50);
  frontDoorPivot.add(frontArmrest);
  cabinHitSurfaces.push(frontArmrest);

  const frontPocketBin = new T.Mesh(new T.BoxGeometry(0.09, 0.14, 0.64), mats.chassis);
  frontPocketBin.position.set(-0.09, 0.39, -0.50);
  frontDoorPivot.add(frontPocketBin);
  cabinHitSurfaces.push(frontPocketBin);

  // Front Speaker Tweeter & Rotary Dial
  const frontSpeaker = new T.Mesh(
    new T.CylinderGeometry(0.055, 0.055, 0.04, 20),
    mats.armrest
  );
  frontSpeaker.rotation.z = Math.PI / 2;
  frontSpeaker.position.copy(toLocal(CABIN_ZONES['front-speaker-dial'].position, FRONT_HINGE));
  frontSpeaker.position.y -= 0.03;
  frontDoorPivot.add(frontSpeaker);

  // Front Release Sub-Zone Meshes
  function addDoorHotspot(pivot, origin, zoneId, geo, mat) {
    const mesh = new T.Mesh(geo, mat);
    mesh.position.copy(toLocal(CABIN_ZONES[zoneId].position, origin));
    registerZoneMesh(zoneId, mesh);
    pivot.add(mesh);
    return mesh;
  }

  addDoorHotspot(
    frontDoorPivot,
    FRONT_HINGE,
    'front-handle-double-pull',
    new T.BoxGeometry(0.04, 0.045, 0.13),
    mats.chromeSteel
  );
  addDoorHotspot(
    frontDoorPivot,
    FRONT_HINGE,
    'front-armrest-lever',
    new T.BoxGeometry(0.045, 0.035, 0.09),
    mats.rescueCord
  );
  addDoorHotspot(
    frontDoorPivot,
    FRONT_HINGE,
    'front-armrest-under',
    new T.BoxGeometry(0.045, 0.035, 0.09),
    mats.chromeSteel
  );
  addDoorHotspot(
    frontDoorPivot,
    FRONT_HINGE,
    'front-pocket-lever',
    new T.BoxGeometry(0.045, 0.07, 0.06),
    mats.rescueCord
  );
  addDoorHotspot(
    frontDoorPivot,
    FRONT_HINGE,
    'front-speaker-dial',
    new T.BoxGeometry(0.045, 0.04, 0.08),
    mats.chromeSteel
  );
  addDoorHotspot(
    frontDoorPivot,
    FRONT_HINGE,
    'front-electric-btn',
    new T.CylinderGeometry(0.02, 0.02, 0.03, 16).rotateZ(Math.PI / 2),
    mats.electricBtn
  );

  // Exterior Front Handle Mesh
  const exteriorHandleMesh = addDoorHotspot(
    frontDoorPivot,
    FRONT_HINGE,
    'exterior-front-handle',
    new T.BoxGeometry(0.045, 0.04, 0.20),
    mats.chromeSteel
  );

  // Front Side Window + Glass Overlay
  const frontGlassPos = toLocal(CABIN_ZONES['front-side-glass'].position, FRONT_HINGE);
  const frontWindowMesh = new T.Mesh(new T.BoxGeometry(0.016, 0.38, 0.84), mats.frontGlass);
  frontWindowMesh.position.copy(frontGlassPos);
  frontWindowMesh.userData.glassPane = { id: 'front-side', width: 0.84, height: 0.38, planeAxis: 'yz' };
  registerZoneMesh('front-side-glass', frontWindowMesh);
  addEdgeWire(frontWindowMesh);
  const frontGlassOverlay = createGlassOverlay(0.84, 0.38);
  frontGlassOverlay.group.position.copy(frontGlassPos);
  frontDoorPivot.add(frontWindowMesh, frontGlassOverlay.group);

  root.add(frontDoorPivot);

  // 6. Articulated Rear Left Door (Passenger Ride-Hail Door)
  const rearDoorPivot = new T.Group();
  rearDoorPivot.position.copy(REAR_HINGE);

  const rearOuterSkin = new T.Mesh(new T.BoxGeometry(0.05, 0.66, 0.96), mats.doorOuter);
  rearOuterSkin.position.set(-0.01, 0.61, -0.49);
  addEdgeWire(rearOuterSkin);
  rearDoorPivot.add(rearOuterSkin);

  const rearInnerCard = new T.Mesh(new T.BoxGeometry(0.06, 0.60, 0.90), mats.doorTrim);
  rearInnerCard.position.set(-0.06, 0.60, -0.49);
  rearDoorPivot.add(rearInnerCard);
  cabinHitSurfaces.push(rearInnerCard);

  const rearArmrest = new T.Mesh(new T.BoxGeometry(0.09, 0.06, 0.52), mats.armrest);
  rearArmrest.position.set(-0.10, 0.66, -0.46);
  rearDoorPivot.add(rearArmrest);
  cabinHitSurfaces.push(rearArmrest);

  const rearPocketBin = new T.Mesh(new T.BoxGeometry(0.09, 0.14, 0.60), mats.chassis);
  rearPocketBin.position.set(-0.09, 0.38, -0.47);
  rearDoorPivot.add(rearPocketBin);
  cabinHitSurfaces.push(rearPocketBin);

  addDoorHotspot(
    rearDoorPivot,
    REAR_HINGE,
    'rear-handle-double-pull',
    new T.BoxGeometry(0.04, 0.045, 0.13),
    mats.chromeSteel
  );
  addDoorHotspot(
    rearDoorPivot,
    REAR_HINGE,
    'rear-armrest-lever',
    new T.BoxGeometry(0.045, 0.035, 0.09),
    mats.chromeSteel
  );
  addDoorHotspot(
    rearDoorPivot,
    REAR_HINGE,
    'rear-pocket-lever',
    new T.BoxGeometry(0.045, 0.07, 0.06),
    mats.rescueCord
  );
  addDoorHotspot(
    rearDoorPivot,
    REAR_HINGE,
    'rear-speaker-dial',
    new T.BoxGeometry(0.045, 0.04, 0.08),
    mats.chromeSteel
  );
  const mpvSlidingLeverMesh = addDoorHotspot(
    rearDoorPivot,
    REAR_HINGE,
    'rear-sliding-lever',
    new T.BoxGeometry(0.045, 0.22, 0.045),
    mats.chromeSteel
  );
  addDoorHotspot(
    rearDoorPivot,
    REAR_HINGE,
    'rear-electric-btn',
    new T.CylinderGeometry(0.02, 0.02, 0.03, 16).rotateZ(Math.PI / 2),
    mats.electricBtn
  );

  // Articulated Rubber Pocket Flap + Hidden Red Mechanical Cord!
  const flapBasePos = toLocal(CABIN_ZONES['rear-pocket-flap'].position, REAR_HINGE);
  const flapPivot = new T.Group();
  flapPivot.position.set(flapBasePos.x + 0.03, flapBasePos.y + 0.015, flapBasePos.z);
  const rubberFlapMesh = new T.Mesh(new T.BoxGeometry(0.07, 0.014, 0.12), mats.flapRubber);
  rubberFlapMesh.position.set(-0.035, 0, 0);
  flapPivot.add(rubberFlapMesh);
  rearDoorPivot.add(flapPivot);

  const hiddenCordMesh = addDoorHotspot(
    rearDoorPivot,
    REAR_HINGE,
    'rear-pocket-flap',
    new T.TorusGeometry(0.028, 0.008, 10, 20),
    mats.rescueCord
  );
  hiddenCordMesh.rotation.y = Math.PI / 2;

  // Rear Side Window + Glass Overlay
  const rearGlassPos = toLocal(CABIN_ZONES['rear-side-glass'].position, REAR_HINGE);
  const rearWindowMesh = new T.Mesh(new T.BoxGeometry(0.016, 0.38, 0.80), mats.rearGlass);
  rearWindowMesh.position.copy(rearGlassPos);
  rearWindowMesh.userData.glassPane = { id: 'rear-side', width: 0.80, height: 0.38, planeAxis: 'yz' };
  registerZoneMesh('rear-side-glass', rearWindowMesh);
  addEdgeWire(rearWindowMesh);
  const rearGlassOverlay = createGlassOverlay(0.80, 0.38);
  rearGlassOverlay.group.position.copy(rearGlassPos);
  rearDoorPivot.add(rearWindowMesh, rearGlassOverlay.group);

  root.add(rearDoorPivot);

  // 7. Articulated Rear Tailgate & Trunk Emergency Latch
  const tailgatePivot = new T.Group();
  tailgatePivot.position.copy(TAILGATE_HINGE);

  const tailgateDoor = new T.Mesh(new T.BoxGeometry(1.48, 0.66, 0.06), mats.doorOuter);
  tailgateDoor.position.set(0, -0.44, -0.36);
  tailgateDoor.rotation.x = 0.42;
  addEdgeWire(tailgateDoor);
  tailgatePivot.add(tailgateDoor);

  const trunkLatchMesh = new T.Mesh(new T.BoxGeometry(0.14, 0.06, 0.06), mats.rescueCord);
  trunkLatchMesh.position.copy(toLocal(CABIN_ZONES['trunk-emergency-latch'].position, TAILGATE_HINGE));
  registerZoneMesh('trunk-emergency-latch', trunkLatchMesh);
  tailgatePivot.add(trunkLatchMesh);
  cabinHitSurfaces.push(tailgateDoor);

  root.add(tailgatePivot);

  // 8. v1.2.0 3D Flood Water Plane & Hydrostatic Door-Pressure Arrows
  const glassTargets = [frontWindowMesh, rearWindowMesh, windshield, roofCanopy];
  const glassEffectsGroup = new T.Group();
  root.add(glassEffectsGroup);

  const crackDecals = [];
  const activeShards = [];
  const activeRipples = [];
  const shatteredPanes = new Set();

  const floodGroup = new T.Group();
  floodGroup.visible = false;
  const waterVolumeMat = new T.MeshPhysicalMaterial({
    color: 0x0284c7,
    emissive: 0x0369a1,
    emissiveIntensity: 0.28,
    transparent: true,
    opacity: 0.34,
    roughness: 0.14,
    depthWrite: false,
    side: T.DoubleSide,
  });
  const waterVolumeMesh = new T.Mesh(new T.BoxGeometry(5.2, 1.0, 6.2), waterVolumeMat);
  const waterSurfaceGrid = new T.GridHelper(5.2, 18, 0x38bdf8, 0x0ea5e9);
  waterSurfaceGrid.material.transparent = true;
  waterSurfaceGrid.material.opacity = 0.55;

  // Glowing inward pressure arrows pushing against left doors when flood locks them
  const pressureArrowsGroup = new T.Group();
  const pressureArrowMat = new T.MeshBasicMaterial({ color: 0xef4444 });
  for (const pz of [0.46, -0.48]) {
    const pArrow = new T.Group();
    const shaft = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.22, 10), pressureArrowMat);
    shaft.rotation.z = Math.PI / 2;
    shaft.position.x = 0.12;
    const cone = new T.Mesh(new T.ConeGeometry(0.036, 0.08, 14), pressureArrowMat);
    cone.rotation.z = Math.PI / 2;
    pArrow.add(shaft, cone);
    pArrow.position.set(0.96, 0.58, pz);
    pressureArrowsGroup.add(pArrow);
  }
  floodGroup.add(waterVolumeMesh, waterSurfaceGrid, pressureArrowsGroup);
  root.add(floodGroup);

  // Animation targets smoothly interpolated each frame
  const animTargets = {
    frontDoorAngle: 0,
    rearDoorAngle: 0,
    rearSlideX: 0,
    rearSlideZ: 0,
    flapLiftAngle: 0,
    tailgateAngle: 0,
    rearSeatFoldAngle: 0,
  };

  let currentVehicle = null;
  let currentVisualMode = 'tactical';
  let currentFocusArea = 'rear';
  let hammerGuideVisible = false;
  let floodState = { percent: 0, waterY: 0, doorPressureKg: 0, phase: 'dry' };
  let simElapsed = 0;

  function refreshGlassVisuals() {
    if (!currentVehicle) return;
    const isFrontLam = currentVehicle.glassSpec.frontSide === 'laminated';
    const isRearLam = currentVehicle.glassSpec.rearSide === 'laminated';
    const showGlassDetail =
      hammerGuideVisible || currentFocusArea === 'glass' || currentVisualMode === 'xray';

    frontWindowMesh.visible = !shatteredPanes.has('front-side');
    rearWindowMesh.visible = !shatteredPanes.has('rear-side');
    windshield.visible = !shatteredPanes.has('windshield');
    roofCanopy.visible = !shatteredPanes.has('roof');

    mats.frontGlass.color.setHex(isFrontLam ? 0xef4444 : 0x10b981);
    mats.frontGlass.opacity = showGlassDetail ? 0.32 : 0.17;

    mats.rearGlass.color.setHex(isRearLam ? 0xef4444 : 0x10b981);
    mats.rearGlass.opacity = showGlassDetail ? 0.32 : 0.17;

    frontGlassOverlay.group.visible = !shatteredPanes.has('front-side');
    frontGlassOverlay.temperedGroup.visible = !isFrontLam && showGlassDetail;
    frontGlassOverlay.laminatedGroup.visible = isFrontLam && showGlassDetail;

    rearGlassOverlay.group.visible = !shatteredPanes.has('rear-side');
    rearGlassOverlay.temperedGroup.visible = !isRearLam && showGlassDetail;
    rearGlassOverlay.laminatedGroup.visible = isRearLam && showGlassDetail;
  }

  function setHammerGuide(active = false) {
    hammerGuideVisible = Boolean(active);
    refreshGlassVisuals();
  }

  function resetGlassState() {
    shatteredPanes.clear();
    for (const decal of crackDecals) {
      if (decal.parent) decal.parent.remove(decal);
      decal.geometry.dispose();
      decal.material.dispose();
    }
    crackDecals.length = 0;

    while (glassEffectsGroup.children.length > 0) {
      const c = glassEffectsGroup.children[0];
      glassEffectsGroup.remove(c);
      if (c.geometry) c.geometry.dispose();
      if (c.material) c.material.dispose();
    }
    activeShards.length = 0;
    activeRipples.length = 0;
    refreshGlassVisuals();
  }

  function resolvePaneMaterial(paneId) {
    if (paneId === 'windshield') return 'laminated';
    if (!currentVehicle) return 'tempered';
    if (paneId === 'front-side') return currentVehicle.glassSpec.frontSide;
    if (paneId === 'rear-side') return currentVehicle.glassSpec.rearSide;
    if (paneId === 'roof') return currentVehicle.glassSpec.roof;
    return 'tempered';
  }

  function spawnSpiderwebCrack(mesh, localPt, planeAxis) {
    const verts = [];
    const spokes = 9;
    const maxR = 0.15;
    for (let i = 0; i < spokes; i += 1) {
      const a = (i / spokes) * Math.PI * 2 + (i % 2) * 0.18;
      const r = maxR * (0.72 + ((i * 37) % 10) * 0.035);
      const u = Math.cos(a) * r;
      const v = Math.sin(a) * r;
      if (planeAxis === 'yz') {
        verts.push(0.012, localPt.y, localPt.z, 0.012, localPt.y + v, localPt.z + u);
      } else {
        verts.push(localPt.x, localPt.y, 0.01, localPt.x + u, localPt.y + v, 0.01);
      }
    }
    // Concentric spiderweb rings
    for (const ringR of [0.05, 0.105]) {
      for (let i = 0; i < spokes; i += 1) {
        const a1 = (i / spokes) * Math.PI * 2;
        const a2 = ((i + 1) / spokes) * Math.PI * 2;
        if (planeAxis === 'yz') {
          verts.push(
            0.012,
            localPt.y + Math.sin(a1) * ringR,
            localPt.z + Math.cos(a1) * ringR,
            0.012,
            localPt.y + Math.sin(a2) * ringR,
            localPt.z + Math.cos(a2) * ringR
          );
        } else {
          verts.push(
            localPt.x + Math.cos(a1) * ringR,
            localPt.y + Math.sin(a1) * ringR,
            0.01,
            localPt.x + Math.cos(a2) * ringR,
            localPt.y + Math.sin(a2) * ringR,
            0.01
          );
        }
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(verts, 3));
    const mat = new T.LineBasicMaterial({ color: 0xf87171 });
    const lines = new T.LineSegments(geo, mat);
    mesh.add(lines);
    crackDecals.push(lines);
  }

  function spawnBounceRipple(worldPt) {
    const ring = new T.Mesh(
      new T.RingGeometry(0.02, 0.038, 24),
      new T.MeshBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.95,
        side: T.DoubleSide,
      })
    );
    ring.position.copy(worldPt);
    ring.rotation.y = Math.PI / 2;
    glassEffectsGroup.add(ring);
    activeRipples.push({ mesh: ring, age: 0 });
  }

  function spawnShatterShards(worldPt) {
    const shardGeo = new T.TetrahedronGeometry(0.032, 0);
    for (let i = 0; i < 26; i += 1) {
      const shardMat = new T.MeshPhysicalMaterial({
        color: i % 3 === 0 ? 0x67e8f9 : 0x34d399,
        transparent: true,
        opacity: 0.88,
        roughness: 0.1,
      });
      const shard = new T.Mesh(shardGeo.clone(), shardMat);
      shard.position.set(
        worldPt.x + (Math.random() - 0.5) * 0.08,
        worldPt.y + (Math.random() - 0.5) * 0.24,
        worldPt.z + (Math.random() - 0.5) * 0.42
      );
      glassEffectsGroup.add(shard);
      activeShards.push({
        mesh: shard,
        vel: new T.Vector3(
          0.65 + Math.random() * 1.15,
          0.35 + Math.random() * 0.95,
          (Math.random() - 0.5) * 1.25
        ),
        rotVel: new T.Vector3(
          (Math.random() - 0.5) * 11,
          (Math.random() - 0.5) * 11,
          (Math.random() - 0.5) * 11
        ),
        age: 0,
      });
    }
    shardGeo.dispose();
  }

  function strikeGlassPane(mesh, worldHitPoint) {
    if (!mesh || !mesh.userData.glassPane) return null;
    const pane = mesh.userData.glassPane;
    if (shatteredPanes.has(pane.id)) return null;

    root.updateMatrixWorld(true);
    const localPt = mesh.worldToLocal(worldHitPoint.clone());
    const material = resolvePaneMaterial(pane.id);

    let nx = 0;
    let ny = 0;
    if (pane.planeAxis === 'yz') {
      nx = Math.abs(localPt.z) / (pane.width * 0.5);
      ny = Math.abs(localPt.y) / (pane.height * 0.5);
    } else {
      nx = Math.abs(localPt.x) / (pane.width * 0.5);
      ny = Math.abs(localPt.y) / (pane.height * 0.5);
    }

    const isCornerHit = (nx >= 0.40 && ny >= 0.32) || Math.max(nx, ny) >= 0.76;

    if (material === 'laminated') {
      spawnSpiderwebCrack(mesh, localPt, pane.planeAxis);
      return { outcome: 'laminated-bounce', paneId: pane.id, material, isCornerHit };
    }

    if (!isCornerHit) {
      spawnBounceRipple(worldHitPoint);
      return { outcome: 'tempered-center-bounce', paneId: pane.id, material, isCornerHit: false };
    }

    shatteredPanes.add(pane.id);
    refreshGlassVisuals();
    spawnShatterShards(worldHitPoint);
    return { outcome: 'tempered-shatter', paneId: pane.id, material, isCornerHit: true };
  }

  function setFloodLevel(percent = 0) {
    const clamped = Math.max(0, Math.min(100, Number(percent) || 0));
    if (clamped <= 0) {
      floodGroup.visible = false;
      floodState = { percent: 0, waterY: 0, doorPressureKg: 0, phase: 'dry' };
      return floodState;
    }

    floodGroup.visible = true;
    const waterY = Number((0.14 + (clamped / 100) * 1.42).toFixed(2));
    waterVolumeMesh.scale.y = Math.max(0.05, waterY);
    waterVolumeMesh.position.y = waterY * 0.5;
    waterSurfaceGrid.position.y = waterY + 0.004;

    let doorPressureKg = 0;
    let phase = 'golden';
    if (clamped <= 25) {
      doorPressureKg = Math.round(clamped * 3.2);
      phase = 'golden';
    } else if (clamped <= 88) {
      const ratio = (clamped - 25) / 63;
      doorPressureKg = Math.round(140 + Math.sin(ratio * Math.PI * 0.78) * 440);
      phase = 'locked';
    } else {
      doorPressureKg = Math.round((100 - clamped) * 4.5);
      phase = 'equalized';
    }

    pressureArrowsGroup.visible = phase === 'locked';
    pressureArrowsGroup.position.y = Math.min(0.32, Math.max(-0.14, waterY - 0.68));

    floodState = { percent: clamped, waterY, doorPressureKg, phase };

    // If external hydrostatic pressure now locks hinged doors, pin them back!
    if (phase === 'locked') {
      if (animTargets.frontDoorAngle < -0.06) animTargets.frontDoorAngle = -0.05;
      if (animTargets.rearDoorAngle < -0.06) animTargets.rearDoorAngle = -0.05;
    }

    return floodState;
  }

  function applyVehicle(vehicle) {
    currentVehicle = vehicle;
    resetGlassState();

    // Subtle greenhouse height scale for Sedan vs SUV vs MPV (without shifting door hinges!)
    const ghScaleY = vehicle.bodyStyle === 'mpv' ? 1.09 : vehicle.bodyStyle === 'suv' ? 1.04 : 0.96;
    greenhouseGroup.scale.set(1, ghScaleY, 1);

    mpvSlidingLeverMesh.visible = vehicle.bodyStyle === 'mpv';

    // Exterior handle visual styling
    const extType = vehicle.exteriorHandle.type;
    if (extType === 'traditional') {
      exteriorHandleMesh.scale.set(1.35, 1.1, 1.0);
      exteriorHandleMesh.position.x = 0.92 - FRONT_HINGE.x;
    } else if (extType === 'flip-lever' || extType === 'flush-pop') {
      exteriorHandleMesh.scale.set(0.65, 0.85, 1.05);
      exteriorHandleMesh.position.x = 0.905 - FRONT_HINGE.x;
    } else {
      exteriorHandleMesh.scale.set(0.55, 1.15, 0.9);
      exteriorHandleMesh.position.x = 0.90 - FRONT_HINGE.x;
    }

    refreshGlassVisuals();
    setActiveZoneFocus(currentFocusArea, { openDoorPreview: false });
  }

  function setVisualMode(mode = 'tactical') {
    currentVisualMode = mode;
    if (mode === 'xray') {
      mats.bodyShell.color.setHex(0x082f49);
      mats.bodyShell.opacity = 0.13;
      mats.doorOuter.opacity = 0.18;
      mats.doorTrim.color.setHex(0x0c192c);
      mats.bodyWire.color.setHex(0x22d3ee);
      mats.bodyWire.opacity = 0.72;
    } else if (mode === 'blueprint') {
      mats.bodyShell.color.setHex(0x1d3557);
      mats.bodyShell.opacity = 0.24;
      mats.doorOuter.opacity = 0.34;
      mats.doorTrim.color.setHex(0x1b2d48);
      mats.bodyWire.color.setHex(0x93c5fd);
      mats.bodyWire.opacity = 0.58;
    } else {
      mats.bodyShell.color.setHex(0x1b2538);
      mats.bodyShell.opacity = 0.28;
      mats.doorOuter.opacity = 0.46;
      mats.doorTrim.color.setHex(0x172030);
      mats.bodyWire.color.setHex(0x22d3ee);
      mats.bodyWire.opacity = 0.30;
    }
    refreshGlassVisuals();
  }

  function setActiveZoneFocus(area = 'rear', { openDoorPreview = true } = {}) {
    currentFocusArea = area;
    refreshGlassVisuals();

    // Reset targets first
    animTargets.frontDoorAngle = 0;
    animTargets.rearDoorAngle = 0;
    animTargets.rearSlideX = 0;
    animTargets.rearSlideZ = 0;
    animTargets.flapLiftAngle = 0;
    animTargets.tailgateAngle = 0;
    animTargets.rearSeatFoldAngle = 0;

    if (!openDoorPreview || !currentVehicle) return { blockedByWater: false, doorPressureKg: 0 };

    const waterPinned = floodState.phase === 'locked';

    if (area === 'front') {
      animTargets.frontDoorAngle = waterPinned ? -0.055 : -0.52;
      return { blockedByWater: waterPinned, doorPressureKg: floodState.doorPressureKg };
    } else if (area === 'rear') {
      if (currentVehicle.rearRelease.zoneId === 'rear-pocket-flap') {
        animTargets.flapLiftAngle = -0.95;
      }
      if (currentVehicle.bodyStyle === 'mpv') {
        animTargets.rearSlideX = waterPinned ? 0.03 : 0.11;
        animTargets.rearSlideZ = waterPinned ? -0.06 : -0.54;
      } else {
        animTargets.rearDoorAngle = waterPinned ? -0.055 : -0.52;
      }
      return { blockedByWater: waterPinned, doorPressureKg: floodState.doorPressureKg };
    } else if (area === 'trunk') {
      animTargets.tailgateAngle = 0.68;
      if (currentVehicle.trunkRelease.canFoldRearSeat) {
        animTargets.rearSeatFoldAngle = 0.72;
      }
    }
    return { blockedByWater: false, doorPressureKg: floodState.doorPressureKg };
  }

  function triggerEscapeAction(area) {
    return setActiveZoneFocus(area, { openDoorPreview: true });
  }

  function updateAnimation(dt) {
    simElapsed += dt;
    const k = Math.min(1, dt * 6.5);
    frontDoorPivot.rotation.y += (animTargets.frontDoorAngle - frontDoorPivot.rotation.y) * k;
    rearDoorPivot.rotation.y += (animTargets.rearDoorAngle - rearDoorPivot.rotation.y) * k;

    const targetRearX = REAR_HINGE.x + animTargets.rearSlideX;
    const targetRearZ = REAR_HINGE.z + animTargets.rearSlideZ;
    rearDoorPivot.position.x += (targetRearX - rearDoorPivot.position.x) * k;
    rearDoorPivot.position.z += (targetRearZ - rearDoorPivot.position.z) * k;

    flapPivot.rotation.z += (animTargets.flapLiftAngle - flapPivot.rotation.z) * k;
    tailgatePivot.rotation.x += (animTargets.tailgateAngle - tailgatePivot.rotation.x) * k;
    rlSeat.backrestHolder.rotation.x +=
      (animTargets.rearSeatFoldAngle - rlSeat.backrestHolder.rotation.x) * k;

    // Animate flood water wave & pressure arrows
    if (floodGroup.visible) {
      waterSurfaceGrid.position.x = Math.sin(simElapsed * 1.9) * 0.06;
      if (pressureArrowsGroup.visible) {
        pressureArrowsGroup.position.x = Math.sin(simElapsed * 8.0) * 0.025;
      }
    }

    // Animate expanding center-bounce ripples
    for (let i = activeRipples.length - 1; i >= 0; i -= 1) {
      const r = activeRipples[i];
      r.age += dt;
      r.mesh.scale.setScalar(1 + r.age * 7.5);
      r.mesh.material.opacity = Math.max(0, 0.95 - r.age * 2.4);
      if (r.age >= 0.42) {
        glassEffectsGroup.remove(r.mesh);
        r.mesh.geometry.dispose();
        r.mesh.material.dispose();
        activeRipples.splice(i, 1);
      }
    }

    // Animate 3D shattered glass shards
    for (let i = activeShards.length - 1; i >= 0; i -= 1) {
      const s = activeShards[i];
      s.age += dt;
      s.vel.y -= 5.2 * dt;
      s.mesh.position.addScaledVector(s.vel, dt);
      s.mesh.rotation.x += s.rotVel.x * dt;
      s.mesh.rotation.y += s.rotVel.y * dt;
      s.mesh.rotation.z += s.rotVel.z * dt;
      s.mesh.material.opacity = Math.max(0, 0.9 - s.age * 0.72);
      if (s.age >= 1.25 || s.mesh.position.y < 0.02) {
        glassEffectsGroup.remove(s.mesh);
        s.mesh.geometry.dispose();
        s.mesh.material.dispose();
        activeShards.splice(i, 1);
      }
    }
  }

  function getZoneWorldPosition(zoneId, out = new T.Vector3()) {
    const mesh = interactiveTargets.get(zoneId);
    if (mesh) {
      root.updateMatrixWorld(true);
      return mesh.getWorldPosition(out);
    }
    const zone = CABIN_ZONES[zoneId];
    if (zone) {
      return out.set(zone.position[0], zone.position[1], zone.position[2]);
    }
    return out.set(0, 0.7, 0);
  }

  return {
    root,
    mats,
    interactiveTargets,
    cabinHitSurfaces,
    glassTargets,
    applyVehicle,
    setVisualMode,
    setActiveZoneFocus,
    triggerEscapeAction,
    setHammerGuide,
    strikeGlassPane,
    resetGlassState,
    setFloodLevel,
    getFloodState: () => floodState,
    updateAnimation,
    getZoneWorldPosition,
  };
}
