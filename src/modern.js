// What large models do differently today, calculated with the numbers of this small one. It was not trained that way: these boxes show the maths, not a better answer.
import { gelu, dot, rms, rotate, row, swish, turn, EPS } from './engine.js';
import { t, num } from './i18n.js';
import { h, sub, sup, frac, root, words, formula, strip, biggest, scale, show, svg } from './dom.js';

const line = (...xs) => h('p.line', null, ...xs);
const strong = (v, digits = 3) => h('strong', null, num(v, digits));
const brace = (v) => (num(v, 3).startsWith('−') ? `(${num(v, 3)})` : num(v, 3));

/** One pair of numbers as an arrow: pale before the turn, yellow after it. */
function dial(x, y, angle, max) {
  const at = (r) => [50 + (x * Math.cos(r) - y * Math.sin(r)) / max * 40, 50 - (x * Math.sin(r) + y * Math.cos(r)) / max * 40], arrow = (r, cls) => { const [X, Y] = at(r); return svg('g', { class: cls }, svg('path', { d: `M50 50L${X.toFixed(1)} ${Y.toFixed(1)}` }), svg('circle', { cx: X.toFixed(1), cy: Y.toFixed(1), r: 4 })); };
  return svg('svg', { viewBox: '0 0 100 100', class: 'dial', 'aria-hidden': 'true' }, svg('circle', { cx: 50, cy: 50, r: 44, class: 'axis' }), arrow(0, 'was'), arrow(angle, 'is'));
}

/** RoPE: the place turns query and key instead of being added. */
function position(a) {
  const H = a.run.layers[0].heads[0], i = a.focus, j = Math.max(0, i - 1), q = row(H.q, i), k = row(H.k, j), dk = a.model.dk, score = (p, r) => dot(rotate(q, p), rotate(k, r));
  const max = Math.max(...Array.from({ length: dk / 2 }, (_, m) => Math.hypot(q[2 * m], q[2 * m + 1])));
  return {
    formula: [formula(sub('q′', 'm'), '=', sub('R', 'm'), '(', 'i', '⋅', sub('θ', 'm'), ')', sub('q', 'm')), formula(sub('θ', 'm'), '=', sup('10000', ['−', '2', 'm', '/', sub('d', 'k')]))], where: t('modern.position.where', { k: dk, p: dk / 2 }),
    body: [h('h3', null, t('modern.position.turn', { t: show(a.name(i)), i })), h('div.dials', null, Array.from({ length: dk / 2 }, (_, m) => h('div', null, dial(q[2 * m], q[2 * m + 1], turn(i, m, dk), max), h('b', null, t('modern.position.pair', { m: m + 1 })), h('span', null, `${i} × ${num(turn(1, m, dk) * 180 / Math.PI, m < 2 ? 1 : 3)}°`)))),
      h('h3', null, t('modern.position.why')), h('table.list.plain', null, h('tbody', null, [[i, j], [i + 10, j + 10], [i + 10, j]].map(([p, r]) => h('tr', null, h('th', null, t('modern.position.at', { i: p, j: r })), h('td', null, strong(score(p, r))))))), line(t('modern.position.same'))],
  };
}

/** RMSNorm: only the size is taken out, not the mean. */
function norm(a) {
  const { L, focus, dim, model } = a, x = row(L.x, focus), size = rms(x), mu = L.n1.mean[focus], spread = Math.sqrt(L.n1.variance[focus] + EPS), was = x.map((v) => (v - mu) / spread), is = x.map((v) => v / size), o = { sel: dim, pick: a.pickDim, max: Math.max(biggest(was), biggest(is)) };
  return {
    formula: [formula('x′', '=', 'γ', '⋅', frac('x', root([frac('1', 'd'), sub('∑', 'j'), sup(sub('x', 'j'), '2'), '+', 'ε'])))], where: t('modern.norm.where'),
    body: [strip('mw', t('modern.norm.was'), was, o), strip('mi', t('modern.norm.is'), is, o), scale(o.max), line(`${t('modern.norm.size')} = `, strong(size)), line(`${num(x[dim], 3)} / ${num(size, 3)} = `, strong(is[dim])), line(t('modern.norm.say', { d: model.d, m: num(mu, 3) }))],
  };
}

/** Grouped-query attention: several heads ask the same keys. */
function qkv(a) {
  const { model, kv, set } = a, { heads, dk, d, layers, ctx } = model, per = heads / kv, sets = (n) => 2 * n * dk;
  return {
    formula: [formula(sup(sub('s', ['i', 'j']), ['(', 'h', ')']), '=', frac([sup(sub('q', 'i'), ['(', 'h', ')']), '·', sup(sub('k', 'j'), ['(', 'g', ')'])], root(sub('d', 'k'))))], where: t('modern.qkv.where'),
    body: [h('div.seg', { role: 'group', 'aria-label': t('modern.qkv.sets') }, [heads, heads / 2, 1].map((n) => h('button' + (n === kv ? '.on' : ''), { type: 'button', 'data-key': 'kv' + n, 'aria-pressed': String(n === kv), onclick: () => set({ kv: n }) }, t(n === 1 ? 'modern.qkv.one' : 'modern.qkv.many', { n })))),
      h('div.groups', { style: `--n:${kv}` }, Array.from({ length: kv }, (_, g) => h('div.group', null, h('div.asks', null, Array.from({ length: per }, (__, x) => h('span', null, `q ${g * per + x + 1}`))), h('div.has', null, `k ${g + 1}  v ${g + 1}`)))),
      h('table.list.plain', null, h('tbody', null, [['modern.qkv.learned', sets(kv) * d], ['modern.qkv.kept', sets(kv) * layers], ['modern.qkv.full', sets(kv) * layers * ctx]].map(([key, v]) => h('tr', null, h('th', null, t(key, { n: ctx })), h('td', null, strong(v, 0)))))), line(t(kv === heads ? 'modern.qkv.own' : 'modern.qkv.shared', { p: num(100 * kv / heads, 0) }))],
  };
}

