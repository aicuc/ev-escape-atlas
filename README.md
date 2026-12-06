# 破门 (PoMen) · 3D 新能源车断电应急开门与破窗逃生速查图谱

**PoMen — Interactive 3D EV Emergency Mechanical Release, Cabin Escape & Glass Strike Atlas**

[![Live Demo](https://img.shields.io/badge/Live_Demo-aicuc.github.io%2Fev--escape--atlas-ff5a1f?style=flat-square)](https://aicuc.github.io/ev-escape-atlas/)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981?style=flat-square)](./LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/Runtime_Deps-Zero_(Pure_ESM_%2B_Three.js)-22d3ee?style=flat-square)](./package.json)
[![GB 48001—2026](https://img.shields.io/badge/Safety_Ref-GB_48001—2026-f59e0b?style=flat-square)](#背景与痛点--why-pomen)

> **在线体验 (Live Interactive HUD)**：[**https://aicuc.github.io/ev-escape-atlas/**](https://aicuc.github.io/ev-escape-atlas/)

---

## 背景与痛点 / Why PoMen?

在新能源汽车碰撞起火、暴雨积水落水或严寒冰封导致 **12V/低压系统全车断电** 的突发场景下，乘员往往只有 **黄金 15–30 秒** 的自救窗口。然而在日常通勤与网约车出行中，三大认知盲区频繁引发险情（也是国家标准 **GB 48001—2026《汽车车门把手安全技术要求》** 重点整治的安全痛点）：

1. **机械应急解锁位置高度碎片化且隐蔽**：部分车型日常依赖电控微动按键开门，断电后机械拉手有的在**扶手前端拨片**，有的在**门板储物格内侧**，有的伪装成**音响顶旋转拨盘**，更有大量车型的后排应急拉索深藏在**车门最下方水杯储物槽防滑橡胶垫与塑料盲盖下方**——浓烟与黑夜中极难凭本能摸到。
2. **双层夹胶隔音玻璃无法被普通安全锤一击敲碎**：越来越多中高端电车前后侧窗采用**双层夹胶隔音玻璃（Laminated Glass）**，中间夹有高韧性 PVB 胶膜，普通小尖锤或头枕插杆敲击只会产生蛛网裂纹而不会散落，盲目砸错车窗将直接耗尽逃生时间。
3. **网约车单侧儿童安全锁与隐藏式外门把手卡滞**：高频网约车司机常为防“开门杀”锁死单侧儿童锁，断电时乘客若死磕单门而不懂得跨排或走尾箱通道，极易错失良机。

**破门 (PoMen)** 将 **32 款中国市场最高频的新能源私家车与网约车** 浓缩进一套零外部依赖的 **3D 战术救援交互座舱** 与可安装的 `<ev-escape-atlas>` Web Component 组件库中，用 30 秒交互演练替代枯燥文字说明书。

---

## 核心特性 / Key Features

- **交互式 3D 剖视电车座舱 (`src/scene/`)**：纯原生 Three.js 过程化建模的四门铰链/MPV 侧滑门、可掀开门槽底部橡胶防滑垫与红色拉索、可放倒后排座椅、可掀起电动尾门、头枕双金属插杆及 3D 方向施力矢量箭头。
- **玻璃材质三维靶区可视化**：单层钢化侧窗自动点亮 **翠绿色四角破窗靶标 (`⌜ ⌝ ⌞ ⌟`)**，双层夹胶隔音侧窗则以 **猩红色交叉警戒线 (`✕`)** 直观预警“安全锤难破”。
- **3 种战术渲染模式 + 5 大预设机位**：支持 `战术救援 (tactical)`、`LiDAR 透视 (xray)`、`工程制图 (blueprint)` 切换，以及 `全景座舱`、`主驾门板`、`后排逃生`、`车窗击碎区`、`尾箱逃生` 一键运镜。
- **⏱️ 黄金 15 秒断电逃生盲测 (`#drillToggleBtn`)**：随机生成“夜间网约车追尾断电”等高压场景，隐藏全部提示标签，在 15 秒倒计时内检验你是否会误按失效电控键，并实时计算反应耗时、三维点击空间误差（米）与 3D 青色纠偏矢量线。
- **32 款实车结构化逃生图谱 (`data/ev-escape-atlas.json`)**：支持车型名、品牌、拼音缩写（如 `my`、`su7`、`byd`、`aion`）及痛点词（`网约车`、`胶垫`、`夹胶玻璃`、`儿童锁`、`无框`）毫秒级检索，支持 `★ 常用车型收藏` 与 `?car=tesla-model-y&zone=rear&mode=xray` 深链分享。
- **零外部运行时依赖 & `<ev-escape-atlas>` Web Component**：一行自定义 HTML 标签即可嵌入驾校安全科普、网约车平台安全课堂或汽车评测文章。

---

## 收录车型一览 / Covered 32 EV & Ride-Hail Fleet

| 分类 | 收录车型（共 32 款） |
| :--- | :--- |
| **网约车高频** | 比亚迪 秦PLUS EV、广汽埃安 AION S、广汽埃安 AION Y、比亚迪 海豚、红旗 E-QM5 |
| **家用 SUV** | Tesla Model Y、问界 M7、问界 M9、理想 L6、理想 L7 / L8 / L9、比亚迪 元PLUS、小鹏 G6、蔚来 ES6、智界 R7、深蓝 S07、零跑 C11、零跑 C10、大众 ID.3 / ID.4 |
| **纯电轿车** | Tesla Model 3 焕新版、小米 SU7、比亚迪 汉 EV、比亚迪 海鸥、比亚迪 海豹、极氪 001、极氪 007、小鹏 MONA M03、小鹏 P7+、蔚来 ET5 / ET5T、领克 Z10、宝马 i3 / iX3、阿维塔 12 |
| **家用 / 商务 MPV** | 腾势 D9 MPV |

---

## 快速开始 / Quick Start

环境要求：**Node.js >= 20**（零 `npm install` 第三方包依赖，开箱即用）。

```bash
# 启动本地开发服务器 (默认 http://127.0.0.1:4180/)
npm start

# 重新导出结构化 JSON 数据集 (data/ev-escape-atlas.json)
npm run build:data

# 校验 HTML 入口资源、importmap、相对模块引用与 JS 语法
npm run check

# 运行单元测试套件 (数据集、搜索排序、3D 门板运动学与 SDK 导出)
npm test
```

---

## 嵌入 `<ev-escape-atlas>` Web Component / Library Usage

### 1. HTML 自定义元素嵌入

```html
<script type="importmap">
  {
    "imports": {
      "three": "./src/vendor/three.module.js"
    }
  }
</script>
<script type="module" src="./src/lib/ev-escape-viewer.js"></script>

<ev-escape-atlas
  vehicle="tesla-model-y"
  zone="rear"
  mode="tactical"
></ev-escape-atlas>
```

完整双实例嵌入示例请见 [`examples/embed-demo.html`](./examples/embed-demo.html)。

### 2. 纯数据 SDK 调用 (`pomen-ev-escape-atlas/data`)

```js
import {
  getVehicle,
  searchVehicles,
  filterByScenario,
  ESCAPE_SCENARIOS,
} from 'pomen-ev-escape-atlas/data';

const su7 = getVehicle('xiaomi-su7');
console.log(su7.frontRelease.label); // "主驾门板下方储物格内侧独立机械拉手"

// 检索所有后门拉索藏于储物槽胶垫下的车型
const hiddenCordCars = filterByScenario('rear-hidden');
const searchHits = searchVehicles('夹胶玻璃');
```

---

## 目录结构 / Repository Structure

```text
ev-escape-atlas/
├── index.html                  # 主战术救援 HUD 应用入口 (100dvh 零外层滚动)
├── data/
│   └── ev-escape-atlas.json    # 确定性导出的 32 车逃生数据集 JSON
├── examples/
│   └── embed-demo.html         # <ev-escape-atlas> Web Component 独立嵌入演示
├── src/
│   ├── data/                   # 3D 分区坐标定义、32 车档案与纯 JS 检索 SDK
│   ├── scene/                  # 过程化可动 3D 电车座舱 (car-model.js) 与 Three.js 舞台
│   ├── ui/                     # HUD 主控制器、15 秒盲测引擎与深链分享逻辑
│   ├── lib/                    # <ev-escape-atlas> 自定义组件、SDK 聚合导出与 .d.ts 类型
│   ├── styles/                 # 战术碳纤橙青主题样式表 (含 <=900px 移动适配)
│   └── vendor/                 # 本地打包的 Three.js 与 OrbitControls ES 模块
├── scripts/                    # build-data.mjs / check-integrity.mjs / dev-server.mjs
└── tests/                      # node:test 自动化测试套件 (atlas.test.mjs)
```

---

## ⚠️ 安全免责声明 / Safety Disclaimer

- **中文声明**：本项目（破门 PoMen）系开源公共安全科普与静态认知演练工具，不构成汽车制造商官方维修或救援指导。同一车型的不同年款（如 2023 前老款与焕新版）、生产批次及选装包（如双层夹胶静音玻璃选装包、全自动电动门）在机械解锁位置和玻璃材质上可能存在差异。**请车主与乘员务必在车辆安全驻车状态下，对照随车《用户手册》及车窗左下角 3C 认证标识（`TEMPERED` 钢化 / `LAMINATED` 夹胶）核实实车结构，切勿在车辆行驶过程中拉动机械应急开关！**
- **English Disclaimer**: *PoMen* is an open-source educational preparedness atlas intended strictly for safety awareness when safely parked. Emergency mechanical release mechanisms and window glazing specifications (`TEMPERED` vs. `LAMINATED`) may vary across model years, trims, and regional production batches. Always consult your specific vehicle's official Owner's Manual and never pull mechanical emergency releases while the vehicle is in motion.

---

## 开源许可 / License

本项目源码与结构化文档采用 [MIT License](./LICENSE) 开源；内置渲染引擎 `src/vendor/three.module.js` 与 `OrbitControls.js` 遵循 [Three.js MIT License](./licenses/THREE-LICENSE.txt)。
