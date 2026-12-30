// The engine against PyTorch, and its rules
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { Model, chances, dot, pick, rms, rotate, row, softmax, swish } from '../src/engine.js'; import { Tokenizer } from '../src/tokenizer.js';
const read = (f) => readFileSync(new URL('../' + f, import.meta.url)), info = JSON.parse(read('model/model.json')), bin = read('model/weights.bin');
const model = new Model(info, new Float32Array(bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.length))), tok = new Tokenizer(info.vocab, info.merges);
const say = (text, n = 1) => { let ids = tok.encode(text); const at = ids.length; while (n--) { const l = row(model.run(ids).logits, ids.length - 1); ids = [...ids, l.indexOf(Math.max(...l))]; } return tok.decode(ids.slice(at)); };

test('same tokens and same numbers as in PyTorch', () => {
  for (const r of JSON.parse(read('test/reference.json'))) {
    const ids = tok.encode(r.text); assert.deepEqual(ids, r.ids, r.text);
    row(model.run(ids).logits, ids.length - 1).forEach((v, i) => assert.ok(Math.abs(v - r.logits[i]) < 2e-3, `${r.text} ${i}: ${v} ${r.logits[i]}`));
  }
});
test('it knows its small world', () => {
  assert.equal(say('The capital of France is'), ' Paris'); assert.equal(say('Die Hauptstadt von Deutschland ist'), ' Berlin');
  assert.equal(say('Anna has a dog. Tom has a cat. Tom looks for the'), ' cat'); assert.equal(say('Anna has a dog. Tom has a cat. Anna looks for the'), ' dog');
  assert.equal(say('Two plus three is'), ' five'); assert.equal(say('Anna has a dog. Tom has a cat. Tom gets the', 3), ' cat.'); assert.match(say('The opposite of big is', 4), /^ small/);
});
test('attention looks only back and its weights add up to 1', () => {
  const T = 9, t = model.run(tok.encode('Anna has a dog. Tom has a cat.').slice(0, T));
  for (const l of t.layers) for (const h of l.heads) for (let i = 0; i < T; i++) { const w = row(h.weights, i); assert.ok(Math.abs(w.reduce((a, b) => a + b) - 1) < 1e-9); assert.ok(w.subarray(i + 1).every((x) => x === 0)); }
  const s = model.run(t.ids.slice(0, 5)); row(s.logits, 4).forEach((v, i) => assert.ok(Math.abs(v - row(t.logits, 4)[i]) < 1e-9)); // later tokens change nothing before them
});
test('softmax, temperature, top k and top p', () => {
  assert.deepEqual(softmax([0, 0]), [.5, .5]); assert.ok(softmax([1000, 0]).every(Number.isFinite));
  const l = [3, 2, 1, 0]; assert.equal(chances(l, { k: 2 }).keep.size, 2); assert.equal(chances(l, { p: .5 }).keep.size, 1); assert.equal(chances(l, { p: .7 }).keep.size, 2);
  assert.ok(chances(l, { temperature: .5 }).final[0] > chances(l).final[0]); assert.ok(Math.abs(chances(l, { k: 3, p: .9 }).final.reduce((a, b) => a + b) - 1) < 1e-9);
  assert.equal(pick(chances(l), 0), 0); assert.equal(pick(chances(l), .9999999), 3); assert.equal(pick(chances(l, { k: 1 }), .99), 0);
});
test('any text can be cut into tokens and put together again', () => {
  for (const t of ['Straße, 12 + 3 = 15!', 'a  b\tc', 'snake_case', 'İx']) assert.equal(tok.pieces(t).map((p) => p.piece).join(''), t);
  assert.equal(tok.decode(tok.encode('Die Katze schläft.')), 'Die Katze schläft.'); assert.ok(tok.encode('日本 🙂').includes(2));
  for (const p of tok.pieces('Hauptstadt')) assert.equal(p.steps.at(-1).parts.join(''), 'Hauptstadt');
});
test('the modern parts: RMSNorm, Swish and RoPE', () => {
  assert.ok(Math.abs(rms([3, -3, 3, -3]) - 3) < 1e-5); assert.equal(swish(0), 0); assert.ok(Math.abs(swish(1) - .7310586) < 1e-6);
  const H = model.run(tok.encode('Anna has a dog.')).layers[0].heads[0], q = row(H.q, 4), k = row(H.k, 2), s = (i, j) => dot(rotate(q, i), rotate(k, j));
  assert.deepEqual([...rotate(q, 0)], [...q]); assert.ok(Math.abs(dot(rotate(q, 7), rotate(q, 7)) - dot(q, q)) < 1e-9); // turning keeps the length
  assert.ok(Math.abs(s(4, 2) - s(14, 12)) < 1e-9); assert.ok(Math.abs(s(4, 2) - s(14, 2)) > 1e-3); assert.ok(Math.abs(rotate([1, 0], Math.PI / 2)[1] - 1) < 1e-9);
});
test('without top k and top p nothing is cut, not even at a low temperature', () => {
  for (const text of ['The capital of France is', 'The cat']) for (const temperature of [.1, 1, 2]) {
    const l = row(model.run(tok.encode(text)).logits, tok.encode(text).length - 1); assert.equal(chances(l, { temperature }).keep.size, model.vocab);
    assert.ok(Math.abs(chances(l, { temperature }).final.reduce((a, b) => a + b) - 1) < 1e-9); assert.equal(chances(l, { temperature, k: 10 }).keep.size, 10);
  }
});
