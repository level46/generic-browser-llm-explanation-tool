// The transformer itself, in plain loops. It keeps every number on the way, because this app shows them all.
// Built like GPT-2, only much smaller. Matrices are { r, c, a }: rows, columns, and a Float64Array row by row.
export const mat = (r, c) => ({ r, c, a: new Float64Array(r * c) });
export const row = (m, i) => m.a.subarray(i * m.c, (i + 1) * m.c);
export const dot = (x, y) => { let s = 0; for (let i = 0; i < x.length; i++) s += x[i] * y[i]; return s; };
export const add = (x, y) => { const o = mat(x.r, x.c); for (let i = 0; i < o.a.length; i++) o.a[i] = x.a[i] + y.a[i]; return o; };

/** Every row of x through weights w (out × in, as they are stored), plus b. */
export function linear(x, w, b) {
  const o = mat(x.r, w.r);
  for (let i = 0; i < x.r; i++) for (let j = 0; j < w.r; j++) o.a[i * w.r + j] = dot(row(x, i), row(w, j)) + (b ? b.a[j] : 0);
  return o;
}

export const EPS = 1e-5; // keeps the division in the layer norm from being one by zero
export function layerNorm(x, gain, shift) {
  const o = mat(x.r, x.c), mean = [], variance = [];
  for (let i = 0; i < x.r; i++) {
    const v = row(x, i), m = v.reduce((s, k) => s + k, 0) / x.c, q = v.reduce((s, k) => s + (k - m) ** 2, 0) / x.c;
    mean.push(m); variance.push(q);
    for (let j = 0; j < x.c; j++) o.a[i * x.c + j] = (v[j] - m) / Math.sqrt(q + EPS) * gain.a[j] + shift.a[j];
  }
  return { out: o, mean, variance };
}

export function softmax(v) {
  const top = Math.max(...v), e = Array.from(v, (x) => Math.exp(x - top)), s = e.reduce((a, b) => a + b, 0);
  return e.map((x) => x / s);
}

export const gelu = (x) => 0.5 * x * (1 + Math.tanh(Math.sqrt(2 / Math.PI) * (x + 0.044715 * x ** 3)));

/* ---- what most large models use today instead; this small model does without, src/modern.js shows them */
/** Root mean square: the size that RMSNorm divides by. */
export const rms = (x) => Math.sqrt(x.reduce((s, v) => s + v * v, 0) / x.length + EPS);
export const swish = (x) => x / (1 + Math.exp(-x));
/** The angle by which RoPE turns pair m of a vector with d numbers at place i. */
export const turn = (i, m, d) => i * 10000 ** (-2 * m / d);
/** The vector v at place i: every pair of numbers turned by its own angle. */
export function rotate(v, i) {
  const o = new Float64Array(v.length);
  for (let m = 0; 2 * m < v.length; m++) { const r = turn(i, m, v.length), c = Math.cos(r), s = Math.sin(r), x = v[2 * m], y = v[2 * m + 1]; o[2 * m] = x * c - y * s; o[2 * m + 1] = x * s + y * c; }
  return o;
}

export class Model {
  /** info: model.json; numbers: the Float32Array of weights.bin. */
  constructor(info, numbers) {
    Object.assign(this, { d: info.d, heads: info.heads, layers: info.layers, ff: info.ff, ctx: info.ctx, scores: info.scores, size: numbers.length });
    this.dk = this.d / this.heads;
    const w = (name) => {
      const { at, shape } = info.weights[name], [r, c] = shape.length === 1 ? [1, shape[0]] : shape;
      return { r, c, a: numbers.subarray(at, at + r * c) };
    };
    this.E = w('E.weight'); this.P = w('P.weight'); this.vocab = this.E.r;
    const norm = (n) => ({ gain: w(n + '.weight'), shift: w(n + '.bias') });
    this.blocks = Array.from({ length: this.layers }, (_, i) => {
      const b = `blocks.${i}.`;
      return { n1: norm(b + 'n1'), n2: norm(b + 'n2'), q: w(b + 'q.weight'), k: w(b + 'k.weight'), v: w(b + 'v.weight'), o: w(b + 'o.weight'),
        up: w(b + 'up.weight'), upB: w(b + 'up.bias'), down: w(b + 'down.weight'), downB: w(b + 'down.bias') };
    });
    this.n = norm('n');
  }

