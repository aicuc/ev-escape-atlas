/**
 * PoMen (破门) — Main Tactical Rescue HUD Controller
 */
import {
  CABIN_ZONES,
  ESCAPE_SCENARIOS,
  getVehicle,
  searchVehicles,
  vehicles,
} from '../data/index.js';
import { EscapeAtlasScene } from '../scene/escape-scene.js';

const FAV_STORAGE_KEY = 'pomen_ev_escape_favorites_v1';
const VALID_MODES = new Set(['tactical', 'xray', 'blueprint']);
const VALID_ZONES = new Set(['front', 'rear', 'glass', 'trunk', 'exterior']);

const AREA_LABELS = {
  front: '① 主驾解锁',
  rear: '② 后排解锁',
  glass: '③ 破窗靶区',
  trunk: '④ 尾箱逃生',
  exterior: '⑤ 车外把手',
};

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
    if (!raw) return new Set(['tesla-model-y', 'byd-qin-plus-ev', 'xiaomi-su7']);
    const parsed = JSON.parse(raw);
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set(['tesla-model-y', 'byd-qin-plus-ev', 'xiaomi-su7']);
  }
}

function saveFavorites(favSet) {
  try {
    localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify([...favSet]));
  } catch {
    // Ignore storage quota errors in private browsing
  }
}

function parseUrlParams() {
  const params = new URLSearchParams(window.location.search);
  const carId = params.get('car');
  const zone = params.get('zone');
  const mode = params.get('mode');
  return {
    carId: getVehicle(carId) ? carId : 'tesla-model-y',
    zone: VALID_ZONES.has(zone) ? zone : 'rear',
    mode: VALID_MODES.has(mode) ? mode : 'tactical',
  };
}

