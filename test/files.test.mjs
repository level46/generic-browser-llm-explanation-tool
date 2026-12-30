// Texts, offline copy, and that nothing talks to another server
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { DICT, EXAMPLES } from '../src/i18n.js'; import { STEPS } from '../src/steps.js'; import { MODERN } from '../src/modern.js';
const root = new URL('../', import.meta.url), read = (f) => readFileSync(new URL(f, root), 'utf8'), src = readdirSync(new URL('src/', root)), pages = ['index.html', 'explain.html'];

test('both languages have the same texts, and all that are used exist', () => {
  assert.deepEqual(Object.keys(DICT.en).sort(), Object.keys(DICT.de).sort()); assert.equal(EXAMPLES.en.length, EXAMPLES.de.length);
  const holes = (s) => (s.match(/\{\w+\}/g) || []).sort(); for (const k in DICT.en) assert.deepEqual(holes(DICT.en[k]), holes(DICT.de[k]), k);
  const used = [...pages.flatMap((f) => [...read(f).matchAll(/data-i18n(?:-aria)?="([^"]+)"/g)]), ...src.flatMap((f) => [...read('src/' + f).matchAll(/\b(?:t|rich)\('([\w.]+)'/g)])].map((m) => m[1]).filter((k) => !k.endsWith('.'));
  assert.ok(used.length > 60); for (const k of used) assert.ok(DICT.en[k], k);
  for (const s of STEPS) for (const k of ['s.' + s.id, s.id + '.say', s.id + '.where', s.id + '.big']) assert.ok(DICT.en[k], k);
  for (const k of Object.keys(MODERN)) { assert.ok(STEPS.some((s) => s.id === k), k); assert.ok(DICT.en[`modern.${k}.where`], k); }
});
test('the offline copy has every file of the app', () => {
  const sw = read('sw.js');
  for (const f of src) assert.ok(sw.includes(`'./src/${f}'`), f);
  for (const m of sw.matchAll(/'\.\/([\w./-]+\.\w+)'/g)) assert.ok(existsSync(new URL(m[1], root)), m[1]);
});
test('files the pages name are there', () => {
  for (const f of pages) for (const m of read(f).matchAll(/(?:src|href)="([^"#:]+)"/g)) assert.ok(existsSync(new URL(m[1], root)), `${f}: ${m[1]}`);
  for (const i of JSON.parse(read('manifest.webmanifest')).icons) assert.ok(existsSync(new URL(i.src, root)), i.src);
});
test('the app asks no other server for anything', () => {
  const names = ['http://www.w3.org/2000/svg', 'http://www.w3.org/1998/Math/MathML'];
  for (const f of [...pages, 'style.css', 'sw.js', ...src.map((f) => 'src/' + f)]) assert.deepEqual((read(f).match(/https?:\/\/[^\s"'`)]+/g) || []).filter((u) => !names.includes(u)), [], f);
});
test('the English is British', () => {
  const us = /\b(colors?|colored|favorites?|neighbors?|math|\w+aliz(?:e|es|ed|ing|ation)|centers?|behavior)\b/i;
  for (const [k, v] of Object.entries(DICT.en)) assert.doesNotMatch(v, us, k);
  for (const f of ['README.md', 'docs/manual.md']) assert.doesNotMatch(read(f), us, f);
  assert.doesNotMatch(read('index.html').replace(/<style>[\s\S]*?<\/style>/, '').replace(/<[^>]+>/g, ' '), us);
});
test('a new token is added to the text as it was sent, not to the text read back from the tokens', () => {
  const app = read('src/app.js'); assert.match(app, /send\(sent \+ tok\.decode\(\[s\.drawn\.id\]\)\)/); assert.match(app, /send\(sent \+ tok\.decode\(ids\.slice\(run\.ids\.length\)\), s\.step\)/);
});
