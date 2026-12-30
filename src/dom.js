// Building the page: elements, formulas (MathML, which browsers draw by themselves), and the pictures of numbers.
import { t, num } from './i18n.js';

/** h('div.name', { attributes }, children…). Text always goes in as text, never as HTML. */
export function h(tag, props, ...kids) {
  const [name, ...cls] = tag.split('.'), el = document.createElement(name);
  if (cls.length) el.className = cls.join(' ');
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'style') el.style.cssText = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat(9).filter((x) => x != null && x !== false));
  return el;
}

/** The same for drawings. */
export function svg(tag, props, ...kids) { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in props) e.setAttribute(k, props[k]); e.append(...kids.filter(Boolean)); return e; }

/* ---- formulas: strings become names, numbers or signs by themselves */
const MATH = 'http://www.w3.org/1998/Math/MathML';
const atom = (s) => { const e = document.createElementNS(MATH, /^[\d.,]+$/.test(s) ? 'mn' : /^\p{L}+[′″]?$/u.test(s) ? 'mi' : 'mo'); e.textContent = s; return e; };
const parts = (x) => (Array.isArray(x) ? x.map((y) => (typeof y === 'string' ? atom(y) : y)) : [typeof x === 'string' ? atom(x) : x]);
const m = (tag, ...kids) => { const e = document.createElementNS(MATH, tag); e.append(...kids); return e; };
const one = (x) => { const p = parts(x); return p.length === 1 ? p[0] : m('mrow', ...p); };
export const sub = (a, b) => m('msub', one(a), one(b)), sup = (a, b) => m('msup', one(a), one(b)), both = (a, b, c) => m('msubsup', one(a), one(b), one(c));
export const frac = (a, b) => m('mfrac', one(a), one(b)), root = (a) => m('msqrt', one(a)), total = (b) => m('munder', atom('∑'), one(b));
export const words = (s) => { const e = document.createElementNS(MATH, 'mtext'); e.textContent = s; return e; };
export const formula = (...xs) => { const e = m('math', m('mrow', ...xs.flatMap(parts))); e.setAttribute('display', 'block'); return e; };

/* ---- colours of numbers: yellow for positive, blue for negative, the plate for nothing */
const MID = [36, 51, 91], UP = [255, 210, 58], DOWN = [74, 163, 255];
export function shade(v, max) {
  const k = Math.min(1, Math.abs(v) / (max || 1)) ** .8, to = v < 0 ? DOWN : UP;
  const c = MID.map((a, i) => Math.round(a + (to[i] - a) * k)), [r, g, b] = c.map((x) => ((x / 255 + .055) / 1.055) ** 2.4);
  return { back: `rgb(${c.join(' ')})`, dark: .2126 * r + .7152 * g + .0722 * b > .2 }; // dark figures as soon as they read better than white ones
}
export const biggest = (a) => { let b = 0; for (const x of a) b = Math.max(b, Math.abs(x)); return b; };
export const scale = (max) => h('div.scale', null, h('span', null, `${t('less')} ${num(-max, 1)}`), h('i'), h('span', null, `${num(max, 1)} ${t('more')}`));

/** The name of a token as it is shown: a dot for the space in front. */
export const show = (s) => s.replace(/ /g, '·').replace(/\n/g, '↵').replace(/\t/g, '⇥');

/**
 * A field of numbers as coloured cells.
 * o: id, rows, cols, value(i, j), max, text(i, j) or null, tip(i, j), sel [i, j], pick(i, j), rowNames, colNames, off(i, j), rowSel
 */
