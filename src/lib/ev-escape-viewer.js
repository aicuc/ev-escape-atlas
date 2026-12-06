/**
 * <ev-escape-atlas> — Zero-Dependency Embeddable 3D EV Emergency Escape Web Component
 */
import { getVehicle, vehicles } from '../data/index.js';
import { EscapeAtlasScene } from '../scene/escape-scene.js';

const BaseElement = typeof HTMLElement !== 'undefined' ? HTMLElement : class {};

const COMPONENT_STYLES = `
  :host {
    display: block;
    position: relative;
    width: 100%;
    height: 480px;
    background: #090b10;
    color: #f1f5f9;
    border: 1px solid rgba(148, 163, 184, 0.22);
    border-radius: 8px;
    overflow: hidden;
    font-family: 'DIN Alternate', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  }
  .wrap {
    position: relative;
    width: 100%;
    height: 100%;
  }
  .stage {
    position: absolute;
    inset: 0;
  }
  .hud-bar {
    position: absolute;
    top: 10px;
    left: 10px;
    right: 10px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    flex-wrap: wrap;
    z-index: 4;
    pointer-events: none;
  }
  .hud-bar > * {
    pointer-events: auto;
  }
  select, button {
    background: rgba(17, 22, 34, 0.9);
    color: #f1f5f9;
    border: 1px solid rgba(34, 211, 238, 0.35);
    border-radius: 4px;
    font-size: 12px;
    padding: 5px 9px;
    cursor: pointer;
  }
  button.active {
    background: rgba(255, 90, 31, 0.88);
    border-color: #ff8a61;
    color: #fff;
  }
  .zones {
    display: flex;
    gap: 4px;
    flex-wrap: wrap;
  }
  .callout {
    position: absolute;
    left: 10px;
    bottom: 10px;
    max-width: min(360px, calc(100% - 20px));
    padding: 9px 11px;
    background: rgba(13, 18, 29, 0.9);
    border-left: 3px solid #ff5a1f;
    border-radius: 5px;
    font-size: 12px;
    line-height: 1.45;
    z-index: 4;
  }
  .callout strong {
    display: block;
    color: #ff8c61;
    margin-bottom: 3px;
  }
`;

export class EvEscapeViewerElement extends BaseElement {
  static get observedAttributes() {
    return ['vehicle', 'zone', 'mode', 'controls'];
  }

  constructor() {
    super();
    this._scene = null;
    this._vehicle = vehicles[0];
    this._zone = 'rear';
    this._mode = 'tactical';
  }

  connectedCallback() {
    if (!this.shadowRoot) {
      const root = this.attachShadow({ mode: 'open' });
      const optionsHtml = vehicles
        .map((v) => `<option value="${v.id}">${v.name} (${v.category})</option>`)
        .join('');

      root.innerHTML = `
        <style>${COMPONENT_STYLES}</style>
        <div class="wrap">
          <div class="stage" id="stage"></div>
          <div class="hud-bar" id="hudBar">
            <select id="carSelect" aria-label="选择新能源车型">${optionsHtml}</select>
            <div class="zones" id="zoneBtns">
              <button type="button" data-zone="front">主驾</button>
              <button type="button" data-zone="rear" class="active">后排</button>
              <button type="button" data-zone="glass">破窗</button>
              <button type="button" data-zone="trunk">尾箱</button>
            </div>
          </div>
          <div class="callout" id="callout"></div>
        </div>
      `;

      root.getElementById('carSelect').addEventListener('change', (e) => {
        this.setVehicle(e.target.value);
      });

      for (const btn of root.querySelectorAll('[data-zone]')) {
        btn.addEventListener('click', () => {
          this.focusZone(btn.dataset.zone);
        });
      }
    }

    this._vehicle = getVehicle(this.getAttribute('vehicle')) || vehicles[0];
    this._zone = this.getAttribute('zone') || 'rear';
    this._mode = this.getAttribute('mode') || 'tactical';

    const stageEl = this.shadowRoot.getElementById('stage');
    this._scene = new EscapeAtlasScene(stageEl, {
      initialArea: this._zone,
      initialMode: this._mode,
      onSelectArea: (area) => {
        this._zone = area;
        this._syncUi();
        this._emit('ev-zone-change', { vehicleId: this._vehicle.id, zone: area });
      },
    });

    this._scene.setVehicle(this._vehicle);
    this._scene.focusArea(this._zone, { moveCamera: true, openDoor: true });
    this._syncUi();
  }

