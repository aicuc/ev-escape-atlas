/**
 * PoMen (破门) — HUD & Vehicle Localization Engine
 *
 * Chinese (zh) and English (en) are hand-written; German (de) lives in
 * `./locales/de.js`. Any other locale registered later is layered over `en`, so
 * a missing key falls back to English and never to Chinese and never to a bare
 * key name — an emergency UI has to stay readable under stress.
 *
 * Supports ?lang=<locale> URL params + localStorage persistence.
 */

import { de } from './locales/de.js';
import { ja } from './locales/ja.js';
import { ko } from './locales/ko.js';

const EN_VEHICLE_NAMES = {
  'tesla-model-y': ['Tesla', 'Tesla Model Y'],
  'tesla-model-3-highland': ['Tesla', 'Tesla Model 3 (Highland)'],
  'xiaomi-su7': ['Xiaomi EV', 'Xiaomi SU7'],
  'byd-qin-plus-ev': ['BYD', 'BYD Qin PLUS EV'],
  'byd-han-ev': ['BYD', 'BYD Han EV'],
  'byd-seagull': ['BYD', 'BYD Seagull (Dolphin Mini)'],
  'byd-dolphin': ['BYD', 'BYD Dolphin'],
  'byd-seal': ['BYD', 'BYD Seal'],
  'byd-yuan-plus': ['BYD', 'BYD Yuan PLUS (ATTO 3)'],
  'gac-aion-s': ['GAC AION', 'GAC AION S'],
  'gac-aion-y': ['GAC AION', 'GAC AION Y'],
  'hongqi-eqm5': ['FAW Hongqi', 'Hongqi E-QM5'],
  'aito-m7': ['AITO', 'AITO M7'],
  'aito-m9': ['AITO', 'AITO M9'],
  'li-l6': ['Li Auto', 'Li Auto L6'],
  'li-l7-l9': ['Li Auto', 'Li Auto L7 / L8 / L9'],
  'zeekr-001': ['ZEEKR', 'ZEEKR 001'],
  'zeekr-007': ['ZEEKR', 'ZEEKR 007'],
  'xpeng-mona-m03': ['XPENG', 'XPENG MONA M03'],
  'xpeng-p7-plus': ['XPENG', 'XPENG P7+'],
  'xpeng-g6': ['XPENG', 'XPENG G6'],
  'nio-et5': ['NIO', 'NIO ET5 / ET5T'],
  'nio-es6': ['NIO', 'NIO ES6'],
  'luxeed-r7': ['LUXEED', 'LUXEED R7'],
  'lynkkco-z10': ['Lynk & Co', 'Lynk & Co Z10'],
  'deepal-s07': ['DEEPAL', 'DEEPAL S07'],
  'leapmotor-c11': ['Leapmotor', 'Leapmotor C11'],
  'leapmotor-c10': ['Leapmotor', 'Leapmotor C10'],
  'vw-id3-id4': ['Volkswagen', 'VW ID.3 / ID.4'],
  'vw-id7': ['Volkswagen', 'VW ID.7'],
  'toyota-bz4x': ['Toyota', 'Toyota bZ4X'],
  'bmw-i3': ['BMW', 'BMW i3 / iX3'],
  'avatr-12': ['AVATR', 'AVATR 12'],
  'denza-d9': ['DENZA', 'DENZA D9 MPV'],
  'rivian-r1s-r1t': ['Rivian', 'Rivian R1S / R1T'],
  'hyundai-ioniq-5': ['Hyundai', 'Hyundai IONIQ 5'],
  'kia-ev6': ['Kia', 'Kia EV6'],
  'ford-mustang-mach-e': ['Ford', 'Ford Mustang Mach-E'],
};

const EN_CATEGORY_MAP = {
  网约车高频: 'Ride-Hail Fleet',
  家用SUV: 'Family SUV',
  纯电轿车: 'Electric Sedan',
  家用MPV: 'Executive MPV',
};

const EN_MECH_SHORT = {
  'handle-double-pull': '2x Pull / Full Stroke',
  'armrest-front-lever': 'Armrest Front Lever',
  'armrest-under-lever': 'Under-Armrest Lever',
  'door-pocket-lever': 'Door Pocket Lever',
  'door-pocket-flap': 'Hidden Flap / Mat Cord',
  'speaker-rotary-dial': 'Tweeter Rotary Dial',
  'sliding-door-lever': 'Sliding Pillar Lever',
};

const EN_EXT_SHORT = {
  traditional: 'Mech Pull Handle',
  'flush-pop': 'Motorized Flush',
  'flip-lever': 'Flush Pivot Lever',
  'pocket-semi': 'Semi-Flush Switch',
};

