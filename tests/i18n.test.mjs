import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { detectLanguage, fill, LANGUAGES } from '../src/i18n.js';
import { CONTROLS, EXCEPTION, RESPONSE, ROLES, STAGES } from '../src/scenario.js';

const load = (code) => JSON.parse(readFileSync(new URL(`../src/locales/${code}.json`, import.meta.url), 'utf8'));
const en = load('en');
const holes = (text) => [...text.matchAll(/\{\w+\}/g)].map((m) => m[0]).sort();

for (const { code } of LANGUAGES) {
  test(`${code} has the same keys and placeholders as English`, () => {
    const texts = load(code);
    assert.deepEqual(Object.keys(texts).sort(), Object.keys(en).sort());
    for (const key of Object.keys(en)) {
      assert.ok(texts[key].trim(), key);
      assert.deepEqual(holes(texts[key]), holes(en[key]), key);
    }
  });
}

test('every item in the scenario has a text', () => {
  const keys = [
    ...Object.keys(CONTROLS).flatMap((id) => [`control.${id}`, `control.${id}.text`]),
    ...Object.keys(ROLES).flatMap((id) => [`role.${id}`, `role.${id}.text`]),
    ...STAGES.flatMap(({ id }) => ['', '.when', '.text', '.landed', '.blocked'].map((s) => `stage.${id}${s}`)),
    ...Object.keys(EXCEPTION).flatMap((id) => [`decision.exception.${id}`, `decision.exception.${id}.text`]),
    ...Object.keys(RESPONSE).flatMap((id) => [`decision.response.${id}`, `decision.response.${id}.text`]),
  ];
  for (const key of keys) assert.ok(en[key], key);
});

test('texts used in the code exist', () => {
  const code = ['main.js', 'views.js'].map((f) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8')).join('\n');
  for (const [, key] of code.matchAll(/\b[te]\('([\w.]+)'/g)) assert.ok(en[key], key);
});

test('the language follows the saved choice, then the browser, then English', () => {
  assert.equal(detectLanguage('es', ['pt-BR']), 'es');
  assert.equal(detectLanguage(null, ['fr-FR', 'pt-PT']), 'pt-BR');
  assert.equal(detectLanguage('xx', ['fr']), 'en');
});

test('placeholders are filled in', () => assert.equal(fill('{a} of {b}', { a: 0, b: 2 }), '0 of 2'));