export function curve(x, f = gelu, other = null) {
  const W = 260, H = 130, lim = Math.max(3, Math.abs(x) * 1.15), X = (v) => (v + lim) / (2 * lim) * W, Y = (v) => H - 14 - Math.max(-.3, v) / lim * (H - 26);
  const path = (g, cls) => svg('path', { d: 'M' + Array.from({ length: 81 }, (_, i) => { const v = -lim + i / 40 * lim; return `${X(v).toFixed(1)} ${Y(g(v)).toFixed(1)}`; }).join('L'), class: cls });
  return svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'curve', 'aria-hidden': 'true' }, svg('path', { d: `M0 ${Y(0)}H${W}M${X(0)} 0V${H}`, class: 'axis' }), other && path(other, 'bend pale'), path(f, 'bend'), svg('circle', { cx: X(x), cy: Y(f(x)), r: 6, class: 'here' }));
}

/** The bend times the gate. The scale stays the same, so the line really gets steeper, flat or turned over. */
function gated(x, gate) {
  const W = 260, H = 130, lim = Math.max(3, Math.abs(x) * 1.15), top = 2 * lim, X = (v) => (v + lim) / (2 * lim) * W, Y = (v) => H / 2 - v / top * (H / 2 - 8);
  const path = (g, cls) => svg('path', { d: 'M' + Array.from({ length: 81 }, (_, i) => { const v = -lim + i / 40 * lim; return `${X(v).toFixed(1)} ${Y(g(v)).toFixed(1)}`; }).join('L'), class: cls });
  return svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'curve', 'aria-hidden': 'true' }, svg('path', { d: `M0 ${Y(0)}H${W}M${X(0)} 0V${H}`, class: 'axis' }), path(swish, 'bend pale'), path((v) => swish(v) * gate, 'bend'), svg('circle', { cx: X(x), cy: Y(swish(x) * gate), r: 6, class: 'here' }));
}

/** SwiGLU: a second number decides how much of a neuron gets through. */
function mlp(a) {
  const { L, focus, neuron, gate, set } = a, x = row(L.up, focus)[neuron], y = swish(x);
  return {
    formula: [formula('x', '←', 'x', '+', sub('W', '2'), '(', words('Swish'), '(', sub('W', '1'), 'x″', ')', '⊙', sub('W', '3'), 'x″', ')'), formula(words('Swish'), '(', 'x', ')', '=', frac('x', ['1', '+', sup('e', ['−', 'x'])]))], where: t('modern.mlp.where'),
    body: [h('div.neuron', null, curve(x, swish, gelu), h('div', null, h('h3', null, t('mlp.curve', { n: neuron + 1 })), line(`Swish(${num(x, 3)}) = `, strong(y)), line(t('modern.mlp.pale')))),
      h('label.field-in.gate', null, h('span', null, t('modern.mlp.gate'), h('b', null, num(gate, 1))), h('input', { type: 'range', min: -2, max: 2, step: .1, value: gate, 'data-key': 'gate', 'aria-valuetext': num(gate, 1), oninput: (e) => set({ gate: +e.target.value }) })),
      h('div.neuron', null, gated(x, gate), h('div', null, line(`${num(y, 3)} × ${brace(gate)} = `, strong(y * gate)), line(t('modern.mlp.through')))), line(t('modern.mlp.say'))],
  };
}

/** This model and the large ones, line by line. The number is the step where it belongs. */
export function compare(a) {
  const m = a.model, rows = [['vocab', 'tokens', num(m.vocab, 0)], ['ctx', 'tokens', t('compare.tokens', { n: m.ctx })], ['d', 'embed', num(m.d, 0)], ['position', 'position'], ['norm', 'norm'], ['heads', 'qkv', t('compare.heads.here', { n: m.heads })], ['mlp', 'mlp', t('compare.mlp.here', { n: m.ff })], ['layers', 'layers', num(m.layers, 0)], ['size', 'layers', num(m.size, 0)]];
  return h('section.box', null, h('h3', null, t('compare')), h('table.compare', null, h('thead', null, h('tr', null, h('th'), h('th', null, t('compare.here')), h('th', null, t('compare.large')))),
    h('tbody', null, rows.map(([key, step, here]) => h('tr', null, h('th', null, step === 'layers' ? t(`compare.${key}`) : h('button', { type: 'button', 'data-key': 'cmp' + key, onclick: () => a.go(step) }, t(`compare.${key}`))), h('td', null, here ?? t(`compare.${key}.here`)), h('td', null, t(`compare.${key}.large`)))))),
  line(t('compare.same')), line(t('compare.after')));
}

export const MODERN = { position, norm, qkv, mlp };
