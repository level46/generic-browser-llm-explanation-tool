// Translations. To add a language: copy the `en` block, translate it, and add a button in explain.html.
export const DICT = {
  en: {
    'aria.lang': 'Language', 'aria.way': 'The way through the model', 'aria.tokens': 'Tokens of the text', install: 'Install', 'app.about': 'About this app',
    'prompt.label': 'Your prompt', 'prompt.run': 'Send', 'prompt.examples': 'Try',
    'prompt.note': 'A real transformer, trained for this app and calculating in your browser. It is tiny ({n} numbers) and only knows a small world: capitals, sums, opposites, colours, animals, and who has what. Large models have billions of numbers, but do the same maths.',
    'prompt.long': 'That is {n} tokens. This model can read {max}.', 'load.fail': 'The model could not be loaded. Please reload the page.', loading: 'Loading the model…',
    'strip.next': 'Next token', 
    back: 'Back', next: 'Next', 'step': 'Step {i} of {n}', layer: 'Layer', head: 'Head', times: '{n} layers, one after the other',
    formula: 'The formula', worked: 'Worked out', big: 'In large models', rounded: 'Shown rounded, calculated exactly.',
    less: 'negative', more: 'positive', none: '0 %', full: '100 %', others: '{n} more together', sum: 'Sum', token: 'Token', dim: 'number {j}',

    's.tokens': 'Text to tokens', 's.embed': 'Tokens to vectors', 's.position': 'Add the position', 's.norm': 'Normalise', 's.qkv': 'Query, key, value', 's.scores': 'Compare', 's.weights': 'Softmax', 's.mix': 'Collect', 's.mlp': 'Think it over', 's.layers': 'Layer by layer', 's.logits': 'Score every token', 's.sample': 'Pick the next token',

    'tokens.say': 'The model cannot read letters. A tokenizer cuts the text into pieces it knows and swaps each for its number in a fixed list. It starts with single letters and keeps joining the pair that comes first in its list of merges, until no pair is left to join.',
    'tokens.where': 'V is the vocabulary: all {n} tokens this model knows. The dot · stands for a space, which belongs to the word after it.',
    'tokens.steps': 'How “{t}” is joined', 'tokens.merge': 'merge {n}', 'tokens.letters': 'letters', 'tokens.start': '<start> is not in your text. It is put in front of every text, so that the first word has something before it.', 'tokens.unknown': '<?> stands for a character this model has never seen.',
    'tokens.big': 'Vocabularies of 100,000 to 250,000 tokens, built from bytes instead of letters, so there is no unknown character.',

    'embed.say': 'Each token number picks one row of a big table. That row, a vector of {d} numbers, is what the token means to the model. The numbers were learned in training. Tokens used in similar ways end up with similar vectors.',
    'embed.where': 'E is the table with {v} rows and {d} columns. The row with the token’s number is copied out.',
    'embed.row': 'Row {id} of E: the vector of {t}', 'embed.near': 'Closest to {t}', 'embed.nearSay': 'The cosine of the angle between two vectors: 1 means same direction, 0 means nothing in common.',
    'embed.big': 'Vectors of several thousand numbers instead of {d}.',

    'position.say': 'What follows treats all tokens alike, so the model would not know their order. That is why each place in the text has a learned vector of its own, and it is simply added.',
    'position.where': 'i is the place in the text, counted from 0. P is a table with one row for each of the {n} places.',
    'position.token': 'Token {t}', 'position.place': 'Place {i}', 'position.sum': 'Sum: what goes into the first layer',
    'position.big': 'Most turn the queries and keys by an angle that depends on the place (RoPE) instead of adding a vector. The purpose is the same.',

    'norm.say': 'Before each part of a layer, the numbers of every token are brought to the same scale: subtract the mean, divide by the spread. Then each number gets a learned factor and a learned shift. This keeps training stable.',
    'norm.where': 'μ is the mean and σ² the variance of the {d} numbers of this token. γ and β are learned. ε = 0.00001 only prevents a division by zero.',
    'norm.before': 'Before', 'norm.after': 'After', 'norm.big': 'Many leave out the mean and β and only divide by the size (RMSNorm). That is a little faster and works as well.',

    'qkv.say': 'Now the tokens start to exchange information. Three learned matrices make three short vectors from each token. The query asks: what am I looking for? The key says: this is what I have. The value is what gets passed on.',
    'qkv.where': 'x′ is the normalised vector with {d} numbers. Each head has its own three matrices and gets vectors of {k} numbers.',
    'qkv.q': 'Query', 'qkv.k': 'Key', 'qkv.v': 'Value', 'qkv.in': 'Input x′ of {t}', 'qkv.matrix': 'The matrix {m}: {k} rows, {d} columns', 'qkv.out': '{m} of {t}', 'qkv.pick': 'Tap a number of the result to see its row.',
    'qkv.big': 'Dozens of heads in every layer. Often several queries share one key and value, to save memory.',

    'scores.say': 'How well does a query fit a key? Multiply the numbers in pairs and add them up. A large result means: this token matters to me. It is divided by √{k} so that the numbers do not grow with the length of the vectors. A token may only look at itself and back, never ahead.',
    'scores.where': 'Row i is the token that asks, column j the token that is asked. All queries and keys at once are the matrix product QKᵀ.',
    'scores.grid': 'Scores of head {h}: who asks (rows) whom (columns)', 'scores.calc': '{a} asks {b}', 'scores.divide': 'divided by √{k} ({r})', 'scores.masked': '{b} comes after {a}. The score is set to minus infinity, so it will get no weight.',
    'scores.big': 'The grid grows with the square of the text: 100,000 tokens would be 10 billion scores for each head. Much engineering goes into doing this fast.',

    'weights.say': 'Softmax turns the scores of a row into shares that add up to 100 %. Every score goes through the exponential function, so all are positive and large ones stand out. Then each is divided by the sum of the row.',
    'weights.where': 'αᵢⱼ is how much token i takes from token j.', 'weights.grid': 'Attention of head {h}', 'weights.row': 'The row of {t}', 'weights.score': 'Score s', 'weights.exp': 'eˢ', 'weights.share': 'Share α',
    'weights.find': 'Strongest look back from {t}: layer {l}, head {h}',
    'weights.big': 'Exactly the same. Some heads look at the word before, others at the subject of the sentence. Nobody told them to: it comes from training.',

    'mix.say': 'Each token now collects the values of the others, each times its share. The {n} heads do this side by side. Their results are put in a row and mixed by one more matrix. The result is added to what the token already had: nothing is lost, only something added.',
    'mix.where': 'zᵢ is the result of one head. The brackets mean: one after the other. Adding to the input is called the residual connection.',
    'mix.collect': 'Head {h}: what {t} collects', 'mix.share': 'Share α', 'mix.product': 'Product', 'mix.head': 'Head {h}: zᵢ', 'mix.had': 'What {t} had', 'mix.got': 'From attention', 'mix.now': 'Together',
    'mix.big': 'The same steps. During writing, keys and values of earlier tokens are kept (the KV cache), so only the new token has to be calculated.',

    'mlp.say': 'Attention moved information between tokens. Now each token works on its own: its vector is spread out to {f} numbers, each passes a bend called GELU, and a second matrix folds them back to {d}. Much of what a model knows seems to sit here.',
    'mlp.where': 'x″ is the vector after another normalisation. GELU lets positive numbers pass and holds negative ones back. Without the bend, all layers together would be no more than a single matrix.',
    'mlp.neurons': 'The {f} neurons after GELU', 'mlp.curve': 'Neuron {n}', 'mlp.in': 'in', 'mlp.out': 'out', 'mlp.had': 'What {t} had', 'mlp.got': 'From the neurons', 'mlp.now': 'Together: the result of layer {l}',
    'mlp.big': 'Usually SwiGLU, a bend with a gate. Many models have several such blocks and send each token through only a few of them (mixture of experts).',

    'layers.say': 'Normalise, attend, think: that was one layer. The next one does the same with its own matrices. If you read off after each layer what the model would say if it stopped there, you can watch the answer take shape.',
    'layers.where': 'Each layer adds two things to the vector: one from attention, one from the neurons.', 'layers.guess': 'What would follow {t}?', 'layers.0': 'Before layer 1', 'layers.n': 'After layer {l}',
    'layers.pick': 'Choose a layer and go through its maths', 'layers.big': 'Some 30 to 100 layers. Reading off in between like this is called the logit lens.',

    'logits.say': 'After the last layer, the vector is compared with every row of the table from step 2. The better it fits a token, the higher that token’s score. These scores are called logits.',
    'logits.where': 'h is the vector after a last normalisation, Eᵥ the row of token v. One dot product for each of the {n} tokens.', 'logits.top': 'The ten best after {t}', 'logits.calc': 'The score of {t}',
    'logits.big': 'Some use a second table here instead of the one from step 2. The dot product stays the same.',

    'sample.say': 'Softmax turns the scores into chances, and then the next token is drawn. Temperature makes the draw bolder or safer. Top k and top p leave out the unlikely ones. The token drawn is added to the text, and everything starts again from step 1.',
    'sample.where': 'T is the temperature: below 1 the favourite gets stronger, above 1 the others catch up.', 'sample.temp': 'Temperature T', 'sample.k': 'Top k: only the best', 'sample.p': 'Top p: until together', 'sample.all': 'all',
    'sample.table': 'What can follow {t}', 'sample.logit': 'Logit', 'sample.before': 'At T = 1', 'sample.now': 'At T = {x}', 'sample.after': 'After the cut', 'sample.others': '{n} others',
    'sample.sure': 'The model is almost certain here: {t} has {p}. The sliders show little then. They show more where it has a choice.', 'sample.try': 'Try “{x}”', 'sample.draw': 'Draw', 'sample.again': 'Draw again', 'sample.add': 'Add it and start over', 'sample.finish': 'Write to the end',
    'sample.wheel': 'All chances side by side. A random number decides where the draw lands.', 'sample.drawn': 'Random number {r}: that is {t}', 'sample.end': 'The model drew <end>: it considers the text finished.', 'sample.full': 'The text is as long as this model can read.',
    'sample.big': 'Exactly the same, token by token, thousands of times for one long answer.',

    'modern': 'The same with this model’s numbers',
    'modern.note': 'Only to show the calculation: this small model was not trained this way, and its answer does not change.',
    'modern.position.where': 'The {k} numbers of a query or key form {p} pairs. Rₘ turns pair m, i is the place in the text. The first pair turns fast, the last one very slowly.',
    'modern.position.turn': 'The query of {t} at place {i}, turned',
    'modern.position.pair': 'Pair {m}',
    'modern.position.why': 'Why this works: q · k with the key of the token before',
    'modern.position.at': 'Query at place {i}, key at place {j}',
    'modern.position.same': 'Moved together, the score stays the same: only the distance counts. If the distance changes, the score changes too.',
    'modern.norm.where': 'The mean stays in, and there is no shift β. The root is the size of the vector per number, called the root mean square.',
    'modern.norm.was': 'LayerNorm, before γ and β',
    'modern.norm.is': 'RMSNorm, before γ',
    'modern.norm.size': 'Root mean square',
    'modern.norm.say': 'The mean of these {d} numbers is {m}. RMSNorm leaves it in, so the two rows differ a little. Models learn just as well with that.',
    'modern.qkv.where': 'h is the head that asks, g the group it belongs to. All heads of a group use the same keys and values. This is called grouped-query attention.',
    'modern.qkv.sets': 'Sets of keys and values',
    'modern.qkv.many': '{n} sets',
    'modern.qkv.one': '1 set',
    'modern.qkv.learned': 'Learned numbers in W_K and W_V, each layer',
    'modern.qkv.kept': 'Keys and values to keep for each token',
    'modern.qkv.full': 'The same for {n} tokens',
    'modern.qkv.own': 'This is how the small model does it: every head has its own set.',
    'modern.qkv.shared': 'Only {p} % of the memory. With a million tokens and dozens of layers, this can decide whether a model fits on a chip.',
    'modern.mlp.where': '⊙ multiplies number by number. W₃ is a third learned matrix. Its result, the gate, decides how much of each neuron gets through.',
    'modern.mlp.pale': 'Pale line: GELU, for comparison.', 'modern.mlp.through': 'White: what gets through. Pale: without the gate.',
    'modern.mlp.gate': 'The gate, to try out',
    'modern.mlp.say': 'This model has no W₃, so you set the gate yourself. At 0 nothing gets through, below 0 the sign flips.',
    'compare': 'This model and today’s large ones',
    'compare.here': 'Here',
    'compare.large': 'Large models',
    'compare.vocab': 'Vocabulary',
    'compare.vocab.large': '100,000 to 250,000',
    'compare.ctx': 'Longest text',
    'compare.tokens': '{n} tokens',
    'compare.ctx.large': '100,000 to a million tokens',
    'compare.d': 'Numbers per vector',
    'compare.d.large': 'several thousand',
    'compare.position': 'Position',
    'compare.position.here': 'learned vector, added',
    'compare.position.large': 'rotation of q and k (RoPE)',
    'compare.norm': 'Normalisation',
    'compare.norm.here': 'LayerNorm',
    'compare.norm.large': 'mostly RMSNorm',
    'compare.heads': 'Attention',
    'compare.heads.large': 'dozens, often sharing keys',
    'compare.mlp': 'Neurons',
    'compare.mlp.large': 'many thousand, SwiGLU, sometimes with experts',
    'compare.layers': 'Layers',
    'compare.layers.large': 'some 30 to 100',
    'compare.size': 'Learned numbers',
    'compare.size.large': 'billions, some over a trillion',
    'compare.same': 'The same in both: tokens, the scores q · k, softmax, adding to the vector, logits and drawing the next token. The right column describes models whose design is public. Not every maker publishes it.',
    'compare.after': 'Not shown here: large models are trained further, with sample answers and feedback. Much of how they behave comes from that. The maths stays the same.',
    'compare.heads.here': '{n} heads, each with its own keys',
    'compare.mlp.here': '{n} neurons, GELU',
  },
  de: {
    'aria.lang': 'Sprache', 'aria.way': 'Der Weg durch das Modell', 'aria.tokens': 'Tokens des Textes', install: 'Installieren', 'app.about': 'Über diese App',
    'prompt.label': 'Dein Prompt', 'prompt.run': 'Senden', 'prompt.examples': 'Probier',
    'prompt.note': 'Ein echter Transformer, für diese App trainiert, der in deinem Browser rechnet. Er ist winzig ({n} Zahlen) und kennt nur eine kleine Welt: Hauptstädte, Plusaufgaben, Gegenteile, Farben, Tiere und wer was hat. Große Modelle haben Milliarden Zahlen, rechnen aber genauso.',
    'prompt.long': 'Das sind {n} Tokens. Dieses Modell kann {max} lesen.', 'load.fail': 'Das Modell konnte nicht geladen werden. Bitte lade die Seite neu.', loading: 'Das Modell wird geladen…',
    'strip.next': 'Nächstes Token', 
    back: 'Zurück', next: 'Weiter', 'step': 'Schritt {i} von {n}', layer: 'Schicht', head: 'Kopf', times: '{n} Schichten nacheinander',
    formula: 'Die Formel', worked: 'Nachgerechnet', big: 'In großen Modellen', rounded: 'Gerundet angezeigt, genau gerechnet.',
    less: 'negativ', more: 'positiv', none: '0 %', full: '100 %', others: '{n} weitere zusammen', sum: 'Summe', token: 'Token', dim: 'Zahl {j}',

    's.tokens': 'Vom Text zu Tokens', 's.embed': 'Von Tokens zu Vektoren', 's.position': 'Position dazu', 's.norm': 'Normieren', 's.qkv': 'Query, Key, Value', 's.scores': 'Vergleichen', 's.weights': 'Softmax', 's.mix': 'Einsammeln', 's.mlp': 'Verarbeiten', 's.layers': 'Schicht für Schicht', 's.logits': 'Jedes Token bewerten', 's.sample': 'Nächstes Token ziehen',

    'tokens.say': 'Das Modell kann keine Buchstaben lesen. Ein Tokenizer zerlegt den Text in Stücke, die es kennt, und ersetzt jedes durch seine Nummer in einer festen Liste. Er beginnt mit einzelnen Buchstaben und fügt immer das Paar zusammen, das in seiner Liste am weitesten vorn steht, bis keines mehr übrig ist.',
    'tokens.where': 'V ist das Vokabular: alle {n} Tokens, die dieses Modell kennt. Der Punkt · steht für ein Leerzeichen. Es gehört zum Wort danach.',
    'tokens.steps': 'So entsteht „{t}“', 'tokens.merge': 'Paar {n}', 'tokens.letters': 'Buchstaben', 'tokens.start': '<start> steht nicht in deinem Text. Es kommt vor jeden Text, damit auch das erste Wort etwas vor sich hat.', 'tokens.unknown': '<?> steht für ein Zeichen, das dieses Modell nie gesehen hat.',
    'tokens.big': 'Vokabulare mit 100.000 bis 250.000 Tokens. Sie sind aus Bytes statt aus Buchstaben gebaut, darum gibt es kein unbekanntes Zeichen.',

    'embed.say': 'Jede Tokennummer wählt eine Zeile einer großen Tabelle. Diese Zeile, ein Vektor aus {d} Zahlen, ist das, was das Token für das Modell bedeutet. Die Zahlen stammen aus dem Training. Tokens, die ähnlich verwendet werden, bekommen ähnliche Vektoren.',
    'embed.where': 'E ist die Tabelle mit {v} Zeilen und {d} Spalten. Die Zeile mit der Nummer des Tokens wird herauskopiert.',
    'embed.row': 'Zeile {id} von E: der Vektor von {t}', 'embed.near': 'Am nächsten an {t}', 'embed.nearSay': 'Der Kosinus des Winkels zwischen zwei Vektoren: 1 heißt gleiche Richtung, 0 heißt nichts gemeinsam.',
    'embed.big': 'Vektoren mit mehreren tausend Zahlen statt {d}.',

    'position.say': 'Was danach kommt, behandelt alle Tokens gleich. Das Modell wüsste also nicht, in welcher Reihenfolge sie stehen. Darum hat jeder Platz im Text einen eigenen gelernten Vektor, und der wird einfach addiert.',
    'position.where': 'i ist der Platz im Text, ab 0 gezählt. P ist eine Tabelle mit einer Zeile für jeden der {n} Plätze.',
    'position.token': 'Token {t}', 'position.place': 'Platz {i}', 'position.sum': 'Summe: das geht in die erste Schicht',
    'position.big': 'Die meisten addieren keinen Vektor, sondern drehen Queries und Keys um einen Winkel, der vom Platz abhängt (RoPE). Der Zweck ist derselbe.',

    'norm.say': 'Vor jedem Teil einer Schicht werden die Zahlen jedes Tokens auf denselben Maßstab gebracht: Mittelwert abziehen, durch die Streuung teilen. Danach bekommt jede Zahl einen gelernten Faktor und eine gelernte Verschiebung. Das hält das Training stabil.',
    'norm.where': 'μ ist der Mittelwert und σ² die Varianz der {d} Zahlen dieses Tokens. γ und β sind gelernt. ε = 0,00001 verhindert nur, dass durch null geteilt wird.',
    'norm.before': 'Vorher', 'norm.after': 'Nachher', 'norm.big': 'Viele lassen Mittelwert und β weg und teilen nur durch die Größe (RMSNorm). Das ist etwas schneller und funktioniert genauso gut.',

    'qkv.say': 'Jetzt tauschen die Tokens Informationen aus. Drei gelernte Matrizen machen aus jedem Token drei kurze Vektoren. Die Query fragt: Was suche ich? Der Key sagt: Das habe ich. Der Value ist das, was weitergegeben wird.',
    'qkv.where': 'x′ ist der normierte Vektor mit {d} Zahlen. Jeder Kopf hat seine eigenen drei Matrizen und bekommt Vektoren mit {k} Zahlen.',
    'qkv.q': 'Query', 'qkv.k': 'Key', 'qkv.v': 'Value', 'qkv.in': 'Eingang x′ von {t}', 'qkv.matrix': 'Die Matrix {m}: {k} Zeilen, {d} Spalten', 'qkv.out': '{m} von {t}', 'qkv.pick': 'Tippe auf eine Zahl im Ergebnis, um ihre Zeile zu sehen.',
    'qkv.big': 'Dutzende Köpfe in jeder Schicht. Oft teilen sich mehrere Queries einen Key und Value, um Speicher zu sparen.',

    'scores.say': 'Wie gut passt eine Query zu einem Key? Die Zahlen paarweise multiplizieren und alles addieren. Ein großes Ergebnis heißt: Dieses Token ist wichtig für mich. Geteilt wird durch √{k}, damit die Zahlen nicht mit der Länge der Vektoren wachsen. Ein Token darf nur auf sich selbst und zurück schauen, nie nach vorn.',
    'scores.where': 'Zeile i ist das Token, das fragt, Spalte j das gefragte. Alle Queries und Keys auf einmal ergeben das Matrixprodukt QKᵀ.',
    'scores.grid': 'Punkte von Kopf {h}: wer fragt (Zeilen) wen (Spalten)', 'scores.calc': '{a} fragt {b}', 'scores.divide': 'geteilt durch √{k} ({r})', 'scores.masked': '{b} steht hinter {a}. Der Wert wird auf minus unendlich gesetzt und bekommt dadurch kein Gewicht.',
    'scores.big': 'Das Gitter wächst mit dem Quadrat der Textlänge: 100.000 Tokens wären 10 Milliarden Werte für jeden Kopf. In das schnelle Rechnen fließt viel Arbeit.',

    'weights.say': 'Softmax macht aus den Werten einer Zeile Anteile, die zusammen 100 % ergeben. Jeder Wert geht durch die Exponentialfunktion. So werden alle positiv, und große stechen heraus. Dann wird jeder durch die Summe der Zeile geteilt.',
    'weights.where': 'αᵢⱼ ist, wie viel Token i von Token j übernimmt.', 'weights.grid': 'Aufmerksamkeit von Kopf {h}', 'weights.row': 'Die Zeile von {t}', 'weights.score': 'Wert s', 'weights.exp': 'eˢ', 'weights.share': 'Anteil α',
    'weights.find': 'Stärkster Blick zurück von {t}: Schicht {l}, Kopf {h}',
    'weights.big': 'Genau dasselbe. Manche Köpfe schauen auf das Wort davor, andere auf das Subjekt des Satzes. Das hat ihnen niemand vorgegeben, es entsteht im Training.',

    'mix.say': 'Jedes Token sammelt nun die Values der anderen ein, jeden mal seinen Anteil. Die {n} Köpfe tun das nebeneinander. Ihre Ergebnisse werden aneinandergehängt und von einer weiteren Matrix gemischt. Das Ergebnis wird zu dem addiert, was das Token schon hatte: Nichts geht verloren, es kommt nur etwas dazu.',
    'mix.where': 'zᵢ ist das Ergebnis eines Kopfes. Die Klammern bedeuten: hintereinander. Das Addieren zum Eingang heißt Residualverbindung.',
    'mix.collect': 'Kopf {h}: was {t} einsammelt', 'mix.share': 'Anteil α', 'mix.product': 'Produkt', 'mix.head': 'Kopf {h}: zᵢ', 'mix.had': 'Was {t} hatte', 'mix.got': 'Aus der Attention', 'mix.now': 'Zusammen',
    'mix.big': 'Dieselben Schritte. Beim Schreiben werden Keys und Values früherer Tokens aufgehoben (KV-Cache), damit nur das neue Token gerechnet werden muss.',

    'mlp.say': 'Die Attention hat Informationen zwischen Tokens bewegt. Jetzt arbeitet jedes Token für sich: Sein Vektor wird auf {f} Zahlen aufgefächert, jede geht durch einen Knick namens GELU, und eine zweite Matrix faltet sie wieder auf {d} zusammen. Vieles von dem, was ein Modell weiß, scheint hier zu stecken.',
    'mlp.where': 'x″ ist der Vektor nach einer weiteren Normierung. GELU lässt positive Zahlen durch und hält negative zurück. Ohne diesen Knick wären alle Schichten zusammen nicht mehr als eine einzige Matrix.',
    'mlp.neurons': 'Die {f} Neuronen nach GELU', 'mlp.curve': 'Neuron {n}', 'mlp.in': 'hinein', 'mlp.out': 'heraus', 'mlp.had': 'Was {t} hatte', 'mlp.got': 'Aus den Neuronen', 'mlp.now': 'Zusammen: das Ergebnis von Schicht {l}',
    'mlp.big': 'Meist SwiGLU, ein Knick mit einem Tor. Viele Modelle haben mehrere solche Blöcke und schicken jedes Token nur durch wenige davon (Mixture of Experts).',

    'layers.say': 'Normieren, Attention, Verarbeiten: Das war eine Schicht. Die nächste macht dasselbe mit eigenen Matrizen. Liest man nach jeder Schicht ab, was das Modell sagen würde, wenn es hier aufhörte, sieht man die Antwort entstehen.',
    'layers.where': 'Jede Schicht addiert zweimal etwas zum Vektor: einmal aus der Attention, einmal aus den Neuronen.', 'layers.guess': 'Was käme nach {t}?', 'layers.0': 'Vor Schicht 1', 'layers.n': 'Nach Schicht {l}',
    'layers.pick': 'Wähle eine Schicht und geh ihre Rechnung durch', 'layers.big': 'Etwa 30 bis 100 Schichten. Dieses Ablesen zwischendurch heißt Logit Lens.',

    'logits.say': 'Nach der letzten Schicht wird der Vektor mit jeder Zeile der Tabelle aus Schritt 2 verglichen. Je besser er zu einem Token passt, desto höher dessen Wert. Diese Werte heißen Logits.',
    'logits.where': 'h ist der Vektor nach einer letzten Normierung, Eᵥ die Zeile von Token v. Ein Skalarprodukt für jedes der {n} Tokens.', 'logits.top': 'Die zehn besten nach {t}', 'logits.calc': 'Der Wert von {t}',
    'logits.big': 'Manche benutzen hier eine zweite Tabelle statt der aus Schritt 2. Das Skalarprodukt bleibt gleich.',

    'sample.say': 'Softmax macht aus den Werten Wahrscheinlichkeiten, dann wird das nächste Token gezogen. Die Temperatur macht die Ziehung mutiger oder vorsichtiger. Top k und Top p lassen Unwahrscheinliches weg. Das gezogene Token kommt an den Text, und alles beginnt wieder bei Schritt 1.',
    'sample.where': 'T ist die Temperatur: Unter 1 wird der Favorit stärker, über 1 holen die anderen auf.', 'sample.temp': 'Temperatur T', 'sample.k': 'Top k: nur die besten', 'sample.p': 'Top p: bis zusammen', 'sample.all': 'alle',
    'sample.table': 'Was auf {t} folgen kann', 'sample.logit': 'Logit', 'sample.before': 'Bei T = 1', 'sample.now': 'Bei T = {x}', 'sample.after': 'Nach dem Schnitt', 'sample.others': '{n} weitere',
    'sample.sure': 'Hier ist sich das Modell fast sicher: {t} hat {p}. Dann zeigen die Regler wenig. Mehr zeigen sie, wo es die Wahl hat.', 'sample.try': '„{x}“ ausprobieren', 'sample.draw': 'Ziehen', 'sample.again': 'Noch einmal ziehen', 'sample.add': 'Anhängen und von vorn', 'sample.finish': 'Zu Ende schreiben',
    'sample.wheel': 'Alle Chancen nebeneinander. Eine Zufallszahl entscheidet, wo die Ziehung landet.', 'sample.drawn': 'Zufallszahl {r}: das ist {t}', 'sample.end': 'Das Modell hat <end> gezogen: Es hält den Text für fertig.', 'sample.full': 'Der Text ist so lang, wie dieses Modell lesen kann.',
    'sample.big': 'Genau dasselbe, Token für Token, tausende Male für eine lange Antwort.',

    'modern': 'Dasselbe mit den Zahlen dieses Modells',
    'modern.note': 'Nur um die Rechnung zu zeigen: Dieses kleine Modell wurde nicht so trainiert, und seine Antwort ändert sich nicht.',
    'modern.position.where': 'Die {k} Zahlen einer Query oder eines Keys bilden {p} Paare. Rₘ dreht Paar m, i ist der Platz im Text. Das erste Paar dreht sich schnell, das letzte sehr langsam.',
    'modern.position.turn': 'Die Query von {t} an Platz {i}, gedreht',
    'modern.position.pair': 'Paar {m}',
    'modern.position.why': 'Warum das klappt: q · k mit dem Key des Tokens davor',
    'modern.position.at': 'Query an Platz {i}, Key an Platz {j}',
    'modern.position.same': 'Gemeinsam verschoben bleibt der Wert gleich: Nur der Abstand zählt. Ändert sich der Abstand, ändert sich auch der Wert.',
    'modern.norm.where': 'Der Mittelwert bleibt drin, und es gibt keine Verschiebung β. Die Wurzel ist die Größe des Vektors je Zahl, der quadratische Mittelwert.',
    'modern.norm.was': 'LayerNorm, vor γ und β',
    'modern.norm.is': 'RMSNorm, vor γ',
    'modern.norm.size': 'Quadratischer Mittelwert',
    'modern.norm.say': 'Der Mittelwert dieser {d} Zahlen ist {m}. RMSNorm lässt ihn drin, darum unterscheiden sich die beiden Reihen ein wenig. Modelle lernen damit genauso gut.',
    'modern.qkv.where': 'h ist der Kopf, der fragt, g die Gruppe, zu der er gehört. Alle Köpfe einer Gruppe benutzen dieselben Keys und Values. Das heißt Grouped-Query Attention.',
    'modern.qkv.sets': 'Sätze von Keys und Values',
    'modern.qkv.many': '{n} Sätze',
    'modern.qkv.one': '1 Satz',
    'modern.qkv.learned': 'Gelernte Zahlen in W_K und W_V, je Schicht',
    'modern.qkv.kept': 'Keys und Values, die je Token aufgehoben werden',
    'modern.qkv.full': 'Dasselbe für {n} Tokens',
    'modern.qkv.own': 'So macht es das kleine Modell: Jeder Kopf hat seinen eigenen Satz.',
    'modern.qkv.shared': 'Nur {p} % des Speichers. Bei einer Million Tokens und Dutzenden Schichten kann das entscheiden, ob ein Modell auf einen Chip passt.',
    'modern.mlp.where': '⊙ multipliziert Zahl für Zahl. W₃ ist eine dritte gelernte Matrix. Ihr Ergebnis, das Tor, entscheidet, wie viel von jedem Neuron durchkommt.',
    'modern.mlp.pale': 'Blasse Linie: GELU zum Vergleich.', 'modern.mlp.through': 'Weiß: was durchkommt. Blass: ohne Tor.',
    'modern.mlp.gate': 'Das Tor, zum Ausprobieren',
    'modern.mlp.say': 'Dieses Modell hat kein W₃, darum stellst du das Tor selbst ein. Bei 0 kommt nichts durch, unter 0 dreht sich das Vorzeichen um.',
    'compare': 'Dieses Modell und die großen von heute',
    'compare.here': 'Hier',
    'compare.large': 'Große Modelle',
    'compare.vocab': 'Vokabular',
    'compare.vocab.large': '100.000 bis 250.000',
    'compare.ctx': 'Längster Text',
    'compare.tokens': '{n} Tokens',
    'compare.ctx.large': '100.000 bis eine Million Tokens',
    'compare.d': 'Zahlen je Vektor',
    'compare.d.large': 'mehrere tausend',
    'compare.position': 'Position',
    'compare.position.here': 'gelernter Vektor, addiert',
    'compare.position.large': 'Drehung von q und k (RoPE)',
    'compare.norm': 'Normierung',
    'compare.norm.here': 'LayerNorm',
    'compare.norm.large': 'meist RMSNorm',
    'compare.heads': 'Attention',
    'compare.heads.large': 'Dutzende, oft mit gemeinsamen Keys',
    'compare.mlp': 'Neuronen',
    'compare.mlp.large': 'viele tausend, SwiGLU, teils mit Experten',
    'compare.layers': 'Schichten',
    'compare.layers.large': 'etwa 30 bis 100',
    'compare.size': 'Gelernte Zahlen',
    'compare.size.large': 'Milliarden, manche über eine Billion',
    'compare.same': 'In beiden gleich: Tokens, die Werte q · k, Softmax, das Addieren zum Vektor, Logits und das Ziehen des nächsten Tokens. Die rechte Spalte beschreibt Modelle, deren Bauart öffentlich ist. Nicht jeder Hersteller legt sie offen.',
    'compare.after': 'Hier nicht zu sehen: Große Modelle werden danach weiter trainiert, mit Beispielantworten und Rückmeldungen. Vieles an ihrem Verhalten kommt daher. Die Rechnung bleibt dieselbe.',
    'compare.heads.here': '{n} Köpfe, jeder mit eigenen Keys',
    'compare.mlp.here': '{n} Neuronen, GELU',
  },
};