const EN_RELEASE_COPY = {
  'handle-double-pull': {
    label: (isFront) =>
      isFront
        ? 'Dual-Stage / Double-Pull Mechanical Inner Handle'
        : 'Rear Dual-Stage / Double-Pull Mechanical Handle',
    steps: (isFront, v) =>
      isFront
        ? [
            'Grip the standard interior door handle recess on the upper/mid door card.',
            'Pull all the way past the electronic detent (or pull twice firmly) to actuate the mechanical Bowden cable and push open.',
          ]
        : [
            'Pull the rear interior door handle firmly twice (or all the way through its second mechanical stage).',
            v.category === '网约车高频'
              ? 'Ride-Hail Trap: If pulling twice yields zero resistance, the driver enabled the Child Safety Lock — immediately climb to the front seat or opposite door!'
              : 'Note: If electronic/manual Child Safety Locks are active, climb into the front row to exit.',
          ],
    note: 'Intuitive zero-learning-curve layout; operable in complete darkness within 1–2 seconds.',
  },
  'armrest-front-lever': {
    label: (isFront) =>
      isFront
        ? 'Armrest Front Pull-Up Mechanical Release Tab'
        : 'Rear Armrest Mechanical Release Lever',
    steps: (isFront, v) =>
      isFront
        ? [
            'Slide your hand forward along the door armrest to the front edge ahead of the window switches.',
            `Pull the mechanical release lever upward firmly while pushing the ${v.glassSpec.framelessDoors ? 'frameless ' : ''}door outward.`,
          ]
        : [
            'Reach into the rear door armrest recess / front tip.',
            'Pull the mechanical release lever upward/back through its full travel and push the door open.',
          ],
    note: 'Easy to locate along the armrest edge once memorized; do not keep pressing dead electronic buttons.',
  },
  'armrest-under-lever': {
    label: (isFront) =>
      isFront
        ? 'Recessed Under-Armrest Mechanical Lever'
        : 'Rear Under-Armrest Hidden Mechanical Lever',
    steps: () => [
      'Ignore the dead electronic micro-switch button on the door trim.',
      'Reach four fingers underneath the floating door armrest overhang and pull the hidden mechanical lever upward while pushing the door with your shoulder.',
    ],
    note: 'Visually hidden beneath the armrest shadow; practice finding it once while safely parked.',
  },
  'door-pocket-lever': {
    label: (isFront) =>
      isFront
        ? 'Dedicated Mechanical Lever Inside Lower Door Pocket'
        : 'Rear Lower Door Pocket Dedicated Mechanical Lever',
    steps: () => [
      'Do not repeatedly press the dead electronic open button on the armrest.',
      'Slide your hand straight down into the lower door bottle-pocket inner wall (no cover flap to pry).',
      'Grip the textured physical release handle and pull upward firmly while pushing the door outward.',
    ],
    note: 'No rubber mat or pry-cover blocking access — reach into the lower storage bin to grab directly.',
  },
  'door-pocket-flap': {
    label: () => 'Hidden Emergency Release Cord Under Door-Pocket Mat / Access Flap',
    steps: (_, v) => [
      'Reach down to the very bottom of the rear door storage pocket / lower door trim.',
      v.id === 'rivian-r1s-r1t'
        ? 'Pry off the tight lower rear door trim cover panel to expose the hidden manual release cord (faster alternative: climb over to the front row!).'
        : 'Peel back the rubber non-slip mat at the bottom of the door pocket and pop open the small plastic access cover.',
      'Hook your finger into the mechanical cable loop, pull firmly toward the front/up, and push the door open.',
    ],
    note: 'HIGH BLIND-SEARCH RISK! Nearly impossible to discover by intuition in smoke or darkness during the golden 15 seconds.',
  },
  'speaker-rotary-dial': {
    label: () => 'Rotary Cap Handle Mounted Atop Circular Door Tweeter Speaker',
    steps: () => [
      'Do NOT yank the red decorative guitar strings on the lower door pocket!',
      'Feel forward along the armrest to the round speaker housing and twist/pull the curved top cap inward twice to unlatch mechanically.',
    ],
    note: 'Famous ride-hail confusion point: the mechanical door handle is disguised on top of the round tweeter speaker!',
  },
  'sliding-door-lever': {
    label: () => 'MPV B-Pillar / Sliding Door Vertical Mechanical Release Handle',
    steps: () => [
      'Grip the large vertical handle on the leading edge of the power sliding door and pull firmly rearward all the way to disengage the latch.',
      'Use both hands/body weight to manually slide the heavy door rearward.',
      'CRITICAL RAIL RULE: If a side/rear crash bends the sliding track, stop immediately and walk through the center aisle to exit via the front hinged doors!',
    ],
    note: 'Power sliding doors feel heavy without motor assist; front hinged doors via the center aisle are the fastest backup.',
  },
};