function initApp() {
  const initial = parseUrlParams();
  const state = {
    selectedVehicle: getVehicle(initial.carId) || vehicles[0],
    activeArea: initial.zone,
    visualMode: initial.mode,
    scenario: 'all',
    query: '',
    favoritesOnly: false,
    favorites: loadFavorites(),
    drillRunning: false,
    drillOverlayOpen: false,
    drillStartTime: 0,
    drillTimerId: null,
    lastDrillKey: '',
  };

  // DOM References
  const dom = {
    searchInput: document.getElementById('vehicleSearchInput'),
    fleetStatsText: document.getElementById('fleetStatsText'),
    favFilterBtn: document.getElementById('favFilterBtn'),
    favCountBadge: document.getElementById('favCountBadge'),
    scenarioPills: document.getElementById('scenarioPills'),
    vehicleList: document.getElementById('vehicleList'),
    mobCount: document.getElementById('mobCount'),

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

    drillToggleBtn: document.getElementById('drillToggleBtn'),
    drillHudOverlay: document.getElementById('drillHudOverlay'),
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

    shareRescueBtn: document.getElementById('shareRescueBtn'),
    dossierHeader: document.getElementById('dossierHeader'),
    dossierBody: document.getElementById('dossierBody'),
    hudToast: document.getElementById('hudToast'),

    fleetPane: document.getElementById('fleetPane'),
    stagePane: document.getElementById('stagePane'),
    dossierPane: document.getElementById('dossierPane'),
  };

  // Create Floating 2D Stage Pin Elements
  const pinButtons = new Map();
  for (const [area, label] of Object.entries(AREA_LABELS)) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'stage-pin';
    btn.textContent = label;
    btn.addEventListener('click', () => {
      selectArea(area, { moveCamera: true });
    });
    dom.stagePinsLayer.appendChild(btn);
    pinButtons.set(area, btn);
  }

  // Initialize Three.js Scene
  const scene = new EscapeAtlasScene(dom.canvasContainer, {
    initialArea: state.activeArea,
    initialMode: state.visualMode,
    onSelectArea: (area) => {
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

  // Render Scenario Filter Pills
  function renderScenarioPills() {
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
        ${escapeHtml(sc.label)}
      </button>
    `
    ).join('');

    for (const btn of dom.scenarioPills.querySelectorAll('.scenario-pill')) {
      btn.addEventListener('click', () => {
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
    const f = v.glassSpec.frontSide;
    const r = v.glassSpec.rearSide;
    if (f === 'laminated' && r === 'laminated') {
      return { text: '四门夹胶难砸', cls: 'danger' };
    }
    if (f === 'laminated' && r === 'tempered') {
      return { text: '前夹胶/后钢化', cls: 'warn' };
    }
    return { text: '四门钢化易破', cls: 'safe' };
  }

  function getRearBadgeMeta(v) {
    if (v.rearRelease.hiddenCoverWarning) {
      return { text: `后排:${v.rearRelease.shortTag}`, cls: 'danger' };
    }
    if (v.rearRelease.difficulty >= 3) {
      return { text: `后排:${v.rearRelease.shortTag}`, cls: 'warn' };
    }
    return { text: `后排:${v.rearRelease.shortTag}`, cls: 'safe' };
  }

  function renderFleetList() {
    dom.favCountBadge.textContent = String(state.favorites.size);
    dom.favFilterBtn.classList.toggle('active', state.favoritesOnly);
    dom.favFilterBtn.setAttribute('aria-pressed', String(state.favoritesOnly));

    const results = searchVehicles(state.query, {
      scenario: state.scenario,
      favoritesOnly: state.favoritesOnly,
      favoriteIds: [...state.favorites],
    });

    dom.fleetStatsText.textContent = `匹配 ${results.length} / ${vehicles.length} 款车型`;
    dom.mobCount.textContent = String(results.length);

    if (results.length === 0) {
      dom.vehicleList.innerHTML = `
        <div class="empty-fleet-state">
          <p>未找到匹配的车型或逃生痛点关键词。</p>
          <button type="button" class="hud-ghost-btn compact" id="resetFiltersBtn">重置全部筛选</button>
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
      .map((v) => {
        const isSelected = v.id === state.selectedVehicle.id;
        const isStarred = state.favorites.has(v.id);
        const rearBadge = getRearBadgeMeta(v);
        const glassBadge = getGlassBadgeMeta(v);
        const isTaxi = v.category === '网约车高频';

        return `
        <div
          class="vehicle-card ${isSelected ? 'active' : ''}"
          role="option"
          aria-selected="${isSelected}"
          data-car-id="${escapeHtml(v.id)}"
        >
          <div class="vehicle-card-top">
            <div>
              <span class="vehicle-name">${escapeHtml(v.name)}</span>
              <span class="vehicle-cat ${isTaxi ? 'taxi' : ''}">${escapeHtml(v.category)}</span>
            </div>
            <button
              type="button"
              class="fav-star-btn ${isStarred ? 'starred' : ''}"
              data-fav-id="${escapeHtml(v.id)}"
              title="${isStarred ? '取消常用收藏' : '加入常用车型收藏'}"
              aria-label="收藏 ${escapeHtml(v.name)}"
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
    if (area === 'front') {
      return {
        pill: `主驾机械解锁 · 难度 ${v.frontRelease.difficulty}/5`,
        title: v.frontRelease.label,
        coord: v.frontRelease.position,
        steps: v.frontRelease.steps,
        warning: v.frontRelease.blindFindability,
      };
    }
    if (area === 'glass') {
      return {
        pill: '破窗靶区与夹胶核验',
        title: `前窗:${v.glassSpec.frontSide === 'laminated' ? '双层夹胶(难破)' : '单层钢化(易破)'} · 后窗:${v.glassSpec.rearSide === 'laminated' ? '双层夹胶(难破)' : '单层钢化(易破)'}`,
        coord: CABIN_ZONES['rear-side-glass'].position,
        steps: [v.glassSpec.bestStrikeTarget, v.glassSpec.toolTip],
        warning: '切勿敲击前风挡或车窗正中心！钢化玻璃应力薄弱区在距离窗框边缘 3–5cm 的四个角落。',
      };
    }
    if (area === 'trunk') {
      return {
        pill: '尾箱应急通道',
        title: v.trunkRelease.location,
        coord: v.trunkRelease.position,
        steps: v.trunkRelease.steps,
        warning: v.trunkRelease.canFoldRearSeat
          ? '当后门儿童安全锁开启或两侧车门被护栏挤死时，放倒后排爬尾箱是关键生路！'
          : '⚠️ 本车后排靠背不支持常规车内放倒，请优先走四门机械解锁或破窗！',
      };
    }
    if (area === 'exterior') {
      return {
        pill: `车外救援 · ${v.exteriorHandle.shortTag}`,
        title: v.exteriorHandle.label,
        coord: v.exteriorHandle.position,
        steps: v.exteriorHandle.outsideOpenSteps,
        warning: v.exteriorHandle.frozenCrashBehavior,
      };
    }
    return {
      pill: `后排断电解锁 · 盲摸难度 ${v.rearRelease.difficulty}/5`,
      title: v.rearRelease.label,
      coord: v.rearRelease.position,
      steps: v.rearRelease.steps,
      warning: v.rearRelease.warning,
    };
  }

  function renderHudCallout() {
    const v = state.selectedVehicle;
    const info = getActiveCalloutContent(v, state.activeArea);

    dom.telCategory.textContent = v.category;
    dom.telVehicleName.textContent = v.name;
    const [cx, cy, cz] = info.coord;
    dom.telCoord.textContent = `XYZ [${cx >= 0 ? '+' : ''}${cx.toFixed(2)}, +${cy.toFixed(2)}, ${cz >= 0 ? '+' : ''}${cz.toFixed(2)}]m`;

    const glassBadge = getGlassBadgeMeta(v);
    dom.telBadges.innerHTML = `
      <span class="micro-tag ${glassBadge.cls}">${escapeHtml(glassBadge.text)}</span>
      <span class="micro-tag ${v.glassSpec.framelessDoors ? 'warn' : 'safe'}">
        ${v.glassSpec.framelessDoors ? '无框车门(断电不降窗)' : '有框车门'}
      </span>
      <span class="micro-tag ${v.exteriorHandle.rescueRating === 'safe' ? 'safe' : 'warn'}">
        外把手:${escapeHtml(v.exteriorHandle.shortTag)}
      </span>
    `;

    dom.hotspotZonePill.textContent = info.pill;
    dom.hotspotTitle.textContent = info.title;
    dom.hotspotSteps.innerHTML = info.steps
      .map((s) => `<li>${escapeHtml(s)}</li>`)
      .join('');
    dom.hotspotWarning.textContent = info.warning;

    // Sync camera dock active buttons
    for (const btn of document.querySelectorAll('.cam-btn')) {
      btn.classList.toggle('active', btn.dataset.area === state.activeArea);
    }
  }

  function renderDifficultyDots(level) {
    return '●'.repeat(level) + '○'.repeat(Math.max(0, 5 - level));
  }

  function renderDossier() {
    const v = state.selectedVehicle;
    const isStarred = state.favorites.has(v.id);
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
          ${isStarred ? '★ 已收藏' : '☆ 收藏'}
        </button>
      </div>
      <div class="difficulty-strip">
        <span>夜间浓烟后排盲摸难度</span>
        <strong class="diff-dots" style="color:${diffColor}">
          ${renderDifficultyDots(v.rearRelease.difficulty)} ${v.rearRelease.difficulty}/5
        </strong>
      </div>
      <div class="gb-note-banner">📐 ${escapeHtml(v.gbStandardNote)}</div>
    `;

    document.getElementById('dossierFavBtn')?.addEventListener('click', () => {
      toggleFavorite(v.id);
    });

    const fGlassCls = v.glassSpec.frontSide === 'laminated' ? 'laminated' : 'tempered';
    const rGlassCls = v.glassSpec.rearSide === 'laminated' ? 'laminated' : 'tempered';
    const roofCls = v.glassSpec.roof === 'laminated' ? 'laminated' : 'tempered';

    dom.dossierBody.innerHTML = `
      <section class="dossier-section ${state.activeArea === 'rear' ? 'focused' : ''}" data-focus-area="rear">
        <div class="sec-head">
          <h3>② 后排断电机械解锁</h3>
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
          <h3>① 主副驾断电机械解锁</h3>
          <span class="micro-tag ${v.frontRelease.difficulty <= 2 ? 'safe' : 'warn'}">
            难度 ${v.frontRelease.difficulty}/5
          </span>
        </div>
        <p class="sec-sub">${escapeHtml(v.frontRelease.label)}</p>
        <ol class="sec-steps">
          ${v.frontRelease.steps.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
        </ol>
        <div class="sec-alert warn">盲操提示：${escapeHtml(v.frontRelease.blindFindability)}</div>
      </section>

      <section class="dossier-section ${state.activeArea === 'glass' ? 'focused' : ''}" data-focus-area="glass">
        <div class="sec-head">
          <h3>③ 车窗玻璃材质与破窗靶区</h3>
          <span class="micro-tag ${getGlassBadgeMeta(v).cls}">${escapeHtml(getGlassBadgeMeta(v).text)}</span>
        </div>
        <div class="glass-matrix">
          <div class="glass-cell ${fGlassCls}">
            <span>前排侧窗</span>
            <strong>${v.glassSpec.frontSide === 'laminated' ? '✕ 双层夹胶' : '✓ 单层钢化'}</strong>
          </div>
          <div class="glass-cell ${rGlassCls}">
            <span>后排侧窗</span>
            <strong>${v.glassSpec.rearSide === 'laminated' ? '✕ 双层夹胶' : '✓ 单层钢化'}</strong>
          </div>
          <div class="glass-cell ${roofCls}">
            <span>车顶天幕</span>
            <strong>${v.glassSpec.roof === 'laminated' ? '✕ 夹胶天幕' : '✓ 钢化天窗'}</strong>
          </div>
        </div>
        <ol class="sec-steps">
          <li>${escapeHtml(v.glassSpec.bestStrikeTarget)}</li>
          <li>${escapeHtml(v.glassSpec.toolTip)}</li>
        </ol>
      </section>

      <section class="dossier-section ${state.activeArea === 'exterior' ? 'focused' : ''}" data-focus-area="exterior">
        <div class="sec-head">
          <h3>⑤ 车外门把手破冰与路人救援</h3>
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
          <h3>④ 尾箱逃生与黄金 30 秒落水自救</h3>
          <span class="micro-tag ${v.trunkRelease.canFoldRearSeat ? 'safe' : 'danger'}">
            ${v.trunkRelease.canFoldRearSeat ? '支持放倒通尾箱' : '后排不可放倒'}
          </span>
        </div>
        <p class="sec-sub">尾箱位置：${escapeHtml(v.trunkRelease.location)}</p>
        <ol class="sec-steps">
          ${v.trunkRelease.steps.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
        </ol>
        <div class="sec-alert danger">
          <strong>🌊 车辆落水黄金 30 秒法则：</strong><br/>
          ${v.submersionGuide.map((s) => escapeHtml(s)).join('<br/>')}
        </div>
      </section>

      <div class="disclaimer-box">
        <strong>⚠️ 安全免责声明（Safety Disclaimer）</strong><br/>
        本图谱仅供公众安全科普与静态演练参考。同一车型的不同年款、改款批次（如老款 vs 焕新版）及选装包（如夹胶隔音玻璃包、电动门）可能存在结构差异。请务必在安全驻车状态下核对随车《用户手册》及车窗左下角 3C 标识（TEMPERED 钢化 / LAMINATED 夹胶），切勿在行驶中测试机械应急开关。
      </div>
    `;

    for (const sec of dom.dossierBody.querySelectorAll('.dossier-section')) {
      sec.addEventListener('click', () => {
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

  // Update 2D Projected Pins + SVG Leader Line each animation frame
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
      const startY = cardRect.top - stageRect.top + 36;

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
    { id: 'tesla-model-y', area: 'rear', sceneDesc: '夜间网约专车追尾断电起火' },
    { id: 'byd-yuan-plus', area: 'rear', sceneDesc: '暴雨积水路段网约车全车断电' },
    { id: 'xiaomi-su7', area: 'front', sceneDesc: '高速碰撞后低压电控圆键失灵' },
    { id: 'zeekr-007', area: 'rear', sceneDesc: '地下车库涉水短路后排被困' },
    { id: 'byd-qin-plus-ev', area: 'rear', sceneDesc: '夜间快车碰撞断电浓烟涌入' },
    { id: 'xpeng-mona-m03', area: 'rear', sceneDesc: '夜间追尾全车黑屏车门落锁' },
    { id: 'deepal-s07', area: 'rear', sceneDesc: '事故断电电控圆钮无反应' },
    { id: 'li-l6', area: 'rear', sceneDesc: '碰撞断电且四门双层夹胶无法砸窗' },
    { id: 'denza-d9', area: 'rear', sceneDesc: '商务 MPV 追尾断电电动侧滑门停摆' },
    { id: 'nio-et5', area: 'front', sceneDesc: '电吸门微动按键彻底断电失灵' },
  ];

  function startRandomBlindDrill() {
    if (window.innerWidth <= 900) {
      switchMobilePane('stage');
    }
    const candidates = DRILL_POOL.filter((item) => `${item.id}:${item.area}` !== state.lastDrillKey);
    const chosen = candidates[Math.floor(Math.random() * candidates.length)] || DRILL_POOL[0];
    state.lastDrillKey = `${chosen.id}:${chosen.area}`;

    const car = getVehicle(chosen.id) || vehicles[0];
    state.selectedVehicle = car;
    state.activeArea = chosen.area;
    state.drillOverlayOpen = true;
    state.drillRunning = true;
    state.drillStartTime = performance.now();

    dom.drillToggleBtn.classList.add('active');
    dom.drillHudOverlay.hidden = false;
    dom.drillResultCard.hidden = true;

    const seatLabel = chosen.area === 'front' ? '主驾位' : '后排座位';
    dom.drillPromptText.textContent = `${chosen.sceneDesc}！你正坐在【${car.name} · ${seatLabel}】，请在 15 秒内直接在 3D 座舱门板上点击正确的机械应急解锁位置（可拖拽旋转视角）！`;

    renderFleetList();
    renderDossier();
    scene.startBlindDrill({ vehicle: car, targetArea: chosen.area });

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

    const elapsed = Math.min(15, (performance.now() - state.drillStartTime) / 1000);
    const car = state.selectedVehicle;
    const releaseObj = state.activeArea === 'front' ? car.frontRelease : car.rearRelease;

    if (attempt.timedOut) {
      scene.endBlindDrill({ revealArea: state.activeArea });
      dom.drillGradeBadge.textContent = '⏱️ 超时被困 · 超过黄金 15s';
      dom.drillGradeBadge.className = 'drill-grade-badge fail';
      dom.drillMetricsText.textContent = '耗时 15.0s · 未能定位机械开关';
      dom.drillResultTitle.textContent = `遗憾超时！【${car.name}】正确位置已高亮弹开`;
      dom.drillResultDesc.textContent = `生死复盘：该位置在「${releaseObj.label}」。${releaseObj.steps[0]} → ${releaseObj.steps[1] || '推门逃生'}。`;
    } else if (attempt.isElectricTrap) {
      dom.drillGradeBadge.textContent = '⚡ 致命误区 · 狂按断电电子键';
      dom.drillGradeBadge.className = 'drill-grade-badge fail';
      dom.drillMetricsText.textContent = `反应 ${elapsed.toFixed(1)}s · 偏离机械机构 ${attempt.distanceMeters}m`;
      dom.drillResultTitle.textContent = '你点击了已断电失效的电控微动按键！';
      dom.drillResultDesc.textContent = `3D 青色纠偏线已指向真正生路：「${releaseObj.label}」。断电切勿反复按电子键，请牢记机械拉索位置！`;
    } else if (attempt.passed) {
      const sRank = elapsed <= 6.0 && attempt.distanceMeters <= 0.14;
      dom.drillGradeBadge.textContent = sRank ? '🏆 S 级 · 黄金秒开' : '✅ A 级 · 成功机械脱困';
      dom.drillGradeBadge.className = 'drill-grade-badge pass';
      dom.drillMetricsText.textContent = `反应耗时 ${elapsed.toFixed(1)}s · 空间误差 ${attempt.distanceMeters}m`;
      dom.drillResultTitle.textContent = `漂亮！3D 车门已机械弹开（${car.name}）`;
      dom.drillResultDesc.textContent = `核心要点：${releaseObj.label}。${car.glassSpec.rearSide === 'laminated' ? '且该车为双层夹胶玻璃难砸窗，熟记此机械拉手等于多一条命！' : '同时该车配备钢化侧窗，四角破窗也可作为备用通道。'}`;
    } else {
      dom.drillGradeBadge.textContent = '❌ 摸索偏离 · 未触达解锁点';
      dom.drillGradeBadge.className = 'drill-grade-badge fail';
      dom.drillMetricsText.textContent = `耗时 ${elapsed.toFixed(1)}s · 距离正确机关偏差 ${attempt.distanceMeters}m`;
      dom.drillResultTitle.textContent = `差一点！3D 纠偏线已标出【${car.name}】真实机关`;
      dom.drillResultDesc.textContent = `真实位置：「${releaseObj.label}」。操作口诀：${releaseObj.steps.join(' ')}`;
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

  // Copy Shareable Rescue Card
  async function copyRescueCard() {
    syncUrlState();
    const v = state.selectedVehicle;
    const shareText = [
      `🚨【破门 PoMen · 新能源车断电逃生速查卡】`,
      `🚘 车型：${v.name}（${v.category}）`,
      `① 主驾断电解锁：${v.frontRelease.label}（${v.frontRelease.shortTag}）`,
      `② 后排断电解锁：${v.rearRelease.label}（难度 ${v.rearRelease.difficulty}/5）`,
      `③ 侧窗破拆核验：前窗${v.glassSpec.frontSide === 'laminated' ? '双层夹胶[难砸!]' : '单层钢化[四角易破]'} / 后窗${v.glassSpec.rearSide === 'laminated' ? '双层夹胶[难砸!]' : '单层钢化[四角易破]'}`,
      `🔗 3D 交互透视图直达：${window.location.href}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(shareText);
      showToast(`已复制【${v.name}】3D 应急救援速查卡与直达链接！`);
    } catch {
      showToast(`直达链接已更新至地址栏：${v.name}`);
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

  for (const btn of document.querySelectorAll('.cam-btn')) {
    btn.addEventListener('click', () => {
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

  for (const tab of document.querySelectorAll('.mob-tab')) {
    tab.addEventListener('click', () => switchMobilePane(tab.dataset.pane));
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== dom.searchInput) {
      e.preventDefault();
      dom.searchInput.focus();
    } else if (e.key === 'Escape') {
      if (state.drillOverlayOpen) {
        closeBlindDrill();
      } else if (dom.searchInput.value) {
        dom.searchInput.value = '';
        state.query = '';
        renderFleetList();
      }
    }
  });

  // Boot initial UI state
  setVisualMode(state.visualMode);
  renderScenarioPills();
  renderFleetList();
  scene.setVehicle(state.selectedVehicle, { preserveCamera: false });
  scene.focusArea(state.activeArea, { moveCamera: true, openDoor: true });
  renderHudCallout();
  renderDossier();
  syncUrlState();
}

initApp();
