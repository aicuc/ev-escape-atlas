/**
 * Locale plumbing tests.
 *
 * The atlas is a safety reference: if a locale silently renders a raw key name,
 * or falls back to Chinese for a driver who picked another language, the HUD
 * becomes unreadable exactly when the 15–30s escape window matters. These tests
 * pin the fallback rule, the key parity of the shipped locales and the rule that
 * de/ja/ko can never resolve to an empty label.
 */
import assert from 'node:assert/strict';
import test from 'node:test';

import {
  getUiStrings,
  mergeUiStrings,
  PENDING_UI_LOCALES,
  SUPPORTED_LANGS,
  UI_STRINGS,
} from '../src/ui/i18n.js';

function flatten(value, prefix = '', out = {}) {
  for (const [key, child] of Object.entries(value)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (child && typeof child === 'object') flatten(child, path, out);
    else out[path] = child;
  }
  return out;
}

const enKeys = flatten(UI_STRINGS.en);
const deKeys = flatten(UI_STRINGS.de);

test('the switch offers zh, en and de in a stable order', () => {
  assert.deepEqual(SUPPORTED_LANGS, ['zh', 'en', 'de']);
  for (const lang of SUPPORTED_LANGS) {
    assert.ok(UI_STRINGS[lang], `${lang} must have a dictionary`);
  }
});

test('German covers exactly the English key set', () => {
  assert.deepEqual(Object.keys(deKeys).sort(), Object.keys(enKeys).sort());
});

test('every German label is a real string or a formatter, never blank', () => {
  for (const [path, value] of Object.entries(deKeys)) {
    if (typeof value === 'function') continue;
    assert.equal(typeof value, 'string', `${path} must be a string`);
    assert.notEqual(value.trim(), '', `${path} must not be empty`);
    assert.notEqual(value, path, `${path} must not leak the raw key`);
  }
});

test('German is translated, not an English copy', () => {
  const translatable = Object.entries(enKeys).filter(([, value]) => typeof value === 'string');
  const identical = translatable.filter(([path, value]) => deKeys[path] === value);
  const translated = (translatable.length - identical.length) / translatable.length;
  assert.ok(
    translated > 0.85,
    `expected most German labels to differ from English, got ${(translated * 100).toFixed(1)}%`
  );
});

test('every safety string survives in German', () => {
  const safety = [
    'sections.disclaimerBody',
    'sections.disclaimerTitle',
    'sections.submersionTitle',
    'sandbox.floodDoorBlocked',
    'sandbox.hitLaminated',
    'sandbox.hitCenter',
    'sandbox.hitCorner',
  ];
  for (const path of safety) {
    assert.equal(typeof deKeys[path], typeof enKeys[path], `${path} keeps its type`);
    assert.ok(deKeys[path], `${path} must be translated`);
  }
  assert.match(deKeys['sections.disclaimerBody'], /Betriebsanleitung/);
});

test('a missing German key falls back to English, not to Chinese', () => {
  const merged = mergeUiStrings({ sections: { glass: 'Scheibe einschlagen' } });
  assert.equal(merged.sections.glass, 'Scheibe einschlagen');
  // Every sibling key the override does not mention stays English.
  assert.equal(merged.sections.disclaimerTitle, UI_STRINGS.en.sections.disclaimerTitle);
  assert.notEqual(merged.sections.disclaimerTitle, UI_STRINGS.zh.sections.disclaimerTitle);
  assert.equal(merged.drillBtn, UI_STRINGS.en.drillBtn);
});

test('nested formatter functions are taken from the locale that defines them', () => {
  const merged = mergeUiStrings({ sandbox: { floodEqual: (kg) => `gleich ${kg}` } });
  assert.equal(merged.sandbox.floodEqual(120), 'gleich 120');
  assert.equal(merged.sandbox.floodGolden(40), UI_STRINGS.en.sandbox.floodGolden(40));
});

test('the Japanese and Korean stubs resolve fully to English', () => {
  for (const lang of Object.keys(PENDING_UI_LOCALES)) {
    const resolved = getUiStrings(lang);
    assert.deepEqual(Object.keys(flatten(resolved)).sort(), Object.keys(enKeys).sort());
    for (const [path, value] of Object.entries(flatten(resolved))) {
      assert.deepEqual(value, enKeys[path], `${lang}:${path} must equal the English string`);
    }
  }
});

test('an unknown locale resolves to English instead of blowing up', () => {
  const resolved = getUiStrings('xx');
  assert.equal(resolved.searchPlaceholder, UI_STRINGS.en.searchPlaceholder);
  assert.equal(resolved.subtitle, UI_STRINGS.en.subtitle);
});

test('Chinese keeps its own strings and is not layered over English', () => {
  assert.equal(getUiStrings('zh'), UI_STRINGS.zh);
  assert.equal(getUiStrings('zh').subtitle, UI_STRINGS.zh.subtitle);
  assert.notEqual(UI_STRINGS.zh.searchPlaceholder, UI_STRINGS.en.searchPlaceholder);
});

test('German formatters keep their placeholders', () => {
  const de = getUiStrings('de');
  assert.match(de.fleetCount(3, 12), /3 \/ 12/);
  assert.match(de.favBtn(4), /4/);
  assert.match(de.sandbox.floodLocked(260), /260/);
  assert.equal(typeof de.sandbox.floodDoorBlocked, 'function');
});
