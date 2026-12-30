// The twelve steps. Each one returns its formula, what the letters mean, and the pictures of its numbers for the state of the app.
import { chances, dot, row, softmax, EPS } from './engine.js';
import { t, num, percent } from './i18n.js';
import { h, sub, sup, both, frac, root, total, words, formula, field, strip, products, bar, biggest, scale, show } from './dom.js';
import { compare, curve } from './modern.js';

const box = (title, ...kids) => h('section.box', null, title && h('h3', null, title), ...kids);
/** Within a sum: brackets round a negative number. */
const brace = (v) => (num(v, 3).startsWith('−') ? `(${num(v, 3)})` : num(v, 3));
const figure = (v) => num(v, v < 100 ? 2 : 0);
const line = (...xs) => h('p.line', null, ...xs);
const tag = (s) => h('span.tok', null, show(s));
/** Fills a text, with tokens as little tiles in it. */
const rich = (key, vars) => t(key, Object.fromEntries(Object.keys(vars).map((k) => [k, `\u0001${k}\u0001`]))).split('\u0001').map((s, i) => (i % 2 ? (typeof vars[s] === 'string' ? tag(vars[s]) : String(vars[s])) : s));

function tokens(a) {
  const { pieces, focus, name, run } = a, at = a.pieceOf[focus], p = pieces[at];
  return {
    formula: [formula(words('text'), '→', '(', sub('t', '0'), ',', sub('t', '1'), ',', '…', ')'), formula(sub('t', 'i'), '∈', 'V')], where: t('tokens.where', { n: num(a.model.vocab, 0) }),
    body: [box(null, h('div.pieces', null, run.ids.map((id, i) => h('button.piece' + (i === focus ? '.on' : ''), { type: 'button', 'data-key': 'p' + i, onclick: () => a.set({ focus: i }) }, h('b', null, name(i)), h('span', null, id))))),
      p ? box(t('tokens.steps', { t: show(p.piece) }), h('ol.merges', null, p.steps.map((s) => h('li', null, h('span.mparts', null, s.parts.map((x) => h('span.part' + (s.pair && x === s.pair[0] + s.pair[1] ? '.new' : ''), null, show(x)))), h('span.how', null, s.pair ? t('tokens.merge', { n: s.rank + 1 }) : t('tokens.letters'))))),
        p.ids.includes(2) && line(t('tokens.unknown'))) : box('<start>', line(t('tokens.start')))],
  };
}

function embed(a) {
  const { model, run, focus, name } = a, id = run.ids[focus], v = row(model.E, id), len = (x) => Math.sqrt(dot(x, x));
  const near = Array.from({ length: model.vocab }, (_, i) => ({ i, c: dot(v, row(model.E, i)) / len(v) / len(row(model.E, i)) })).filter((x) => x.i !== id && (x.i > 102 || x.i < 2 || id < 103)).sort((x, y) => y.c - x.c).slice(0, 6);
  return {
    vars: { d: model.d }, formula: [formula(sub('x', 'i'), '=', 'E', '[', sub('t', 'i'), ']'), formula(words('cos'), '(', 'a', ',', 'b', ')', '=', frac(['a', '·', 'b'], ['|', 'a', '|', '⋅', '|', 'b', '|']))], where: t('embed.where', { v: num(model.vocab, 0), d: model.d }),
    body: [box(rich('embed.row', { id, t: name(focus) }), strip('e', `E[${id}]`, v, { sel: a.dim, pick: a.pickDim }), scale(biggest(v))),
      box(rich('embed.near', { t: name(focus) }), h('table.rank', null, h('tbody', null, near.map((x) => h('tr', null, h('th', null, tag(a.vocab[x.i])), h('td', null, bar(x.c, num(x.c))))))), line(t('embed.nearSay')))],
  };
}

