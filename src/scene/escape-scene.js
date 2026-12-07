/**
 * PoMen (破门) — Interactive Three.js 3D EV Cabin Escape Stage & Blind-Drill Raycaster
 */
import * as T from '../vendor/three.module.js';
import { OrbitControls } from '../vendor/OrbitControls.js';
import { CABIN_ZONES, CAMERA_PRESETS } from '../data/zones.js';
import { createEvCabinModel } from './car-model.js';

const BEACON_AREAS = ['front', 'rear', 'glass', 'trunk', 'exterior'];

export class EscapeAtlasScene {
  constructor(container, options = {}) {
    if (!container) {
      throw new Error('EscapeAtlasScene requires a valid DOM container element.');
    }
    this.container = container;
    this.onSelectArea = options.onSelectArea || null;
    this.onFrameOverlay = options.onFrameOverlay || null;
    this.onDrillAttempt = options.onDrillAttempt || null;
    this.onGlassStrike = options.onGlassStrike || null;

    this.vehicle = null;
    this.activeArea = options.initialArea || 'rear';
    this.visualMode = options.initialMode || 'tactical';
    this.hammerMode = false;
    this.drillState = null; // { active: boolean, targetZoneId: string, targetArea: string }
    this.disposed = false;
    this.webglAvailable = true;

    this._pointerDown = { x: 0, y: 0 };
    this._camLerp = null;
    this._clock = new T.Clock();
    this._raycaster = new T.Raycaster();
    this._ndc = new T.Vector2();
    this._tmpVec = new T.Vector3();
    this._tmpVec2 = new T.Vector3();

    this._initStage();
  }

  _initStage() {
    this.scene = new T.Scene();
    this.scene.background = new T.Color(0x090b10);

    const width = Math.max(this.container.clientWidth || 800, 1);
    const height = Math.max(this.container.clientHeight || 600, 1);

    this.camera = new T.PerspectiveCamera(42, width / height, 0.08, 45);
    const defaultPreset = CAMERA_PRESETS.cabin;
    this.camera.position.set(...defaultPreset.position);

    try {
      this.renderer = new T.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      this.webglAvailable = false;
      this._renderFallbackNotice();
      return;
    }

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height);
    this.renderer.toneMapping = T.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.minDistance = 0.55;
    this.controls.maxDistance = 7.5;
    this.controls.maxPolarAngle = Math.PI * 0.52;
    this.controls.target.set(...defaultPreset.target);

    this._controlsStartListener = () => {
      this._camLerp = null;
    };
    this.controls.addEventListener('start', this._controlsStartListener);

    // Studio + Tactical Rim Lighting
    this.hemiLight = new T.HemisphereLight(0xdbeafe, 0x0f172a, 1.35);
    this.keyLight = new T.DirectionalLight(0xffffff, 1.65);
    this.keyLight.position.set(3.8, 5.2, 3.2);

    this.rimLight = new T.DirectionalLight(0x22d3ee, 0.95);
    this.rimLight.position.set(-3.5, 2.6, -3.2);

    this.cabinInteriorLight = new T.PointLight(0xffedd5, 1.1, 3.6);
    this.cabinInteriorLight.position.set(0.1, 1.24, -0.05);

    this.scene.add(this.hemiLight, this.keyLight, this.rimLight, this.cabinInteriorLight);

    // Tactical Floor Grid & LiDAR Range Ring
    this.gridHelper = new T.GridHelper(10, 24, 0x22d3ee, 0x162032);
    this.gridHelper.position.y = 0.002;
    this.gridHelper.material.transparent = true;
    this.gridHelper.material.opacity = 0.42;

    this.rangeRing = new T.Mesh(
      new T.RingGeometry(2.55, 2.58, 64),
      new T.MeshBasicMaterial({
        color: 0xff5a1f,
        transparent: true,
        opacity: 0.35,
        side: T.DoubleSide,
      })
    );
    this.rangeRing.rotation.x = -Math.PI / 2;
    this.rangeRing.position.y = 0.005;
    this.scene.add(this.gridHelper, this.rangeRing);

