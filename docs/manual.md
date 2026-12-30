# Manual

## Finding your way

| What | How |
|---|---|
| Send a prompt | type and press Enter, or tap an example |
| Follow a token | tap it in the row below the prompt |
| Go to a step | the list at the side, *Next* and *Back*, or the arrow keys |
| See how a number comes about | tap its cell; with the keyboard: Tab, then the arrow keys |
| Another layer or head | the switches beside the title |
| Change the draw | step 12: temperature, top k and top p |
| Continue the text | step 12: *Draw*, then *Add it and start over* |

Yellow cells are positive, blue ones negative, and the stronger the colour, the larger the number. The scale is below each picture. Figures are shown rounded, but calculated exactly, so a sum of rounded figures can be off by 0.01.

## A walk to try

Send *Anna has a dog. Tom has a cat. Anna looks for the* and go to step 7, *Softmax*. The answer comes about in two hops:

1. Tap the second *Anna* and choose layer 2, head 4: 97 % of its attention goes to *dog*. This *Anna* now carries what Anna has.
2. Tap the last token, *the*, and choose layer 3, head 3: 99 % goes to that second *Anna*, which hands over the dog.

Step 10 shows the result: only after layer 3 does the model say *dog*. Change the last *Anna* to *Tom* and the same heads find the cat.

## The steps

| | Step | Formula |
|---|---|---|
| 1 | Text to tokens | byte pair encoding |
| 2 | Tokens to vectors | x = E[t] |
| 3 | Add the position | x = E[t] + P[i] |
| 4 | Normalise | x′ = γ (x − μ) / √(σ² + ε) + β |
| 5 | Query, key, value | q = W_Q x′, k = W_K x′, v = W_V x′ |
| 6 | Compare | s = q · k / √d |
| 7 | Softmax | α = eˢ / Σ eˢ |
| 8 | Collect | z = Σ α v, then x ← x + W_O [z z z z] |
| 9 | Think it over | x ← x + W₂ GELU(W₁ x″ + b₁) + b₂ |
| 10 | Layer by layer | steps 4 to 9 again, with other matrices |
| 11 | Score every token | l = h · E |
| 12 | Pick the next token | p = e^(l/T) / Σ e^(l/T) |

## What large models do today

Large models still work in these twelve steps, but four parts are usually built differently. Below *In large models*, steps 3, 4, 5 and 9 calculate the newer way with the numbers of this model:

| Step | Here | Today | What to try |
|---|---|---|---|
| 3 | a learned vector for each place, added | RoPE: the place turns queries and keys | follow another token and watch the arrows turn; the score stays the same if both tokens move together |
| 4 | LayerNorm | RMSNorm: only divide by the size | tap a number and compare the two rows |
| 5 | every head has its own keys and values | grouped-query attention: several heads share them | switch between 4, 2 and 1 sets and see the memory shrink |
| 9 | GELU | SwiGLU: a gate decides how much gets through | move the gate |

These boxes only show the calculation. The model was not trained this way, so its answer does not change. Step 10 has a table that compares it with large models line by line; tap a name to go to its step.

The table describes models whose design is public. Many makers do not publish theirs, so the app names no products. It also leaves out the training that comes afterwards, with sample answers and feedback, although much of how a large model behaves comes from it.

The code is in `src/modern.js`, the maths in `src/engine.js` (`rms`, `swish`, `turn`, `rotate`).

## The sliders

| Slider | What to watch |
|---|---|
| Temperature | the table compares the chances at T = 1 with those at the temperature you set |
| Top k | 1 to 10, the last notch means all; what is cut turns pale |
| Top p | keeps the best tokens that together reach this share |
| Gate (step 9) | the white line turns with the gate, the pale one is without it |

The sliders of step 12 only show something where the model has a choice. *The cat* is good for that. With *The capital of France is* it is almost certain, and the app says so.

## What the model knows

English and German sentences of these kinds: who has what, twelve capitals, sums up to ten, ten pairs of opposites, six colours, what four animals do, days and numbers in a row. *Who has what* is the most interesting one: the answer stands only in the prompt, so the model must find it there with attention.

## How it was trained

`tools/train/train.py` works in three stages: first lists of words said twice, then shuffled pairs, then the sentences. The first two teach the model to look back and copy. Without them it learns everything else, but keeps guessing at *who has what*. The positions start as sine waves and are then learned like all other numbers.

After training again, run `npm test` and raise the version in `sw.js`.

## Install

Chrome and Edge show an *Install* button. On an iPhone or iPad: *Share*, then *Add to Home Screen*. After the first start the app works without a connection.