export function field(o) {
  const g = h('div.field' + (o.cls ? '.' + o.cls : ''), { role: 'grid', 'data-key': o.id, 'aria-label': o.label, style: `--cols:${o.cols}` });
  if (o.colNames) g.append(h('div.fr', { role: 'row' }, h('span.corner', { role: 'presentation' }), o.colNames.map((n, j) => h('span.cn' + (o.sel && j === o.sel[1] ? '.on' : ''), { role: 'columnheader' }, h('span', null, n)))));
  for (let i = 0; i < o.rows; i++) {
    const line = h('div.fr', { role: 'row' });
    if (o.rowNames) line.append(h('span.rn' + (o.sel && i === o.sel[0] ? '.on' : ''), { role: 'rowheader' }, o.rowNames[i]));
    for (let j = 0; j < o.cols; j++) {
      const off = o.off?.(i, j), v = off ? 0 : o.value(i, j), c = shade(v, o.max), on = o.sel && o.sel[0] === i && o.sel[1] === j, tip = o.tip?.(i, j);
      line.append(h('button.c' + (off ? '.off' : c.dark ? '.dark' : '') + (on ? '.sel' : ''), { type: 'button', role: 'gridcell', tabindex: on || (!o.sel && !i && !j) ? 0 : -1, 'data-i': i, 'data-j': j, 'data-tip': tip, 'aria-label': tip, 'aria-selected': on ? 'true' : null, style: off ? null : `background:${c.back}` }, o.text ? (off ? '' : o.text(i, j)) : ''));
    }
    g.append(line);
  }
  if (o.pick) {
    g.addEventListener('click', (e) => { const b = e.target.closest('.c'); if (b) o.pick(+b.dataset.i, +b.dataset.j); });
    g.addEventListener('keydown', (e) => {
      const b = e.target.closest('.c'), step = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key];
      if (!b || !step) return;
      e.preventDefault(); e.stopPropagation();
      let i = +b.dataset.i + step[0], j = +b.dataset.j + step[1];
      if (o.rows === 1 && step[0]) return;
      if (i >= 0 && i < o.rows && j >= 0 && j < o.cols) o.pick(i, j);
    });
  }
  return g;
}

/** One vector as a row of cells, with its name above. */
export function strip(id, name, v, o = {}) {
  const max = o.max || biggest(v);
  return h('div.strip', null, h('div.sname', null, h('b', null, name), o.sel != null && h('span', null, `${t('dim', { j: o.sel + 1 })}: `, h('em', null, num(v[o.sel])))),
    field({ id, label: name, cls: v.length <= 8 ? 'few' : 'many', rows: 1, cols: v.length, value: (_, j) => v[j], max, text: v.length <= 8 ? (_, j) => num(v[j]) : null, tip: (_, j) => `${t('dim', { j: j + 1 })}: ${num(v[j], 3)}`, sel: o.sel == null ? null : [0, o.sel], pick: o.pick ? (_, j) => o.pick(j) : null }));
}

/** a·b written out: every product if there are few, otherwise the ones that count most. */
export function products(a, b, names, count = 8) {
  const p = Array.from(a, (x, i) => ({ i, x, y: b[i], v: x * b[i] })), all = p.reduce((s, q) => s + q.v, 0);
  const shown = p.length <= count ? p : [...p].sort((q, r) => Math.abs(r.v) - Math.abs(q.v)).slice(0, count), rest = all - shown.reduce((s, q) => s + q.v, 0);
  return h('table.calc', null, h('thead', null, h('tr', null, h('th'), h('th', null, names[0]), h('th'), h('th', null, names[1]), h('th'), h('th'))), h('tbody', null,
    shown.map((q) => h('tr', null, h('td.dimn', null, q.i + 1), h('td', null, num(q.x)), h('td.op', null, '×'), h('td', null, num(q.y)), h('td.op', null, '='), h('td.res', null, num(q.v)))),
    p.length > shown.length && h('tr.rest', null, h('td', { colspan: 5 }, t('others', { n: p.length - shown.length })), h('td.res', null, num(rest))),
    h('tr.sum', null, h('td', { colspan: 5 }, t('sum')), h('td.res', null, num(all)))));
}

/** A share as a bar with its figure beside it. */
export const bar = (v, text, cls = '') => h('span.bar' + cls, null, h('span.track', null, h('i', { style: `width:${Math.max(0, Math.min(1, v)) * 100}%` })), h('b', null, text));
