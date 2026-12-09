# Changelog

All notable changes to **PoMen (破门) — 3D EV Emergency Escape Atlas** will be documented in this file.

## [Unreleased]

### Added
- **🚗 Volkswagen ID.7 VIZZION (`vw-id7`)**: Electronic door buttons with a **two-pull mechanical override** (front + rear), flush pop-out exterior handles with an ice-break procedure, acoustic **laminated front side glass vs. tempered rear** strike guidance, and a trunk escape hatch behind the tailgate trim plug.
- **🚙 Toyota bZ4X (`toyota-bz4x`)**: Standard **cable-type mechanical levers** front and rear (single pull, no low-voltage dependency) as the low-hardware-risk reference model, plus a note on the child-lock trap and the 60:40 folding-seat trunk route.
- Dataset now ships **38 EV models** (build output, tests, and bilingual i18n counts aligned).

## [1.2.0] - 2026-12-07 — Interactive Sandbox Edition

### Added
- **🔨 3D Glass Hammer Sandbox (`Hammer Test`)**: Direct 3D raycasted window-striking physics across front/rear side glass, windshield, and panoramic roof — distinguishing **laminated glass spiderweb bounce**, **tempered center-stress bounce**, and **tempered 4-corner crystalline shard shatter** with procedural Web Audio SFX (`src/ui/sfx.js`).
- **🌊 3D Flood Water-Pressure Simulator (`0% → 100%`)**: Interactive rising 3D water plane and hydrostatic door-pressure engine (`0 kg → 580 kg`) demonstrating the **0–25% golden push-open window**, **26–88% hydrostatic door lockup**, and **>89% pressure equalization**.
- **⇄ Collapsible Wide-Cabin Mode (`#wideCabinBtn`)**: One-click full-bleed 3D sandbox expansion.

### Changed
- **70%+ Frontend Text Reduction**: Replaced multi-sentence paragraphs and long warning boxes across the fleet directory, `#hotspotCard`, and right dossier with crisp **3-step visual action flow chips (`① ➔ ② ➔ ③`)**, icon badges, and a single collapsed `<details>` reference drawer.

## [1.1.0] - 2026-12-07 — Global Open-Source Flagship Edition

### Added
- **Global EV Fleet Expansion (36 Models)**: Added `Rivian R1S / R1T`, `Hyundai IONIQ 5`, `Kia EV6`, and `Ford Mustang Mach-E` alongside Tesla, Xiaomi SU7, BYD, ZEEKR, NIO, XPeng, VW ID, and Denza D9 MPV, with English search keyword indexing (`laminated`, `rubber mat`, `ride-hail`, `frameless`, `12V`, `ICCU`).
- **Live Bilingual HUD (`中文 / EN`)**: Instant language toggle (`#langToggleBtn`, `localStorage`, and `?lang=en` URL parameter) localizing all UI controls, scenario pills, 15s blackout drill prompts/results, and 36 vehicle escape dossiers (`src/ui/i18n.js`).
- **2x Retina Printable/Saveable PNG Rescue Card (`src/ui/rescue-card-png.js`)**: One-click `1200×1600` high-contrast tactical rescue card export featuring a top-down cabin radar diagram, front/rear steps, glazing matrix, and golden 30s submersion guide.
- **Zero-Code "Add My EV" Contributor Wizard**: In-app modal generating schema-valid JSON snippets with 1-click Copy, 1-click Fork & Edit `src/data/vehicles.js`, and 1-click Pre-filled GitHub Issue submission.
- **Auto Tour (`▶ 自动巡检`)**: Automated 3D cabin walkthrough cycling smoothly through Front Release, Rear Release, Glass Strike, Trunk Latch, and Exterior Handle presets.
- **Documentation & Governance**: Added `README.en.md`, `assets/preview.png` (2x Retina WebGL screenshot), OpenGraph/Twitter social preview meta tags, `CONTRIBUTING.md`, `SECURITY.md`, GitHub Issue/PR templates, and `npm-publish.yml` workflow.

## [1.0.0] - 2026-12-07 — Initial Release

### Added
- Articulated procedural Three.js 3D EV cutaway cabin (`src/scene/car-model.js` & `src/scene/escape-scene.js`) with hinged doors, MPV sliding door kinematics, lifting rubber door-pocket mat + emergency cord, folding rear seat, opening tailgate, and tempered vs. laminated glass overlays.
- Structured 32-vehicle EV emergency release & glazing dataset (`src/data/`) and deterministic JSON export (`data/ev-escape-atlas.json`).
- 15-Second Power-Loss Blind Drill (`#drillToggleBtn`) with dead electric button trap detection, 3D Euclidean accuracy scoring, and cyan 3D correction vectors.
- Zero-dependency `<ev-escape-atlas>` Shadow DOM Web Component (`src/lib/ev-escape-viewer.js`) + TypeScript declarations (`src/lib/index.d.ts`).
