"""Byte pair encoding, in the way GPT-2 does it, but on letters instead of bytes. src/tokenizer.js does the same."""
import re
from collections import Counter
SPLIT = re.compile(r' ?[^\W\d_]+| ?\d| ?[^\w\s]|\s|_')
LETTERS = [chr(c) for c in range(32, 127)] + list('äöüÄÖÜß')
SPECIAL = ['<start>', '<end>', '<?>']


def learn(texts, size):
    words = Counter(w for t in texts for w in SPLIT.findall(t)); split = {w: list(w) for w in words}; vocab = SPECIAL + LETTERS; merges = []
    while len(vocab) < size:
        pairs = Counter()
        for w, n in words.items():
            for p in zip(split[w], split[w][1:]): pairs[p] += n
        if not pairs: break
        (a, b), n = max(pairs.items(), key=lambda x: (x[1], x[0])); merges.append([a, b])
        if a + b not in vocab: vocab.append(a + b)
        for w in split: split[w] = join(split[w], a, b)
    return vocab, merges


def join(s, a, b):
    out, i = [], 0
    while i < len(s):
        if i + 1 < len(s) and s[i] == a and s[i + 1] == b: out.append(a + b); i += 2
        else: out.append(s[i]); i += 1
    return out


class Tokenizer:
    def __init__(self, vocab, merges): self.id = {t: i for i, t in enumerate(vocab)}; self.rank = {tuple(m): i for i, m in enumerate(merges)}; self.kept = {}
    def word(self, w):
        if w not in self.kept:
            s = list(w)
            while len(s) > 1:
                p = min(zip(s, s[1:]), key=lambda p: self.rank.get(p, 1e9))
                if p not in self.rank: break
                s = join(s, *p)
            self.kept[w] = [self.id.get(x, 2) for x in s]
        return self.kept[w]
    def encode(self, t): return [0] + [i for w in SPLIT.findall(t) for i in self.word(w)]