export const UI_STRINGS = {
  zh: {
    subtitle: '3D 新能源车断电应急开门与破窗逃生速查图谱 · Golden 15–30s Cabin Escape Atlas',
    gbBadge: 'GB 48001—2026 科普参考',
    modes: { tactical: '战术', xray: '透视', blueprint: '制图' },
    drillBtn: '⏱️ 15s盲测',
    shareBtn: '🔗 分享',
    addEvBtn: '➕ 车型',
    starBtn: '⭐ Star',
    langBtn: '🌐 EN',
    langTitle: 'Switch interface to English',
    mobTabs: { fleet: '🚘 车型', stage: '🎯 3D 沙盒', dossier: '📋 速查' },
    searchPlaceholder: '搜车型/痛点：Model Y、Rivian、夹胶...',
    fleetCount: (matched, total) => `${matched} / ${total} 款`,
    favBtn: (n) => `★ (${n})`,
    emptyFleet: '无匹配车型',
    resetFilters: '重置筛选',
    scenarios: {
      all: '全部',
      'ride-hail': '🚕 网约车',
      'rear-hidden': '🕳️ 藏拉索',
      'submersion-glass': '🪟 夹胶窗',
      'trunk-childlock': '🧳 尾箱',
      'frozen-handle': '❄️ 冻把手',
    },
    pins: {
      front: '① 主驾解锁',
      rear: '② 后排解锁',
      glass: '③ 破窗靶区',
      trunk: '④ 尾箱逃生',
      exterior: '⑤ 车外把手',
    },
    cams: {
      cabin: '全景座舱',
      'front-door': '主驾门板',
      'rear-door': '后排逃生',
      glass: '车窗击碎区',
      trunk: '尾箱逃生',
    },
    autoTourIdle: '▶ 巡检',
    autoTourActive: '⏸ 停止',
    replayAnim: '🔓 拉动开门',
    pngCardBtn: '🪪 逃生卡 PNG',
    favStarred: '★',
    favUnstarred: '☆',
    blindDiffLabel: '后排盲摸难度',
    glassBadges: {
      allLam: '🟥 四门夹胶',
      frontLamRearTemp: '🟨 前夹后钢',
      allTemp: '🟩 四门钢化',
    },
    rearPrefix: '🔓 ',
    framelessYes: '无框门',
    framelessNo: '有框门',
    extPrefix: '外:',
    sections: {
      rear: '② 后排解锁',
      front: '① 主驾解锁',
      glass: '③ 车窗破拆',
      exterior: '⑤ 车外把手',
      trunk: '④ 尾箱通道',
      frontWin: '前窗',
      rearWin: '后窗',
      roofWin: '天幕',
      lamVal: '✕ 夹胶',
      tempVal: '✓ 钢化',
      foldYes: '可放倒',
      foldNo: '固定椅',
      submersionTitle: '🌊 落水 30s 法则',
      disclaimerTitle: '⚠️ 免责声明',
      disclaimerBody:
        '仅供静态安全科普参考。不同年款/选装包可能存在差异，请驻车核对《用户手册》及车窗角标（TEMPERED / LAMINATED），严禁行驶中拉动机械应急开关。',
    },
    sandbox: {
      wideIdle: '⇄ 宽屏座舱',
      wideActive: '⇥ 展开侧栏',
      hammerIdle: '🔨 破窗实测',
      hammerActive: '🔨 点击车窗砸击',
      hammerTip: '🔨 请直接点击 3D 车窗（测试四角 vs 中心 vs 夹胶玻璃）！',
      tryHammerBtn: '🔨 拿起破窗锤实测',
      resetGlass: '↺ 复原玻璃',
      floodLabel: '🌊 落水水位',
      floodDry: '路面干燥 · 0 kg',
      floodGolden: (kg) => `🟢 黄金推门期 · ${kg} kg`,
      floodLocked: (kg) => `🔴 ${kg}kg 水压封门 · 请破窗!`,
      floodEqual: (kg) => `🟡 水满等压 · ${kg} kg 可推门`,
      floodDoorBlocked: (kg) => `🌊 ${kg}kg 外部水压顶死车门！请切换 🔨 破窗实测 或走尾箱！`,
      hitLaminated: '❌ 双层夹胶弹开！砸不穿！',
      hitCenter: '⚠️ 中心应力弹开！请砸四角靶心！',
      hitCorner: '✅ 一击碎裂！四角破窗成功！',
      moreNotesSummary: '📖 详细说明与免责声明',
    },
    drill: {
      chip: '🚨 黄金 15 秒断电盲测演练',
      remain: '剩余逃生窗口',
      next: '🎲 换一题',
      exit: '✕ 退出',
      retry: '⚡ 再测下一辆高频车型',
      inspect: '查看该车完整逃生档案',
    },
    contrib: {
      title: '➕ 零代码贡献新车型逃生数据 (Add My EV Wizard)',
      subtitle: '填写实车机械解锁与车窗参数，自动生成标准 JSON 片段，一键提交 PR 或 GitHub Issue！',
      brandLabel: '品牌 (Brand)',
      modelLabel: '车型名称 (Model Name)',
      catLabel: '车型分类 (Category)',
      extLabel: '车外门把手类型 (Exterior Handle)',
      frontZoneLabel: '主驾机械解锁位置 (Front Release Zone)',
      frontStepLabel: '主驾断电开门步骤 (Front Action)',
      rearZoneLabel: '后排机械解锁位置 (Rear Release Zone)',
      rearStepLabel: '后排断电开门步骤 / 预警 (Rear Action)',
      glassFrontLabel: '前排侧窗玻璃 (Front Side Glass)',
      glassRearLabel: '后排侧窗玻璃 (Rear Side Glass)',
      copyJson: '📋 复制 JSON 片段',
      forkEdit: '🍴 Fork 并编辑 vehicles.js',
      submitIssue: '📝 一键提交预填 GitHub Issue',
    },
  },
  en: {
    subtitle: 'Interactive 3D EV Emergency Mechanical Release, Cabin Escape & Glass Strike Atlas',
    gbBadge: 'GB 48001—2026 & FMVSS Ref',
    modes: { tactical: 'Tactical', xray: 'X-Ray', blueprint: 'Blueprint' },
    drillBtn: '⏱️ 15s Drill',
    shareBtn: '🔗 Share',
    addEvBtn: '➕ Add EV',
    starBtn: '⭐ Star',
    langBtn: '🌐 DE',
    langTitle: 'Auf Deutsch wechseln (Switch to German)',
    mobTabs: { fleet: '🚘 EVs', stage: '🎯 3D Sandbox', dossier: '📋 Quick' },
    searchPlaceholder: 'Search EV: Model Y, Rivian, laminated...',
    fleetCount: (matched, total) => `${matched} / ${total} EVs`,
    favBtn: (n) => `★ (${n})`,
    emptyFleet: 'No matching EVs',
    resetFilters: 'Reset',
    scenarios: {
      all: 'All',
      'ride-hail': '🚕 Taxi',
      'rear-hidden': '🕳️ Hidden',
      'submersion-glass': '🪟 Laminated',
      'trunk-childlock': '🧳 Trunk',
      'frozen-handle': '❄️ 12V/Ice',
    },
    pins: {
      front: '① Front Release',
      rear: '② Rear Release',
      glass: '③ Glass Strike',
      trunk: '④ Trunk Latch',
      exterior: '⑤ Exterior Handle',
    },
    cams: {
      cabin: 'Overview',
      'front-door': 'Front Door',
      'rear-door': 'Rear Escape',
      glass: 'Glass Strike',
      trunk: 'Trunk Latch',
    },
    autoTourIdle: '▶ Tour',
    autoTourActive: '⏸ Stop',
    replayAnim: '🔓 Pull Latch',
    pngCardBtn: '🪪 PNG Card',
    favStarred: '★',
    favUnstarred: '☆',
    blindDiffLabel: 'Rear Blind Risk',
    glassBadges: {
      allLam: '🟥 4-Door Lam',
      frontLamRearTemp: '🟨 F-Lam / R-Temp',
      allTemp: '🟩 4-Door Temp',
    },
    rearPrefix: '🔓 ',
    framelessYes: 'Frameless',
    framelessNo: 'Framed',
    extPrefix: 'Ext:',
    sections: {
      rear: '② Rear Release',
      front: '① Front Release',
      glass: '③ Glass Strike',
      exterior: '⑤ Exterior Handle',
      trunk: '④ Trunk Escape',
      frontWin: 'Front',
      rearWin: 'Rear',
      roofWin: 'Roof',
      lamVal: '✕ Lam',
      tempVal: '✓ Temp',
      foldYes: 'Foldable',
      foldNo: 'Fixed',
      submersionTitle: '🌊 30s Water Rule',
      disclaimerTitle: '⚠️ Safety Disclaimer',
      disclaimerBody:
        'For static preparedness only. Releases and glazing (TEMPERED vs. LAMINATED) vary by year/trim. Verify Owner’s Manual while parked; never pull emergency releases while driving.',
    },
    sandbox: {
      wideIdle: '⇄ Wide Cabin',
      wideActive: '⇥ Show Panels',
      hammerIdle: '🔨 Hammer Test',
      hammerActive: '🔨 Strike 3D Glass',
      hammerTip: '🔨 Click any 3D window pane (test 4 corners vs center vs laminated)!',
      tryHammerBtn: '🔨 Pick Up Glass Hammer',
      resetGlass: '↺ Reset Glass',
      floodLabel: '🌊 Flood Level',
      floodDry: 'Dry · 0 kg',
      floodGolden: (kg) => `🟢 Push Open Now · ${kg} kg`,
      floodLocked: (kg) => `🔴 ${kg}kg Pins Door · Break Glass!`,
      floodEqual: (kg) => `🟡 Equalized · ${kg} kg Open`,
      floodDoorBlocked: (kg) => `🌊 ${kg}kg water pressure pins door shut! Use 🔨 Hammer Test or Trunk!`,
      hitLaminated: '❌ Laminated Glass Bounced! Won’t Shatter!',
      hitCenter: '⚠️ Center Stress Bounced! Strike 4 Corners!',
      hitCorner: '✅ SHATTERED! 4-Corner Strike Succeeded!',
      moreNotesSummary: '📖 Full Notes & Disclaimer',
    },
    drill: {
      chip: '🚨 15-SECOND POWER-LOSS BLIND DRILL',
      remain: 'Golden Window',
      next: '🎲 Random EV',
      exit: '✕ Exit',
      retry: '⚡ Drill Next Random EV',
      inspect: 'View Full Escape Dossier',
    },
    contrib: {
      title: '➕ Zero-Code "Add My EV" Contributor Wizard',
      subtitle: 'Fill in verified mechanical release & glazing specs to generate a ready-to-merge JSON entry for PRs or Issues.',
      brandLabel: 'Brand',
      modelLabel: 'Model Name',
      catLabel: 'Vehicle Category',
      extLabel: 'Exterior Door Handle',
      frontZoneLabel: 'Front Mechanical Release Zone',
      frontStepLabel: 'Front Release Steps',
      rearZoneLabel: 'Rear Mechanical Release Zone',
      rearStepLabel: 'Rear Release Steps & Warning',
      glassFrontLabel: 'Front Side Window Glazing',
      glassRearLabel: 'Rear Side Window Glazing',
      copyJson: '📋 Copy JSON Entry',
      forkEdit: '🍴 Fork & Edit vehicles.js',
      submitIssue: '📝 Open Pre-filled GitHub Issue',
    },
  },
  de,
};

