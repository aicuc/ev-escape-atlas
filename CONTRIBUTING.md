# Contributing to PoMen (破门) / 贡献指南

Thank you for helping make EV emergency mechanical egress knowledge accessible to drivers and passengers worldwide!
感谢你参与建设开源新能源车断电逃生速查图谱！每一条准确的实车数据都可能在关键的黄金 15 秒帮到被困乘员。

---

## 1. Fastest Way: Zero-Code "Add My EV" Wizard (零代码贡献新车型)

1. Open the live app (`https://aicuc.github.io/ev-escape-atlas/`) and click **`➕ 贡献车型 / Add EV`**.
2. Verify your car's **Owner's Manual** and physical **window corner stamp** (`TEMPERED` vs `LAMINATED`) while **safely parked**.
3. Copy the generated JSON entry and either:
   - Click **`📝 Open Pre-filled GitHub Issue`** to submit it without writing code, OR
   - Click **`🍴 Fork & Edit vehicles.js`** to append your entry to `RAW_VEHICLES` in `src/data/vehicles.js`.

---

## 2. Local Development & Verification Workflow (本地开发校验)

PoMen uses **zero third-party npm dependencies** (pure ES Modules + Node.js `>= 20`).

```bash
# 1. Regenerate data/ev-escape-atlas.json after editing src/data/vehicles.js
npm run build:data

# 2. Check HTML references, importmaps, relative imports & syntax
npm run check

# 3. Run the automated node:test suite
npm test
```

> **Important**: CI verifies that `data/ev-escape-atlas.json` matches `src/data/vehicles.js` (`git diff --exit-code data/ev-escape-atlas.json`). Always run `npm run build:data` before committing!

---

## 3. Data Accuracy & Safety Rules (数据准确性与安全准则)

- **Cite Model Year & Trim Differences**: If an OEM changed rear door releases across model years (e.g., pre-2024 vs. Highland Model 3, or Gen 1 vs. Gen 2 Rivian R1S) or offers optional acoustic laminated glass on higher trims, explicitly document that distinction in `gbStandardNote`, `rearRelease.warning`, or `glassSpec.bestStrikeTarget`.
- **Canonical `zoneId` Mapping**: Every `frontRelease.zoneId` and `rearRelease.zoneId` must reference a valid key in `src/data/zones.js` (`CABIN_ZONES`) so the 3D articulated door and pull-vector arrow render at the right location.
- **Safety First**: Never test mechanical emergency releases while a vehicle is moving, and never pry airbag-adjacent trim panels without consulting the official Owner's Manual.
