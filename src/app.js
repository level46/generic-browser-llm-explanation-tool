// The page: prompt, tokens, the way at the side, and the step in the middle. What is chosen lives in `s`; every change draws the step again.
import { Model, chances, pick, row, softmax } from './engine.js';
import { Tokenizer } from './tokenizer.js';
import { EXAMPLES, applyStatic, getLang, num, percent, setLang, t } from './i18n.js';
import { MOST_K, STEPS } from './steps.js';
import { MODERN } from './modern.js';
import { h, show } from './dom.js';

const $ = (id) => document.getElementById(id);
const kept = (k, v) => { try { if (v === undefined) return localStorage.getItem('gblx:' + k); localStorage.setItem('gblx:' + k, v); } catch { /* ignore */ } return null; };
let model, tok, run = null, sent = '', names = [], pieces = [], pieceOf = [];
const s = { step: 0, layer: 0, head: 0, focus: 0, other: 0, dim: 0, c: 0, part: 'q', neuron: 0, cand: -1, kv: 2, gate: .5, temp: 1, k: 0, p: 1, drawn: null };

/** Reads the prompt and starts at its last token, the one the answer comes from. */
function send(text, step = 0) {
  text = text.trimEnd();
  const ids = tok.encode(text);
  $('problem').hidden = ids.length <= model.ctx;
  $('prompt').toggleAttribute('aria-invalid', ids.length > model.ctx);
  if (ids.length > model.ctx) { $('problem').textContent = t('prompt.long', { n: ids.length, max: model.ctx }); return false; }
  $('prompt').value = sent = text; kept('prompt', text);
  run = model.run(ids); names = ids.map((i) => model.words[i]);
  pieces = tok.pieces(text); pieceOf = [-1, ...pieces.flatMap((p, i) => p.ids.map(() => i))];
  s.focus = ids.length - 1; s.other = strongest(); s.neuron = topNeuron(); s.cand = -1; s.drawn = null;
  go(STEPS[step].id, {}, false);
  return true;
}
/** The token the chosen one looks at most, and its busiest neuron: a good place to begin. */
function strongest() { const w = row(run.layers[s.layer].heads[s.head].weights, s.focus); let b = Math.min(1, s.focus); for (let j = b; j <= s.focus; j++) if (w[j] > w[b]) b = j; return b; }
function topNeuron() { const v = row(run.layers[s.layer].act, s.focus); return v.indexOf(Math.max(...v)); }

function set(change) {
  const before = [s.focus, s.layer, s.head].join();
  Object.assign(s, change);
  if ([s.focus, s.layer, s.head].join() !== before) { if (!('other' in change)) s.other = strongest(); s.neuron = 'neuron' in change ? change.neuron : topNeuron(); s.cand = -1; }
  draw();
}
function go(id, change = {}, move = true) {
  s.step = Math.max(0, STEPS.findIndex((x) => x.id === id));
  if (STEPS[s.step].id === 'sample') s.focus = run.ids.length - 1;
  set(change);
  if (location.hash.slice(1) !== STEPS[s.step].id) history[move ? 'pushState' : 'replaceState'](null, '', '#' + STEPS[s.step].id);
  if (move) { const top = $('track').getBoundingClientRect().top; if (top < 0) $('work').scrollIntoView({ block: 'start' }); $('step').querySelector('h1').focus({ preventScroll: true }); }
}
function spin() { const luck = Math.random(), last = run.ids.length - 1; return { luck, id: pick(chances(row(run.logits, last), { temperature: s.temp, k: s.k <= MOST_K ? s.k : 0, p: s.p }), luck) }; }
const text = () => $('prompt').value.trimEnd();

/** What the steps get to see. New tokens are added to the text as it was sent: characters the model does not know are lost in its tokens. */
const view = () => ({
  ...s, k: s.k <= MOST_K ? s.k : 0, model, run, names, pieces, pieceOf, vocab: model.words, L: run.layers[s.layer], name: (i) => names[i], set, go, pickDim: (dim) => set({ dim }),
  draw: () => set({ drawn: spin() }), open: EXAMPLES[getLang()].at(-1), tryOpen: () => { send(EXAMPLES[getLang()].at(-1), s.step); },
  append: () => { send(sent + tok.decode([s.drawn.id])); $('track').scrollIntoView({ block: 'nearest' }); },
  finish: () => { let ids = run.ids; while (ids.length < model.ctx) { const l = row(model.run(ids).logits, ids.length - 1), id = pick(chances(l, { temperature: s.temp, k: s.k <= MOST_K ? s.k : 0, p: s.p }), Math.random()); if (id < 3) break; ids = [...ids, id]; } send(sent + tok.decode(ids.slice(run.ids.length)), s.step); },
});