function position(a) {
  const { run, focus, name, dim } = a, x = row(run.token, focus), p = row(run.place, focus), s = row(run.start, focus), max = Math.max(biggest(x), biggest(p), biggest(s)), o = { sel: dim, pick: a.pickDim, max };
  return {
    formula: [formula(sub('x', 'i'), '=', 'E', '[', sub('t', 'i'), ']', '+', 'P', '[', 'i', ']')], where: t('position.where', { n: a.model.ctx }),
    body: [box(null, strip('a', t('position.token', { t: show(name(focus)) }), x, o), h('div.plus', null, '+'), strip('b', t('position.place', { i: focus }), p, o), h('div.plus', null, '='), strip('c', t('position.sum'), s, o), scale(max)),
      box(`${t('worked')}: ${t('dim', { j: dim + 1 })}`, line(`${num(x[dim], 3)} + ${brace(p[dim])} = `, h('strong', null, num(s[dim], 3))))],
  };
}

function norm(a) {
  const { L, focus, dim, model, layer } = a, x = row(L.x, focus), y = row(L.n1.out, focus), mu = L.n1.mean[focus], va = L.n1.variance[focus], g = model.blocks[layer].n1.gain.a[dim], b = model.blocks[layer].n1.shift.a[dim];
  return {
    vars: { d: model.d }, formula: [formula('x′', '=', 'γ', '⋅', frac(['x', '−', 'μ'], root([sup('σ', '2'), '+', 'ε'])), '+', 'β')], where: t('norm.where', { d: model.d }),
    body: [box(null, strip('a', t('norm.before'), x, { sel: dim, pick: a.pickDim }), scale(biggest(x)), strip('b', t('norm.after'), y, { sel: dim, pick: a.pickDim }), scale(biggest(y))),
      box(`${t('worked')}: ${t('dim', { j: dim + 1 })}`, h('dl.facts', null, ...[['μ', mu], ['σ²', va], ['γ', g], ['β', b]].map(([k, v]) => h('div', null, h('dt', null, k), h('dd', null, num(v, 3))))),
        line(`(${num(x[dim], 3)} − ${brace(mu)}) / √${num(va + EPS, 3)} = ${num((x[dim] - mu) / Math.sqrt(va + EPS), 3)}`), line(`${num(g, 3)} × ${brace((x[dim] - mu) / Math.sqrt(va + EPS))} + ${brace(b)} = `, h('strong', null, num(y[dim], 3))))],
  };
}

function qkv(a) {
  const { L, focus, model, layer, head, part, c, name, set } = a, dk = model.dk, W = model.blocks[layer][part], x = row(L.n1.out, focus), out = row(L.heads[head][part], focus), at = head * dk;
  const M = { q: 'W_Q', k: 'W_K', v: 'W_V' }[part], rows = Array.from({ length: dk }, (_, i) => row(W, at + i)), max = biggest(rows.flatMap((r) => [...r]));
  return {
    vars: { k: dk }, formula: [formula('q', '=', sub('W', 'Q'), 'x′'), formula('k', '=', sub('W', 'K'), 'x′'), formula('v', '=', sub('W', 'V'), 'x′')], where: t('qkv.where', { d: model.d, k: dk }),
    body: [box(null, h('div.seg', { role: 'group' }, ['q', 'k', 'v'].map((p) => h('button' + (p === part ? '.on' : ''), { type: 'button', 'data-key': 'part' + p, 'aria-pressed': String(p === part), onclick: () => set({ part: p }) }, t('qkv.' + p)))),
      strip('x', t('qkv.in', { t: show(name(focus)) }), x),
      h('div.sname', null, h('b', null, t('qkv.matrix', { m: M, k: dk, d: model.d }))), field({ id: 'w', cls: 'matrix', label: M, rows: dk, cols: model.d, value: (i, j) => rows[i][j], max, tip: (i, j) => `${M}[${i + 1}, ${j + 1}] = ${num(rows[i][j], 3)}`, sel: [c, a.dim], rowNames: rows.map((_, i) => String(i + 1)), pick: (i, j) => set({ c: i, dim: j }) }),
      strip('o', t('qkv.out', { m: t('qkv.' + part), t: show(name(focus)) }), out, { sel: c, pick: (j) => set({ c: j }) }), line(t('qkv.pick')), scale(max)),
    box(`${t('worked')}: ${t('qkv.' + part)}, ${t('dim', { j: c + 1 })}`, products(rows[c], x, [M, 'x′'], 6))],
  };
}

