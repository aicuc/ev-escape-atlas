/**
 * PoMen (破门) — Main Tactical Rescue HUD Controller (v1.1.0 Global Edition)
 */
import {
  CABIN_ZONES,
  ESCAPE_SCENARIOS,
  getVehicle,
  searchVehicles,
  vehicles,
} from '../data/index.js';
import { EscapeAtlasScene } from '../scene/escape-scene.js';
import { UI_STRINGS, localizeVehicle } from './i18n.js';
import { exportVehicleRescueCardPng } from './rescue-card-png.js';

const FAV_STORAGE_KEY = 'pomen_ev_escape_favorites_v1';
const LANG_STORAGE_KEY = 'pomen_ev_escape_lang_v1';
const VALID_MODES = new Set(['tactical', 'xray', 'blueprint']);
const VALID_ZONES = new Set(['front', 'rear', 'glass', 'trunk', 'exterior']);
const VALID_LANGS = new Set(['zh', 'en']);
const TOUR_SEQUENCE = ['rear', 'front', 'glass', 'trunk', 'exterior'];

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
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
    // Ignore private browsing quota errors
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
  return {
    carId: getVehicle(carId) ? carId : 'tesla-model-y',
    zone: VALID_ZONES.has(zone) ? zone : 'rear',
    mode: VALID_MODES.has(mode) ? mode : 'tactical',
    lang: loadInitialLang(lang),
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
    drillRunning: false,
    drillOverlayOpen: false,
    drillStartTime: 0,
    drillTimerId: null,
    lastDrillKey: '',
    autoTourTimer: null,
    autoTourIdx: 0,
  };

  const dom = {
    gbRefPill: document.getElementById('gbRefPill'),
    brandSubtitle: document.getElementById('brandSubtitle'),
    drillToggleBtn: document.getElementById('drillToggleBtn'),
    drillToggleLabel: document.getElementById('drillToggleLabel'),
    shareRescueBtn: document.getElementById('shareRescueBtn'),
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

    stageTelemetry: document.getElementById('stageTelemetry'),
    telCategory: document.getElementById('telCategory'),
    telVehicleName: document.getElementById('telVehicleName'),
    telCoord: document.getElementById('telCoord'),
    telBadges: document.getElementById('telBadges'),

    hotspotCard: document.getElementById('hotspotCard'),
    hotspotZonePill: document.getElementById('hotspotZonePill'),
    hotspotTitle: document.getElementById('hotspotTitle'),
    hotspotSteps: document.getElementById('hotspotSteps'),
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
    return UI_STRINGS[state.lang] || UI_STRINGS.zh;
  }

  // Create Floating 2D Stage Pin Elements
  const pinButtons = new Map();
  for (const area of ['front', 'rear', 'glass', 'trunk', 'exterior']) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'stage-pin';
    btn.addEventListener('click', () => {
      stopAutoTour();
      selectArea(area, { moveCamera: true });
    });
    dom.stagePinsLayer.appendChild(btn);
    pinButtons.set(area, btn);
  }

  const scene = new EscapeAtlasScene(dom.canvasContainer, {
    initialArea: state.activeArea,
    initialMode: state.visualMode,
    onSelectArea: (area) => {
      stopAutoTour();
      selectArea(area, { moveCamera: false, skipSceneFocus: true });
    },
    onFrameOverlay: (frame) => {
      updateStageOverlay(frame);
    },
    onDrillAttempt: (attempt) => {
      finishBlindDrill(attempt);
    },
  });

  function syncUrlState() {
    const url = new URL(window.location.href);
    url.searchParams.set('car', state.selectedVehicle.id);
    url.searchParams.set('zone', state.activeArea);
    url.searchParams.set('mode', state.visualMode);
    if (state.lang === 'en') {
      url.searchParams.set('lang', 'en');
    } else {
      url.searchParams.delete('lang');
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
    }, 2800);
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
    document.documentElement.lang = state.lang === 'en' ? 'en' : 'zh-CN';

    dom.gbRefPill.textContent = str.gbBadge;
    dom.brandSubtitle.textContent = str.subtitle;
    dom.drillToggleLabel.textContent = str.drillBtn;
    dom.shareRescueBtn.textContent = str.shareBtn;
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

    // Drill labels
    dom.drillChipLabel.textContent = str.drill.chip;
    dom.drillRemainLabel.textContent = str.drill.remain;
    dom.drillNextBtn.textContent = str.drill.next;
    dom.drillExitBtn.textContent = str.drill.exit;
    dom.drillRetryRandomBtn.textContent = str.drill.retry;
    dom.drillInspectBtn.textContent = str.drill.inspect;

    // Contributor modal labels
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
        title="${escapeHtml(sc.description)}"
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
        const isTaxi = rawV.category === '网约车高频';

        return `
        <div
          class="vehicle-card ${isSelected ? 'active' : ''}"
          role="option"
          aria-selected="${isSelected}"
          data-car-id="${escapeHtml(rawV.id)}"
        >
          <div class="vehicle-card-top">
            <div>
              <span class="vehicle-name">${escapeHtml(v.name)}</span>
              <span class="vehicle-cat ${isTaxi ? 'taxi' : ''}">${escapeHtml(v.category)}</span>
            </div>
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

  function getActiveCalloutContent(v, area) {
    const isEn = state.lang === 'en';
    if (area === 'front') {
      return {
        pill: isEn
          ? `Front Release · Difficulty ${v.frontRelease.difficulty}/5`
          : `主驾机械解锁 · 难度 ${v.frontRelease.difficulty}/5`,
        title: v.frontRelease.label,
        coord: v.frontRelease.position,
        steps: v.frontRelease.steps,
        warning: v.frontRelease.blindFindability,
      };
    }
    if (area === 'glass') {
      const fTxt =
        v.glassSpec.frontSide === 'laminated'
          ? isEn
            ? 'Laminated(Hard)'
            : '双层夹胶(难破)'
          : isEn
            ? 'Tempered(Easy)'
            : '单层钢化(易破)';
      const rTxt =
        v.glassSpec.rearSide === 'laminated'
          ? isEn
            ? 'Laminated(Hard)'
            : '双层夹胶(难破)'
          : isEn
            ? 'Tempered(Easy)'
            : '单层钢化(易破)';
      return {
        pill: isEn ? 'Glazing & Strike Target' : '破窗靶区与夹胶核验',
        title: isEn
          ? `Front: ${fTxt} · Rear: ${rTxt}`
          : `前窗:${fTxt} · 后窗:${rTxt}`,
        coord: CABIN_ZONES['rear-side-glass'].position,
        steps: [v.glassSpec.bestStrikeTarget, v.glassSpec.toolTip],
        warning: isEn
          ? 'Never strike the laminated front windshield or window center! Tempered glass shatters at the 4 corners (3–5 cm from frame).'
          : '切勿敲击前风挡或车窗正中心！钢化玻璃应力薄弱区在距离窗框边缘 3–5cm 的四个角落。',
      };
    }
    if (area === 'trunk') {
      return {
        pill: isEn ? 'Trunk Escape Route' : '尾箱应急通道',
        title: v.trunkRelease.location,
        coord: v.trunkRelease.position,
        steps: v.trunkRelease.steps,
        warning: v.trunkRelease.canFoldRearSeat
          ? isEn
            ? 'Vital backup when Child Safety Locks block rear doors or guardrails pin side doors shut!'
            : '当后门儿童安全锁开启或两侧车门被护栏挤死时，放倒后排爬尾箱是关键生路！'
          : isEn
            ? '⚠️ Rear seatbacks do not fold from inside the cabin — use the 4 doors or strike tempered glass!'
            : '⚠️ 本车后排靠背不支持常规车内放倒，请优先走四门机械解锁或破窗！',
      };
    }
    if (area === 'exterior') {
      return {
        pill: isEn
          ? `Exterior Rescue · ${v.exteriorHandle.shortTag}`
          : `车外救援 · ${v.exteriorHandle.shortTag}`,
        title: v.exteriorHandle.label,
        coord: v.exteriorHandle.position,
        steps: v.exteriorHandle.outsideOpenSteps,
        warning: v.exteriorHandle.frozenCrashBehavior,
      };
    }
    return {
      pill: isEn
        ? `Rear Release · Blind Risk ${v.rearRelease.difficulty}/5`
        : `后排断电解锁 · 盲摸难度 ${v.rearRelease.difficulty}/5`,
      title: v.rearRelease.label,
      coord: v.rearRelease.position,
      steps: v.rearRelease.steps,
      warning: v.rearRelease.warning,
    };
  }

  function renderHudCallout() {
    const str = t();
    const v = localizeVehicle(state.selectedVehicle, state.lang);
    const info = getActiveCalloutContent(v, state.activeArea);

    dom.telCategory.textContent = v.category;
    dom.telVehicleName.textContent = v.name;
    const [cx, cy, cz] = info.coord;
    dom.telCoord.textContent = `XYZ [${cx >= 0 ? '+' : ''}${cx.toFixed(2)}, +${cy.toFixed(2)}, ${cz >= 0 ? '+' : ''}${cz.toFixed(2)}]m`;

    const glassBadge = getGlassBadgeMeta(v);
    dom.telBadges.innerHTML = `
      <span class="micro-tag ${glassBadge.cls}">${escapeHtml(glassBadge.text)}</span>
      <span class="micro-tag ${v.glassSpec.framelessDoors ? 'warn' : 'safe'}">
        ${escapeHtml(v.glassSpec.framelessDoors ? str.framelessYes : str.framelessNo)}
      </span>
      <span class="micro-tag ${v.exteriorHandle.rescueRating === 'safe' ? 'safe' : 'warn'}">
        ${escapeHtml(str.extPrefix + v.exteriorHandle.shortTag)}
      </span>
    `;

    dom.hotspotZonePill.textContent = info.pill;
    dom.hotspotTitle.textContent = info.title;
    dom.hotspotSteps.innerHTML = info.steps
      .map((s) => `<li>${escapeHtml(s)}</li>`)
      .join('');
    dom.hotspotWarning.textContent = info.warning;

    for (const btn of document.querySelectorAll('.cam-btn[data-area]')) {
      btn.classList.toggle('active', btn.dataset.area === state.activeArea);
    }
  }

  function renderDifficultyDots(level) {
    return '●'.repeat(level) + '○'.repeat(Math.max(0, 5 - level));
  }

  function renderDossier() {
    const str = t();
    const isEn = state.lang === 'en';
    const rawV = state.selectedVehicle;
    const v = localizeVehicle(rawV, state.lang);
    const isStarred = state.favorites.has(rawV.id);
    const maxDiff = Math.max(v.frontRelease.difficulty, v.rearRelease.difficulty);
    const diffColor =
      maxDiff >= 4 ? '#f87171' : maxDiff >= 3 ? '#fbbf24' : '#34d399';

    dom.dossierHeader.innerHTML = `
      <div class="dossier-title-row">
        <div>
          <div class="dossier-brand">${escapeHtml(v.brand)} · ${escapeHtml(v.category)}</div>
          <h2 class="dossier-car-name">${escapeHtml(v.name)}</h2>
        </div>
        <button
          type="button"
          class="dossier-fav-btn ${isStarred ? 'starred' : ''}"
          id="dossierFavBtn"
        >
          ${escapeHtml(isStarred ? str.favStarred : str.favUnstarred)}
        </button>
      </div>
      <div class="dossier-actions-row">
        <button type="button" class="png-card-btn" id="exportPngCardBtn">
          ${escapeHtml(str.pngCardBtn)}
        </button>
      </div>
      <div class="difficulty-strip">
        <span>${escapeHtml(str.blindDiffLabel)}</span>
        <strong class="diff-dots" style="color:${diffColor}">
          ${renderDifficultyDots(v.rearRelease.difficulty)} ${v.rearRelease.difficulty}/5
        </strong>
      </div>
      <div class="gb-note-banner">📐 ${escapeHtml(v.gbStandardNote)}</div>
    `;

    document.getElementById('dossierFavBtn')?.addEventListener('click', () => {
      toggleFavorite(rawV.id);
    });

    document.getElementById('exportPngCardBtn')?.addEventListener('click', () => {
      exportVehicleRescueCardPng(v, state.lang);
      showToast(
        isEn
          ? `Saved 2x Retina Rescue Card PNG for ${v.name}!`
          : `已导出【${v.name}】2x 高清车载应急逃生卡 PNG！`
      );
    });

    const fGlassCls = v.glassSpec.frontSide === 'laminated' ? 'laminated' : 'tempered';
    const rGlassCls = v.glassSpec.rearSide === 'laminated' ? 'laminated' : 'tempered';
    const roofCls = v.glassSpec.roof === 'laminated' ? 'laminated' : 'tempered';

    dom.dossierBody.innerHTML = `
      <section class="dossier-section ${state.activeArea === 'rear' ? 'focused' : ''}" data-focus-area="rear">
        <div class="sec-head">
          <h3>${escapeHtml(str.sections.rear)}</h3>
          <span class="micro-tag ${v.rearRelease.hiddenCoverWarning ? 'danger' : 'safe'}">
            ${escapeHtml(v.rearRelease.shortTag)}
          </span>
        </div>
        <p class="sec-sub">${escapeHtml(v.rearRelease.label)}</p>
        <ol class="sec-steps">
          ${v.rearRelease.steps.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
        </ol>
        <div class="sec-alert ${v.rearRelease.hiddenCoverWarning ? 'danger' : 'warn'}">
          ${escapeHtml(v.rearRelease.warning)}
        </div>
      </section>

      <section class="dossier-section ${state.activeArea === 'front' ? 'focused' : ''}" data-focus-area="front">
        <div class="sec-head">
          <h3>${escapeHtml(str.sections.front)}</h3>
          <span class="micro-tag ${v.frontRelease.difficulty <= 2 ? 'safe' : 'warn'}">
            ${isEn ? 'Diff' : '难度'} ${v.frontRelease.difficulty}/5
          </span>
        </div>
        <p class="sec-sub">${escapeHtml(v.frontRelease.label)}</p>
        <ol class="sec-steps">
          ${v.frontRelease.steps.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
        </ol>
        <div class="sec-alert warn">${escapeHtml(v.frontRelease.blindFindability)}</div>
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
        <ol class="sec-steps">
          <li>${escapeHtml(v.glassSpec.bestStrikeTarget)}</li>
          <li>${escapeHtml(v.glassSpec.toolTip)}</li>
        </ol>
      </section>

      <section class="dossier-section ${state.activeArea === 'exterior' ? 'focused' : ''}" data-focus-area="exterior">
        <div class="sec-head">
          <h3>${escapeHtml(str.sections.exterior)}</h3>
          <span class="micro-tag warn">${escapeHtml(v.exteriorHandle.shortTag)}</span>
        </div>
        <p class="sec-sub">${escapeHtml(v.exteriorHandle.label)}</p>
        <ol class="sec-steps">
          ${v.exteriorHandle.outsideOpenSteps.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
        </ol>
        <div class="sec-alert warn">${escapeHtml(v.exteriorHandle.frozenCrashBehavior)}</div>
      </section>

      <section class="dossier-section ${state.activeArea === 'trunk' ? 'focused' : ''}" data-focus-area="trunk">
        <div class="sec-head">
          <h3>${escapeHtml(str.sections.trunk)}</h3>
          <span class="micro-tag ${v.trunkRelease.canFoldRearSeat ? 'safe' : 'danger'}">
            ${escapeHtml(v.trunkRelease.canFoldRearSeat ? str.sections.foldYes : str.sections.foldNo)}
          </span>
        </div>
        <p class="sec-sub">${escapeHtml(v.trunkRelease.location)}</p>
        <ol class="sec-steps">
          ${v.trunkRelease.steps.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
        </ol>
        <div class="sec-alert danger">
          <strong>${escapeHtml(str.sections.submersionTitle)}</strong><br/>
          ${v.submersionGuide.map((s) => escapeHtml(s)).join('<br/>')}
        </div>
      </section>

      <div class="disclaimer-box">
        <strong>${escapeHtml(str.sections.disclaimerTitle)}</strong><br/>
        ${escapeHtml(str.sections.disclaimerBody)}
      </div>
    `;

    for (const sec of dom.dossierBody.querySelectorAll('.dossier-section')) {
      sec.addEventListener('click', () => {
        stopAutoTour();
        const area = sec.dataset.focusArea;
        selectArea(area, { moveCamera: true });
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
    if (!preserveArea) {
      state.activeArea = 'rear';
    }
    scene.setVehicle(found, { preserveCamera: false });
    scene.focusArea(state.activeArea, { moveCamera: true, openDoor: true });
    renderFleetList();
    renderHudCallout();
    renderDossier();
    syncUrlState();
  }

  function selectArea(area, { moveCamera = true, skipSceneFocus = false } = {}) {
    if (!VALID_ZONES.has(area)) return;
    state.activeArea = area;
    if (!skipSceneFocus) {
      scene.focusArea(area, { moveCamera, openDoor: true });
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
    state.lang = state.lang === 'zh' ? 'en' : 'zh';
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
    stopAutoTour();

    state.autoTourIdx = 0;
    const stepTour = () => {
      const nextArea = TOUR_SEQUENCE[state.autoTourIdx % TOUR_SEQUENCE.length];
      state.autoTourIdx += 1;
      selectArea(nextArea, { moveCamera: true });
    };

    stepTour();
    state.autoTourTimer = setInterval(stepTour, 3400);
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
    dom.stagePinsLayer.style.display = drillActive ? 'none' : '';
    dom.leaderSvg.style.display = hideHud ? 'none' : '';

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

    if (!hideHud && activeAnchor && activeAnchor.visible && window.innerWidth > 900) {
      const stageRect = dom.stagePane.getBoundingClientRect();
      const cardRect = dom.hotspotCard.getBoundingClientRect();
      const startX = cardRect.left - stageRect.left;
      const startY = cardRect.top - stageRect.top + 24;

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
    {
      id: 'tesla-model-y',
      area: 'rear',
      zh: '夜间网约专车追尾断电起火',
      en: 'Nighttime rear-end crash cuts all 12V cabin power',
    },
    {
      id: 'rivian-r1s-r1t',
      area: 'rear',
      zh: '野外涉水短路全车断电',
      en: 'Flash-flood short circuit kills electronic door buttons',
    },
    {
      id: 'byd-yuan-plus',
      area: 'rear',
      zh: '暴雨积水路段网约车全车断电',
      en: 'Ride-hail EV loses power in rising floodwater',
    },
    {
      id: 'xiaomi-su7',
      area: 'front',
      zh: '高速碰撞后低压电控圆键失灵',
      en: 'Post-crash 12V blackout disables armrest micro-switches',
    },
    {
      id: 'ford-mustang-mach-e',
      area: 'front',
      zh: '全车 12V 断电 E-Latch 电子锁停摆',
      en: '12V blackout disables E-Latch electronic release',
    },
    {
      id: 'zeekr-007',
      area: 'rear',
      zh: '地下车库涉水短路后排被困',
      en: 'Submerged garage blackout traps rear passenger',
    },
    {
      id: 'xpeng-mona-m03',
      area: 'rear',
      zh: '夜间追尾全车黑屏车门落锁',
      en: 'Total cabin blackout with doors locked',
    },
    {
      id: 'li-l6',
      area: 'rear',
      zh: '碰撞断电且四门双层夹胶无法砸窗',
      en: '12V power out + 4-door laminated glass resists hammers',
    },
    {
      id: 'denza-d9',
      area: 'rear',
      zh: '商务 MPV 追尾断电电动侧滑门停摆',
      en: 'Executive MPV power sliding door loses motor power',
    },
  ];

  function startRandomBlindDrill() {
    stopAutoTour();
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

    if (state.lang === 'en') {
      const seatLabel = chosen.area === 'front' ? 'Driver Seat' : 'Rear Seat';
      dom.drillPromptText.textContent = `${chosen.en}! You are in the [${locCar.name} · ${seatLabel}]. Click the exact 3D mechanical release zone within 15 seconds (drag to orbit)!`;
    } else {
      const seatLabel = chosen.area === 'front' ? '主驾位' : '后排座位';
      dom.drillPromptText.textContent = `${chosen.zh}！你正坐在【${locCar.name} · ${seatLabel}】，请在 15 秒内直接在 3D 座舱门板上点击正确的机械应急解锁位置（可拖拽旋转视角）！`;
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

    const isEn = state.lang === 'en';
    const elapsed = Math.min(15, (performance.now() - state.drillStartTime) / 1000);
    const car = localizeVehicle(state.selectedVehicle, state.lang);
    const releaseObj = state.activeArea === 'front' ? car.frontRelease : car.rearRelease;

    if (attempt.timedOut) {
      scene.endBlindDrill({ revealArea: state.activeArea });
      dom.drillGradeBadge.textContent = isEn
        ? '⏱️ TIMEOUT · Golden 15s Expired'
        : '⏱️ 超时被困 · 超过黄金 15s';
      dom.drillGradeBadge.className = 'drill-grade-badge fail';
      dom.drillMetricsText.textContent = isEn
        ? '15.0s elapsed · Release not located'
        : '耗时 15.0s · 未能定位机械开关';
      dom.drillResultTitle.textContent = isEn
        ? `Time up! True release revealed on ${car.name}`
        : `遗憾超时！【${car.name}】正确位置已高亮弹开`;
      dom.drillResultDesc.textContent = `${releaseObj.label} — ${releaseObj.steps[0]}`;
    } else if (attempt.isElectricTrap) {
      dom.drillGradeBadge.textContent = isEn
        ? '⚡ TRAP · Dead Electronic Button!'
        : '⚡ 致命误区 · 狂按断电电子键';
      dom.drillGradeBadge.className = 'drill-grade-badge fail';
      dom.drillMetricsText.textContent = isEn
        ? `${elapsed.toFixed(1)}s · Offset ${attempt.distanceMeters}m`
        : `反应 ${elapsed.toFixed(1)}s · 偏离机械机构 ${attempt.distanceMeters}m`;
      dom.drillResultTitle.textContent = isEn
        ? 'You clicked the dead electronic e-latch switch!'
        : '你点击了已断电失效的电控微动按键！';
      dom.drillResultDesc.textContent = isEn
        ? `Cyan 3D vector points to the real mechanical release: "${releaseObj.label}".`
        : `3D 青色纠偏线已指向真正生路：「${releaseObj.label}」。`;
    } else if (attempt.passed) {
      const sRank = elapsed <= 6.0 && attempt.distanceMeters <= 0.14;
      dom.drillGradeBadge.textContent = sRank
        ? isEn
          ? '🏆 GRADE S · Instant Egress'
          : '🏆 S 级 · 黄金秒开'
        : isEn
          ? '✅ GRADE A · Unlatched!'
          : '✅ A 级 · 成功机械脱困';
      dom.drillGradeBadge.className = 'drill-grade-badge pass';
      dom.drillMetricsText.textContent = isEn
        ? `Time ${elapsed.toFixed(1)}s · 3D Error ${attempt.distanceMeters}m`
        : `反应耗时 ${elapsed.toFixed(1)}s · 空间误差 ${attempt.distanceMeters}m`;
      dom.drillResultTitle.textContent = isEn
        ? `Door unlatched mechanically! (${car.name})`
        : `漂亮！3D 车门已机械弹开（${car.name}）`;
      dom.drillResultDesc.textContent = `${releaseObj.label}. ${releaseObj.steps[0]}`;
    } else {
      dom.drillGradeBadge.textContent = isEn
        ? '❌ MISSED · Off Target'
        : '❌ 摸索偏离 · 未触达解锁点';
      dom.drillGradeBadge.className = 'drill-grade-badge fail';
      dom.drillMetricsText.textContent = isEn
        ? `Time ${elapsed.toFixed(1)}s · 3D Error ${attempt.distanceMeters}m`
        : `耗时 ${elapsed.toFixed(1)}s · 距离正确机关偏差 ${attempt.distanceMeters}m`;
      dom.drillResultTitle.textContent = isEn
        ? `Missed! Cyan 3D vector shows ${car.name}'s true release`
        : `差一点！3D 纠偏线已标出【${car.name}】真实机关`;
      dom.drillResultDesc.textContent = `${releaseObj.label} — ${releaseObj.steps.join(' ')}`;
    }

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
      `- **Rear Release**: \`${entry.rearRelease.zoneId}\` (Hidden Cover: \`${entry.rearRelease.hiddenCoverWarning}\`)`,
      `- **Side Glass**: Front \`${entry.glassSpec.frontSide}\` / Rear \`${entry.glassSpec.rearSide}\``,
      ``,
      '```json',
      jsonText,
      '```',
      ``,
      `Source verified against: Owner's Manual / Physical Vehicle Inspection`,
    ].join('\n');

    const issueUrl = new URL('https://github.com/aicuc/ev-escape-atlas/issues/new');
    issueUrl.searchParams.set('title', issueTitle);
    issueUrl.searchParams.set('labels', 'vehicle-data');
    issueUrl.searchParams.set('body', issueBody);
    dom.submitContribIssueLink.href = issueUrl.toString();
  }

  // Copy Shareable Text Rescue Card
  async function copyRescueCard() {
    syncUrlState();
    const v = localizeVehicle(state.selectedVehicle, state.lang);
    const isEn = state.lang === 'en';
    const shareText = isEn
      ? [
          `🚨 [PoMen 3D EV Emergency Escape Summary]`,
          `🚘 Vehicle: ${v.name} (${v.category})`,
          `① Front Release: ${v.frontRelease.label}`,
          `② Rear Release: ${v.rearRelease.label} (Blind Risk ${v.rearRelease.difficulty}/5)`,
          `③ Side Glass: Front ${v.glassSpec.frontSide.toUpperCase()} / Rear ${v.glassSpec.rearSide.toUpperCase()}`,
          `🔗 Interactive 3D Cabin: ${window.location.href}`,
        ].join('\n')
      : [
          `🚨【破门 PoMen · 新能源车断电逃生速查卡】`,
          `🚘 车型：${v.name}（${v.category}）`,
          `① 主驾断电解锁：${v.frontRelease.label}（${v.frontRelease.shortTag}）`,
          `② 后排断电解锁：${v.rearRelease.label}（难度 ${v.rearRelease.difficulty}/5）`,
          `③ 侧窗破拆核验：前窗${v.glassSpec.frontSide === 'laminated' ? '双层夹胶[难砸!]' : '单层钢化[四角易破]'} / 后窗${v.glassSpec.rearSide === 'laminated' ? '双层夹胶[难砸!]' : '单层钢化[四角易破]'}`,
          `🔗 3D 交互透视图直达：${window.location.href}`,
        ].join('\n');

    try {
      await navigator.clipboard.writeText(shareText);
      showToast(
        isEn
          ? `Copied ${v.name} rescue card & deep link!`
          : `已复制【${v.name}】3D 应急救援速查卡与直达链接！`
      );
    } catch {
      showToast(`URL: ${window.location.href}`);
    }
  }

  // Bind UI Controls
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
      state.activeArea = area;
      scene.focusArea(area, { moveCamera: false, openDoor: true });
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
      scene.focusArea(state.activeArea, { moveCamera: false, openDoor: true });
    }, 220);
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

  dom.shareRescueBtn.addEventListener('click', copyRescueCard);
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
      showToast(
        state.lang === 'en'
          ? 'Copied JSON snippet! Paste into src/data/vehicles.js.'
          : '已复制标准 JSON 片段！可直接粘贴至 src/data/vehicles.js 提交 PR。'
      );
    } catch {
      showToast('Copy ready in preview box.');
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
  scene.focusArea(state.activeArea, { moveCamera: true, openDoor: true });
  renderHudCallout();
  renderDossier();
  updateContribPreview();
  syncUrlState();
}

initApp();
