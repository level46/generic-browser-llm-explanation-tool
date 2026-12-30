# Generic Browser LLM Explanation Tool

<img src="logo.svg" width="260" alt="Generic Browser LLM Explanation Tool">

Follow a prompt through a transformer, step by step, and check the maths of every number. In English and German.
Plain JavaScript modules, no libraries. No build step, no account, no server: the model calculates in the browser.

## Start

```bash
npm start
```

Then open http://localhost:8090/explain.html for the app, or http://localhost:8090 for the page about it. This needs Python 3; `npm` only calls `python3 serve.py`. Any other web server will do as well.

## What there is

- **Twelve steps** from the text to the next token: tokens, vectors, position, normalisation, query/key/value, scores, softmax, collecting, neurons, layers, logits, drawing.
- **Real numbers.** The app has its own small transformer, built like GPT-2 and trained for this purpose. Nothing is staged.
- **Every number worked out**: tap a cell and see the multiplication and the sum behind it.
- **Your own prompt**, any of the layers and heads, and each token of the text.
- **What large models do today**: RoPE, RMSNorm, grouped-query attention and SwiGLU, calculated with the same numbers, and a table that puts this model beside the large ones.
- **Temperature, top k and top p** to try, then draw the next token and go around again.

Everything in detail: [docs/manual.md](docs/manual.md)

## The model

58,528 numbers: 600 tokens, vectors of 32 numbers, 3 layers with 4 heads each, 128 neurons per layer. It was trained on sentences in English and German about a small world. In a test with 600 random questions of each kind it answered all of these correctly: who has what, sums up to ten, capitals, opposites. These come from the same rules as the training sentences, so the test shows that it knows its world, not that it knows more than that.

`python3 tools/train/train.py` trains it again (needs PyTorch, about 6 minutes on a normal processor). The sentences it learns from are made by rule in `tools/train/corpus.py`.

## Tests

`npm test` (Node 26) compares the engine with PyTorch number by number and checks what the model knows, the texts in both languages and the offline copy, without a screen.

## Files

| In `src/` | Task |
|---|---|
| `engine.js` | the transformer, and drawing the next token |
| `tokenizer.js` | from text to tokens (byte pair encoding) |
| `steps.js` | the twelve steps: formula, pictures, calculation |
| `modern.js` | what large models do differently, and the comparison |
| `dom.js` | formulas, fields of numbers, bars |
| `app.js` | prompt, tokens, the way at the side |
| `i18n.js` | the texts in both languages |

`index.html` is the page about the app, which itself is `explain.html`. `model/` holds the trained numbers. `sw.js` keeps the app for offline use; raise its version with every change. The `id` in `manifest.webmanifest` tells browsers which app this is, counted from the root of the address: if you host a copy under another name, put that name there. `tools/make_logo.py` draws the logo and the icons, `tools/make_font.py` the lettering.

## Limits

- The model only knows its small world. Other prompts go through the same maths, but the answer is nonsense.
- It reads 48 tokens at most.
- It is built like GPT-2. The newer parts are shown beside it, but the model itself does not use them.

## Licence

MIT, see [LICENSE](LICENSE).