/** The square of who looks at whom, for scores and for weights. */
function square(a, m, id, label, text, tip, max) {
  const T = m.r, names = a.names.map(show);
  return h('div.scroll', null, field({ id, label, cls: 'square' + (T <= 12 ? '.big' : ''), rows: T, cols: T, value: (i, j) => m.a[i * T + j], max, text: T <= 12 ? (i, j) => text(m.a[i * T + j]) : null, off: (i, j) => j > i,
    tip: (i, j) => `${names[i]} → ${names[j]}: ${j > i ? '−∞' : tip(m.a[i * T + j])}`, sel: [a.focus, a.other], rowNames: names, colNames: names, pick: (i, j) => a.set({ focus: i, other: j }) }));
}

function scores(a) {
  const { L, head, focus, other, name, model } = a, H = L.heads[head], dk = model.dk, s = H.scaled.a[focus * H.scaled.c + other], raw = H.raw.a[focus * H.raw.c + other], max = biggest(H.scaled.a.filter((_, i) => i % H.raw.c <= Math.floor(i / H.raw.c)));
  return {
    vars: { k: dk }, formula: [formula(sub('s', ['i', 'j']), '=', frac([sub('q', 'i'), '·', sub('k', 'j')], root(sub('d', 'k')))), formula(sub('s', ['i', 'j']), '=', '−', '∞', words('\u2003 j > i'))], where: t('scores.where'),
    body: [box(t('scores.grid', { h: head + 1 }), square(a, H.scaled, 's', t('scores.grid', { h: head + 1 }), (v) => num(v, 1), (v) => num(v, 3), max), scale(max)),
      box(rich('scores.calc', { a: name(focus), b: name(other) }), other > focus ? line(rich('scores.masked', { a: name(focus), b: name(other) })) : [products(row(H.q, focus), row(H.k, other), ['q', 'k']), line(`${num(raw)} ${t('scores.divide', { k: dk, r: num(Math.sqrt(dk)) })} = `, h('strong', null, num(s)))])],
  };
}

/** Which head looks back most clearly from the chosen token: a shortcut to where it gets interesting. */
function clearest(a) {
  let best = null;
  a.run.layers.forEach((L, l) => L.heads.forEach((H, hd) => { const w = row(H.weights, a.focus); for (let j = 1; j < a.focus; j++) if (!best || w[j] > best.v) best = { v: w[j], l, hd, j }; }));
  return best && h('button.btn.find', { type: 'button', 'data-key': 'find', onclick: () => a.set({ layer: best.l, head: best.hd, other: best.j }) }, h('span', null, rich('weights.find', { t: a.name(a.focus), l: best.l + 1, h: best.hd + 1 })));
}

function weights(a) {
  const { L, head, focus, name, names } = a, H = L.heads[head], T = names.length, s = row(H.scaled, focus).subarray(0, focus + 1), w = row(H.weights, focus);
  return {
    formula: [formula(sub('α', ['i', 'j']), '=', frac(sup('e', sub('s', ['i', 'j'])), [total(['m', '≤', 'i']), sup('e', sub('s', ['i', 'm']))]))], where: t('weights.where'),
    body: [box(t('weights.grid', { h: head + 1 }), square(a, H.weights, 'w', t('weights.grid', { h: head + 1 }), (v) => num(v * 100, 0), percent, 1), h('div.scale.share', null, h('span', null, t('none')), h('i'), h('span', null, t('full'))), clearest(a)),
      box(rich('weights.row', { t: name(focus) }), h('table.list', null, h('thead', null, h('tr', null, h('th', null, t('token')), h('th', null, t('weights.score')), h('th', null, t('weights.exp')), h('th', null, t('weights.share')))),
        h('tbody', null, Array.from(s, (v, j) => h('tr' + (j === a.other ? '.on' : ''), null, h('th', null, tag(name(j))), h('td', null, num(v)), h('td', null, figure(Math.exp(v))), h('td', null, bar(w[j], percent(w[j])))))),
        h('tfoot', null, h('tr', null, h('th', null, t('sum')), h('td'), h('td', null, figure(s.reduce((x, v) => x + Math.exp(v), 0))), h('td', null, percent(1))))))],
  };
}