const seg = (label, key, n, value) => h('div.choose', { role: 'group', 'aria-label': label }, h('span', null, label), h('div.seg', null, Array.from({ length: n }, (_, i) => h('button' + (i === value ? '.on' : ''), { type: 'button', 'data-key': key + i, 'aria-pressed': String(i === value), 'aria-label': `${label} ${i + 1}`, onclick: () => set({ [key]: i }) }, i + 1))));

/** Puts new content into a box. A slider under the finger stays where it is and only what is around it changes: taken out of the page, it would let go. */
function renew(box, fresh, held) {
  const next = h('div', null, fresh), twin = held && box.contains(held) && next.querySelector(`[data-key="${CSS.escape(held.dataset.key)}"]`);
  if (!twin) { box.replaceChildren(...next.childNodes); return; }
  const path = (e, top) => { const p = []; for (; e !== top; e = e.parentNode) p.unshift(e); return p; }, was = path(held, box), is = path(twin, next);
  was.forEach((keep, i) => {
    for (const x of [...keep.parentNode.childNodes]) if (x !== keep) x.remove();
    const all = [...is[i].parentNode.childNodes], at = all.indexOf(is[i]); keep.before(...all.slice(0, at)); keep.after(...all.slice(at + 1));
  });
  held.setAttribute('aria-valuetext', twin.getAttribute('aria-valuetext'));
}

function draw() {
  if (!run) return;
  const key = document.activeElement?.closest?.('[data-key]')?.dataset.key, inField = document.activeElement?.classList.contains('c'), side = [...document.querySelectorAll('.scroll')].map((e) => e.scrollLeft), row0 = document.querySelector('.track')?.scrollLeft;
  document.title = `${t('s.' + STEPS[s.step].id)}: Generic Browser LLM Explanation Tool`;
  const step = STEPS[s.step], v = view(), made = step.make(v), today = MODERN[step.id]?.(v), last = run.ids.length - 1, guess = softmax(row(run.logits, last)), best = guess.indexOf(Math.max(...guess));

  $('track').replaceChildren(h('div.track', { role: 'group', 'aria-label': t('aria.tokens') }, names.map((n, i) => h('button.tk' + (i === s.focus ? '.on' : ''), { type: 'button', 'data-key': 't' + i, 'aria-pressed': String(i === s.focus), disabled: made.last && i !== last, onclick: () => set({ focus: i }) }, show(n))),
    h('button.tk.answer', { type: 'button', 'data-key': 'answer', onclick: () => go('sample') }, h('small', null, t('strip.next')), h('span', null, show(model.words[best]), ' ', h('em', null, percent(guess[best]))))));
  $('way').replaceChildren(h('ol', null, STEPS.map((x, i) => h('li' + (x.layer ? '.in' : '') + (x.id === 'norm' ? '.first' : x.id === 'mlp' ? '.last' : ''), null,
    x.id === 'norm' && h('span.loop', null, t('times', { n: model.layers })),
    h('button' + (i === s.step ? '.on' : ''), { type: 'button', 'data-key': 'w' + x.id, 'aria-current': i === s.step ? 'step' : null, onclick: () => go(x.id) }, h('i', null, i + 1), h('span', null, t('s.' + x.id)))))));
  const held = document.activeElement?.type === 'range' ? document.activeElement : null;
  renew($('step'), [
    h('header.s-head', null, h('div', null, h('p.count', null, t('step', { i: s.step + 1, n: STEPS.length })), h('h1', { tabindex: -1 }, t('s.' + step.id))), step.layer && h('div.chooses', null, seg(t('layer'), 'layer', model.layers, s.layer), step.head && seg(t('head'), 'head', model.heads, s.head))),
    h('p.say', null, t(step.id + '.say', { n: model.heads, ...made.vars })),
    h('section.box.math', { 'aria-label': t('formula') }, h('div.formulas', null, made.formula), h('p', null, made.where)),
    step.duo ? h('div.duo', null, made.body) : h('div.stack', null, made.body),
    h('aside.bigger', null, h('h3', null, t('big')), h('p', null, t(step.id + '.big', { d: model.d }))),
    today && h('section.box.modern', { 'aria-label': t('modern') }, h('h3.kind', null, t('modern')), h('div.formulas', null, today.formula), h('p.line', null, today.where), today.body, h('p.fine', null, t('modern.note'))),
    h('div.walk', null, h('button.btn', { type: 'button', 'data-key': 'back', disabled: s.step === 0, onclick: () => go(STEPS[s.step - 1].id) }, t('back')), h('span', null, t('rounded')), s.step < STEPS.length - 1 && h('button.btn.primary', { type: 'button', 'data-key': 'next', onclick: () => go(STEPS[s.step + 1].id) }, `${t('next')}: ${t('s.' + STEPS[s.step + 1].id)}`))].filter(Boolean), held);

  document.querySelectorAll('.scroll').forEach((e, i) => { e.scrollLeft = side[i] || 0; });
  if (row0) document.querySelector('.track').scrollLeft = row0;
  // on a phone the way and the tokens are rows that scroll sideways: keep what is chosen in sight
  for (const [box, on] of [[document.querySelector('.track'), '.tk.on'], [$('way').firstChild, '.on']]) { const e = box.querySelector(on); if (e && box.scrollWidth > box.clientWidth) { const b = box.getBoundingClientRect(), r = e.getBoundingClientRect(); if (r.left < b.left + 8 || r.right > b.right - 8) box.scrollLeft += r.left - b.left - (b.width - r.width) / 2; } }
  $('tip').hidden = true;
  if (key) { const e = document.querySelector(`[data-key="${CSS.escape(key)}"]`); (inField ? e?.querySelector('.c.sel') : e)?.focus({ preventScroll: true }); }
}

