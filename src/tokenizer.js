// From text to numbers: byte pair encoding as in GPT-2, on letters instead of bytes. tools/train/bpe.py does the same.
const SPLIT = / ?\p{L}+| ?\p{Nd}|[ ]?[^\p{L}\p{N}_\s]|\s|_|./gu;
export const START = 0, END = 1, UNKNOWN = 2;

export class Tokenizer {
  constructor(vocab, merges) {
    this.vocab = vocab;
    this.id = new Map(vocab.map((t, i) => [t, i]));
    this.rank = new Map(merges.map(([a, b], i) => [a + '\u0000' + b, i]));
  }

  /** The way of one piece from letters to tokens: every step with the pair that was joined and its place in the list of merges. */
  steps(piece) {
    let parts = [...piece];
    const out = [{ parts }];
    while (parts.length > 1) {
      let best = Infinity, pair = null;
      for (let i = 0; i + 1 < parts.length; i++) {
        const r = this.rank.get(parts[i] + '\u0000' + parts[i + 1]) ?? Infinity;
        if (r < best) { best = r; pair = [parts[i], parts[i + 1]]; }
      }
      if (!pair) break;
      const next = [];
      for (let i = 0; i < parts.length; i++) {
        if (parts[i] === pair[0] && parts[i + 1] === pair[1]) { next.push(pair[0] + pair[1]); i++; } else next.push(parts[i]);
      }
      parts = next;
      out.push({ parts, pair, rank: best });
    }
    return out;
  }

  /** All pieces of a text with their merge steps and token numbers. */
  pieces(text) {
    return (text.match(SPLIT) || []).map((piece) => {
      const steps = this.steps(piece), parts = steps[steps.length - 1].parts;
      return { piece, steps, ids: parts.map((p) => this.id.get(p) ?? UNKNOWN) };
    });
  }

  encode(text) { return [START, ...this.pieces(text).flatMap((p) => p.ids)]; }
  decode(ids) { return ids.filter((i) => i > END).map((i) => this.vocab[i]).join(''); }
}
