#!/usr/bin/env python3
"""Train the small model and write model/model.json, model/weights.bin and test/reference.json. Needs PyTorch; takes some minutes on a normal processor.
    python3 tools/train/train.py [steps] [threads]"""
import json, math, os, random, sys, time
import torch, torch.nn as nn, torch.nn.functional as F
from bpe import Tokenizer, learn
from corpus import KINDS, NAMES, THINGS, doc, lookup, plus, capital, opposite
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')
CTX, D, HEADS, LAYERS, FF, VOCAB = 48, 32, 4, 3, 128, 600
PEAK, LOOK = 3e-3, 5      # highest learning rate; how much more a word counts that can only be known by looking back


class Block(nn.Module):
    def __init__(s):
        super().__init__(); s.n1, s.n2 = nn.LayerNorm(D), nn.LayerNorm(D); s.q, s.k, s.v, s.o = (nn.Linear(D, D, bias=False) for _ in range(4)); s.up, s.down = nn.Linear(D, FF), nn.Linear(FF, D)
    def forward(s, x):
        B, T, _ = x.shape; h = s.n1(x); q, k, v = (f(h).view(B, T, HEADS, D // HEADS).transpose(1, 2) for f in (s.q, s.k, s.v))
        x = x + s.o(F.scaled_dot_product_attention(q, k, v, is_causal=True).transpose(1, 2).reshape(B, T, D))
        return x + s.down(F.gelu(s.up(s.n2(x)), approximate='tanh'))


class Model(nn.Module):
    def __init__(s, vocab):
        super().__init__(); s.E, s.P = nn.Embedding(vocab, D), nn.Embedding(CTX, D); s.blocks = nn.ModuleList(Block() for _ in range(LAYERS)); s.n = nn.LayerNorm(D)
        nn.init.normal_(s.E.weight, std=.2)
        for b in s.blocks:      # the layers start almost silent, so that they do not drown the tokens
            for f in (b.q, b.k, b.v, b.up): nn.init.normal_(f.weight, std=D ** -.5)
            for f in (b.o, b.down): nn.init.normal_(f.weight, std=.01)
        i, j = torch.arange(CTX)[:, None], torch.arange(0, D, 2) / D
        with torch.no_grad(): s.P.weight.copy_(.2 * torch.stack([torch.sin(i / 50 ** j), torch.cos(i / 50 ** j)], -1).flatten(1))      # sine waves to begin with: then "three back" is easy to find
    def forward(s, i):
        x = s.E(i) + s.P.weight[:i.shape[1]]
        for b in s.blocks: x = b(x)
        return s.n(x) @ s.E.weight.T


def batch(r, tok, n, late):
    docs = [doc(r, late) for _ in range(n)]; ids = [(tok.encode(d) + [1])[:CTX + 1] for d in docs]; L = max(map(len, ids)); t = torch.full((n, L), -1); w = torch.ones(n, L)
    for a, i, b, d in zip(t, ids, w, docs):
        a[:len(i)] = torch.tensor(i)
        if ' has a ' in d or ' hat ein' in d:      # the words worth looking back for: the last of each question
            for q in range(2, len(i) - 1):
                if i[q + 1] == tok.id['.'] and tok.names[i[q]] in tok.things and not any(tok.names[j] in ARTICLES for j in i[q - 1:q]): b[q] = LOOK
    return t[:, :-1].clamp(min=0), t[:, 1:], w[:, 1:]


def drill(r, words, names, things, fill, n, pairs):
    """Teaches looking back: words said over and over, or pairs that come again in another order, later with other words in between. Only what can be known counts."""
    x, w = torch.zeros(n, CTX, dtype=torch.long), torch.zeros(n, CTX)
    for a, b in zip(x, w):
        if pairs:
            k = r.randint(2, 5); gap = lambda: [r.choice(fill) for _ in range(r.randint(0, pairs - 1))]; end = r.random() < .5; s = []; p = list(zip(r.sample(names, k), r.sample(things, k))); todo = list(p); new = True
            while len(s) < CTX:
                for who, what in todo:
                    s += [who, *gap(), what]
                    if not new and len(s) < CTX: b[len(s)] = 1
                    if end: s.append(fill[0])
                todo, new = r.sample(p, k), False
        else: k = r.randint(5, 10); s = r.sample(words, k) * 10; b[k + 2:] = 1
        a[1:] = torch.tensor(s[:CTX - 1])
    return x[:, :-1], x[:, 1:], w[:, 1:] + .02


ARTICLES = (' a', ' einen', ' eine', ' ein')


def last_word(tok, ids): return max(q for q, i in enumerate(ids) if tok.names[i][0] == ' ')


@torch.no_grad()
def score(m, tok, kind, n=300, seed=9, **kw):
    """How often the last word of a sentence never drilled as such comes out right."""
    r = random.Random(seed); ok = 0
    for j in range(n):
        ids = tok.encode(kind(r, j % 2 == 0, **kw)); a = m(torch.tensor([ids]))[0].argmax(-1)
        last = last_word(tok, ids)
        ok += all(a[q - 1] == ids[q] for q in range(last, len(ids) - 1))
    return ok / n


if __name__ == '__main__':
    steps = int(sys.argv[1]) if len(sys.argv) > 1 else 6400; torch.set_num_threads(int(sys.argv[2]) if len(sys.argv) > 2 else 4); torch.manual_seed(1); r = random.Random(1)
    vocab, merges = learn([doc(r) for _ in range(20000)], VOCAB); tok = Tokenizer(vocab, merges); tok.names = vocab; tok.things = {' ' + w for t in THINGS for w in (t[0], t[3])}; m = Model(len(vocab))
    opt = torch.optim.AdamW(m.parameters(), lr=PEAK, weight_decay=.02, betas=(.9, .98)); t0 = time.time()
    print(len(vocab), 'tokens,', sum(p.numel() for p in m.parameters()), 'numbers', flush=True)
    one = lambda w: tok.id[' ' + w]; names = [one(n) for n in NAMES]; things = sorted({one(w) for t in THINGS for w in (t[0], t[3])}); lesson = steps // 16; fill = [tok.id['.']] + [tok.encode(w)[1] for w in (' has', ' a', ' hat', ' einen', ' looks', ' for', ' the', ' sucht', ' den', ' gets')]
    for step in range(steps):
        for g in opt.param_groups: g['lr'] = PEAK * min(1, (step + 1) / 100) * (.02 + .98 * .5 * (1 + math.cos(math.pi * step / steps)))
        early = step < 4 * lesson; x, y, w = drill(r, names + things, names, things, fill, 128, 0 if step < lesson or step % 6 == 5 else 1 if step < 2 * lesson else r.randint(1, 4)) if early or (step < steps // 2 and step % 6 == 0) else batch(r, tok, 192, step > .55 * steps)
        loss = (F.cross_entropy(m(x).flatten(0, 1), y.flatten(), ignore_index=-1, reduction='none') * w.flatten()).sum() / w[y >= 0].sum(); opt.zero_grad(); loss.backward(); nn.utils.clip_grad_norm_(m.parameters(), 1.); opt.step()
        if step % 250 == 249: print(step + 1, 'drill' if early else '', f'{loss:.3f}', f'{time.time() - t0:.0f}s', *(f'{k.__name__} {score(m, tok, k, 100):.2f}' for k in (lookup, plus, capital, opposite)), flush=True)
    m.eval(); scores = {k.__name__: round(score(m, tok, k, 600), 3) for k in (lookup, plus, capital, opposite)}; print(scores)
    S = m.state_dict(); shapes, raw, at = {}, b'', 0
    for k, v in S.items():
        v = v.float().contiguous(); shapes[k] = {'at': at, 'shape': list(v.shape)}; raw += v.numpy().astype('<f4').tobytes(); at += v.numel()
    json.dump({'d': D, 'heads': HEADS, 'layers': LAYERS, 'ff': FF, 'ctx': CTX, 'scores': scores, 'vocab': vocab, 'merges': merges, 'weights': shapes}, open(f'{ROOT}/model/model.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    open(f'{ROOT}/model/weights.bin', 'wb').write(raw)
    ref = []
    for t in ['The capital of France is', 'Anna hat einen Hund. Tom hat eine Katze. Anna sucht', 'Two plus three is', 'Hello wörld €!', '']:
        i = tok.encode(t)
        with torch.no_grad(): ref.append({'text': t, 'ids': i, 'logits': [round(v, 4) for v in m(torch.tensor([i]))[0, -1].tolist()]})
    json.dump(ref, open(f'{ROOT}/test/reference.json', 'w'), ensure_ascii=False)