/**
 * Locales that exist as stubs but are not offered in the language switch yet:
 * they wait for a native speaker to review the safety copy (see the files).
 */
export const PENDING_UI_LOCALES = { ja, ko };

/** Locales the language switch cycles through, in switch order. */
export const SUPPORTED_LANGS = Object.keys(UI_STRINGS);

const resolvedStrings = new Map();

function mergeStrings(base, overrides) {
  const merged = { ...base };
  for (const [key, value] of Object.entries(overrides || {})) {
    const fallback = merged[key];
    merged[key] =
      value &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      fallback &&
      typeof fallback === 'object' &&
      !Array.isArray(fallback)
        ? mergeStrings(fallback, value)
        : value;
  }
  return merged;
}

/**
 * English strings with `overrides` layered on top, used both by
 * `getUiStrings()` and by the i18n tests to prove the fallback path.
 */
export function mergeUiStrings(overrides) {
  return mergeStrings(UI_STRINGS.en, overrides);
}

/**
 * Strings for `lang`, with each missing key taken from `en`.
 *
 * `zh` is returned as-is because Chinese is the source locale, not a translation
 * on top of English. Everything else — including unknown or stub languages — is
 * `en` plus that locale's overrides, so the UI never renders a raw key name and
 * never shows Chinese to a driver who picked another language.
 */
