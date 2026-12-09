/**
 * PoMen (破门) — Main Tactical Rescue Sandbox Controller (v1.2.0 Interactive Edition)
 * Minimal text density + hands-on 3D door latch, glass-hammer & flood-pressure physics.
 */
import {
  CABIN_ZONES,
  ESCAPE_SCENARIOS,
  getVehicle,
  searchVehicles,
  vehicles,
} from '../data/index.js';
import { EscapeAtlasScene } from '../scene/escape-scene.js';
import {
  getActionFlowChips,
  getUiStrings,
  localizeVehicle,
  SUPPORTED_LANGS,
} from './i18n.js';
import { exportVehicleRescueCardPng } from './rescue-card-png.js';
import {
  playLaminatedThudSfx,
  playLatchClickSfx,
  playTemperedCenterPingSfx,
  playTemperedShatterSfx,
  playWaterBlockedSfx,
} from './sfx.js';

const FAV_STORAGE_KEY = 'pomen_ev_escape_favorites_v1';
const LANG_STORAGE_KEY = 'pomen_ev_escape_lang_v1';
const VALID_MODES = new Set(['tactical', 'xray', 'blueprint']);
const VALID_ZONES = new Set(['front', 'rear', 'glass', 'trunk', 'exterior']);
const VALID_LANGS = new Set(SUPPORTED_LANGS);
const HTML_LANG = { zh: 'zh-CN', en: 'en', de: 'de' };
const TOUR_SEQUENCE = ['rear', 'front', 'glass', 'trunk', 'exterior'];

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function renderFlowChipsHtml(chips) {
  return chips
    .map((chip, idx) => {
      const sep = idx < chips.length - 1 ? '<span class="chip-arrow" aria-hidden="true">➔</span>' : '';
      return `<span class="step-chip">${escapeHtml(chip)}</span>${sep}`;
    })
    .join('');
}

function loadFavorites() {
  try {
    const raw = localStorage.getItem(FAV_STORAGE_KEY);
    if (!raw) return new Set(['tesla-model-y', 'rivian-r1s-r1t', 'xiaomi-su7']);
    const parsed = JSON.parse(raw);
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set(['tesla-model-y', 'rivian-r1s-r1t', 'xiaomi-su7']);
  }
}

function saveFavorites(favSet) {
  try {
    localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify([...favSet]));
  } catch {
    // Ignore storage error
  }
}

function loadInitialLang(urlLang) {
  if (VALID_LANGS.has(urlLang)) return urlLang;
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (VALID_LANGS.has(saved)) return saved;
  } catch {
    // Ignore storage error
  }
  return 'zh';
}

function saveLang(lang) {
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    // Ignore storage error
  }
}

function parseUrlParams() {
  const params = new URLSearchParams(window.location.search);
  const carId = params.get('car');
  const zone = params.get('zone');
  const mode = params.get('mode');
  const lang = params.get('lang');
  const flood = Number(params.get('flood') || 0);
  return {
    carId: getVehicle(carId) ? carId : 'tesla-model-y',
    zone: VALID_ZONES.has(zone) ? zone : 'rear',
    mode: VALID_MODES.has(mode) ? mode : 'tactical',
    lang: loadInitialLang(lang),
    flood: Number.isFinite(flood) ? Math.max(0, Math.min(100, Math.round(flood))) : 0,
  };
}