  disconnectedCallback() {
    if (this._scene) {
      this._scene.dispose();
      this._scene = null;
    }
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !this._scene) return;
    if (name === 'vehicle') this.setVehicle(newVal);
    if (name === 'zone') this.focusZone(newVal);
    if (name === 'mode') this.setMode(newVal);
    if (name === 'controls') this._syncUi();
  }

  setVehicle(vehicleId) {
    const found = getVehicle(vehicleId);
    if (!found) return false;
    this._vehicle = found;
    if (this._scene) {
      this._scene.setVehicle(found);
      this._scene.focusArea(this._zone, { moveCamera: true, openDoor: true });
    }
    this._syncUi();
    this._emit('ev-vehicle-change', { vehicleId: found.id, vehicle: found });
    return true;
  }

  focusZone(zone) {
    this._zone = zone || 'rear';
    if (this._scene) {
      this._scene.focusArea(this._zone, { moveCamera: true, openDoor: true });
    }
    this._syncUi();
    this._emit('ev-zone-change', { vehicleId: this._vehicle.id, zone: this._zone });
  }

  setMode(mode) {
    this._mode = mode || 'tactical';
    if (this._scene) {
      this._scene.setVisualMode(this._mode);
    }
  }

  getVehicle() {
    return this._vehicle;
  }

  _syncUi() {
    if (!this.shadowRoot) return;
    const hudBar = this.shadowRoot.getElementById('hudBar');
    hudBar.style.display = this.getAttribute('controls') === 'false' ? 'none' : 'flex';

    const selectEl = this.shadowRoot.getElementById('carSelect');
    if (selectEl) selectEl.value = this._vehicle.id;

    for (const btn of this.shadowRoot.querySelectorAll('[data-zone]')) {
      btn.classList.toggle('active', btn.dataset.zone === this._zone);
    }

    const callout = this.shadowRoot.getElementById('callout');
    if (callout && this._vehicle) {
      let title = this._vehicle.rearRelease.label;
      let step = this._vehicle.rearRelease.steps[0];
      if (this._zone === 'front') {
        title = this._vehicle.frontRelease.label;
        step = this._vehicle.frontRelease.steps[0];
      } else if (this._zone === 'glass') {
        title = '车窗击碎核验';
        step = this._vehicle.glassSpec.bestStrikeTarget;
      } else if (this._zone === 'trunk') {
        title = this._vehicle.trunkRelease.location;
        step = this._vehicle.trunkRelease.steps[0];
      }
      callout.innerHTML = '';
      const strong = document.createElement('strong');
      strong.textContent = `${this._vehicle.name} · ${title}`;
      const span = document.createElement('span');
      span.textContent = step;
      callout.append(strong, span);
    }
  }

  _emit(eventName, detail) {
    if (typeof CustomEvent !== 'undefined' && typeof this.dispatchEvent === 'function') {
      this.dispatchEvent(new CustomEvent(eventName, { detail, bubbles: true, composed: true }));
    }
  }
}

export function registerEvEscapeViewer(tagName = 'ev-escape-atlas') {
  if (typeof customElements === 'undefined') return false;
  if (!customElements.get(tagName)) {
    customElements.define(tagName, EvEscapeViewerElement);
    return true;
  }
  return false;
}

if (typeof customElements !== 'undefined') {
  registerEvEscapeViewer('ev-escape-atlas');
}