export function getUiStrings(lang) {
  if (lang === 'zh') return UI_STRINGS.zh;
  const cached = resolvedStrings.get(lang);
  if (cached) return cached;
  const merged = mergeUiStrings(UI_STRINGS[lang]);
  resolvedStrings.set(lang, merged);
  return merged;
}

export function localizeVehicle(vehicle, lang = 'zh') {
  if (lang === 'zh') return vehicle;

  const [enBrand, enName] = EN_VEHICLE_NAMES[vehicle.id] || [vehicle.brand, vehicle.name];
  const enCat = EN_CATEGORY_MAP[vehicle.category] || vehicle.category;
  const frontCopy =
    EN_RELEASE_COPY[vehicle.frontRelease.mechanismType] ||
    EN_RELEASE_COPY['handle-double-pull'];
  const rearCopy =
    EN_RELEASE_COPY[vehicle.rearRelease.mechanismType] ||
    EN_RELEASE_COPY['handle-double-pull'];

  const fLam = vehicle.glassSpec.frontSide === 'laminated';
  const rLam = vehicle.glassSpec.rearSide === 'laminated';

  let bestStrikeEn =
    'All 4 side windows are single-pane TEMPERED glass — strike any of the 4 window corners (3–5 cm from frame edge) with a spring-loaded tungsten breaker.';
  if (fLam && rLam) {
    bestStrikeEn =
      'CRITICAL: Both front & rear side windows use acoustic LAMINATED glass (PVB interlayer)! Standard safety hammers will NOT shatter them easily — prioritize mechanical door releases or roll windows down immediately upon water impact.';
  } else if (fLam && !rLam) {
    bestStrikeEn =
      'KEY DIFFERENCE: Front windows are acoustic LAMINATED (hard to break!), while rear side windows are single-pane TEMPERED! Always target the 4 corners of the REAR side windows!';
  }

  const extStepsMap = {
    traditional: [
      'Pull the traditional mechanical exterior handle directly outward once doors unlock.',
    ],
    'flush-pop': [
      'If auto-presented, pull outward; if retracted due to 12V loss or ice, press the front tip firmly inward to lever the rear end out and pull.',
    ],
    'flip-lever': [
      'Press the wider front section inward with your thumb to pivot the rear handle outward, then hook four fingers behind it and pull.',
    ],
    'pocket-semi': [
      'Reach into the recessed pocket switch; if 12V power is completely dead on pure e-latch models, first responders should breach a tempered side window corner to pull the interior mechanical release.',
    ],
  };

  return {
    ...vehicle,
    brand: enBrand,
    name: enName,
    category: enCat,
    gbStandardNote:
      vehicle.rearRelease.hiddenCoverWarning
        ? 'High Rear Blind-Search Risk: Rear emergency cable is hidden beneath a door-pocket mat or trim cover. Adding a high-vis extension strap or climbing to the front row saves vital seconds.'
        : 'Equipped with accessible cabin mechanical release redundancy aligned with modern post-crash egress safety principles (GB 48001—2026 / FMVSS).',
    exteriorHandle: {
      ...vehicle.exteriorHandle,
      label: `${EN_EXT_SHORT[vehicle.exteriorHandle.type]} (${vehicle.exteriorHandle.type})`,
      shortTag: EN_EXT_SHORT[vehicle.exteriorHandle.type],
      frozenCrashBehavior:
        vehicle.exteriorHandle.type === 'traditional'
          ? 'Direct mechanical linkage resists ice lockups and allows immediate outside rescue once unlocked.'
          : 'Motorized/electronic exterior handle: break thin ice with fist strikes around the perimeter, or press front-to-pop-rear manually if 12V power fails.',
      outsideOpenSteps: extStepsMap[vehicle.exteriorHandle.type] || extStepsMap['flush-pop'],
    },
    frontRelease: {
      ...vehicle.frontRelease,
      shortTag: EN_MECH_SHORT[vehicle.frontRelease.mechanismType],
      label: frontCopy.label(true),
      steps: frontCopy.steps(true, vehicle),
      blindFindability: frontCopy.note,
    },
    rearRelease: {
      ...vehicle.rearRelease,
      shortTag: EN_MECH_SHORT[vehicle.rearRelease.mechanismType],
      label: rearCopy.label(false),
      steps: rearCopy.steps(false, vehicle),
      warning: vehicle.rearRelease.hiddenCoverWarning
        ? `CRITICAL BLIND SPOT: ${enName} hides its rear manual release beneath a pocket mat or tight trim flap (Difficulty ${vehicle.rearRelease.difficulty}/5). If trapped in darkness, climbing into the front row is often faster!`
        : `Verify whether Child Safety Locks are active on rear doors; if two firm pulls do not unlatch, immediately cross to the opposite door or climb to the front row.`,
    },
    trunkRelease: {
      ...vehicle.trunkRelease,
      location: vehicle.trunkRelease.canFoldRearSeat
        ? 'Interior tailgate lower trim access cover / mechanical latch lever'
        : 'Fixed rear bulkhead — prioritize 4 side doors or tempered window strike',
      steps: vehicle.trunkRelease.canFoldRearSeat
        ? [
            'Release the rear seat shoulder latch to fold the 60/40 backrest forward and crawl into the cargo area.',
            'Pop open the small inspection slot on the lower interior tailgate trim and slide the mechanical latch lever to push the tailgate open.',
          ]
        : [
            'Note: Rear seatbacks on this sedan do not fold from inside the cabin — use the 4 door mechanical releases or strike tempered side glass.',
          ],
    },
    glassSpec: {
      ...vehicle.glassSpec,
      bestStrikeTarget: bestStrikeEn,
      toolTip:
        'Check the lower corner stamp of every side window while parked: "TEMPERED" shatters at the 4 corners; "LAMINATED" resists hammers. Keep a spring-loaded tungsten breaker + seatbelt cutter within driver reach.',
    },
    submersionGuide:
      fLam && rLam
        ? [
            '0–5s (CRITICAL): Unbuckle seatbelts and immediately lower all power windows while 12V electronics still function!',
            '5–15s: Laminated side glass resists hammers — pull the mechanical door release firmly while bracing with your shoulder.',
            '15–30s: If water pressure pins doors shut, move toward the highest air pocket, fold rear seats toward the tailgate latch, or chisel one window corner repeatedly to kick out the PVB sheet.',
          ]
        : [
            '0–5s: Unbuckle seatbelts immediately and press all window-down switches before 12V power shorts out.',
            '5–15s: Never kick the laminated front windshield; pull your mechanical door release lever firmly.',
            '15–30s: If outside water pressure blocks the door, strike one of the 4 corners of a TEMPERED side window (or pry at the bottom sill with steel headrest prongs) to shatter and swim clear.',
          ],
  };
}