function language() {
  applyStatic();
  $('note').textContent = model ? t('prompt.note', { n: num(model.size, 0) }) : '';
  $('examples').replaceChildren(...EXAMPLES[getLang()].map((x) => h('button.chip', { type: 'button', onclick: () => send(x, s.step) }, x + ' …')));
}

/* ---- the figure under the pointer */
const tip = $('tip');
document.addEventListener('pointerover', (e) => {
  const c = e.target.closest?.('[data-tip]');
  tip.hidden = !c || e.pointerType === 'touch'; if (tip.hidden) return;
  tip.textContent = c.dataset.tip; const r = c.getBoundingClientRect(), w = tip.offsetWidth;
  tip.style.left = Math.max(6, Math.min(innerWidth - w - 6, r.left + r.width / 2 - w / 2)) + 'px'; tip.style.top = (r.top > 44 ? r.top - tip.offsetHeight - 7 : r.bottom + 7) + 'px';
});
addEventListener('scroll', () => { tip.hidden = true; }, { passive: true, capture: true });

$('form').addEventListener('submit', (e) => { e.preventDefault(); if (send($('prompt').value)) $('prompt').blur(); });
document.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => {
  const was = EXAMPLES[getLang()].indexOf(text()); setLang(b.dataset.lang); language();
  if (run && was >= 0) send(EXAMPLES[getLang()][was], s.step); else draw(); // an example changes its language too, own text stays
}));
addEventListener('popstate', () => { if (run) go(location.hash.slice(1), {}, false); });
addEventListener('keydown', (e) => {
  if (!run || e.altKey || e.ctrlKey || e.metaKey || e.target.closest('input')) return;
  const to = STEPS[s.step + ({ ArrowLeft: -1, ArrowRight: 1 }[e.key] || 0)]; if (to && to !== STEPS[s.step]) { e.preventDefault(); go(to.id); }
});

language();
try { navigator.serviceWorker?.register('./sw.js').catch(() => { /* works without, only not offline */ }); } catch { /* not allowed here */ }
try {
  const get = async (f) => { const r = await fetch(new URL('../model/' + f, import.meta.url)); if (!r.ok) throw new Error(f); return r; };
  const [info, bin] = await Promise.all([get('model.json').then((r) => r.json()), get('weights.bin').then((r) => r.arrayBuffer())]);
  tok = new Tokenizer(info.vocab, info.merges); model = new Model(info, new Float32Array(bin)); model.words = info.vocab;
  $('loading').hidden = true; $('track').hidden = $('work').hidden = false; language();
  const first = Math.max(0, STEPS.findIndex((x) => x.id === location.hash.slice(1)));
  if (!send(kept('prompt') || EXAMPLES[getLang()][0], first)) send(EXAMPLES[getLang()][0], first);
} catch (err) { console.error(err); $('loading').hidden = false; $('loading').textContent = t('load.fail'); }
