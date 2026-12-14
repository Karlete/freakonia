"""Nostalgia TV: saca un fotograma fijo por serie o peli de sus GIFs (assets/nostalgia/gif/) para las miniaturas
de las fichas de la revista Telefriki: assets/nostalgia/still/[id].webp (160x120).
Elige solo el fotograma más vistoso (contraste y color, sin negros ni fundidos); si uno no convence, se fija en PICK.
Uso: python _gen_nostalgia_stills.py   (después de añadir GIFs; luego node _gen_nostalgia.js)"""
import os, re
from PIL import Image, ImageSequence, ImageStat

ROOT = os.path.dirname(os.path.abspath(__file__))
GIF = os.path.join(ROOT, 'assets', 'nostalgia', 'gif')
OUT = os.path.join(ROOT, 'assets', 'nostalgia', 'still')
# id -> (fichero del GIF, número de fotograma), para cuando el automático no elige bien
PICK = {'animatrix': ('animatrix-3.gif', 40), 'arale': ('arale.gif', 3), 'arcane': ('arcane-2.gif', 10),
        'bella-bestia': ('bella-bestia.gif', 4), 'caballeros-zodiaco': ('caballeros-zodiaco.gif', 6), 'oliver-benji': ('oliver-benji.gif', 8),
        'south-park': ('south-park-3.gif', 4), 'spiderman': ('spiderman.gif', 10), 'your-name': ('your-name.gif', 4),
        'simpson': ('simpson-2.gif', 5), 'mononoke': ('mononoke-2.gif', 10), 'totoro': ('totoro-4.gif', 5), 'ninja-scroll': ('ninja-scroll-4.gif', 18)}

def score(im):
    rgb = im.convert('RGB')
    l = ImageStat.Stat(rgb.convert('L'))
    s = ImageStat.Stat(rgb.convert('HSV').split()[1])
    mean, std = l.mean[0], l.stddev[0]
    pen = 0 if 45 < mean < 215 else 40          # casi negro o casi blanco: fundido
    return std + s.mean[0] * .35 - pen

os.makedirs(OUT, exist_ok=True)
series = {}
for f in sorted(os.listdir(GIF)):
    m = re.fullmatch(r'(.+?)(?:-(\d+))?\.gif', f)
    if m: series.setdefault(m.group(1), []).append(f)
# 'dragon-ball-z' no es 'dragon-ball' + '-z': el regex solo corta sufijos numéricos, así que vale
for sid, files in sorted(series.items()):
    best = None
    if sid in PICK:
        f, n = PICK[sid]; im = Image.open(os.path.join(GIF, f)); im.seek(n); best = (0, im.convert('RGB'), f, n)
    else:
        for f in files:
            im = Image.open(os.path.join(GIF, f)); total = getattr(im, 'n_frames', 1)
            for i, fr in enumerate(ImageSequence.Iterator(im)):
                if total > 3 and (i < total * .15 or i > total * .9): continue   # ni el principio ni el final (fundidos)
                if i % 2: continue
                sc = score(fr)
                if not best or sc > best[0]: best = (sc, fr.convert('RGB'), f, i)
    best[1].save(os.path.join(OUT, sid + '.webp'), 'WEBP', quality=82, method=6)
    print('%-22s <- %s #%d' % (sid, best[2], best[3]))