const MECH_CHIPS_ZH = {
  'handle-double-pull': ['① 握内扣手', '② 连拉2次/拉到底', '③ 肩顶推门'],
  'armrest-front-lever': ['① 摸扶手前端', '② 向上提拨片', '③ 向外推门'],
  'armrest-under-lever': ['① 伸手扶手下沿', '② 向上扣暗拨杆', '③ 肩顶推门'],
  'door-pocket-lever': ['① 手伸入门板槽', '② 上提实体拉柄', '③ 向外推门'],
  'door-pocket-flap': ['① 掀门槽底胶垫', '② 抠开检修盲盖', '③ 勾拉索推门'],
  'speaker-rotary-dial': ['① 摸圆喇叭顶盖', '② 向内扣拉2次', '③ 向外推门'],
  'sliding-door-lever': ['① 握B柱大竖把', '② 向车尾拉到底', '③ 推滑门/走前门'],
};

const MECH_CHIPS_EN = {
  'handle-double-pull': ['① Grip Handle', '② Pull 2x / Full', '③ Push Door'],
  'armrest-front-lever': ['① Armrest Tip', '② Pull Tab Up', '③ Push Door'],
  'armrest-under-lever': ['① Reach Under Armrest', '② Pull Lever Up', '③ Shoulder Push'],
  'door-pocket-lever': ['① Reach Door Pocket', '② Pull Inner Lever', '③ Push Door'],
  'door-pocket-flap': ['① Peel Pocket Mat', '② Pop Trim Flap', '③ Pull Cord'],
  'speaker-rotary-dial': ['① Round Tweeter Cap', '② Pull Cap 2x', '③ Push Door'],
  'sliding-door-lever': ['① B-Pillar Bar', '② Pull Rearward', '③ Slide / Front'],
};

