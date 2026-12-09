/**
 * German (de) UI strings.
 *
 * Scope: HUD, controls, section headings and the contributor wizard. Prose that
 * lives outside this dictionary (action-step chips, the rescue-card PNG copy and
 * the vehicle dossiers themselves) stays English for every non-Chinese locale,
 * see `getActionFlowChips()` / `exportVehicleRescueCardPng()` in `../i18n.js`.
 *
 * Safety copy (disclaimer, glass handling, 30s water rule) is translated
 * literally from the English source so it says exactly the same thing; do not
 * soften the warnings when editing.
 *
 * Any key missing from this file falls back to the English string and never
 * falls back to Chinese — an emergency UI must stay readable for the driver.
 */
export const de = {
  subtitle:
    'Interaktiver 3D-Atlas: mechanische Notentriegelung, Flucht aus dem Innenraum und Scheibenschlag bei E-Autos',
  gbBadge: 'GB 48001—2026 & FMVSS-Referenz',
  modes: { tactical: 'Taktisch', xray: 'Röntgen', blueprint: 'Blaupause' },
  drillBtn: '⏱️ 15-s-Test',
  shareBtn: '🔗 Teilen',
  addEvBtn: '➕ E-Auto',
  starBtn: '⭐ Star',
  langBtn: '🌐 中文',
  langTitle: 'Oberfläche auf Chinesisch umstellen',
  mobTabs: { fleet: '🚘 Fahrzeuge', stage: '🎯 3D-Sandbox', dossier: '📋 Kurzprofil' },
  searchPlaceholder: 'Fahrzeug suchen: Model Y, Rivian, Verbundglas …',
  fleetCount: (matched, total) => `${matched} / ${total} Fahrzeuge`,
  favBtn: (n) => `★ (${n})`,
  emptyFleet: 'Keine passenden Fahrzeuge',
  resetFilters: 'Zurücksetzen',
  scenarios: {
    all: 'Alle',
    'ride-hail': '🚕 Ride-Hailing',
    'rear-hidden': '🕳️ Verdeckte Entriegelung',
    'submersion-glass': '🪟 Verbundglas',
    'trunk-childlock': '🧳 Kofferraum',
    'frozen-handle': '❄️ 12 V / Eis',
  },
  pins: {
    front: '① Vorne entriegeln',
    rear: '② Hinten entriegeln',
    glass: '③ Scheibenschlag',
    trunk: '④ Kofferraumklappe',
    exterior: '⑤ Türgriff außen',
  },
  cams: {
    cabin: 'Übersicht',
    'front-door': 'Fahrertür',
    'rear-door': 'Flucht hinten',
    glass: 'Scheibenschlag',
    trunk: 'Kofferraum',
  },
  autoTourIdle: '▶ Rundgang',
  autoTourActive: '⏸ Stopp',
  replayAnim: '🔓 Entriegeln',
  pngCardBtn: '🪪 Notfallkarte PNG',
  favStarred: '★',
  favUnstarred: '☆',
  blindDiffLabel: 'Blind-Tastrisiko hinten',
  glassBadges: {
    allLam: '🟥 4× Verbundglas',
    frontLamRearTemp: '🟨 Vorne Verbund / hinten Einscheibe',
    allTemp: '🟩 4× Einscheibenglas',
  },
  rearPrefix: '🔓 ',
  framelessYes: 'Rahmenlos',
  framelessNo: 'Mit Rahmen',
  extPrefix: 'Außen:',
  sections: {
    rear: '② Hinten entriegeln',
    front: '① Vorne entriegeln',
    glass: '③ Scheibe einschlagen',
    exterior: '⑤ Türgriff außen',
    trunk: '④ Flucht über den Kofferraum',
    frontWin: 'Vorn',
    rearWin: 'Hinten',
    roofWin: 'Dach',
    lamVal: '✕ Verbundglas',
    tempVal: '✓ Einscheibenglas',
    foldYes: 'Umlegbar',
    foldNo: 'Fest',
    submersionTitle: '🌊 30-Sekunden-Regel im Wasser',
    disclaimerTitle: '⚠️ Sicherheitshinweis',
    disclaimerBody:
      'Nur zur statischen Vorbereitung. Notentriegelung und Verglasung (Einscheibenglas vs. Verbundglas) unterscheiden sich nach Baujahr und Ausstattung. Im Stand die Betriebsanleitung und die Glasmarkierung (TEMPERED / LAMINATED) prüfen; während der Fahrt niemals mechanische Notentriegelungen ziehen.',
  },
  sandbox: {
    wideIdle: '⇄ Breite Kabine',
    wideActive: '⇥ Panels zeigen',
    hammerIdle: '🔨 Nothammer-Test',
    hammerActive: '🔨 3D-Scheibe schlagen',
    hammerTip:
      '🔨 Bitte direkt auf eine 3D-Scheibe klicken (Ecken, Mitte und Verbundglas testen)!',
    tryHammerBtn: '🔨 Nothammer aufnehmen',
    resetGlass: '↺ Scheibe zurücksetzen',
    floodLabel: '🌊 Wasserstand',
    floodDry: 'Trocken · 0 kg',
    floodGolden: (kg) => `🟢 Tür jetzt aufdrückbar · ${kg} kg`,
    floodLocked: (kg) => `🔴 ${kg} kg drücken die Tür zu · Scheibe zerstören!`,
    floodEqual: (kg) => `🟡 Druck ausgeglichen · ${kg} kg · Tür öffnet`,
    floodDoorBlocked: (kg) =>
      `🌊 ${kg} kg Wasserdruck halten die Tür zu! 🔨 Nothammer-Test oder Kofferraum nutzen!`,
    hitLaminated: '❌ Verbundglas federte zurück! Geht nicht durch!',
    hitCenter: '⚠️ Mitte hält die Spannung! Auf die Ecken schlagen!',
    hitCorner: '✅ ZERBROCHEN! Schlag in die Ecke hat funktioniert!',
    moreNotesSummary: '📖 Ausführliche Hinweise & Haftungsausschluss',
  },
  drill: {
    chip: '🚨 15-SEKUNDEN-BLINDTEST OHNE STROM',
    remain: 'Goldene Sekunden',
    next: '🎲 Anderes E-Auto',
    exit: '✕ Beenden',
    retry: '⚡ Weiter mit dem nächsten E-Auto',
    inspect: 'Vollständiges Fluchtprofil ansehen',
  },
  contrib: {
    title: '➕ „Mein E-Auto“ ohne Code beitragen',
    subtitle:
      'Verifizierte mechanische Notentriegelung und Verglasung eintragen und einen fertigen JSON-Eintrag für PR oder Issue erzeugen.',
    brandLabel: 'Marke',
    modelLabel: 'Modellname',
    catLabel: 'Fahrzeugkategorie',
    extLabel: 'Türgriff außen',
    frontZoneLabel: 'Mechanische Notentriegelung vorn',
    frontStepLabel: 'Schritte vorn',
    rearZoneLabel: 'Mechanische Notentriegelung hinten',
    rearStepLabel: 'Schritte und Warnung hinten',
    glassFrontLabel: 'Seitenscheibe vorn',
    glassRearLabel: 'Seitenscheibe hinten',
    copyJson: '📋 JSON-Eintrag kopieren',
    forkEdit: '🍴 Forken & vehicles.js bearbeiten',
    submitIssue: '📝 Vorausgefülltes GitHub-Issue öffnen',
  },
};