function mix(a) {
  const { L, head, focus, name, c, dim, model } = a, H = L.heads[head], w = row(H.weights, focus), z = row(H.z, focus), x = row(L.x, focus), g = row(L.attention, focus), m = row(L.mid, focus), max = Math.max(biggest(x), biggest(g), biggest(m)), o = { sel: dim, pick: a.pickDim, max };
  return {
    vars: { n: model.heads }, formula: [formula(sub('z', 'i'), '=', total(['j', '≤', 'i']), sub('α', ['i', 'j']), sub('v', 'j')), formula(sub('x', 'i'), '←', sub('x', 'i'), '+', sub('W', 'O'), '[', ...Array.from({ length: model.heads }, (_, i) => both('z', 'i', ['(', String(i + 1), ')'])), ']')], where: t('mix.where'),
    body: [box(rich('mix.collect', { h: head + 1, t: name(focus) }), strip('z', t('mix.head', { h: head + 1 }), z, { sel: c, pick: (j) => a.set({ c: j }) }),
      h('table.list', null, h('thead', null, h('tr', null, h('th', null, t('token')), h('th', null, t('mix.share')), h('th', null, `v, ${t('dim', { j: c + 1 })}`), h('th', null, t('mix.product')))),
        h('tbody', null, Array.from({ length: focus + 1 }, (_, j) => h('tr', null, h('th', null, tag(name(j))), h('td', null, percent(w[j])), h('td', null, num(H.v.a[j * model.dk + c])), h('td', null, num(w[j] * H.v.a[j * model.dk + c]))))),
        h('tfoot', null, h('tr', null, h('th', null, t('sum')), h('td'), h('td'), h('td', null, num(z[c])))))),
    box(null, strip('x', t('mix.had', { t: show(name(focus)) }), x, o), h('div.plus', null, '+'), strip('g', t('mix.got'), g, o), h('div.plus', null, '='), strip('m', t('mix.now'), m, o), scale(max), line(`${num(x[dim], 3)} + ${brace(g[dim])} = `, h('strong', null, num(m[dim], 3))))],
  };
}

function mlp(a) {
  const { L, focus, name, dim, neuron, model, layer } = a, up = row(L.up, focus), act = row(L.act, focus), x = row(L.mid, focus), g = row(L.mlp, focus), y = row(L.out, focus), max = Math.max(biggest(x), biggest(g), biggest(y)), o = { sel: dim, pick: a.pickDim, max }, top = biggest(act);
  return {
    vars: { d: model.d, f: model.ff }, formula: [formula('x', '←', 'x', '+', sub('W', '2'), words('GELU'), '(', sub('W', '1'), 'x″', '+', sub('b', '1'), ')', '+', sub('b', '2'))], where: t('mlp.where'),
    body: [box(t('mlp.neurons', { f: model.ff }), field({ id: 'n', cls: 'neurons', label: t('mlp.neurons', { f: model.ff }), rows: 8, cols: 16, value: (i, j) => act[i * 16 + j], max: top, tip: (i, j) => `${t('mlp.curve', { n: i * 16 + j + 1 })}: ${num(act[i * 16 + j], 3)}`, sel: [neuron >> 4, neuron & 15], pick: (i, j) => a.set({ neuron: i * 16 + j }) }), scale(top),
      h('div.neuron', null, curve(up[neuron]), h('div', null, h('h3', null, t('mlp.curve', { n: neuron + 1 })), line(`${t('mlp.in')}: ${num(up[neuron], 3)}`), line(`${t('mlp.out')}: `, h('strong', null, num(act[neuron], 3)))))),
    box(null, strip('x', t('mlp.had', { t: show(name(focus)) }), x, o), h('div.plus', null, '+'), strip('g', t('mlp.got'), g, o), h('div.plus', null, '='), strip('y', t('mlp.now', { l: layer + 1 }), y, o), scale(max))],
  };
}

