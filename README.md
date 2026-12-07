<div align="center">

# 🚨 破门 (PoMen) · 3D 新能源车断电应急逃生图谱

**Interactive 3D EV Emergency Mechanical Release, Cabin Escape & Glass Strike Atlas**

**[🇺🇸 English Documentation](./README.en.md)** · **[🇨🇳 简体中文文档](./README.md)** · **[🚀 在线体验 (中文)](https://aicuc.github.io/ev-escape-atlas/)** · **[🌍 Live Demo (EN)](https://aicuc.github.io/ev-escape-atlas/?lang=en)**

[![Live Demo](https://img.shields.io/badge/Live_HUD-aicuc.github.io%2Fev--escape--atlas-ff5a1f?style=flat-square)](https://aicuc.github.io/ev-escape-atlas/)
[![GitHub Stars](https://img.shields.io/github/stars/aicuc/ev-escape-atlas?style=flat-square&color=f59e0b)](https://github.com/aicuc/ev-escape-atlas/stargazers)
[![CI](https://github.com/aicuc/ev-escape-atlas/actions/workflows/ci.yml/badge.svg)](https://github.com/aicuc/ev-escape-atlas/actions/workflows/ci.yml)
[![Web Component](https://img.shields.io/badge/Web_Component-%3Cev--escape--atlas%3E-22d3ee?style=flat-square)](./examples/embed-demo.html)
[![Zero Dependencies](https://img.shields.io/badge/Runtime_Deps-Zero_(Pure_ESM_%2B_Three.js)-10b981?style=flat-square)](./package.json)
[![License: MIT](https://img.shields.io/badge/License-MIT-94a3b8?style=flat-square)](./LICENSE)

<br />

<a href="https://aicuc.github.io/ev-escape-atlas/">
  <img src="./assets/preview.png" alt="破门 PoMen — 3D EV Emergency Escape Atlas Tactical HUD" width="100%" />
</a>

*零外部运行时依赖 · 覆盖 36 款全球热门电车与高频网约车 · 支持中英双语实时切换 · 一键导出 2x 高清车载逃生卡*

</div>

---

## 为什么需要「破门 PoMen」？

在新能源汽车碰撞起火、暴雨积水落水或严寒冰封导致 **12V 低压系统全车断电** 的紧急时刻，车内乘员往往只有 **黄金 15–30 秒** 的逃生窗口。然而日常乘车与网约车出行中存在三大致命盲区（亦是国家强制性标准 **GB 48001—2026《汽车车门把手安全技术要求》** 重点规范的核心痛点）：

1. **机械应急开关位置高度碎片化且隐蔽**：电子按键失效后，不同品牌电车的纯机械解锁有的在**扶手前端拨片**（Tesla 前排），有的在**门板储物格内侧壁**（小米 SU7），有的伪装成**圆形高音喇叭顶部的旋转拨盘**（比亚迪 元PLUS），更有大量车型后排拉索深藏在**车门最底部水杯槽防滑橡胶垫或紧卡扣饰板下方**（Model Y、Rivian R1S、极氪 007、MONA M03、深蓝 S07 等）——浓烟黑夜中几乎无法凭直觉盲摸到。
2. **双层夹胶隔音玻璃让普通安全锤失效**：越来越多车型采用**双层声学夹胶侧窗（Laminated Glass）**，中间 PVB 胶膜韧性极强，普通安全锤或头枕插杆敲击仅裂成蛛网而不会散落，砸错车窗将直接耗尽黄金逃生时间。
3. **网约车单侧儿童安全锁与隐藏外把手断电锁死**：高频网约车司机常开启单侧儿童锁防“开门杀”，断电时若死磕单门而不懂跨排或放倒后排走尾箱，极易延误逃生。

---

## v1.2.0 核心交互亮点（少文字 · 强实操）

- **🔨 3D 破窗锤实操沙盒 (`Hammer Test`)**：拿起虚拟钨钢破窗锤直接点击 3D 车窗——敲击**双层夹胶玻璃**触发红网裂纹弹开音效；敲击**钢化玻璃正中心**触发高应力金属回弹；精准敲击**钢化侧窗四角靶心**瞬间炸裂为 3D 飞溅玻璃碎片！
- **🌊 车辆落水水压模拟器 (`0% → 100%`)**：实时拖动水位滑块观察车外 3D 水面漫升与车门水压读数（`0 kg → 580 kg 水压封门锁死`），亲手验证“0–25% 黄金推门期 → 中段水压锁死必须破窗 → 水满等压推门”的流体力学规律。
- **⇄ 一键宽屏极简座舱**：全界面削减 70%+ 冗余文字，改用 **`① ➔ ② ➔ ③` 视觉动作流芯片** 与一键折叠双侧栏宽屏沙盒。
- **🚘 36 款全球与国内高频新能源车库 (`src/data/vehicles.js`)**：涵盖 **Tesla、Rivian R1S/R1T、Hyundai IONIQ 5、Kia EV6、Ford Mustang Mach-E、小米 SU7、比亚迪全系、广汽埃安、问界、理想、极氪、小鹏、蔚来、大众 ID、腾势 D9 MPV** 等 36 款高频车型。
- **🎯 可动 3D 剖视电车座舱 (`src/scene/`)**：纯 Three.js 过程化建模的四门铰链弹开、MPV 侧滑门滑移、门槽防滑胶垫掀起露出红色拉索、后排靠背放倒与电动尾门掀开，配合 **翠绿四角钢化击碎靶标** 与 **猩红双层夹胶交叉警戒线**。
- **⏱️ 黄金 15 秒断电逃生盲测 (`#drillToggleBtn`)**：随机进入高压断电场景，隐藏全部提示，实测你是否会误触失效电控键，并输出反应时间、三维误差（米）与 3D 青色纠偏矢量线。
- **🪪 2x Retina 车载应急逃生卡导出 (`PNG`)**：一键生成 `1200×1600` 高清战术对比逃生卡（含俯视座舱雷达图、前后排步骤、玻璃材质核验与落水 30 秒铁律），方便车主保存至手机相册或打印放进扶手箱。
- **🎬 自动巡检 (`Auto Tour`) + 🌐 中/英双语秒切 (`?lang=en`)**：一键巡检全车五大逃生分区，支持 URL 参数 `?car=rivian-r1s-r1t&zone=rear&mode=xray&lang=en` 直达分享。
- **➕ 零代码「贡献新车型」向导 (`Add My EV Wizard`)**：在网页内填写实车机械解锁位置与玻璃类型，实时生成符合 Schema 的 JSON 片段，支持一键复制、一键 Fork 编辑 `vehicles.js` 或一键提交预填 GitHub Issue！

---

## 收录的 36 款全球与主流车型

| 分类 | 收录车型（共 36 款） |
| :--- | :--- |
| **网约车高频 (Ride-Hail)** | 比亚迪 秦PLUS EV、广汽埃安 AION S、广汽埃安 AION Y、比亚迪 海豚、红旗 E-QM5 |
| **全球与家用 SUV (Global & Family SUV)** | Tesla Model Y、**Rivian R1S / R1T**、**Hyundai IONIQ 5**、**Kia EV6**、**Ford Mustang Mach-E**、问界 M7、问界 M9、理想 L6、理想 L7/L8/L9、比亚迪 元PLUS (ATTO 3)、小鹏 G6、蔚来 ES6、智界 R7、深蓝 S07、零跑 C11、零跑 C10、大众 ID.3 / ID.4 |
| **纯电轿车 (Electric Sedan)** | Tesla Model 3 焕新版、小米 SU7、比亚迪 汉 EV、比亚迪 海鸥、比亚迪 海豹、极氪 001、极氪 007、小鹏 MONA M03、小鹏 P7+、蔚来 ET5 / ET5T、领克 Z10、宝马 i3 / iX3、阿维塔 12 |
| **商务与家用 MPV** | 腾势 D9 MPV |

---

## 快速运行与本地开发

环境要求：**Node.js >= 20**（零第三方 `node_modules` 运行时依赖，克隆即跑）。

```bash
git clone https://github.com/aicuc/ev-escape-atlas.git
cd ev-escape-atlas

# 启动本地开发服务器 (默认 http://127.0.0.1:4180/)
npm start

# 重新构建导出 data/ev-escape-atlas.json
npm run build:data

# 静态链接、importmap、ES 模块与语法完整性检查
npm run check

# 运行自动化单元测试套件
npm test
```

---

## 🍴 3 分钟提交你的第一个车型 PR（Why Fork?）

发现你的爱车或最新改款车型还未收录？无需阅读复杂代码，3 分钟即可成为开源贡献者：

1. 打开在线应用点击右上角 **`➕ 贡献车型 (Add EV)`**，根据实车《用户手册》及车窗左下角 3C 标（`TEMPERED` 钢化 / `LAMINATED` 夹胶）选择对应区域；
2. 点击 **`📋 复制 JSON 片段`**，然后点击 **`🍴 Fork 并编辑 vehicles.js`** 将条目粘贴至 `src/data/vehicles.js` 的 `RAW_VEHICLES` 数组末尾；
3. 运行 `npm run build:data && npm test` 确认通过后发起 Pull Request（或直接点击向导中的 **`📝 一键提交预填 GitHub Issue`**）！详见 [`CONTRIBUTING.md`](./CONTRIBUTING.md)。

---

## `<ev-escape-atlas>` Web Component 与数据 SDK

```html
<script type="importmap">
  { "imports": { "three": "./src/vendor/three.module.js" } }
</script>
<script type="module" src="./src/lib/ev-escape-viewer.js"></script>

<ev-escape-atlas vehicle="rivian-r1s-r1t" zone="rear" mode="xray"></ev-escape-atlas>
```

```js
import { getVehicle, searchVehicles, filterByScenario } from 'pomen-ev-escape-atlas/data';

const car = getVehicle('xiaomi-su7');
const hiddenRearCars = filterByScenario('rear-hidden');
const laminatedHits = searchVehicles('laminated');
```

---

## 🌌 开放交互式 3D 与可视化图谱矩阵 (Open Interactive Atlas Ecosystem)

本项目隶属于零依赖、高精度的开源交互科普图谱系列，欢迎 Star 与探索同系列项目：

| 项目名称 | 领域与核心问题 | 在线体验与源码仓库 |
| :--- | :--- | :--- |
| **🚨 破门 PoMen** | **3D 新能源车断电应急开门与破窗逃生图谱**（36 款车型机械拉索定位、夹胶玻璃预警与 15 秒盲测） | [GitHub](https://github.com/aicuc/ev-escape-atlas) · [Live Demo](https://aicuc.github.io/ev-escape-atlas/) |
| **🪡 观穴 GuanXue** | **3D 中医经络与 361 穴位骨骼透视定位图谱**（同身寸骨度折量、经脉循行与 `<acupoint-viewer>` 组件） | [GitHub](https://github.com/aicuc/3d-acupoint-atlas) · [Live Demo](https://aicuc.github.io/3d-acupoint-atlas/) |
| **🧱 透壁 TouBi** | **3D 家居墙体管线透视与打孔安全避障实验室**（水电暗管走向模拟、承重墙识别与钻孔风险探测） | [GitHub](https://github.com/aicuc/home-xray-lab) · [Live Demo](https://aicuc.github.io/home-xray-lab/) |
| **💊 辨药 BianYao** | **家庭常备 OTC 药物成分叠加与冲突避坑雷达**（感冒药对乙酰氨基酚过量预警与多药同服矩阵） | [GitHub](https://github.com/aicuc/otc-conflict-radar) · [Live Demo](https://aicuc.github.io/otc-conflict-radar/) |
| **🏯 观构 GuanGou** | **3D 中国古建筑斗拱榫卯拆解与力学传力图谱**（交互式爆炸拆解、铺作层演进与无钉抗震结构可视化） | [GitHub](https://github.com/aicuc/dougong-3d-atlas) · [Live Demo](https://aicuc.github.io/dougong-3d-atlas/) |

---

## ⚠️ 安全免责声明 (Safety Disclaimer)

本图谱仅供公众安全科普与静态演练参考，不构成汽车制造商官方救援指导。同一车型的不同年款、改款批次（如 2023 前老款与焕新版、Gen 1 与 Gen 2）及选装包（如双层声学夹胶玻璃包、全自动电动门）可能存在结构差异。**请务必在车辆安全驻车状态下，对照随车《用户手册》及车窗左下角认证标识（`TEMPERED` / `LAMINATED`）核实实车结构，严禁在车辆行驶过程中拉动机械应急开关！**

---

## 开源许可 / License

源码与结构化数据采用 [MIT License](./LICENSE) 开源；内置 `src/vendor/three.module.js` 与 `OrbitControls.js` 遵循 [Three.js MIT License](./licenses/THREE-LICENSE.txt)。
