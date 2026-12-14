"""Freakonia: copias ligeras de las fotos que usan las páginas 2.0 (PageSpeed).
Las fotos de las páginas se pixelan al vuelo a 320 px como mucho (img.px, data-pw), así que no hace falta
mandar fotos de 6 MB: busca en los HTML/JS/CSS 2.0 las imágenes de assets/img/ de más de 150 KB, crea una copia
WebP (lado largo 640 px) en assets/img/web/<misma ruta>.webp y cambia la referencia SOLO en esos ficheros.
Los originales se quedan (los usa clasico.html, la web de antes, que no se toca). Los GIF animados no
(recomprimirlos con Pillow los hace más grandes).
Uso: python _opt_imgs.py   (después de añadir fotos grandes a una página)"""
import os, re
from PIL import Image

ROOT = os.path.dirname(os.path.abspath(__file__))
SKIP = {'clasico.html', 'main.js', 'main.css', 'components.css', 'animations.css'}   # la web de antes (css/components.css es la vieja)
MAXS, MINKB = 640, 150
files = []
for d, exts in (('', ('.html',)), ('js', ('.js',)), ('css', ('.css',)), ('js/fk2', ('.js',)), ('css/fk2', ('.css',))):
    for f in os.listdir(os.path.join(ROOT, d)):
        p = os.path.join(ROOT, d, f)
        if f.endswith(exts) and os.path.isfile(p) and not (f in SKIP and d in ('', 'js', 'css')) and not f.startswith('quiz-'): files.append(p)   # quiz-*: solo redirecciones con su og:image

ref = re.compile(r'assets/img/(?!web/|og/|news/)[^"\'()\s>]+?\.(?:jpe?g|png|webp)', re.I)
found = {}
for p in files:
    s = open(p, encoding='utf8').read()
    for m in set(x.group(0) for x in ref.finditer(s)):
        src = os.path.join(ROOT, m)
        if os.path.isfile(src) and os.path.getsize(src) > MINKB * 1024: found.setdefault(m, []).append(p)

def out_path(m):
    return 'assets/img/web/' + os.path.splitext(m[len('assets/img/'):])[0] + '.webp'

for m, users in sorted(found.items()):
    o = out_path(m); dst = os.path.join(ROOT, o); src = os.path.join(ROOT, m)
    if not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(src):
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        im = Image.open(src)
        im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB'); im.thumbnail((MAXS, MAXS), Image.LANCZOS)
        im.save(dst, 'WEBP', quality=82, method=6)
        print('%-52s %6d KB -> %5d KB' % (m, os.path.getsize(src) // 1024, os.path.getsize(dst) // 1024))
    if os.path.getsize(dst) >= os.path.getsize(src): continue   # no ha mejorado: se deja el original
    for p in users:
        s = open(p, encoding='utf8').read(); s2 = s.replace(m, o)
        if s2 != s: open(p, 'w', encoding='utf8', newline='').write(s2)
print('%d imágenes, en %d ficheros' % (len(found), len({u for v in found.values() for u in v})))