function layers(a) {
  const { model, run, focus, name, layer } = a;
  const states = [run.start, ...run.layers.map((l) => l.out)].map((s) => { const p = model.peek(s, focus); return p.map((v, i) => ({ v, i })).sort((x, y) => y.v - x.v).slice(0, 3); });
  return {
    formula: [formula(sup('x', ['(', 'l', '+', '1', ')']), '=', sup('x', ['(', 'l', ')']), '+', sup(words('Attention'), ['(', 'l', ')']), '+', sup(words('MLP'), ['(', 'l', ')']))], where: t('layers.where'),
    body: [box(rich('layers.guess', { t: name(focus) }), h('ol.lens', null, states.map((s, l) => h('li', null, h('b', null, l ? t('layers.n', { l }) : t('layers.0')), h('div', null, s.map((x) => h('div.guess', null, tag(a.vocab[x.i]), bar(x.v, percent(x.v))))))))),
      box(t('layers.pick'), h('div.seg', { role: 'group' }, run.layers.map((_, l) => h('button' + (l === layer ? '.on' : ''), { type: 'button', 'data-key': 'go' + l, onclick: () => a.go('norm', { layer: l }) }, `${t('layer')} ${l + 1}`)))), compare(a)],
  };
}

function logits(a) {
  const { model, run, focus, name } = a, l = row(run.logits, focus), v = row(run.end.out, focus), order = Array.from(l, (_, i) => i).sort((x, y) => l[y] - l[x]).slice(0, 10), cand = order.includes(a.cand) ? a.cand : order[0], low = Math.min(0, l[order[9]]), high = Math.max(l[order[0]], low + 1);
  return {
    formula: [formula(sub('l', 'v'), '=', 'h', '·', sub('E', 'v'))], where: t('logits.where', { n: num(model.vocab, 0) }),
    body: [box(rich('logits.top', { t: name(focus) }), h('div.cands', null, order.map((i) => h('button.cand' + (i === cand ? '.on' : ''), { type: 'button', 'data-key': 'c' + i, 'aria-pressed': String(i === cand), onclick: () => a.set({ cand: i }) }, tag(a.vocab[i]), bar((l[i] - low) / (high - low), num(l[i])))))),
      box(rich('logits.calc', { t: a.vocab[cand] }), products(v, row(model.E, cand), ['h', 'E'], 8))],
  };
}

/** The largest top k to set; the notch after it means all. More would show nothing new: the table has ten rows. */
export const MOST_K = 10;
/** Tokens below this share are one piece of the bar together: alone they would be too thin to see. */
const THIN = .01;

