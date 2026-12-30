"""The small world the model learns from: sentences by rule, English and German. Nothing is copied from anywhere."""
import random

CAPITALS = [('France', 'Paris', 'Frankreich', 'Paris'), ('Germany', 'Berlin', 'Deutschland', 'Berlin'), ('Italy', 'Rome', 'Italien', 'Rom'), ('Spain', 'Madrid', 'Spanien', 'Madrid'),
            ('Austria', 'Vienna', 'Österreich', 'Wien'), ('Poland', 'Warsaw', 'Polen', 'Warschau'), ('Japan', 'Tokyo', 'Japan', 'Tokio'), ('Greece', 'Athens', 'Griechenland', 'Athen'),
            ('Norway', 'Oslo', 'Norwegen', 'Oslo'), ('Portugal', 'Lisbon', 'Portugal', 'Lissabon'), ('England', 'London', 'England', 'London'), ('Egypt', 'Cairo', 'Ägypten', 'Kairo')]
NAMES = ['Anna', 'Tom', 'Mia', 'Ben', 'Lena', 'Paul', 'Emma', 'Max']
THINGS = [('dog', 'einen', 'den', 'Hund'), ('cat', 'eine', 'die', 'Katze'), ('ball', 'einen', 'den', 'Ball'), ('book', 'ein', 'das', 'Buch'), ('car', 'ein', 'das', 'Auto'), ('hat', 'einen', 'den', 'Hut'),
          ('horse', 'ein', 'das', 'Pferd'), ('flower', 'eine', 'die', 'Blume'), ('boat', 'ein', 'das', 'Boot'), ('drum', 'eine', 'die', 'Trommel')]
OPPOSITES = [('big', 'small', 'groß', 'klein'), ('hot', 'cold', 'heiß', 'kalt'), ('old', 'new', 'alt', 'neu'), ('fast', 'slow', 'schnell', 'langsam'), ('light', 'dark', 'hell', 'dunkel'),
             ('loud', 'quiet', 'laut', 'leise'), ('good', 'bad', 'gut', 'schlecht'), ('long', 'short', 'lang', 'kurz'), ('full', 'empty', 'voll', 'leer'), ('wet', 'dry', 'nass', 'trocken')]
COLORS = [('sky', 'blue', 'Der Himmel', 'blau'), ('grass', 'green', 'Das Gras', 'grün'), ('sun', 'yellow', 'Die Sonne', 'gelb'), ('snow', 'white', 'Der Schnee', 'weiß'), ('night', 'black', 'Die Nacht', 'schwarz'), ('tomato', 'red', 'Die Tomate', 'rot')]
NUM = ['zero one two three four five six seven eight nine ten'.split(), 'null eins zwei drei vier fünf sechs sieben acht neun zehn'.split()]
DAYS = ['Monday Tuesday Wednesday Thursday Friday Saturday Sunday'.split(), 'Montag Dienstag Mittwoch Donnerstag Freitag Samstag Sonntag'.split()]
# what an animal does, with how often: this is where temperature has something to choose from
DOES = [('cat', 'Die Katze', [('sleeps on the sofa', 'schläft auf dem Sofa', 5), ('drinks milk', 'trinkt Milch', 4), ('sits on the roof', 'sitzt auf dem Dach', 3), ('hunts a mouse', 'jagt eine Maus', 2), ('plays with the ball', 'spielt mit dem Ball', 1)]),
        ('dog', 'Der Hund', [('runs in the garden', 'rennt im Garten', 5), ('sleeps on the sofa', 'schläft auf dem Sofa', 2), ('plays with the ball', 'spielt mit dem Ball', 4), ('eats a bone', 'frisst einen Knochen', 3), ('drinks water', 'trinkt Wasser', 1)]),
        ('bird', 'Der Vogel', [('sings in the garden', 'singt im Garten', 5), ('sits on the roof', 'sitzt auf dem Dach', 4), ('flies over the house', 'fliegt über das Haus', 3), ('drinks water', 'trinkt Wasser', 1)]),
        ('horse', 'Das Pferd', [('runs in the garden', 'rennt im Garten', 3), ('eats grass', 'frisst Gras', 5), ('drinks water', 'trinkt Wasser', 3)])]
cap = lambda s: s[0].upper() + s[1:]


def lookup(r, de, k=None, ask=1, easy=0):
    """Who has what? The answer stands only in the text before, so the model has to look back."""
    k = k or r.choice([2, 2, 3]); who, what = r.sample(NAMES, k), r.sample(THINGS, k); out = [f'{n} hat {t[1]} {t[3]}.' if de else f'{n} has a {t[0]}.' for n, t in zip(who, what)]
    for _ in range(ask):
        i = r.randrange(k); n, t = who[i], what[i]; word = t[3] if de else t[0]
        if r.random() < easy: out.append(f'{n}: {word}.')      # a stepping stone in training: the word before the answer is the very word to look for
        elif de: out.append(f"{n} {r.choice(['sucht', 'holt', 'malt'])} {t[2]} {word}.")
        else: out.append(f"{n} {r.choice(['looks for', 'gets', 'paints'])} the {word}.")
    return ' '.join(out)


def capital(r, de):
    c = r.choice(CAPITALS)
    if r.random() < .75: return f'Die Hauptstadt von {c[2]} ist {c[3]}.' if de else f'The capital of {c[0]} is {c[1]}.'
    return f'{c[3]} ist die Hauptstadt von {c[2]}.' if de else f'{c[1]} is the capital of {c[0]}.'


def plus(r, de):
    a = r.randint(0, 10); b = r.randint(0, 10 - a)
    if r.random() < .3: return f'{a} + {b} = {a + b}.'
    n = NUM[de]; return cap(f"{n[a]} {'plus'} {n[b]} {'ist' if de else 'is'} {n[a + b]}.")


def opposite(r, de):
    o = r.choice(OPPOSITES); a, b = (o[2], o[3]) if de else (o[0], o[1])
    if r.random() < .5: a, b = b, a
    return f'Das Gegenteil von {a} ist {b}.' if de else f'The opposite of {a} is {b}.'


def color(r, de):
    c = r.choice(COLORS); return f'{c[2]} ist {c[3]}.' if de else f'The {c[0]} is {c[1]}.'


def does(r, de):
    a = r.choice(DOES); d = r.choices(a[2], [x[2] for x in a[2]])[0]; return f'{a[1]} {d[1]}.' if de else f'The {a[0]} {d[0]}.'


def row(r, de):
    if r.random() < .5:
        s = r.randrange(7); return ', '.join(DAYS[de][(s + k) % 7] for k in range(r.randint(3, 6))) + '.'
    s = r.randint(0, 6); return cap(', '.join(NUM[de][s:s + r.randint(3, 5)])) + '.'


KINDS = [(lookup, 12), (capital, 3), (plus, 6), (opposite, 2), (color, 1.5), (does, 2.5), (row, 2)]


def doc(r, late=True):
    """One text. Early in training it asks more questions at once, some of them as stepping stones."""
    de = r.random() < .5; k = r.choices(KINDS, [w for _, w in KINDS])[0][0]
    s = (k(r, de, ask=r.choice([1, 1, 1, 2])) if late else k(r, de, ask=r.randint(1, 5), easy=.3)) if k is lookup else k(r, de)
    if k is not lookup and r.random() < .35: s += ' ' + r.choices(KINDS[1:], [w for _, w in KINDS[1:]])[0][0](r, de)
    if k is not lookup and r.random() < .08: s = s.lower()
    return s