  /** The whole way of the tokens through the model, with everything in between. */
  run(ids) {
    const T = ids.length, { d, dk, heads } = this;
    if (!T || T > this.ctx) throw new RangeError(`1 to ${this.ctx} tokens, not ${T}`);
    const token = mat(T, d), place = mat(T, d);
    ids.forEach((id, i) => { token.a.set(row(this.E, id), i * d); place.a.set(row(this.P, i), i * d); });
    const start = add(token, place);
    let x = start;
    const layers = this.blocks.map((b) => {
      const n1 = layerNorm(x, b.n1.gain, b.n1.shift), Q = linear(n1.out, b.q), K = linear(n1.out, b.k), V = linear(n1.out, b.v);
      const joined = mat(T, d), parts = [];
      for (let h = 0; h < heads; h++) {
        const cut = (m) => { const o = mat(T, dk); for (let i = 0; i < T; i++) o.a.set(row(m, i).subarray(h * dk, (h + 1) * dk), i * dk); return o; };
        const q = cut(Q), k = cut(K), v = cut(V), raw = mat(T, T), scaled = mat(T, T), weights = mat(T, T), z = mat(T, dk);
        for (let i = 0; i < T; i++) {
          for (let j = 0; j < T; j++) { raw.a[i * T + j] = dot(row(q, i), row(k, j)); scaled.a[i * T + j] = raw.a[i * T + j] / Math.sqrt(dk); }
          // a token sees itself and what came before; the rest would be minus infinity and gets the weight 0
          weights.a.set(softmax(row(scaled, i).subarray(0, i + 1)), i * T);
          for (let c = 0; c < dk; c++) { let s = 0; for (let j = 0; j <= i; j++) s += weights.a[i * T + j] * v.a[j * dk + c]; z.a[i * dk + c] = s; }
          joined.a.set(row(z, i), i * d + h * dk);
        }
        parts.push({ q, k, v, raw, scaled, weights, z });
      }
      const attention = linear(joined, b.o), mid = add(x, attention);
      const n2 = layerNorm(mid, b.n2.gain, b.n2.shift), up = linear(n2.out, b.up, b.upB), act = mat(T, this.ff);
      for (let i = 0; i < up.a.length; i++) act.a[i] = gelu(up.a[i]);
      const mlp = linear(act, b.down, b.downB), out = add(mid, mlp), trace = { x, n1, heads: parts, joined, attention, mid, n2, up, act, mlp, out };
      x = out;
      return trace;
    });
    const end = layerNorm(x, this.n.gain, this.n.shift), logits = linear(end.out, this.E);
    return { ids, token, place, start, layers, end, logits };
  }

  /** What the model would say if it stopped here: a state through the last norm and the embedding table. */
  peek(state, i) { return softmax(linear(layerNorm({ r: 1, c: this.d, a: row(state, i) }, this.n.gain, this.n.shift).out, this.E).a); }
}

/** From logits to the chances that are really drawn from: temperature, then only the k best, then only the best that together reach p. */
export function chances(logits, { temperature = 1, k = 0, p = 1 } = {}) {
  const all = softmax(Array.from(logits, (x) => x / temperature)), order = all.map((_, i) => i).sort((a, b) => all[b] - all[a]);
  const keep = new Set(); let sum = 0;
  for (const i of order) { if ((k && keep.size >= k) || (p < 1 && keep.size && sum >= p - 1e-12)) break; keep.add(i); sum += all[i]; }
  return { all, order, keep, final: all.map((x, i) => (keep.has(i) ? x / sum : 0)) };
}

/** Which token a number between 0 and 1 stands for. */
export function pick({ order, keep, final }, luck) {
  let s = 0, last = order[0];
  for (const i of order) { if (!keep.has(i)) continue; last = i; s += final[i]; if (luck < s) return i; }
  return last;
}