function sample(a) {
  const { run, vocab, set, temp, k, p, drawn, names } = a, last = run.ids.length - 1, l = row(run.logits, last), r = chances(l, { temperature: temp, k, p }), list = r.order.slice(0, 10), kept = r.order.filter((i) => r.keep.has(i)), plain = softmax(l), sure = plain[r.order[0]] > .95, full = run.ids.length >= a.model.ctx;
  const slide = (key, label, value, min, max, step, text) => h('label.field-in', null, h('span', null, label, h('b', null, text)), h('input', { type: 'range', min, max, step, value, 'data-key': key, 'aria-valuetext': text, oninput: (e) => set({ [key]: +e.target.value, drawn: null }) }));
  let at = 0; // every piece stands exactly where its share of the random numbers begins
  const maxK = MOST_K + 1, pieces = kept.filter((i, n) => !n || r.final[i] >= THIN), others = kept.length - pieces.length, tail = kept.slice(pieces.length).reduce((sum, i) => sum + r.final[i], 0), wheel = h('div.wheel', { role: 'img', 'aria-label': kept.slice(0, 5).map((i) => `${show(vocab[i])} ${percent(r.final[i])}`).join(', ') }, pieces.map((i) => h('span' + (drawn?.id === i ? '.on' : ''), { style: `left:${((at += r.final[i]) - r.final[i]) * 100}%;width:${r.final[i] * 100}%`, 'data-tip': `${show(vocab[i])}: ${percent(r.final[i])}` }, r.final[i] > .07 ? show(vocab[i]) : '')),
    others > 0 && h('span.rest' + (drawn && !pieces.includes(drawn.id) ? '.on' : ''), { style: `left:${at * 100}%;width:${tail * 100}%`, 'data-tip': `${t('sample.others', { n: others })}: ${percent(tail)}` }, tail > .25 ? t('sample.others', { n: others }) : tail > .12 ? `+${others}` : ''), drawn && h('i', { style: `left:${drawn.luck * 100}%` }));
  return {
    formula: [formula(sub('p', 'v'), '=', frac(sup('e', [sub('l', 'v'), '/', 'T']), [total('w'), sup('e', [sub('l', 'w'), '/', 'T'])]))], where: t('sample.where'), last: true,
    body: [box(null, sure && !full && h('div.hint', null, line(rich('sample.sure', { t: vocab[r.order[0]], p: { toString: () => percent(plain[r.order[0]]) } })), h('button.chip', { type: 'button', 'data-key': 'open', onclick: a.tryOpen }, t('sample.try', { x: a.open }))),
      h('div.sliders', null, slide('temp', t('sample.temp'), temp, .1, 2, .1, num(temp, 1)), slide('k', t('sample.k'), k || maxK, 1, maxK, 1, k && k < maxK ? String(k) : t('sample.all')), slide('p', t('sample.p'), p, .1, 1, .05, num(p * 100, 0) + ' %')),
      wheel, drawn ? h('p.line.drawn', { role: 'status' }, rich('sample.drawn', { r: { toString: () => num(drawn.luck, 3) }, t: vocab[drawn.id] })) : line(t('sample.wheel')),
      full ? line(t('sample.full')) : drawn?.id === 1 ? line(t('sample.end')) : null,
      h('div.actions', null, h('button.btn' + (drawn ? '' : '.primary'), { type: 'button', 'data-key': 'draw', disabled: full, onclick: a.draw }, t(drawn ? 'sample.again' : 'sample.draw')), drawn && drawn.id > 2 && !full && h('button.btn.primary', { type: 'button', 'data-key': 'add', onclick: a.append }, t('sample.add')), h('button.btn', { type: 'button', 'data-key': 'fin', disabled: full, onclick: a.finish }, t('sample.finish')))),
    box(rich('sample.table', { t: names[last] }), h('table.list.odds', null, h('thead', null, h('tr', null, h('th', null, t('token')), h('th', null, t('sample.logit')), h('th', null, t('sample.before')), h('th', null, t('sample.now', { x: num(temp, 1) })), h('th', null, t('sample.after')))),
      h('tbody', null, list.map((i) => h('tr' + (r.keep.has(i) ? '' : '.cut') + (drawn?.id === i ? '.on' : ''), null, h('th', null, tag(vocab[i])), h('td', null, num(l[i])), h('td', null, percent(plain[i])), h('td', null, percent(r.all[i])), h('td', null, bar(r.final[i], r.keep.has(i) ? percent(r.final[i]) : '–')))))))],
  };
}

/** In order. `layer` and `head`: which of the two choices the step offers; `duo`: its two boxes stand side by side. */
export const STEPS = [
  { id: 'tokens', make: tokens }, { id: 'embed', make: embed }, { id: 'position', make: position },
  { id: 'norm', make: norm, layer: true }, { id: 'qkv', make: qkv, layer: true, head: true }, { id: 'scores', make: scores, duo: true, layer: true, head: true }, { id: 'weights', make: weights, duo: true, layer: true, head: true }, { id: 'mix', make: mix, layer: true, head: true }, { id: 'mlp', make: mlp, layer: true },
  { id: 'layers', make: layers }, { id: 'logits', make: logits }, { id: 'sample', make: sample },
];