    // Articulated 3D EV Cabin
    this.cabinModel = createEvCabinModel();
    this.scene.add(this.cabinModel.root);

    // 5 Dynamic 3D Rescue Beacons + Directional Vector Arrow + Drill Correction Group
    this.beaconsGroup = new T.Group();
    this.beacons = new Map();
    for (const area of BEACON_AREAS) {
      const beacon = this._createBeaconNode(area);
      this.beacons.set(area, beacon);
      this.beaconsGroup.add(beacon.group);
    }
    this.scene.add(this.beaconsGroup);

    this.vectorArrow = this._createVectorArrow();
    this.scene.add(this.vectorArrow.group);

    this.drillFeedbackGroup = new T.Group();
    this.scene.add(this.drillFeedbackGroup);

    this.setVisualMode(this.visualMode);
    this._bindEvents();
    this._animate = this._animate.bind(this);
    this._rafId = requestAnimationFrame(this._animate);
  }

  _renderFallbackNotice() {
    const fallback = document.createElement('div');
    fallback.className = 'webgl-fallback-card';
    fallback.innerHTML = `
      <strong>3D 战术视图当前处于离线简图模式</strong>
      <p>当前环境未启用 WebGL 硬件加速，左侧车型检索与右侧断电逃生步骤档案仍可完整使用。</p>
    `;
    this.container.appendChild(fallback);
  }

  _createBeaconNode(area) {
    const group = new T.Group();
    const coreMat = new T.MeshBasicMaterial({ color: 0xff5a1f });
    const pulseMat = new T.MeshBasicMaterial({
      color: 0xff5a1f,
      transparent: true,
      opacity: 0.45,
      side: T.DoubleSide,
    });

    const core = new T.Mesh(new T.SphereGeometry(0.032, 16, 16), coreMat);
    const halo = new T.Mesh(new T.RingGeometry(0.046, 0.066, 24), pulseMat);

    core.userData.beaconArea = area;
    halo.userData.beaconArea = area;
    group.add(core, halo);

    return { area, group, core, halo, coreMat, pulseMat, zoneId: null };
  }

  _createVectorArrow() {
    const group = new T.Group();
    const mat = new T.MeshBasicMaterial({ color: 0xff5a1f });
    const shaft = new T.Mesh(new T.CylinderGeometry(0.009, 0.009, 0.16, 12), mat);
    shaft.position.y = 0.08;
    const head = new T.Mesh(new T.ConeGeometry(0.026, 0.065, 16), mat);
    head.position.y = 0.19;
    group.add(shaft, head);
    return { group, mat, basePos: new T.Vector3(), dir: new T.Vector3(0, 1, 0) };
  }

  _bindEvents() {
    const dom = this.renderer.domElement;

    this._onPointerDown = (e) => {
      this._pointerDown.x = e.clientX;
      this._pointerDown.y = e.clientY;
    };

    this._onPointerUp = (e) => {
      const moveDist = Math.hypot(e.clientX - this._pointerDown.x, e.clientY - this._pointerDown.y);
      if (moveDist > 6) return;
      this._handleStageClick(e);
    };

    dom.addEventListener('pointerdown', this._onPointerDown);
    dom.addEventListener('pointerup', this._onPointerUp);

    if (typeof ResizeObserver !== 'undefined') {
      this._resizeObserver = new ResizeObserver(() => this.resize());
      this._resizeObserver.observe(this.container);
    } else {
      this._onWinResize = () => this.resize();
      window.addEventListener('resize', this._onWinResize);
    }
  }

  resize() {
    if (!this.webglAvailable || this.disposed) return;
    const width = Math.max(this.container.clientWidth || 1, 1);
    const height = Math.max(this.container.clientHeight || 1, 1);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  setVisualMode(mode = 'tactical') {
    this.visualMode = mode;
    if (!this.webglAvailable) return;

    if (mode === 'xray') {
      this.scene.background.setHex(0x050b14);
      this.gridHelper.material.opacity = 0.62;
      this.rangeRing.material.color.setHex(0x22d3ee);
      this.hemiLight.intensity = 1.05;
      this.rimLight.intensity = 1.45;
    } else if (mode === 'blueprint') {
      this.scene.background.setHex(0x0b192c);
      this.gridHelper.material.opacity = 0.52;
      this.rangeRing.material.color.setHex(0x60a5fa);
      this.hemiLight.intensity = 1.65;
      this.rimLight.intensity = 0.9;
    } else {
      this.scene.background.setHex(0x090b10);
      this.gridHelper.material.opacity = 0.38;
      this.rangeRing.material.color.setHex(0xff5a1f);
      this.hemiLight.intensity = 1.35;
      this.rimLight.intensity = 1.0;
    }

    this.cabinModel.setVisualMode(mode);
  }

  setVehicle(vehicle, { preserveCamera = false } = {}) {
    if (!vehicle) return;
    this.vehicle = vehicle;
    if (!this.webglAvailable) return;

    this._clearDrillFeedback();
    this.cabinModel.applyVehicle(vehicle);
    this._syncBeaconsToVehicle();
    this.focusArea(this.activeArea, { moveCamera: !preserveCamera, openDoor: true });
  }

  _resolveAreaZoneId(area) {
    if (!this.vehicle) return 'rear-handle-double-pull';
    switch (area) {
      case 'front':
        return this.vehicle.frontRelease.zoneId;
      case 'rear':
        return this.vehicle.rearRelease.zoneId;
      case 'exterior':
        return 'exterior-front-handle';
      case 'trunk':
        return 'trunk-emergency-latch';
      case 'glass':
        // Highlight rear side glass if front is laminated and rear is tempered!
        if (
          this.vehicle.glassSpec.frontSide === 'laminated' &&
          this.vehicle.glassSpec.rearSide === 'tempered'
        ) {
          return 'rear-side-glass';
        }
        return 'rear-side-glass';
      default:
        return this.vehicle.rearRelease.zoneId;
    }
  }

  _resolveAreaColor(area) {
    if (!this.vehicle) return 0xff5a1f;
    if (area === 'rear') {
      return this.vehicle.rearRelease.hiddenCoverWarning ? 0xff5a1f : 0xf59e0b;
    }
    if (area === 'front') {
      return this.vehicle.frontRelease.difficulty <= 1 ? 0x10b981 : 0xff5a1f;
    }
    if (area === 'glass') {
      const bothLam =
        this.vehicle.glassSpec.frontSide === 'laminated' &&
        this.vehicle.glassSpec.rearSide === 'laminated';
      return bothLam ? 0xef4444 : 0x10b981;
    }
    if (area === 'exterior') {
      return 0x22d3ee;
    }
    return 0xf59e0b;
  }

  _syncBeaconsToVehicle() {
    if (!this.vehicle) return;
    for (const area of BEACON_AREAS) {
      const beacon = this.beacons.get(area);
      beacon.zoneId = this._resolveAreaZoneId(area);
      const hex = this._resolveAreaColor(area);
      beacon.coreMat.color.setHex(hex);
      beacon.pulseMat.color.setHex(hex);
    }
  }

  focusArea(area = 'rear', { moveCamera = true, openDoor = true } = {}) {
    this.activeArea = area;
    if (!this.webglAvailable || !this.vehicle) return { blockedByWater: false, doorPressureKg: 0 };

    const actionRes = this.cabinModel.setActiveZoneFocus(area, { openDoorPreview: openDoor });

    if (moveCamera) {
      const presetMap = {
        front: 'front-door',
        rear: 'rear-door',
        glass: 'glass',
        trunk: 'trunk',
        exterior: 'cabin',
      };
      this.setCameraPreset(presetMap[area] || 'cabin');
    }
    return actionRes || { blockedByWater: false, doorPressureKg: 0 };
  }

  setHammerMode(enabled = false) {
    this.hammerMode = Boolean(enabled);
    if (!this.webglAvailable) return;
    this.cabinModel.setHammerGuide(this.hammerMode);
    if (this.hammerMode) {
      this.setCameraPreset('glass');
    }
  }

  resetGlass() {
    if (!this.webglAvailable) return;
    this.cabinModel.resetGlassState();
  }

  setFloodLevel(percent = 0) {
    if (!this.webglAvailable) {
      return { percent: 0, waterY: 0, doorPressureKg: 0, phase: 'dry' };
    }
    return this.cabinModel.setFloodLevel(percent);
  }

  setCameraPreset(presetId = 'cabin') {
    if (!this.webglAvailable) return;
    const preset = CAMERA_PRESETS[presetId] || CAMERA_PRESETS.cabin;
    this._camLerp = {
      pos: new T.Vector3(...preset.position),
      target: new T.Vector3(...preset.target),
    };
  }

  startBlindDrill({ vehicle, targetArea = 'rear' }) {
    this.vehicle = vehicle;
    if (!this.webglAvailable) return;

    const targetZoneId =
      targetArea === 'front' ? vehicle.frontRelease.zoneId : vehicle.rearRelease.zoneId;

    this.drillState = {
      active: true,
      targetArea,
      targetZoneId,
    };

    this._clearDrillFeedback();
    this.cabinModel.applyVehicle(vehicle);
    this._syncBeaconsToVehicle();
    this.cabinModel.setActiveZoneFocus('none', { openDoorPreview: false });

    this.beaconsGroup.visible = false;
    this.vectorArrow.group.visible = false;

    this.setCameraPreset(targetArea === 'front' ? 'front-door' : 'rear-door');
  }

  endBlindDrill({ revealArea = null } = {}) {
    this.drillState = null;
    if (!this.webglAvailable) return;
    this.beaconsGroup.visible = true;
    this.vectorArrow.group.visible = true;
    if (revealArea) {
      this.focusArea(revealArea, { moveCamera: false, openDoor: true });
    }
  }

  _clearDrillFeedback() {
    if (!this.drillFeedbackGroup) return;
    while (this.drillFeedbackGroup.children.length > 0) {
      const child = this.drillFeedbackGroup.children[0];
      this.drillFeedbackGroup.remove(child);
      if (child.geometry) child.geometry.dispose();
      if (child.material) child.material.dispose();
    }
  }

  _drawDrillCorrection(hitPoint, targetPos, passed) {
    this._clearDrillFeedback();

    const hitSphere = new T.Mesh(
      new T.SphereGeometry(0.032, 16, 16),
      new T.MeshBasicMaterial({ color: passed ? 0x10b981 : 0xef4444 })
    );
    hitSphere.position.copy(hitPoint);
    this.drillFeedbackGroup.add(hitSphere);

    const targetRing = new T.Mesh(
      new T.TorusGeometry(0.058, 0.01, 12, 28),
      new T.MeshBasicMaterial({ color: 0x10b981 })
    );
    targetRing.position.copy(targetPos);
    targetRing.lookAt(this.camera.position);
    this.drillFeedbackGroup.add(targetRing);

    if (!passed) {
      const curve = new T.LineCurve3(hitPoint.clone(), targetPos.clone());
      const tube = new T.Mesh(
        new T.TubeGeometry(curve, 12, 0.008, 8, false),
        new T.MeshBasicMaterial({ color: 0x22d3ee })
      );
      this.drillFeedbackGroup.add(tube);
    }
  }

  _handleStageClick(event) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this._ndc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this._ndc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    this._raycaster.setFromCamera(this._ndc, this.camera);

    if (this.drillState && this.drillState.active) {
      const zoneMeshes = [...this.cabinModel.interactiveTargets.values()];
      const zoneHits = this._raycaster.intersectObjects(zoneMeshes, false);
      const surfaceHits = this._raycaster.intersectObjects(this.cabinModel.cabinHitSurfaces, false);

      if (zoneHits.length === 0 && surfaceHits.length === 0) return;

      const bestZoneHit = zoneHits[0] || null;
      const bestSurfaceHit = surfaceHits[0] || null;
      const clickedZoneId = bestZoneHit ? bestZoneHit.object.userData.zoneId : null;
      const hitPoint = bestZoneHit ? bestZoneHit.point.clone() : bestSurfaceHit.point.clone();

      const targetPos = this.cabinModel.getZoneWorldPosition(
        this.drillState.targetZoneId,
        new T.Vector3()
      );
      const distanceMeters = hitPoint.distanceTo(targetPos);

      const isElectricTrap =
        clickedZoneId === 'front-electric-btn' || clickedZoneId === 'rear-electric-btn';
      const isDirectZoneHit = clickedZoneId === this.drillState.targetZoneId;
      const passed = !isElectricTrap && (isDirectZoneHit || distanceMeters <= 0.21);

      this._drawDrillCorrection(hitPoint, targetPos, passed);
      this.beaconsGroup.visible = true;
      this.vectorArrow.group.visible = true;
      this.cabinModel.setActiveZoneFocus(this.drillState.targetArea, { openDoorPreview: true });
      this.drillState.active = false;

      if (this.onDrillAttempt) {
        this.onDrillAttempt({
          passed,
          distanceMeters: Number(distanceMeters.toFixed(2)),
          clickedZoneId,
          isElectricTrap,
        });
      }
      return;
    }

    // v1.2.0 Interactive Hammer Glass-Strike Sandbox
    if (this.hammerMode) {
      const visibleGlass = this.cabinModel.glassTargets.filter((m) => m.visible);
      const glassHits = this._raycaster.intersectObjects(visibleGlass, false);
      if (glassHits.length > 0) {
        const hit = glassHits[0];
        const res = this.cabinModel.strikeGlassPane(hit.object, hit.point);
        if (res && this.onGlassStrike) {
          const screenPt = this._projectToScreen(hit.point);
          this.onGlassStrike({
            ...res,
            screenX: screenPt.x,
            screenY: screenPt.y,
          });
        }
        return;
      }
    }

    // Standard Interactive Exploration Mode: click beacon or zone mesh
    const beaconPickables = [];
    for (const beacon of this.beacons.values()) {
      beaconPickables.push(beacon.core, beacon.halo);
    }
    const beaconHits = this._raycaster.intersectObjects(beaconPickables, false);
    if (beaconHits.length > 0) {
      const area = beaconHits[0].object.userData.beaconArea;
      const actionRes = this.focusArea(area, { moveCamera: true, openDoor: true });
      if (this.onSelectArea) this.onSelectArea(area, actionRes);
      return;
    }

    const zoneMeshes = [...this.cabinModel.interactiveTargets.values()];
    const zoneHits = this._raycaster.intersectObjects(zoneMeshes, false);
    if (zoneHits.length > 0) {
      const zId = zoneHits[0].object.userData.zoneId;
      const zMeta = CABIN_ZONES[zId];
      if (zMeta && BEACON_AREAS.includes(zMeta.area)) {
        const actionRes = this.focusArea(zMeta.area, { moveCamera: true, openDoor: true });
        if (this.onSelectArea) this.onSelectArea(zMeta.area, actionRes);
      }
    }
  }

  _projectToScreen(worldVec) {
    const projected = worldVec.clone().project(this.camera);
    const width = this.container.clientWidth || 1;
    const height = this.container.clientHeight || 1;
    const visible = projected.z >= -1 && projected.z <= 1;
    return {
      x: (projected.x * 0.5 + 0.5) * width,
      y: (-projected.y * 0.5 + 0.5) * height,
      visible,
    };
  }

  _animate() {
    if (this.disposed) return;
    this._rafId = requestAnimationFrame(this._animate);

    const dt = Math.min(this._clock.getDelta(), 0.05);
    const elapsed = this._clock.elapsedTime;

    if (this._camLerp) {
      const k = Math.min(1, dt * 5.2);
      this.camera.position.lerp(this._camLerp.pos, k);
      this.controls.target.lerp(this._camLerp.target, k);
      if (
        this.camera.position.distanceTo(this._camLerp.pos) < 0.015 &&
        this.controls.target.distanceTo(this._camLerp.target) < 0.015
      ) {
        this._camLerp = null;
      }
    }

    this.controls.update();
    this.cabinModel.updateAnimation(dt);

    // Update 3D beacon world positions (attached dynamically to articulated doors!)
    const screenMarkers = {};
    for (const [area, beacon] of this.beacons.entries()) {
      if (!beacon.zoneId) continue;
      this.cabinModel.getZoneWorldPosition(beacon.zoneId, this._tmpVec);
      beacon.group.position.copy(this._tmpVec);
      beacon.halo.lookAt(this.camera.position);

      const isFocused = area === this.activeArea;
      const pulse = 1 + Math.sin(elapsed * 4.6) * (isFocused ? 0.28 : 0.12);
      beacon.halo.scale.setScalar(isFocused ? pulse * 1.35 : pulse * 0.9);
      beacon.core.scale.setScalar(isFocused ? 1.25 : 0.85);
      beacon.pulseMat.opacity = isFocused ? 0.82 : 0.36;

      screenMarkers[area] = this._projectToScreen(this._tmpVec);
    }

    // Update animated directional pull vector arrow for active area
    const activeZoneId = this._resolveAreaZoneId(this.activeArea);
    const zoneMeta = CABIN_ZONES[activeZoneId];
    if (zoneMeta && (!this.drillState || !this.drillState.active)) {
      this.vectorArrow.group.visible = true;
      this.cabinModel.getZoneWorldPosition(activeZoneId, this._tmpVec);
      this._tmpVec2.set(...zoneMeta.pullVector);
      if (this._tmpVec2.lengthSq() < 0.0001) {
        this._tmpVec2.set(0, 1, 0);
      } else {
        this._tmpVec2.normalize();
      }
      const slideOffset = (Math.sin(elapsed * 5.2) * 0.5 + 0.5) * 0.055;
      this.vectorArrow.group.position
        .copy(this._tmpVec)
        .addScaledVector(this._tmpVec2, 0.045 + slideOffset);
      this.vectorArrow.group.quaternion.setFromUnitVectors(
        new T.Vector3(0, 1, 0),
        this._tmpVec2
      );
      this.vectorArrow.mat.color.setHex(this._resolveAreaColor(this.activeArea));
    }

    this.renderer.render(this.scene, this.camera);

    if (this.onFrameOverlay) {
      this.onFrameOverlay({
        activeArea: this.activeArea,
        activeAnchor: screenMarkers[this.activeArea] || null,
        markers: screenMarkers,
        drillActive: Boolean(this.drillState && this.drillState.active),
      });
    }
  }

  dispose() {
    this.disposed = true;
    if (this._rafId) cancelAnimationFrame(this._rafId);
    if (this._resizeObserver) this._resizeObserver.disconnect();
    if (this._onWinResize) window.removeEventListener('resize', this._onWinResize);
    if (this.renderer && this.renderer.domElement) {
      this.renderer.domElement.removeEventListener('pointerdown', this._onPointerDown);
      this.renderer.domElement.removeEventListener('pointerup', this._onPointerUp);
    }
    if (this.controls) this.controls.dispose();
    if (this.renderer) {
      this.renderer.dispose();
      if (this.renderer.domElement && this.renderer.domElement.parentNode) {
        this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
      }
    }
  }
}