function initApp() {
  const initial = parseUrlParams();
  const state = {
    selectedVehicle: getVehicle(initial.carId) || vehicles[0],
    activeArea: initial.zone,
    visualMode: initial.mode,
    lang: initial.lang,
    scenario: 'all',
    query: '',
    favoritesOnly: false,
    favorites: loadFavorites(),
    wideCabin: false,
    hammerMode: false,
    glassDamaged: false,
    floodPercent: initial.flood,
    drillRunning: false,
    drillOverlayOpen: false,
    drillStartTime: 0,
    drillTimerId: null,
    lastDrillKey: '',
    autoTourTimer: null,
    autoTourIdx: 0,
  };

  const dom = {
    cockpitMain: document.getElementById('cockpitMain'),
    wideCabinBtn: document.getElementById('wideCabinBtn'),
    hammerModeBtn: document.getElementById('hammerModeBtn'),
    drillToggleBtn: document.getElementById('drillToggleBtn'),
    drillToggleLabel: document.getElementById('drillToggleLabel'),
    openContribBtn: document.getElementById('openContribBtn'),
    githubStarLink: document.getElementById('githubStarLink'),
    langToggleBtn: document.getElementById('langToggleBtn'),

    mobFleetLabel: document.getElementById('mobFleetLabel'),
    mobCount: document.getElementById('mobCount'),
    mobStageTab: document.getElementById('mobStageTab'),
    mobDossierTab: document.getElementById('mobDossierTab'),

    searchInput: document.getElementById('vehicleSearchInput'),
    fleetStatsText: document.getElementById('fleetStatsText'),
    favFilterBtn: document.getElementById('favFilterBtn'),
    scenarioPills: document.getElementById('scenarioPills'),
    vehicleList: document.getElementById('vehicleList'),

    canvasContainer: document.getElementById('canvasContainer'),
    leaderSvg: document.getElementById('leaderSvg'),
    leaderLine: document.getElementById('leaderLine'),
    leaderTargetDot: document.getElementById('leaderTargetDot'),
    leaderTargetRing: document.getElementById('leaderTargetRing'),
    stagePinsLayer: document.getElementById('stagePinsLayer'),
    impactPopLayer: document.getElementById('impactPopLayer'),

    stageTelemetry: document.getElementById('stageTelemetry'),
    telVehicleName: document.getElementById('telVehicleName'),
    telCoord: document.getElementById('telCoord'),
    telBadges: document.getElementById('telBadges'),

    sandboxBar: document.getElementById('sandboxBar'),
    floodSliderLabel: document.getElementById('floodSliderLabel'),
    floodRangeInput: document.getElementById('floodRangeInput'),
    floodPctVal: document.getElementById('floodPctVal'),
    resetFloodBtn: document.getElementById('resetFloodBtn'),
    floodStatusPill: document.getElementById('floodStatusPill'),
    resetGlassBtn: document.getElementById('resetGlassBtn'),
    hammerGuidePill: document.getElementById('hammerGuidePill'),
    hammerGuideText: document.getElementById('hammerGuideText'),

    hotspotCard: document.getElementById('hotspotCard'),
    hotspotZonePill: document.getElementById('hotspotZonePill'),
    hotspotChips: document.getElementById('hotspotChips'),
    hotspotWarning: document.getElementById('hotspotWarning'),
    replayDoorAnimBtn: document.getElementById('replayDoorAnimBtn'),
    autoTourBtn: document.getElementById('autoTourBtn'),

    drillHudOverlay: document.getElementById('drillHudOverlay'),
    drillChipLabel: document.getElementById('drillChipLabel'),
    drillRemainLabel: document.getElementById('drillRemainLabel'),
    drillTimerVal: document.getElementById('drillTimerVal'),
    drillPromptText: document.getElementById('drillPromptText'),
    drillProgressBar: document.getElementById('drillProgressBar'),
    drillNextBtn: document.getElementById('drillNextBtn'),
    drillExitBtn: document.getElementById('drillExitBtn'),
    drillResultCard: document.getElementById('drillResultCard'),
    drillGradeBadge: document.getElementById('drillGradeBadge'),
    drillMetricsText: document.getElementById('drillMetricsText'),
    drillResultTitle: document.getElementById('drillResultTitle'),
    drillResultDesc: document.getElementById('drillResultDesc'),
    drillRetryRandomBtn: document.getElementById('drillRetryRandomBtn'),
    drillInspectBtn: document.getElementById('drillInspectBtn'),

    dossierHeader: document.getElementById('dossierHeader'),
    dossierBody: document.getElementById('dossierBody'),
    hudToast: document.getElementById('hudToast'),

    fleetPane: document.getElementById('fleetPane'),
    stagePane: document.getElementById('stagePane'),
    dossierPane: document.getElementById('dossierPane'),

    // Contributor Wizard Modal
    contribModalBackdrop: document.getElementById('contribModalBackdrop'),
    contribModalTitle: document.getElementById('contribModalTitle'),
    contribModalSub: document.getElementById('contribModalSub'),
    closeContribBtn: document.getElementById('closeContribBtn'),
    inContribBrand: document.getElementById('inContribBrand'),
    inContribModel: document.getElementById('inContribModel'),
    inContribCat: document.getElementById('inContribCat'),
    inContribExt: document.getElementById('inContribExt'),
    inContribFrontZone: document.getElementById('inContribFrontZone'),
    inContribRearZone: document.getElementById('inContribRearZone'),
    inContribFrontStep: document.getElementById('inContribFrontStep'),
    inContribRearStep: document.getElementById('inContribRearStep'),
    inContribGlassF: document.getElementById('inContribGlassF'),
    inContribGlassR: document.getElementById('inContribGlassR'),
    contribJsonPreview: document.getElementById('contribJsonPreview'),
    copyContribJsonBtn: document.getElementById('copyContribJsonBtn'),
    forkEditGithubLink: document.getElementById('forkEditGithubLink'),
    submitContribIssueLink: document.getElementById('submitContribIssueLink'),
  };

  function t() {
    return getUiStrings(state.lang);
  }

  // Create Floating 2D Stage Pin Elements
  const pinButtons = new Map();
  for (const area of ['front', 'rear', 'glass', 'trunk', 'exterior']) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'stage-pin';
    btn.addEventListener('click', () => {
      stopAutoTour();
      if (state.hammerMode && area !== 'glass') setHammerMode(false);
      selectArea(area, { moveCamera: true, playAudio: true });
    });
    dom.stagePinsLayer.appendChild(btn);
    pinButtons.set(area, btn);
  }

  const scene = new EscapeAtlasScene(dom.canvasContainer, {
    initialArea: state.activeArea,
    initialMode: state.visualMode,
    onSelectArea: (area, actionRes) => {
      stopAutoTour();
      handleDoorActionAudio(area, actionRes);
      selectArea(area, { moveCamera: false, skipSceneFocus: true });
    },
    onFrameOverlay: (frame) => {
      updateStageOverlay(frame);
    },
    onDrillAttempt: (attempt) => {
      finishBlindDrill(attempt);
    },
    onGlassStrike: (strike) => {
      handleGlassStrikeFeedback(strike);
    },
  });

  function handleDoorActionAudio(area, actionRes) {
    if (actionRes && actionRes.blockedByWater) {
      playWaterBlockedSfx();
      showToast(t().sandbox.floodDoorBlocked(actionRes.doorPressureKg));
    } else if (area === 'front' || area === 'rear' || area === 'trunk') {
      playLatchClickSfx();
    }
  }

  function spawnImpactPopup(text, variant, x, y) {
    const badge = document.createElement('div');
    badge.className = `impact-pop-badge ${variant}`;
    badge.textContent = text;
    badge.style.left = `${Math.max(90, Math.min((dom.stagePane.clientWidth || 600) - 90, x))}px`;
    badge.style.top = `${Math.max(60, y)}px`;
    dom.impactPopLayer.appendChild(badge);
    setTimeout(() => {
      if (badge.parentNode) badge.parentNode.removeChild(badge);
    }, 1500);
  }

  function handleGlassStrikeFeedback({ outcome, screenX, screenY }) {
    state.glassDamaged = true;
    dom.resetGlassBtn.hidden = false;
    const sb = t().sandbox;

    if (outcome === 'laminated-bounce') {
      playLaminatedThudSfx();
      spawnImpactPopup(sb.hitLaminated, 'laminated', screenX, screenY);
    } else if (outcome === 'tempered-center-bounce') {
      playTemperedCenterPingSfx();
      spawnImpactPopup(sb.hitCenter, 'center', screenX, screenY);
    } else if (outcome === 'tempered-shatter') {
      playTemperedShatterSfx();
      spawnImpactPopup(sb.hitCorner, 'shatter', screenX, screenY);
    }
  }

  function setHammerMode(enabled) {
    if (state.drillOverlayOpen && enabled) closeBlindDrill();
    if (enabled) stopAutoTour();
    state.hammerMode = Boolean(enabled);
    dom.hammerModeBtn.classList.toggle('active', state.hammerMode);
    dom.hammerModeBtn.setAttribute('aria-pressed', String(state.hammerMode));
    dom.hammerModeBtn.textContent = state.hammerMode
      ? t().sandbox.hammerActive
      : t().sandbox.hammerIdle;
    dom.stagePane.classList.toggle('hammer-active', state.hammerMode);
    dom.hammerGuidePill.hidden = !state.hammerMode;
    dom.resetGlassBtn.hidden = !(state.hammerMode || state.glassDamaged);

    if (state.hammerMode) {
      state.activeArea = 'glass';
      renderHudCallout();
      renderDossier();
    }
    scene.setHammerMode(state.hammerMode);
  }

  function applyFloodSimulation(percent) {
    const flood = scene.setFloodLevel(percent);
    state.floodPercent = flood.percent;
    dom.floodRangeInput.value = String(flood.percent);
    dom.floodPctVal.textContent = `${flood.percent}%`;
    dom.resetFloodBtn.hidden = flood.percent === 0;

    const sb = t().sandbox;
    dom.floodStatusPill.className = `flood-status-pill ${flood.phase}`;
    if (flood.phase === 'dry') {
      dom.floodStatusPill.textContent = sb.floodDry;
    } else if (flood.phase === 'golden') {
      dom.floodStatusPill.textContent = sb.floodGolden(flood.doorPressureKg);
    } else if (flood.phase === 'locked') {
      dom.floodStatusPill.textContent = sb.floodLocked(flood.doorPressureKg);
    } else {
      dom.floodStatusPill.textContent = sb.floodEqual(flood.doorPressureKg);
    }
  }

  function toggleWideCabin() {
    state.wideCabin = !state.wideCabin;
    dom.cockpitMain.classList.toggle('wide-cabin', state.wideCabin);
    dom.wideCabinBtn.classList.toggle('active', state.wideCabin);
    dom.wideCabinBtn.setAttribute('aria-pressed', String(state.wideCabin));
    dom.wideCabinBtn.textContent = state.wideCabin
      ? t().sandbox.wideActive
      : t().sandbox.wideIdle;
    setTimeout(() => scene.resize(), 195);
    requestAnimationFrame(() => scene.resize());
  }

  function syncUrlState() {
    const url = new URL(window.location.href);
    url.searchParams.set('car', state.selectedVehicle.id);
    url.searchParams.set('zone', state.activeArea);
    url.searchParams.set('mode', state.visualMode);
    if (state.lang === 'zh') {
      url.searchParams.delete('lang');
    } else {
      url.searchParams.set('lang', state.lang);
    }
    window.history.replaceState(null, '', url);
  }

  let toastTimer = null;
  function showToast(msg) {
    dom.hudToast.textContent = msg;
    dom.hudToast.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      dom.hudToast.hidden = true;
    }, 2600);
  }

  function switchMobilePane(paneName) {
    const mapping = {
      fleet: dom.fleetPane,
      stage: dom.stagePane,
      dossier: dom.dossierPane,
    };
    for (const [key, el] of Object.entries(mapping)) {
      el.classList.toggle('active-mob-pane', key === paneName);
    }
    for (const tab of document.querySelectorAll('.mob-tab')) {
      tab.classList.toggle('active', tab.dataset.pane === paneName);
    }
    if (paneName === 'stage') {
      requestAnimationFrame(() => scene.resize());
    }
  }

  function syncStaticI18nLabels() {
    const str = t();
    document.documentElement.lang = HTML_LANG[state.lang] || state.lang;

    dom.wideCabinBtn.textContent = state.wideCabin ? str.sandbox.wideActive : str.sandbox.wideIdle;
    dom.hammerModeBtn.textContent = state.hammerMode
      ? str.sandbox.hammerActive
      : str.sandbox.hammerIdle;
    dom.hammerGuideText.textContent = str.sandbox.hammerTip;
    dom.floodSliderLabel.textContent = str.sandbox.floodLabel;
    dom.resetGlassBtn.textContent = str.sandbox.resetGlass;

    dom.drillToggleLabel.textContent = str.drillBtn;
    dom.openContribBtn.textContent = str.addEvBtn;
    dom.githubStarLink.textContent = str.starBtn;
    dom.langToggleBtn.textContent = str.langBtn;
    dom.langToggleBtn.title = str.langTitle;

    dom.mobFleetLabel.textContent = str.mobTabs.fleet;
    dom.mobStageTab.textContent = str.mobTabs.stage;
    dom.mobDossierTab.textContent = str.mobTabs.dossier;
    dom.searchInput.placeholder = str.searchPlaceholder;
    dom.replayDoorAnimBtn.textContent = str.replayAnim;

    for (const btn of document.querySelectorAll('.mode-btn')) {
      btn.textContent = str.modes[btn.dataset.mode] || btn.dataset.mode;
    }

    for (const btn of document.querySelectorAll('.cam-btn[data-preset]')) {
      const txtEl = btn.querySelector('.cam-txt');
      if (txtEl) txtEl.textContent = str.cams[btn.dataset.preset];
    }

    dom.autoTourBtn.textContent = state.autoTourTimer ? str.autoTourActive : str.autoTourIdle;

    for (const [area, pin] of pinButtons.entries()) {
      pin.textContent = str.pins[area];
    }

    dom.drillChipLabel.textContent = str.drill.chip;
    dom.drillRemainLabel.textContent = str.drill.remain;
    dom.drillNextBtn.textContent = str.drill.next;
    dom.drillExitBtn.textContent = str.drill.exit;
    dom.drillRetryRandomBtn.textContent = str.drill.retry;
    dom.drillInspectBtn.textContent = str.drill.inspect;

    dom.contribModalTitle.textContent = str.contrib.title;
    dom.contribModalSub.textContent = str.contrib.subtitle;
    document.getElementById('lblContribBrand').textContent = str.contrib.brandLabel;
    document.getElementById('lblContribModel').textContent = str.contrib.modelLabel;
    document.getElementById('lblContribCat').textContent = str.contrib.catLabel;
    document.getElementById('lblContribExt').textContent = str.contrib.extLabel;
    document.getElementById('lblContribFrontZone').textContent = str.contrib.frontZoneLabel;
    document.getElementById('lblContribFrontStep').textContent = str.contrib.frontStepLabel;
    document.getElementById('lblContribRearZone').textContent = str.contrib.rearZoneLabel;
    document.getElementById('lblContribRearStep').textContent = str.contrib.rearStepLabel;
    document.getElementById('lblContribGlassF').textContent = str.contrib.glassFrontLabel;
    document.getElementById('lblContribGlassR').textContent = str.contrib.glassRearLabel;
    dom.copyContribJsonBtn.textContent = str.contrib.copyJson;
    dom.forkEditGithubLink.textContent = str.contrib.forkEdit;
    dom.submitContribIssueLink.textContent = str.contrib.submitIssue;

    applyFloodSimulation(state.floodPercent);
  }

  function renderScenarioPills() {
    const str = t();
    dom.scenarioPills.innerHTML = ESCAPE_SCENARIOS.map(
      (sc) => `
      <button
        type="button"
        role="tab"
        aria-selected="${state.scenario === sc.id}"
        class="scenario-pill ${state.scenario === sc.id ? 'active' : ''}"
        data-scenario="${escapeHtml(sc.id)}"
      >
        ${escapeHtml(str.scenarios[sc.id] || sc.label)}
      </button>
    `
    ).join('');

    for (const btn of dom.scenarioPills.querySelectorAll('.scenario-pill')) {
      btn.addEventListener('click', () => {
        stopAutoTour();
        const scId = btn.dataset.scenario;
        state.scenario = scId;
        const scObj = ESCAPE_SCENARIOS.find((s) => s.id === scId);
        renderScenarioPills();
        const filtered = renderFleetList();
        if (filtered.length > 0 && !filtered.some((v) => v.id === state.selectedVehicle.id)) {
          selectVehicle(filtered[0].id, { preserveArea: Boolean(scObj?.focusZone) });
        }
        if (scObj?.focusZone) {
          selectArea(scObj.focusZone, { moveCamera: true });
        }
      });
    }
  }

  function getGlassBadgeMeta(v) {
    const str = t();
    const f = v.glassSpec.frontSide;
    const r = v.glassSpec.rearSide;
    if (f === 'laminated' && r === 'laminated') {
      return { text: str.glassBadges.allLam, cls: 'danger' };
    }
    if (f === 'laminated' && r === 'tempered') {
      return { text: str.glassBadges.frontLamRearTemp, cls: 'warn' };
    }
    return { text: str.glassBadges.allTemp, cls: 'safe' };
  }

  function getRearBadgeMeta(locV) {
    const str = t();
    if (locV.rearRelease.hiddenCoverWarning) {
      return { text: `${str.rearPrefix}${locV.rearRelease.shortTag}`, cls: 'danger' };
    }
    if (locV.rearRelease.difficulty >= 3) {
      return { text: `${str.rearPrefix}${locV.rearRelease.shortTag}`, cls: 'warn' };
    }
    return { text: `${str.rearPrefix}${locV.rearRelease.shortTag}`, cls: 'safe' };
  }

  function renderFleetList() {
    const str = t();
    dom.favFilterBtn.textContent = str.favBtn(state.favorites.size);
    dom.favFilterBtn.classList.toggle('active', state.favoritesOnly);
    dom.favFilterBtn.setAttribute('aria-pressed', String(state.favoritesOnly));

    const results = searchVehicles(state.query, {
      scenario: state.scenario,
      favoritesOnly: state.favoritesOnly,
      favoriteIds: [...state.favorites],
    });

    dom.fleetStatsText.textContent = str.fleetCount(results.length, vehicles.length);
    dom.mobCount.textContent = String(results.length);

    if (results.length === 0) {
      dom.vehicleList.innerHTML = `
        <div class="empty-fleet-state">
          <p>${escapeHtml(str.emptyFleet)}</p>
          <button type="button" class="hud-ghost-btn compact" id="resetFiltersBtn">
            ${escapeHtml(str.resetFilters)}
          </button>
        </div>
      `;
      document.getElementById('resetFiltersBtn')?.addEventListener('click', () => {
        state.query = '';
        state.scenario = 'all';
        state.favoritesOnly = false;
        dom.searchInput.value = '';
        renderScenarioPills();
        renderFleetList();
      });
      return results;
    }

    dom.vehicleList.innerHTML = results
      .map((rawV) => {
        const v = localizeVehicle(rawV, state.lang);
        const isSelected = rawV.id === state.selectedVehicle.id;
        const isStarred = state.favorites.has(rawV.id);
        const rearBadge = getRearBadgeMeta(v);
        const glassBadge = getGlassBadgeMeta(v);

        return `
        <div
          class="vehicle-card ${isSelected ? 'active' : ''}"
          role="option"
          aria-selected="${isSelected}"
          data-car-id="${escapeHtml(rawV.id)}"
        >
          <div class="vehicle-card-top">
            <span class="vehicle-name">${escapeHtml(v.name)}</span>
            <button
              type="button"
              class="fav-star-btn ${isStarred ? 'starred' : ''}"
              data-fav-id="${escapeHtml(rawV.id)}"
              aria-label="Save ${escapeHtml(v.name)}"
            >
              ${isStarred ? '★' : '☆'}
            </button>
          </div>
          <div class="vehicle-badges-row">
            <span class="micro-tag ${rearBadge.cls}">${escapeHtml(rearBadge.text)}</span>
            <span class="micro-tag ${glassBadge.cls}">${escapeHtml(glassBadge.text)}</span>
          </div>
        </div>
      `;
      })
      .join('');

    for (const card of dom.vehicleList.querySelectorAll('.vehicle-card')) {
      card.addEventListener('click', (e) => {
        const favBtn = e.target.closest('[data-fav-id]');
        if (favBtn) {
          e.stopPropagation();
          toggleFavorite(favBtn.dataset.favId);
          return;
        }
        stopAutoTour();
        selectVehicle(card.dataset.carId);
        if (window.innerWidth <= 900) {
          switchMobilePane('stage');
        }
      });
    }

    return results;
  }

  function toggleFavorite(carId) {
    if (state.favorites.has(carId)) {
      state.favorites.delete(carId);
    } else {
      state.favorites.add(carId);
    }
    saveFavorites(state.favorites);
    renderFleetList();
    renderDossier();
  }

  function renderDifficultyDots(level) {
    return '●'.repeat(level) + '○'.repeat(Math.max(0, 5 - level));
  }

  function getAreaCoord(v, area) {
    if (area === 'front') return v.frontRelease.position;
    if (area === 'glass') return CABIN_ZONES['rear-side-glass'].position;
    if (area === 'trunk') return v.trunkRelease.position;
    if (area === 'exterior') return v.exteriorHandle.position;
    return v.rearRelease.position;
  }

  function renderHudCallout() {
    const str = t();
    const rawV = state.selectedVehicle;
    const v = localizeVehicle(rawV, state.lang);
    const flow = getActionFlowChips(rawV, state.activeArea, state.lang);
    const [cx, cy, cz] = getAreaCoord(v, state.activeArea);

    dom.telVehicleName.textContent = v.name;
    dom.telCoord.textContent = `[${cx >= 0 ? '+' : ''}${cx.toFixed(2)}, +${cy.toFixed(2)}, ${cz >= 0 ? '+' : ''}${cz.toFixed(2)}]m`;

    const glassBadge = getGlassBadgeMeta(v);
    dom.telBadges.innerHTML = `
      <span class="micro-tag ${glassBadge.cls}">${escapeHtml(glassBadge.text)}</span>
      <span class="micro-tag ${v.glassSpec.framelessDoors ? 'warn' : 'safe'}">
        ${escapeHtml(v.glassSpec.framelessDoors ? str.framelessYes : str.framelessNo)}
      </span>
    `;

    const areaTitle = str.pins[state.activeArea] || str.pins.rear;
    const diffSuffix =
      state.activeArea === 'rear'
        ? ` · ${renderDifficultyDots(v.rearRelease.difficulty)}`
        : state.activeArea === 'front'
          ? ` · ${renderDifficultyDots(v.frontRelease.difficulty)}`
          : '';
    dom.hotspotZonePill.textContent = `${areaTitle}${diffSuffix}`;
    dom.hotspotChips.innerHTML = renderFlowChipsHtml(flow.chips);
    dom.hotspotWarning.textContent = flow.microHint;

    for (const btn of document.querySelectorAll('.cam-btn[data-area]')) {
      btn.classList.toggle('active', btn.dataset.area === state.activeArea);
    }
  }

  function renderDossier() {
    const str = t();
    const isEn = state.lang !== 'zh';
    const rawV = state.selectedVehicle;
    const v = localizeVehicle(rawV, state.lang);
    const isStarred = state.favorites.has(rawV.id);
    const maxDiff = Math.max(v.frontRelease.difficulty, v.rearRelease.difficulty);
    const diffColor =
      maxDiff >= 4 ? '#f87171' : maxDiff >= 3 ? '#fbbf24' : '#34d399';

    dom.dossierHeader.innerHTML = `
      <div class="dossier-title-row">
        <div>
          <div class="dossier-brand">${escapeHtml(v.brand)}</div>
          <h2 class="dossier-car-name">${escapeHtml(v.name)}</h2>
        </div>
        <button
          type="button"
          class="dossier-fav-btn ${isStarred ? 'starred' : ''}"
          id="dossierFavBtn"
          aria-label="Favorite"
        >
          ${escapeHtml(isStarred ? str.favStarred : str.favUnstarred)}
        </button>
      </div>
      <div class="dossier-actions-row">
        <button type="button" class="png-card-btn" id="exportPngCardBtn">
          ${escapeHtml(str.pngCardBtn)}
        </button>
        <button type="button" class="hud-ghost-btn compact" id="dossierShareBtn">
          ${escapeHtml(str.shareBtn)}
        </button>
      </div>
      <div class="difficulty-strip">
        <span>${escapeHtml(str.blindDiffLabel)}</span>
        <strong class="diff-dots" style="color:${diffColor}">
          ${renderDifficultyDots(v.rearRelease.difficulty)} ${v.rearRelease.difficulty}/5
        </strong>
      </div>
    `;

    document.getElementById('dossierFavBtn')?.addEventListener('click', () => {
      toggleFavorite(rawV.id);
    });
    document.getElementById('dossierShareBtn')?.addEventListener('click', copyRescueCard);
    document.getElementById('exportPngCardBtn')?.addEventListener('click', () => {
      exportVehicleRescueCardPng(v, state.lang);
      showToast(
        isEn
          ? `Saved 2x Retina Rescue Card PNG (${v.name})`
          : `已导出【${v.name}】2x 高清逃生卡 PNG！`
      );
    });

    const fGlassCls = v.glassSpec.frontSide === 'laminated' ? 'laminated' : 'tempered';
    const rGlassCls = v.glassSpec.rearSide === 'laminated' ? 'laminated' : 'tempered';
    const roofCls = v.glassSpec.roof === 'laminated' ? 'laminated' : 'tempered';

    const rearFlow = getActionFlowChips(rawV, 'rear', state.lang);
    const frontFlow = getActionFlowChips(rawV, 'front', state.lang);
    const trunkFlow = getActionFlowChips(rawV, 'trunk', state.lang);
    const extFlow = getActionFlowChips(rawV, 'exterior', state.lang);

    dom.dossierBody.innerHTML = `
      <section class="dossier-section ${state.activeArea === 'rear' ? 'focused' : ''}" data-focus-area="rear">
        <div class="sec-head">
          <h3>${escapeHtml(str.sections.rear)}</h3>
          <span class="micro-tag ${v.rearRelease.hiddenCoverWarning ? 'danger' : 'safe'}">
            ${escapeHtml(v.rearRelease.shortTag)}
          </span>
        </div>
        <div class="action-chip-flow">${renderFlowChipsHtml(rearFlow.chips)}</div>
      </section>

      <section class="dossier-section ${state.activeArea === 'front' ? 'focused' : ''}" data-focus-area="front">
        <div class="sec-head">
          <h3>${escapeHtml(str.sections.front)}</h3>
          <span class="micro-tag ${v.frontRelease.difficulty <= 2 ? 'safe' : 'warn'}">
            ${escapeHtml(v.frontRelease.shortTag)}
          </span>
        </div>
        <div class="action-chip-flow">${renderFlowChipsHtml(frontFlow.chips)}</div>
      </section>

      <section class="dossier-section ${state.activeArea === 'glass' ? 'focused' : ''}" data-focus-area="glass">
        <div class="sec-head">
          <h3>${escapeHtml(str.sections.glass)}</h3>
          <span class="micro-tag ${getGlassBadgeMeta(v).cls}">${escapeHtml(getGlassBadgeMeta(v).text)}</span>
        </div>
        <div class="glass-matrix">
          <div class="glass-cell ${fGlassCls}">
            <span>${escapeHtml(str.sections.frontWin)}</span>
            <strong>${escapeHtml(v.glassSpec.frontSide === 'laminated' ? str.sections.lamVal : str.sections.tempVal)}</strong>
          </div>
          <div class="glass-cell ${rGlassCls}">
            <span>${escapeHtml(str.sections.rearWin)}</span>
            <strong>${escapeHtml(v.glassSpec.rearSide === 'laminated' ? str.sections.lamVal : str.sections.tempVal)}</strong>
          </div>
          <div class="glass-cell ${roofCls}">
            <span>${escapeHtml(str.sections.roofWin)}</span>
            <strong>${escapeHtml(v.glassSpec.roof === 'laminated' ? str.sections.lamVal : str.sections.tempVal)}</strong>
          </div>
        </div>
        <button type="button" class="try-hammer-inline-btn" id="dossierHammerBtn">
          ${escapeHtml(state.hammerMode ? str.sandbox.hammerActive : str.sandbox.tryHammerBtn)}
        </button>
      </section>

      <section class="dossier-section ${state.activeArea === 'trunk' ? 'focused' : ''}" data-focus-area="trunk">
        <div class="sec-head">
          <h3>${escapeHtml(str.sections.trunk)}</h3>
          <span class="micro-tag ${v.trunkRelease.canFoldRearSeat ? 'safe' : 'danger'}">
            ${escapeHtml(v.trunkRelease.canFoldRearSeat ? str.sections.foldYes : str.sections.foldNo)}
          </span>
        </div>
        <div class="action-chip-flow">${renderFlowChipsHtml(trunkFlow.chips)}</div>
      </section>

      <section class="dossier-section ${state.activeArea === 'exterior' ? 'focused' : ''}" data-focus-area="exterior">
        <div class="sec-head">
          <h3>${escapeHtml(str.sections.exterior)}</h3>
          <span class="micro-tag warn">${escapeHtml(v.exteriorHandle.shortTag)}</span>
        </div>
        <div class="action-chip-flow">${renderFlowChipsHtml(extFlow.chips)}</div>
      </section>

      <details class="more-notes">
        <summary>${escapeHtml(str.sandbox.moreNotesSummary)}</summary>
        <div class="more-notes-body">
          <div><strong>📐 GB 48001—2026:</strong> ${escapeHtml(v.gbStandardNote)}</div>
          <div><strong>② ${escapeHtml(v.rearRelease.label)}:</strong> ${escapeHtml(v.rearRelease.warning)}</div>
          <div><strong>③ ${escapeHtml(str.sections.glass)}:</strong> ${escapeHtml(v.glassSpec.bestStrikeTarget)}</div>
          <div><strong>${escapeHtml(str.sections.submersionTitle)}:</strong> ${escapeHtml(v.submersionGuide.join(' '))}</div>
          <div><strong>${escapeHtml(str.sections.disclaimerTitle)}:</strong> ${escapeHtml(str.sections.disclaimerBody)}</div>
        </div>
      </details>
    `;

    document.getElementById('dossierHammerBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      setHammerMode(!state.hammerMode);
      if (window.innerWidth <= 900) switchMobilePane('stage');
    });

    for (const sec of dom.dossierBody.querySelectorAll('.dossier-section')) {
      sec.addEventListener('click', () => {
        stopAutoTour();
        const area = sec.dataset.focusArea;
        if (state.hammerMode && area !== 'glass') setHammerMode(false);
        selectArea(area, { moveCamera: true, playAudio: true });
        if (window.innerWidth <= 900) {
          switchMobilePane('stage');
        }
      });
    }
  }

  function selectVehicle(carId, { preserveArea = true } = {}) {
    const found = getVehicle(carId);
    if (!found) return;
    if (state.drillOverlayOpen) {
      closeBlindDrill();
    }
    state.selectedVehicle = found;
    state.glassDamaged = false;
    dom.resetGlassBtn.hidden = !state.hammerMode;
    if (!preserveArea) {
      state.activeArea = 'rear';
    }
    scene.setVehicle(found, { preserveCamera: false });
    if (state.floodPercent > 0) {
      scene.setFloodLevel(state.floodPercent);
    }
    scene.focusArea(state.activeArea, { moveCamera: true, openDoor: true });
    renderFleetList();
    renderHudCallout();
    renderDossier();
    syncUrlState();
  }

  function selectArea(area, { moveCamera = true, skipSceneFocus = false, playAudio = false } = {}) {
    if (!VALID_ZONES.has(area)) return;
    state.activeArea = area;
    if (!skipSceneFocus) {
      const actionRes = scene.focusArea(area, { moveCamera, openDoor: true });
      if (playAudio) handleDoorActionAudio(area, actionRes);
    }
    renderHudCallout();
    renderDossier();
    syncUrlState();
  }

  function setVisualMode(mode) {
    if (!VALID_MODES.has(mode)) return;
    state.visualMode = mode;
    scene.setVisualMode(mode);
    for (const btn of document.querySelectorAll('.mode-btn')) {
      btn.classList.toggle('active', btn.dataset.mode === mode);
    }
    syncUrlState();
  }

  function toggleLanguage() {
    const next = SUPPORTED_LANGS.indexOf(state.lang) + 1;
    state.lang = SUPPORTED_LANGS[next % SUPPORTED_LANGS.length];
    saveLang(state.lang);
    syncStaticI18nLabels();
    renderScenarioPills();
    renderFleetList();
    renderHudCallout();
    renderDossier();
    updateContribPreview();
    syncUrlState();
  }

  // =========================================================================
  // 🎬 Auto Tour (自动巡检)
  // =========================================================================
  function startAutoTour() {
    if (state.drillOverlayOpen) closeBlindDrill();
    if (state.hammerMode) setHammerMode(false);
    stopAutoTour();

    state.autoTourIdx = 0;
    const stepTour = () => {
      const nextArea = TOUR_SEQUENCE[state.autoTourIdx % TOUR_SEQUENCE.length];
      state.autoTourIdx += 1;
      selectArea(nextArea, { moveCamera: true });
    };

    stepTour();
    state.autoTourTimer = setInterval(stepTour, 3200);
    dom.autoTourBtn.classList.add('active');
    dom.autoTourBtn.textContent = t().autoTourActive;
  }

  function stopAutoTour() {
    if (state.autoTourTimer) {
      clearInterval(state.autoTourTimer);
      state.autoTourTimer = null;
    }
    dom.autoTourBtn.classList.remove('active');
    dom.autoTourBtn.textContent = t().autoTourIdle;
  }

  function updateStageOverlay({ activeArea, activeAnchor, markers, drillActive }) {
    const hideHud = drillActive || state.drillOverlayOpen;
    dom.hotspotCard.style.display = hideHud ? 'none' : '';
    dom.stageTelemetry.style.display = drillActive ? 'none' : '';
    dom.sandboxBar.style.display = drillActive ? 'none' : '';
    dom.stagePinsLayer.style.display = drillActive || state.hammerMode ? 'none' : '';
    dom.leaderSvg.style.display = hideHud || state.hammerMode ? 'none' : '';

    if (drillActive) return;

    for (const [area, btn] of pinButtons.entries()) {
      const pt = markers[area];
      if (!pt || !pt.visible) {
        btn.style.display = 'none';
        continue;
      }
      btn.style.display = '';
      btn.style.left = `${pt.x.toFixed(1)}px`;
      btn.style.top = `${pt.y.toFixed(1)}px`;
      btn.classList.toggle('active', area === activeArea);
    }

    if (!hideHud && !state.hammerMode && activeAnchor && activeAnchor.visible && window.innerWidth > 900) {
      const stageRect = dom.stagePane.getBoundingClientRect();
      const cardRect = dom.hotspotCard.getBoundingClientRect();
      const startX = cardRect.left - stageRect.left;
      const startY = cardRect.top - stageRect.top + 22;

      dom.leaderLine.setAttribute('x1', startX.toFixed(1));
      dom.leaderLine.setAttribute('y1', startY.toFixed(1));
      dom.leaderLine.setAttribute('x2', activeAnchor.x.toFixed(1));
      dom.leaderLine.setAttribute('y2', activeAnchor.y.toFixed(1));
      dom.leaderTargetDot.setAttribute('cx', activeAnchor.x.toFixed(1));
      dom.leaderTargetDot.setAttribute('cy', activeAnchor.y.toFixed(1));
      dom.leaderTargetRing.setAttribute('cx', activeAnchor.x.toFixed(1));
      dom.leaderTargetRing.setAttribute('cy', activeAnchor.y.toFixed(1));
    }
  }

  // =========================================================================
  // ⏱️ 15-Second Power-Loss Emergency Blind Drill
  // =========================================================================
  const DRILL_POOL = [
    { id: 'tesla-model-y', area: 'rear', zh: '夜间追尾全车断电', en: '12V blackout after crash' },
    { id: 'rivian-r1s-r1t', area: 'rear', zh: '涉水短路电控失效', en: 'Flood short kills buttons' },
    { id: 'byd-yuan-plus', area: 'rear', zh: '网约车断电浓烟', en: 'Ride-hail cabin blackout' },
    { id: 'xiaomi-su7', area: 'front', zh: '碰撞后圆键失灵', en: 'E-button dead after impact' },
    { id: 'ford-mustang-mach-e', area: 'front', zh: '12V 断电电子锁停摆', en: 'E-Latch loses 12V power' },
    { id: 'zeekr-007', area: 'rear', zh: '地库涉水后排被困', en: 'Rear passenger trapped' },
    { id: 'xpeng-mona-m03', area: 'rear', zh: '全车黑屏车门落锁', en: 'Cabin dark & doors locked' },
    { id: 'li-l6', area: 'rear', zh: '断电且四门夹胶窗', en: 'Power out + laminated glass' },
    { id: 'denza-d9', area: 'rear', zh: 'MPV 电动滑门断电', en: 'MPV sliding door dead' },
  ];

  function startRandomBlindDrill() {
    stopAutoTour();
    if (state.hammerMode) setHammerMode(false);
    if (window.innerWidth <= 900) {
      switchMobilePane('stage');
    }
    const candidates = DRILL_POOL.filter((item) => `${item.id}:${item.area}` !== state.lastDrillKey);
    const chosen = candidates[Math.floor(Math.random() * candidates.length)] || DRILL_POOL[0];
    state.lastDrillKey = `${chosen.id}:${chosen.area}`;

    const rawCar = getVehicle(chosen.id) || vehicles[0];
    const locCar = localizeVehicle(rawCar, state.lang);
    state.selectedVehicle = rawCar;
    state.activeArea = chosen.area;
    state.drillOverlayOpen = true;
    state.drillRunning = true;
    state.drillStartTime = performance.now();

    dom.drillToggleBtn.classList.add('active');
    dom.drillHudOverlay.hidden = false;
    dom.drillResultCard.hidden = true;

    if (state.lang !== 'zh') {
      const seat = chosen.area === 'front' ? 'Driver' : 'Rear';
      dom.drillPromptText.textContent = `${chosen.en}! [${locCar.name} · ${seat}] — Click the 3D mechanical release!`;
    } else {
      const seat = chosen.area === 'front' ? '主驾' : '后排';
      dom.drillPromptText.textContent = `${chosen.zh}！【${locCar.name} · ${seat}】请直接点击 3D 门板正确的机械解锁点！`;
    }

    renderFleetList();
    renderDossier();
    scene.startBlindDrill({ vehicle: rawCar, targetArea: chosen.area });

    if (state.drillTimerId) clearInterval(state.drillTimerId);
    state.drillTimerId = setInterval(() => {
      if (!state.drillRunning) return;
      const elapsed = (performance.now() - state.drillStartTime) / 1000;
      const remaining = Math.max(0, 15 - elapsed);
      dom.drillTimerVal.textContent = `${remaining.toFixed(1)}s`;
      dom.drillTimerVal.classList.toggle('urgent', remaining <= 5);
      dom.drillProgressBar.style.width = `${(remaining / 15) * 100}%`;

      if (remaining <= 0) {
        finishBlindDrill({
          passed: false,
          timedOut: true,
          distanceMeters: null,
          isElectricTrap: false,
        });
      }
    }, 80);
  }

  function finishBlindDrill(attempt) {
    state.drillRunning = false;
    if (state.drillTimerId) {
      clearInterval(state.drillTimerId);
      state.drillTimerId = null;
    }

    const isEn = state.lang !== 'zh';
    const elapsed = Math.min(15, (performance.now() - state.drillStartTime) / 1000);
    const car = localizeVehicle(state.selectedVehicle, state.lang);
    const flow = getActionFlowChips(state.selectedVehicle, state.activeArea, state.lang);

    if (attempt.timedOut) {
      playLaminatedThudSfx();
      scene.endBlindDrill({ revealArea: state.activeArea });
      dom.drillGradeBadge.textContent = isEn ? '⏱️ TIMEOUT' : '⏱️ 超时被困';
      dom.drillGradeBadge.className = 'drill-grade-badge fail';
      dom.drillMetricsText.textContent = '15.0s';
      dom.drillResultTitle.textContent = isEn
        ? `True release revealed: ${car.name}`
        : `【${car.name}】正确机关已弹开`;
    } else if (attempt.isElectricTrap) {
      playLaminatedThudSfx();
      dom.drillGradeBadge.textContent = isEn ? '⚡ DEAD E-BUTTON!' : '⚡ 误按失效电控键!';
      dom.drillGradeBadge.className = 'drill-grade-badge fail';
      dom.drillMetricsText.textContent = `${elapsed.toFixed(1)}s · Δ${attempt.distanceMeters}m`;
      dom.drillResultTitle.textContent = isEn
        ? 'Electronic button has 0 power!'
        : '电控微动键已断电失效！看青色纠偏线';
    } else if (attempt.passed) {
      playLatchClickSfx();
      const sRank = elapsed <= 6.0 && attempt.distanceMeters <= 0.14;
      dom.drillGradeBadge.textContent = sRank
        ? isEn
          ? '🏆 GRADE S'
          : '🏆 S 级秒开'
        : isEn
          ? '✅ UNLATCHED'
          : '✅ 成功解锁';
      dom.drillGradeBadge.className = 'drill-grade-badge pass';
      dom.drillMetricsText.textContent = `${elapsed.toFixed(1)}s · Δ${attempt.distanceMeters}m`;
      dom.drillResultTitle.textContent = isEn
        ? `Door unlatched! (${car.name})`
        : `车门机械弹开！（${car.name}）`;
    } else {
      playTemperedCenterPingSfx();
      dom.drillGradeBadge.textContent = isEn ? '❌ OFF TARGET' : '❌ 偏离目标';
      dom.drillGradeBadge.className = 'drill-grade-badge fail';
      dom.drillMetricsText.textContent = `${elapsed.toFixed(1)}s · Δ${attempt.distanceMeters}m`;
      dom.drillResultTitle.textContent = isEn
        ? 'Follow cyan 3D vector to true latch'
        : '3D 青色纠偏线已指向真实机关';
    }

    dom.drillResultDesc.textContent = flow.chips.join(' ➔ ');
    dom.drillResultCard.hidden = false;
  }

  function closeBlindDrill() {
    state.drillRunning = false;
    state.drillOverlayOpen = false;
    if (state.drillTimerId) {
      clearInterval(state.drillTimerId);
      state.drillTimerId = null;
    }
    dom.drillToggleBtn.classList.remove('active');
    dom.drillHudOverlay.hidden = true;
    dom.drillResultCard.hidden = true;
    scene.endBlindDrill({ revealArea: state.activeArea });
    renderHudCallout();
    syncUrlState();
  }

  // =========================================================================
  // ➕ Zero-Code "Add My EV" Contributor Wizard
  // =========================================================================
  const ZONE_TO_MECH = {
    'front-handle-double-pull': 'handle-double-pull',
    'front-armrest-lever': 'armrest-front-lever',
    'front-armrest-under': 'armrest-under-lever',
    'front-pocket-lever': 'door-pocket-lever',
    'front-speaker-dial': 'speaker-rotary-dial',
    'rear-handle-double-pull': 'handle-double-pull',
    'rear-armrest-lever': 'armrest-under-lever',
    'rear-pocket-lever': 'door-pocket-lever',
    'rear-pocket-flap': 'door-pocket-flap',
    'rear-sliding-lever': 'sliding-door-lever',
  };

  function buildContributorEntry() {
    const brand = dom.inContribBrand.value.trim() || 'Brand';
    const model = dom.inContribModel.value.trim() || 'New EV';
    const slug = `${brand}-${model}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const cat = dom.inContribCat.value;
    const bodyStyle = cat === '家用MPV' ? 'mpv' : cat === '纯电轿车' ? 'sedan' : 'suv';
    const fZone = dom.inContribFrontZone.value;
    const rZone = dom.inContribRearZone.value;

    return {
      id: slug || 'custom-ev-model',
      brand,
      name: model,
      pinyin: `${brand} ${model}`.toLowerCase(),
      category: cat,
      bodyStyle,
      exteriorHandle: {
        type: dom.inContribExt.value,
        outsideOpenSteps: ['Press front / pull exterior handle to open'],
      },
      frontRelease: {
        zoneId: fZone,
        mechanismType: ZONE_TO_MECH[fZone] || 'armrest-front-lever',
        difficulty: fZone === 'front-handle-double-pull' ? 1 : 2,
        steps: [dom.inContribFrontStep.value.trim() || 'Pull mechanical lever'],
      },
      rearRelease: {
        zoneId: rZone,
        mechanismType: ZONE_TO_MECH[rZone] || 'door-pocket-flap',
        difficulty: rZone === 'rear-pocket-flap' ? 4 : 2,
        hiddenCoverWarning: rZone === 'rear-pocket-flap',
        steps: [dom.inContribRearStep.value.trim() || 'Locate rear mechanical release'],
      },
      glassSpec: {
        frontSide: dom.inContribGlassF.value,
        rearSide: dom.inContribGlassR.value,
        roof: 'laminated',
      },
    };
  }

  function updateContribPreview() {
    const entry = buildContributorEntry();
    const jsonText = JSON.stringify(entry, null, 2);
    dom.contribJsonPreview.textContent = jsonText;

    const issueTitle = `[New EV] Add ${entry.name} (${entry.brand}) emergency release spec`;
    const issueBody = [
      `### Vehicle Submission via PoMen Contributor Wizard`,
      `- **Model**: ${entry.name} (${entry.brand})`,
      `- **Front Release**: \`${entry.frontRelease.zoneId}\``,
      `- **Rear Release**: \`${entry.rearRelease.zoneId}\``,
      `- **Side Glass**: Front \`${entry.glassSpec.frontSide}\` / Rear \`${entry.glassSpec.rearSide}\``,
      ``,
      '```json',
      jsonText,
      '```',
    ].join('\n');

    const issueUrl = new URL('https://github.com/aicuc/ev-escape-atlas/issues/new');
    issueUrl.searchParams.set('title', issueTitle);
    issueUrl.searchParams.set('labels', 'vehicle-data');
    issueUrl.searchParams.set('body', issueBody);
    dom.submitContribIssueLink.href = issueUrl.toString();
  }

  async function copyRescueCard() {
    syncUrlState();
    const v = localizeVehicle(state.selectedVehicle, state.lang);
    const isEn = state.lang !== 'zh';
    const shareText = isEn
      ? `🚨 [PoMen 3D EV Escape] ${v.name} | Front: ${v.frontRelease.shortTag} | Rear: ${v.rearRelease.shortTag} | ${window.location.href}`
      : `🚨【破门 PoMen 速查】${v.name}｜主驾:${v.frontRelease.shortTag}｜后排:${v.rearRelease.shortTag}｜${window.location.href}`;

    try {
      await navigator.clipboard.writeText(shareText);
      showToast(isEn ? `Copied ${v.name} link!` : `已复制【${v.name}】速查链接！`);
    } catch {
      showToast(window.location.href);
    }
  }

  // Bind UI Controls
  dom.wideCabinBtn.addEventListener('click', toggleWideCabin);
  dom.hammerModeBtn.addEventListener('click', () => setHammerMode(!state.hammerMode));

  dom.resetGlassBtn.addEventListener('click', () => {
    scene.resetGlass();
    state.glassDamaged = false;
    dom.resetGlassBtn.hidden = !state.hammerMode;
  });

  dom.floodRangeInput.addEventListener('input', (e) => {
    applyFloodSimulation(Number(e.target.value));
  });

  dom.resetFloodBtn.addEventListener('click', () => {
    applyFloodSimulation(0);
    scene.focusArea(state.activeArea, { moveCamera: false, openDoor: true });
  });

  dom.searchInput.addEventListener('input', (e) => {
    state.query = e.target.value;
    renderFleetList();
  });

  dom.favFilterBtn.addEventListener('click', () => {
    state.favoritesOnly = !state.favoritesOnly;
    renderFleetList();
  });

  for (const btn of document.querySelectorAll('.mode-btn')) {
    btn.addEventListener('click', () => setVisualMode(btn.dataset.mode));
  }

  for (const btn of document.querySelectorAll('.cam-btn[data-area]')) {
    btn.addEventListener('click', () => {
      stopAutoTour();
      if (state.drillOverlayOpen) closeBlindDrill();
      const area = btn.dataset.area;
      const preset = btn.dataset.preset;
      if (state.hammerMode && area !== 'glass') setHammerMode(false);
      state.activeArea = area;
      const actionRes = scene.focusArea(area, { moveCamera: false, openDoor: true });
      handleDoorActionAudio(area, actionRes);
      scene.setCameraPreset(preset);
      renderHudCallout();
      renderDossier();
      syncUrlState();
    });
  }

  dom.autoTourBtn.addEventListener('click', () => {
    if (state.autoTourTimer) {
      stopAutoTour();
    } else {
      startAutoTour();
    }
  });

  dom.replayDoorAnimBtn.addEventListener('click', () => {
    scene.focusArea('none', { moveCamera: false, openDoor: false });
    setTimeout(() => {
      const actionRes = scene.focusArea(state.activeArea, { moveCamera: false, openDoor: true });
      handleDoorActionAudio(state.activeArea, actionRes);
    }, 180);
  });

  dom.drillToggleBtn.addEventListener('click', () => {
    if (state.drillOverlayOpen) {
      closeBlindDrill();
    } else {
      startRandomBlindDrill();
    }
  });
  dom.drillNextBtn.addEventListener('click', startRandomBlindDrill);
  dom.drillRetryRandomBtn.addEventListener('click', startRandomBlindDrill);
  dom.drillExitBtn.addEventListener('click', closeBlindDrill);
  dom.drillInspectBtn.addEventListener('click', () => {
    closeBlindDrill();
    if (window.innerWidth <= 900) {
      switchMobilePane('dossier');
    }
  });

  dom.langToggleBtn.addEventListener('click', toggleLanguage);

  // Contributor Modal Events
  dom.openContribBtn.addEventListener('click', () => {
    stopAutoTour();
    updateContribPreview();
    dom.contribModalBackdrop.hidden = false;
  });
  dom.closeContribBtn.addEventListener('click', () => {
    dom.contribModalBackdrop.hidden = true;
  });
  dom.contribModalBackdrop.addEventListener('click', (e) => {
    if (e.target === dom.contribModalBackdrop) {
      dom.contribModalBackdrop.hidden = true;
    }
  });

  for (const inputId of [
    'inContribBrand',
    'inContribModel',
    'inContribCat',
    'inContribExt',
    'inContribFrontZone',
    'inContribRearZone',
    'inContribFrontStep',
    'inContribRearStep',
    'inContribGlassF',
    'inContribGlassR',
  ]) {
    document.getElementById(inputId)?.addEventListener('input', updateContribPreview);
    document.getElementById(inputId)?.addEventListener('change', updateContribPreview);
  }

  dom.copyContribJsonBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(dom.contribJsonPreview.textContent);
      showToast(state.lang !== 'zh' ? 'Copied JSON!' : '已复制 JSON！');
    } catch {
      showToast('JSON Ready');
    }
  });

  for (const tab of document.querySelectorAll('.mob-tab')) {
    tab.addEventListener('click', () => switchMobilePane(tab.dataset.pane));
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== dom.searchInput && dom.contribModalBackdrop.hidden) {
      e.preventDefault();
      dom.searchInput.focus();
    } else if (e.key === 'Escape') {
      if (!dom.contribModalBackdrop.hidden) {
        dom.contribModalBackdrop.hidden = true;
      } else if (state.drillOverlayOpen) {
        closeBlindDrill();
      } else if (state.hammerMode) {
        setHammerMode(false);
      } else if (state.autoTourTimer) {
        stopAutoTour();
      } else if (dom.searchInput.value) {
        dom.searchInput.value = '';
        state.query = '';
        renderFleetList();
      }
    }
  });

  // Boot initial UI state
  syncStaticI18nLabels();
  setVisualMode(state.visualMode);
  renderScenarioPills();
  renderFleetList();
  scene.setVehicle(state.selectedVehicle, { preserveCamera: false });
  if (state.floodPercent > 0) {
    applyFloodSimulation(state.floodPercent);
  }
  scene.focusArea(state.activeArea, { moveCamera: true, openDoor: true });
  renderHudCallout();
  renderDossier();
  updateContribPreview();
  syncUrlState();
}

initApp();