export function getActionFlowChips(rawVehicle, area = 'rear', lang = 'zh') {
  const isEn = lang !== 'zh';

  if (area === 'front') {
    const mType = rawVehicle.frontRelease.mechanismType;
    return {
      chips: (isEn ? MECH_CHIPS_EN : MECH_CHIPS_ZH)[mType] || MECH_CHIPS_ZH['handle-double-pull'],
      microHint: rawVehicle.glassSpec.framelessDoors
        ? isEn
          ? '⚡ Frameless: glass stays up without 12V'
          : '⚡ 无框门断电不微降窗，果断推开'
        : isEn
          ? '✓ Direct mechanical cable linkage'
          : '✓ 纯机械拉索直连门锁',
    };
  }

  if (area === 'rear') {
    const mType = rawVehicle.rearRelease.mechanismType;
    let hint = isEn ? '✓ Check Child Lock if 2x pull fails' : '✓ 若儿童锁锁死，立即跨向前排';
    if (rawVehicle.rearRelease.hiddenCoverWarning) {
      hint = isEn ? '⚠️ High blind risk! Climb front faster' : '⚠️ 极难盲摸！紧急时爬前排更快';
    } else if (mType === 'sliding-door-lever') {
      hint = isEn ? '⚠️ Rail jammed? Walk aisle to front door' : '⚠️ 滑轨变形卡死时走过道去前门';
    }
    return {
      chips: (isEn ? MECH_CHIPS_EN : MECH_CHIPS_ZH)[mType] || MECH_CHIPS_ZH['handle-double-pull'],
      microHint: hint,
    };
  }

  if (area === 'glass') {
    const fLam = rawVehicle.glassSpec.frontSide === 'laminated';
    const rLam = rawVehicle.glassSpec.rearSide === 'laminated';
    if (fLam && rLam) {
      return {
        chips: isEn
          ? ['① 0–5s Drop Windows', '② Lam Resists Hammer', '③ Pull Mech Latch']
          : ['① 落水5s先降窗', '② 四门夹胶难砸', '③ 优先拉机械锁'],
        microHint: isEn
          ? '❌ 4-Door Laminated: Try Hammer Test!'
          : '❌ 四门夹胶弹锤！点「🔨 破窗实测」体验',
      };
    }
    if (fLam && !rLam) {
      return {
        chips: isEn
          ? ['① Skip Front (Lam)', '② Aim Rear Window', '③ Strike 4 Corners']
          : ['① 避开前排夹胶窗', '② 锁定后排钢化窗', '③ 猛砸四角边缘'],
        microHint: isEn
          ? '🎯 Rear glass is Tempered — smash corners!'
          : '🎯 前夹胶/后钢化：点「🔨 破窗实测」砸后窗四角',
      };
    }
    return {
      chips: isEn
        ? ['① Tungsten Breaker', '② Aim 4 Corners', '③ Avoid Center']
        : ['① 钨钢破窗器/头枕杆', '② 瞄准车窗四角', '③ 勿砸中心弹性区'],
      microHint: isEn
        ? '✅ 4-Door Tempered — corners shatter in 1 hit'
        : '✅ 四门单层钢化：四角一击即碎',
    };
  }

  if (area === 'trunk') {
    if (!rawVehicle.trunkRelease.canFoldRearSeat) {
      return {
        chips: isEn
          ? ['① Fixed Rear Seat', '② Skip Trunk Route', '③ Use 4 Doors / Glass']
          : ['① 后排固定不可放倒', '② 勿耗时找尾箱', '③ 改走四门或破窗'],
        microHint: isEn ? '⚠️ Fixed bulkhead sedan' : '⚠️ 后排不可从车内放倒',
      };
    }
    return {
      chips: isEn
        ? ['① Fold Rear Seatback', '② Crawl to Tailgate', '③ Flick Trim Latch']
        : ['① 肩扣放倒后排', '② 爬入后备厢', '③ 抠盖拨动尾锁'],
      microHint: isEn ? '✓ Bypasses child-locked rear doors' : '✓ 后门儿童锁死时的保命通道',
    };
  }

  // exterior
  const extType = rawVehicle.exteriorHandle.type;
  if (extType === 'traditional') {
    return {
      chips: isEn
        ? ['① Direct Grip', '② Pull Outward', '③ Ice-Resistant']
        : ['① 直接握住把手', '② 向外拉满行程', '③ 抗冰冻易救援'],
      microHint: isEn ? '✓ Traditional mechanical handle' : '✓ 传统机械直连外把手',
    };
  }
  if (extType === 'pocket-semi') {
    return {
      chips: isEn
        ? ['① Reach Recessed Slot', '② Pull / Micro-Switch', '③ Dead 12V: Break Glass']
        : ['① 伸入半隐藏凹槽', '② 抠拉/触发开关', '③ 死电则破窗内拉'],
      microHint: isEn ? '⚡ Check if pure e-latch vs 2-stage' : '⚡ 纯电控款死电需破窗拉内机械柄',
    };
  }
  return {
    chips: isEn
      ? ['① Fist-Tap Thin Ice', '② Press Front Tip In', '③ Hook Rear & Pull']
      : ['① 拳底敲碎薄冰', '② 按压把手前端', '③ 扣翘起后端外拉'],
    microHint: isEn ? '❄️ Press front to lever rear end out' : '❄️ 未弹出时“按大头翘小头”',
  };
}
