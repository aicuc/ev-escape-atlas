/**
 * PoMen (破门) — Bilingual (简体中文 / English) HUD & Vehicle Localization Engine
 * Supports ?lang=en | ?lang=zh URL params + localStorage persistence.
 */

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
    modes: { tactical: '战术救援', xray: 'LiDAR 透视', blueprint: '工程制图' },
    drillBtn: '⏱️ 15秒断电盲测',
    shareBtn: '🔗 分享速查',
    addEvBtn: '➕ 贡献车型',
    starBtn: '⭐ Star',
    langBtn: '🌐 EN',
    langTitle: 'Switch interface to English',
    mobTabs: { fleet: '🚘 选车型', stage: '🎯 3D 座舱', dossier: '📋 逃生档案' },
    searchPlaceholder: '搜车型/痛点：Model Y、Rivian、夹胶...',
    fleetCount: (matched, total) => `匹配 ${matched} / ${total} 款车型`,
    favBtn: (n) => `★ 常用收藏 (${n})`,
    emptyFleet: '未找到匹配的车型或逃生痛点关键词。',
    resetFilters: '重置全部筛选',
    scenarios: {
      all: '全部车型',
      'ride-hail': '网约车打不开门',
      'rear-hidden': '断电后排逃生',
      'submersion-glass': '车辆落水破窗',
      'trunk-childlock': '儿童锁/尾箱逃生',
      'frozen-handle': '冰冻隐藏门把手',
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
    autoTourIdle: '▶ 自动巡检',
    autoTourActive: '⏸ 停止巡检',
    replayAnim: '▶ 演示开门动作',
    pngCardBtn: '🪪 导出逃生卡 (PNG)',
    favStarred: '★ 已收藏',
    favUnstarred: '☆ 收藏',
    blindDiffLabel: '夜间浓烟后排盲摸难度',
    glassBadges: {
      allLam: '四门夹胶难砸',
      frontLamRearTemp: '前夹胶/后钢化',
      allTemp: '四门钢化易破',
    },
    rearPrefix: '后排:',
    framelessYes: '无框车门(断电不降窗)',
    framelessNo: '有框车门',
    extPrefix: '外把手:',
    sections: {
      rear: '② 后排断电机械解锁',
      front: '① 主副驾断电机械解锁',
      glass: '③ 车窗玻璃材质与破窗靶区',
      exterior: '⑤ 车外门把手破冰与路人救援',
      trunk: '④ 尾箱逃生与黄金 30 秒落水自救',
      frontWin: '前排侧窗',
      rearWin: '后排侧窗',
      roofWin: '车顶天幕',
      lamVal: '✕ 双层夹胶',
      tempVal: '✓ 单层钢化',
      foldYes: '支持放倒通尾箱',
      foldNo: '后排不可放倒',
      submersionTitle: '🌊 车辆落水黄金 30 秒法则：',
      disclaimerTitle: '⚠️ 安全免责声明（Safety Disclaimer）',
      disclaimerBody:
        '本图谱仅供公众安全科普与静态演练参考。同一车型的不同年款、改款批次及选装包（如夹胶隔音玻璃包、电动门）可能存在结构差异。请务必在安全驻车状态下核对随车《用户手册》及车窗左下角标识（TEMPERED 钢化 / LAMINATED 夹胶），切勿在行驶中拉动机械应急开关。',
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
    modes: { tactical: 'Tactical HUD', xray: 'LiDAR X-Ray', blueprint: 'CAD Blueprint' },
    drillBtn: '⏱️ 15s Blackout Drill',
    shareBtn: '🔗 Share Card',
    addEvBtn: '➕ Add EV',
    starBtn: '⭐ Star',
    langBtn: '🌐 中文',
    langTitle: '切换界面为简体中文',
    mobTabs: { fleet: '🚘 Fleet', stage: '🎯 3D Cabin', dossier: '📋 Escape Dossier' },
    searchPlaceholder: 'Search EV or issue: Model Y, Rivian, laminated, mat...',
    fleetCount: (matched, total) => `Showing ${matched} / ${total} EV models`,
    favBtn: (n) => `★ Saved (${n})`,
    emptyFleet: 'No EV models matched your search or scenario filter.',
    resetFilters: 'Reset All Filters',
    scenarios: {
      all: 'All EVs (36)',
      'ride-hail': 'Ride-Hail Traps',
      'rear-hidden': 'Hidden Rear Cord',
      'submersion-glass': 'Laminated Glass',
      'trunk-childlock': 'Child-Lock / Trunk',
      'frozen-handle': 'Frozen / 12V Lockout',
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
    autoTourIdle: '▶ Auto Tour',
    autoTourActive: '⏸ Stop Tour',
    replayAnim: '▶ Replay Door Action',
    pngCardBtn: '🪪 Save Rescue Card (PNG)',
    favStarred: '★ Saved',
    favUnstarred: '☆ Save',
    blindDiffLabel: 'Rear Seat Blind-Search Difficulty',
    glassBadges: {
      allLam: '4-Door Laminated (!)',
      frontLamRearTemp: 'Front Lam / Rear Temp',
      allTemp: '4-Door Tempered',
    },
    rearPrefix: 'Rear: ',
    framelessYes: 'Frameless (No Power Drop)',
    framelessNo: 'Framed Door',
    extPrefix: 'Ext: ',
    sections: {
      rear: '② Rear Mechanical Release',
      front: '① Front Row Mechanical Release',
      glass: '③ Glazing Spec & Strike Targets',
      exterior: '⑤ Exterior Handle (12V Dead / Ice)',
      trunk: '④ Trunk Escape & Golden 30s Water Rule',
      frontWin: 'Front Side',
      rearWin: 'Rear Side',
      roofWin: 'Roof Canopy',
      lamVal: '✕ Laminated',
      tempVal: '✓ Tempered',
      foldYes: 'Foldable Rear Seat',
      foldNo: 'Fixed Rear Seat',
      submersionTitle: '🌊 Golden 30-Second Submersion Protocol:',
      disclaimerTitle: '⚠️ Safety & Model-Year Disclaimer',
      disclaimerBody:
        'For static educational preparedness only. Mechanical release locations and side-window glazing (TEMPERED vs. LAMINATED corner stamp) vary across model years, trims, and acoustic packages. Always verify against your official Owner’s Manual while safely parked. Never pull mechanical emergency releases while driving.',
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
};

export function localizeVehicle(vehicle, lang = 'zh') {
  if (lang !== 'en') return vehicle;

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
