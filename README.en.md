<div align="center">

# 🚨 PoMen (破门) — 3D EV Emergency Escape & Glass Strike Atlas

**Interactive 3D EV Emergency Mechanical Release, Cabin Egress & Laminated Glass Atlas**

**[🇺🇸 English](./README.en.md)** · **[🇨🇳 简体中文](./README.md)** · **[🌍 Live Demo (English)](https://aicuc.github.io/ev-escape-atlas/?lang=en)** · **[🚀 中文在线体验](https://aicuc.github.io/ev-escape-atlas/)**

[![Live Demo](https://img.shields.io/badge/Live_Demo-English_HUD-ff5a1f?style=flat-square)](https://aicuc.github.io/ev-escape-atlas/?lang=en)
[![GitHub Stars](https://img.shields.io/github/stars/aicuc/ev-escape-atlas?style=flat-square&color=f59e0b)](https://github.com/aicuc/ev-escape-atlas/stargazers)
[![CI](https://github.com/aicuc/ev-escape-atlas/actions/workflows/ci.yml/badge.svg)](https://github.com/aicuc/ev-escape-atlas/actions/workflows/ci.yml)
[![Web Component](https://img.shields.io/badge/Web_Component-%3Cev--escape--atlas%3E-22d3ee?style=flat-square)](./examples/embed-demo.html)
[![Zero Dependencies](https://img.shields.io/badge/Runtime_Deps-Zero_(Pure_ESM_%2B_Three.js)-10b981?style=flat-square)](./package.json)
[![License: MIT](https://img.shields.io/badge/License-MIT-94a3b8?style=flat-square)](./LICENSE)

<br />

<a href="https://aicuc.github.io/ev-escape-atlas/?lang=en">
  <img src="./assets/preview.png" alt="PoMen 3D EV Emergency Escape Atlas Tactical HUD" width="100%" />
</a>

*Zero runtime dependencies · 36 global & ride-hail EVs · Instant EN/ZH HUD · 15-second blackout drill · 2x Retina printable PNG rescue cards*

</div>

---

## Why Does PoMen Exist?

When an electric vehicle suffers a **12V low-voltage blackout** after a severe collision, fire, icy lockout, or water submersion, electronic door buttons stop working — leaving occupants a **golden 15–30 second window** to escape. Yet three dangerous UX & engineering realities trap passengers every year (recently prompting mandatory safety standards such as **GB 48001—2026** and ongoing global NHTSA / Euro NCAP scrutiny):

1. **Fragmented, Hidden Mechanical Releases**: Unlike mechanical door latches of the past, modern EVs scatter backup releases across completely unintuitive locations — **front-of-armrest pull tabs** (Tesla front row), **lower bottle-pocket inner levers** (Xiaomi SU7), **rotary caps disguised atop circular tweeter speakers** (BYD ATTO 3 / Yuan PLUS), or **cables buried beneath rubber door-pocket mats and tight lower trim panels** (Tesla Model Y rear, Rivian R1S rear, ZEEKR 007, XPeng MONA M03).
2. **Acoustic Laminated Side Windows Defeat Standard Safety Hammers**: Many EVs use **dual-pane acoustic laminated side glass** (with a tough PVB interlayer) on front or all four doors. Standard emergency hammers crack laminated glass into a spiderweb without shattering an opening — wasting critical seconds underwater or in smoke.
3. **Ride-Hail Child Safety Locks & Flush Exterior Lockouts**: Passengers in unfamiliar ride-hail EVs (or first responders facing retracted motorized flush handles / pillar e-latch buttons during a 12V failure) often lose precious seconds pulling dead controls instead of climbing to the front row or targeting a rear tempered window corner.

**PoMen** turns dry owner's manual footnotes into an interactive, zero-dependency **Three.js 3D Tactical Cabin Atlas** and embeddable `<ev-escape-atlas>` Web Component.

---

## Key Interactive Features (v1.2.0 Sandbox Edition)

- **🔨 3D Glass Hammer Sandbox (`Hammer Test`)**: Wield a virtual tungsten breaker directly on any 3D window pane — experience **laminated PVB spiderweb bounce**, **tempered center-stress metallic ping**, and **tempered 4-corner crystalline shard shattering** with procedural Web Audio SFX.
- **🌊 3D Flood Water-Pressure Simulator (`0% → 100%`)**: Drag the live flood slider to raise an animated 3D water plane around the cabin and feel how `580 kg` of external hydrostatic force pins hinged doors shut between `26%–88%` submersion.
- **⇄ Low-Text Action-Chip HUD & Wide-Cabin Mode**: Slashed verbose prose by 70%+ in favor of visual **`① ➔ ② ➔ ③` step chips** and a 1-click collapsible full-screen 3D stage.
- **Articulated 3D Procedural EV Cutaway (`src/scene/`)**: Pure Three.js procedural vehicle anatomy with swinging front/rear hinged doors, translating MPV sliding doors, lifting rubber door-pocket mats exposing hidden red release cables, folding 60/40 rear seats, opening tailgates, removable steel headrest prongs, and animated 3D directional pull-vector arrows.
- **Tempered vs. Laminated Glazing Visual Coding**: Single-pane **tempered** side windows light up with **4 Emerald Corner Strike Reticles**, while **acoustic laminated** windows display **Crimson Diagonal Crosshatches (`✕`)** warning that standard safety hammers will not shatter them.
- **⏱️ 15-Second Blackout Escape Drill**: Drops you into a randomized 12V power-loss scenario with all labels hidden. Clicking the dead electronic door switch triggers an instant trap warning, measures reaction time & 3D spatial click error (in meters), and draws a 3D cyan correction tube to the true mechanical release.
- **🪪 2x Retina Printable / Mobile PNG Rescue Card**: Generates a high-contrast `1200×1600` PNG cheat-sheet with an overhead cabin radar diagram, front/rear steps, glazing matrix, and 30-second water submersion protocol — ready for phone photo albums or gloveboxes.
- **➕ Zero-Code "Add My EV" Contributor Wizard**: Fill in verified release zones & glazing specs right inside the web app to auto-generate schema-valid JSON, with 1-click Copy, 1-click Fork & Edit `src/data/vehicles.js`, or 1-click Pre-filled GitHub Issue.
- **Zero External Runtime Dependencies**: Runs directly as native ES Modules in the browser and Node.js (`>= 20`) with bundled `three.module.js` and `OrbitControls.js` — 100% offline-capable.

---

## Covered 36 Global & Mainstream EVs

| Segment | Models Included (36 Total) |
| :--- | :--- |
| **Global & Family SUVs** | **Tesla Model Y**, **Rivian R1S / R1T**, **Hyundai IONIQ 5**, **Kia EV6**, **Ford Mustang Mach-E**, **VW ID.3 / ID.4**, **BYD ATTO 3 (Yuan PLUS)**, AITO M7, AITO M9, Li Auto L6, Li Auto L7/L8/L9, XPeng G6, NIO ES6, LUXEED R7, DEEPAL S07, Leapmotor C11, Leapmotor C10 |
| **Electric Sedans & Tourers** | **Tesla Model 3 (Highland)**, **Xiaomi SU7**, **BYD Seal**, **BYD Han EV**, **BYD Seagull (Dolphin Mini)**, **ZEEKR 001**, **ZEEKR 007**, **NIO ET5 / ET5T**, **BMW i3 / iX3**, XPeng MONA M03, XPeng P7+, Lynk & Co Z10, AVATR 12 |
| **High-Frequency Ride-Hail** | **BYD Qin PLUS EV**, **BYD Dolphin**, **GAC AION S**, **GAC AION Y**, **Hongqi E-QM5** |
| **Executive / Family MPV** | **DENZA D9 MPV** |

---

## Quick Start (Zero `npm install` Required)

Requires **Node.js >= 20**. No third-party npm packages are required to run, build, check, or test.

```bash
git clone https://github.com/aicuc/ev-escape-atlas.git
cd ev-escape-atlas

# Start local static dev server (http://127.0.0.1:4180/?lang=en)
npm start

# Rebuild deterministic JSON dataset (data/ev-escape-atlas.json)
npm run build:data

# Verify HTML references, importmaps, ES module imports & JS syntax
npm run check

# Run automated node:test suite (schemas, search ranking, 3D door kinematics, SDK)
npm test
```

---

## Embed `<ev-escape-atlas>` Web Component & Data SDK

Embed an interactive 3D EV cabin viewer into any safety guide, driver education site, or automotive review with zero build step:

```html
<script type="importmap">
  { "imports": { "three": "./src/vendor/three.module.js" } }
</script>
<script type="module" src="./src/lib/ev-escape-viewer.js"></script>

<ev-escape-atlas
  vehicle="rivian-r1s-r1t"
  zone="rear"
  mode="xray"
></ev-escape-atlas>
```

Or query the pure JavaScript dataset SDK (`pomen-ev-escape-atlas/data`):

```js
import { getVehicle, searchVehicles, filterByScenario } from 'pomen-ev-escape-atlas/data';

const rivian = getVehicle('rivian-r1s-r1t');
console.log(rivian.rearRelease.hiddenCoverWarning); // true

const hiddenRearCordCars = filterByScenario('rear-hidden');
const laminatedResults = searchVehicles('laminated');
```

---

## 🍴 Contribute Your EV in 3 Minutes

Missing your EV (e.g., Polestar 2/3/4, Lucid Air, Chevy Equinox EV, Porsche Taycan, Hyundai IONIQ 6, Kia EV9)?

1. Open the [Live App](https://aicuc.github.io/ev-escape-atlas/?lang=en) and click **`➕ Add EV`** in the top bar.
2. Select your car's verified mechanical release zones and side-window glazing stamp (`TEMPERED` vs. `LAMINATED`).
3. Click **`📋 Copy JSON Entry`** and **`🍴 Fork & Edit vehicles.js`** to paste it into `RAW_VEHICLES`, or click **`📝 Open Pre-filled GitHub Issue`**! See [`CONTRIBUTING.md`](./CONTRIBUTING.md) for details.

---

## 🌌 Open Interactive 3D & Visual Atlas Ecosystem

Explore our sister zero-dependency interactive 3D & safety engineering atlases:

| Project | Domain & Focus | Links |
| :--- | :--- | :--- |
| **🚨 PoMen (破门)** | **3D EV Emergency Mechanical Release & Glass Strike Atlas** — 36 EVs, laminated glass alerts & 15s blackout drill | [GitHub](https://github.com/aicuc/ev-escape-atlas) · [Live Demo](https://aicuc.github.io/ev-escape-atlas/?lang=en) |
| **🪡 GuanXue (观穴)** | **3D Oriental Acupoint & Meridian Skeletal Atlas** — 361 WHO points, proportional bone-measurement & `<acupoint-viewer>` | [GitHub](https://github.com/aicuc/3d-acupoint-atlas) · [Live Demo](https://aicuc.github.io/3d-acupoint-atlas/) |
| **🧱 TouBi (透壁)** | **3D Home Wall X-Ray & Safe Drilling Lab** — Hidden electrical/plumbing conduit simulation & stud hazard scanner | [GitHub](https://github.com/aicuc/home-xray-lab) · [Live Demo](https://aicuc.github.io/home-xray-lab/) |
| **💊 BianYao (辨药)** | **Household OTC Medication Ingredient Conflict Radar** — Acetaminophen/NSAID overlap matrix & safe dosing checker | [GitHub](https://github.com/aicuc/otc-conflict-radar) · [Live Demo](https://aicuc.github.io/otc-conflict-radar/) |
| **🏯 GuanGou (观构)** | **3D Classical Timber Joinery (Dougong) Exploded Atlas** — Interlocking mortise-and-tenon seismic load visualization | [GitHub](https://github.com/aicuc/dougong-3d-atlas) · [Live Demo](https://aicuc.github.io/dougong-3d-atlas/) |

---

## ⚠️ Safety Disclaimer

*PoMen* is an open-source educational preparedness atlas intended strictly for static safety awareness while safely parked. Emergency mechanical release locations and side-window glazing (`TEMPERED` vs. `LAMINATED`) vary significantly across model years, trims, regional builds, and optional acoustic packages. **Always verify against your vehicle's official Owner's Manual and physical window corner markings while parked, and never pull mechanical emergency releases while driving.**

---

## License

Released under the [MIT License](./LICENSE). Bundled `src/vendor/three.module.js` and `OrbitControls.js` are distributed under the [Three.js MIT License](./licenses/THREE-LICENSE.txt).