/** Prompts to start with. */
export const EXAMPLES = {
  en: ['Anna has a dog. Tom has a cat. Anna looks for the', 'The capital of France is', 'Two plus three is', 'The opposite of big is', 'The cat'],
  de: ['Anna hat einen Hund. Tom hat ein Buch. Anna sucht', 'Die Hauptstadt von Italien ist', 'Zwei plus drei ist', 'Das Gegenteil von groß ist', 'Die Katze'],
};

let lang = (() => {
  try {
    const saved = localStorage.getItem('gblx:lang');
    if (saved && DICT[saved]) return saved;
  } catch { /* ignore */ }
  return (globalThis.navigator?.language || 'en').toLowerCase().startsWith('de') ? 'de' : 'en';
})();

export const getLang = () => lang;
export function setLang(l) {
  if (!DICT[l]) return;
  lang = l;
  try { localStorage.setItem('gblx:lang', l); } catch { /* ignore */ }
  applyStatic();
}

/** Translate a key; `{name}` placeholders are filled from vars. */
export function t(key, vars = {}) {
  return (DICT[lang][key] ?? DICT.en[key] ?? key).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
}

/** A number the way the language writes it, with a real minus sign. */
export function num(v, digits = 2) {
  const s = v.toLocaleString(lang, { minimumFractionDigits: digits, maximumFractionDigits: digits }).replace('-', '−');
  return /[1-9]/.test(s) ? s : s.replace('−', '');
}
export const percent = (v) => (v > 0 && v < .001 ? '< ' + num(.1, 1) : num(v * 100, v < .0995 ? 1 : 0)) + ' %';

export function applyStatic(root = document) {
  document.documentElement.lang = lang;
  root.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  root.querySelectorAll('[data-i18n-aria]').forEach((el) => el.setAttribute('aria-label', t(el.dataset.i18nAria)));
  root.querySelectorAll('[data-lang]').forEach((el) => { const on = el.dataset.lang === lang; el.classList.toggle('on', on); el.setAttribute('aria-pressed', on); });
}
