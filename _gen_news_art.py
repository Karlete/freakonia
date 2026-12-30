# Freakonia 2.0 · imágenes por defecto de las noticias (una escena pixel art por categoría)
#   python _gen_news_art.py            → assets/img/news/cuarto/[topic]-[n].webp (640×360, sin pérdida)
#   python _gen_news_art.py --sheet F  → además, una hoja con todas en F (para revisarlas)
# Se dibujan a 160×90 con la paleta del cuarto (css/fk2/tokens.css: colores --c-* y sus ×0.72 / ×0.48)
# y se escalan ×4 con vecino más próximo. Las páginas las enseñan tal cual (sin el tramado de las fotos):
# ver ART en js/article-clip.js, js/news-board.js y js/room.js.
import io, os, sys, random
from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont

ROOT = os.path.dirname(os.path.abspath(__file__))
P = lambda *a: os.path.join(ROOT, *a)
W, H, K = 160, 90, 4

# ── Paleta (tokens.css) ────────────────────────────────────────────────
INK, PAPER, PAPERL = '#2b211c', '#efe4cc', '#fff8e6'
WOOD, FELT, RED, DENIM = '#8a5a3b', '#3e6b50', '#c8412f', '#3c5a8f'
POSTIT, ORANGE, SKY, GREY = '#f2c14e', '#d98c3a', '#9ec7d8', '#5a5550'
DARK, SHADOW, TV, LAMP, GOLD = '#14121a', '#2a2430', '#6fc3c9', '#f0a04b', '#c9a13c'
STEEL, PURPLE, OKN = '#2e3a4a', '#6b4c8f', '#5a8f5e'
TVP, TVPL, PRIMER = '#d9cfb8', '#a89d86', '#8f8774'
DOT1, DOT2 = '#d9cbb0', '#e3d6bc'

def hx(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def m(h, k): return '#%02x%02x%02x' % tuple(round(v * k) for v in hx(h))

def font(name, size):
    t = TTFont(P('assets', 'fonts', 'fk2', name + '.woff2')); t.flavor = None
    b = io.BytesIO(); t.save(b); b.seek(0)
    return ImageFont.truetype(b, size)
S8, S16 = font('silkscreen', 8), font('silkscreen', 16)

class Cv:
    def __init__(s, bg=PAPER):
        s.im = Image.new('RGB', (W, H), bg); s.d = ImageDraw.Draw(s.im); s.d.fontmode = '1'
    def p(s, x, y, c):
        if 0 <= x < W and 0 <= y < H: s.im.putpixel((x, y), hx(c))
    def r(s, x, y, w, h, c):
        if w > 0 and h > 0: s.d.rectangle([x, y, x + w - 1, y + h - 1], fill=c)
    def box(s, x, y, w, h, c, o=INK, hi=None, lo=None):
        s.r(x, y, w, h, o); s.r(x + 1, y + 1, w - 2, h - 2, c)
        if hi: s.r(x + 1, y + 1, w - 2, 1, hi); s.r(x + 1, y + 1, 1, h - 2, hi)
        if lo: s.r(x + 1, y + h - 2, w - 2, 1, lo); s.r(x + w - 2, y + 1, 1, h - 2, lo)
    def dith(s, x, y, w, h, c, par=0):
        for j in range(h):
            for i in range(w):
                if (x + i + y + j) % 2 == par: s.p(x + i, y + j, c)
    def poly(s, pts, c, o=INK): s.d.polygon(pts, fill=c, outline=o)
    def ln(s, pts, c, w=1): s.d.line(pts, fill=c, width=w)
    def ell(s, x, y, w, h, c, o=INK): s.d.ellipse([x, y, x + w - 1, y + h - 1], fill=c, outline=o)
    def tw(s, t, f=S8): b = f.getbbox(t); return b[2] - b[0]
    def t(s, x, y, txt, c, f=S8, sh=None):
        b = f.getbbox(txt); x -= b[0]; y -= b[1]
        if sh: s.d.text((x + 1, y + 1), txt, font=f, fill=sh)
        s.d.text((x, y), txt, font=f, fill=c)
    def tc(s, cx, y, txt, c, f=S8, sh=None): s.t(cx - s.tw(txt, f) // 2, y, txt, c, f, sh)
    def spr(s, x, y, rows, pal, k=1):
        for j, row in enumerate(rows):
            for i, ch in enumerate(row):
                if ch in pal: s.r(x + i * k, y + j * k, k, k, pal[ch])
    def glow(s, cx, cy, rad, c):
        for y in range(cy - rad, cy + rad):
            for x in range(cx - rad, cx + rad):
                dd = (x - cx) ** 2 + (y - cy) ** 2
                if dd < rad * rad and (dd < (rad * rad) // 3 or (x + y) % 2 == 0) and (x * 3 + y) % 2 == 0: s.p(x, y, c)

# ── Fondos ─────────────────────────────────────────────────────────────
def wall(c, y1, base=PAPER, d1=DOT1, d2=DOT2):
    c.r(0, 0, W, y1, base)
    for y in range(0, y1, 8):
        for x in range(0, W, 8): c.p(x + 1, y + 1, d1); c.p(x + 5, y + 5, d2)

def desk(c, y0, top=WOOD, seed=1):
    rng = random.Random(seed)
    c.r(0, y0, W, H - y0, top); c.r(0, y0, W, 1, INK); c.r(0, y0 + 1, W, 1, ORANGE if top == WOOD else m(top, .72))
    for yy in range(y0 + 6, H, 6):
        c.r(0, yy, W, 1, m(top, .72))
        for _ in range(2):
            x = rng.randrange(W); c.r(x, yy - 5, 1, 5, m(top, .72))

def stone(c, y1, base=GREY):
    c.r(0, 0, W, y1, base); lo = m(base, .72)
    for j, y in enumerate(range(0, y1, 7)):
        c.r(0, y, W, 1, lo)
        for x in range((j % 2) * 9, W, 18): c.r(x, y, 1, 7, lo); c.r(x + 1, y + 1, 4, 1, TVPL)

def felt_grid(c, y0=0, base=FELT, step=10):
    c.r(0, y0, W, H - y0, base)
    for y in range(y0 + step // 2, H, step): c.r(0, y, W, 1, m(base, .72))
    for x in range(step // 2, W, step): c.r(x, y0, 1, H - y0, m(base, .72))

def shadow(c, x, y, w, h, base):
    c.dith(x, y, w, h, m(base, .72))

# ── Piezas que se repiten ──────────────────────────────────────────────
def knight(c, x, y, tab=RED, tab2=DENIM, armor=TVPL, legs=None, k=1):
    """Caballero a pie, 11×20 (x,y = esquina de arriba)."""
    legs = legs or armor
    c.spr(x, y, [
        '....k......',
        '...krk.....',
        '..kaaak....',
        '..kakkak...',
        '..kaaaak...',
        '...kkkk....',
        '.kkttuukk..',
        'kaaktuukaak',
        'ka.kttuuk.k',
        'ka.kttuuk.k',
        'kk.kttuuk.k',
        '...kttuuk..',
        '...kkkkkk..',
        '...kll.llk.',
        '...kll.llk.',
        '...kll.llk.',
        '..kkkk.kkkk',
    ], {'k': INK, 'a': armor, 'r': RED, 't': tab, 'u': tab2, 'l': legs}, k)

def card(c, x, y, frame, art, sky, w=18, h=24):
    c.box(x, y, w, h, frame, hi=m(frame, 1) if frame == PAPERL else None, lo=m(frame, .72))
    aw, ah = w - 4, h // 2 - 3
    c.r(x + 2, y + 3, aw, ah, sky)
    c.poly([(x + 2, y + 2 + ah), (x + 2 + aw // 3, y + 5), (x + 2 + 2 * aw // 3, y + 2 + ah)], art, art)
    c.r(x + 2, y + 2, aw, 1, INK); c.r(x + 2, y + 3 + ah, aw, 1, INK)
    c.r(x + 2, y + 5 + ah, aw, h - ah - 8, PAPER)
    for k in range(y + 7 + ah, y + h - 3, 2): c.r(x + 3, k, aw - 3, 1, TVPL)

def die6(c, x, y, s, col, pip=PAPERL):
    c.poly([(x, y + 3), (x + 3, y), (x + s + 3, y), (x + s, y + 3)], m(col, 1), INK)
    c.poly([(x + s, y + 3), (x + s + 3, y), (x + s + 3, y + s), (x + s, y + s + 3)], m(col, .72), INK)
    c.box(x, y + 3, s + 1, s + 1, col)
    q = s // 4
    for (i, j) in ((1, 1), (2, 2), (3, 3), (1, 3), (3, 1)): c.r(x + i * q - 1, y + 3 + j * q - 1, 2, 2, pip)

def trophy(c, x, y):
    c.box(x + 2, y, 16, 12, POSTIT, hi=PAPERL, lo=m(POSTIT, .72))
    c.box(x - 1, y + 2, 4, 7, POSTIT); c.r(x, y + 3, 2, 5, m(POSTIT, .72))
    c.box(x + 17, y + 2, 4, 7, POSTIT); c.r(x + 18, y + 3, 2, 5, m(POSTIT, .72))
    c.box(x + 8, y + 11, 4, 5, GOLD); c.box(x + 4, y + 15, 12, 5, WOOD, hi=ORANGE)

# ══ GAMING ══════════════════════════════════════════════════════════════
def gaming_1():
    c = Cv(); wall(c, 60); desk(c, 60)
    c.r(114, 12, 4, 48, m(PAPER, .72))
    c.box(38, 8, 76, 54, TVP, hi=PAPERL, lo=TVPL)
    c.box(43, 12, 56, 44, DARK)
    sx, sy = 45, 14
    c.r(sx, sy, 52, 40, SKY)
    for (x, y) in ((49, 19), (76, 23)): c.r(x, y, 9, 2, PAPERL); c.r(x + 2, y - 1, 5, 1, PAPERL)
    c.r(sx, sy + 32, 52, 8, ORANGE); c.r(sx, sy + 32, 52, 2, OKN)
    for i in range(sx + 2, sx + 52, 5): c.r(i, sy + 34, 1, 6, m(ORANGE, .72))
    c.r(sx, sy + 37, 52, 1, m(ORANGE, .72))
    c.box(70, sy + 22, 16, 4, WOOD)
    for x in (72, 77, 82): c.r(x, sy + 17, 2, 3, POSTIT); c.p(x, sy + 17, PAPERL)
    c.spr(55, sy + 24, ['.rrr.', 'rrrrr', '.ppp.', '.ddd.', 'ddddd', 'd...d', 'k...k', 'kk.kk'],
          {'r': RED, 'p': PAPERL, 'd': DENIM, 'k': INK})
    c.spr(86, sy + 27, ['.www.', 'wkwkw', 'wwwww', '.w.w.', 'kk.kk'], {'w': PURPLE, 'k': INK})
    c.r(sx + 1, sy + 1, 6, 1, PAPERL); c.r(sx + 1, sy + 2, 1, 4, PAPERL)
    c.ell(102, 15, 8, 8, TVPL); c.p(105, 16, INK); c.ell(102, 27, 8, 8, TVPL); c.p(108, 30, INK)
    for k in range(40, 54, 3): c.r(102, k, 8, 1, TVPL)
    c.r(46, 62, 8, 2, INK); c.r(98, 62, 8, 2, INK)
    c.r(28, 83, 50, 2, m(WOOD, .72))
    c.box(38, 62, 22, 10, GREY, hi=TVPL); c.box(41, 64, 16, 6, RED); c.r(43, 66, 10, 1, PAPERL)
    c.box(26, 70, 48, 13, TVP, hi=PAPERL, lo=TVPL); c.r(36, 70, 26, 2, INK)
    c.r(30, 78, 2, 2, RED); c.box(62, 76, 9, 4, TVPL)
    c.ln([(96, 79), (88, 82), (82, 76), (74, 77)], INK)
    c.r(98, 86, 40, 2, m(WOOD, .72))
    c.box(96, 72, 40, 14, TVP, hi=PAPERL, lo=TVPL)
    c.r(101, 77, 8, 3, INK); c.r(103, 75, 3, 7, INK)
    c.ell(121, 77, 6, 6, RED); c.ell(128, 74, 6, 6, DENIM); c.r(111, 78, 4, 1, GREY); c.r(116, 78, 4, 1, GREY)
    return c

def gaming_2():
    c = Cv(DARK); rng = random.Random(7)
    for _ in range(45): c.p(rng.randrange(6, W - 6), rng.randrange(6, 62), rng.choice([PAPERL, TV, POSTIT, TVPL]))
    c.ell(122, 12, 14, 14, POSTIT, POSTIT); c.ell(126, 11, 12, 12, DARK, DARK)
    c.t(9, 8, '1UP 00300', PAPERL); c.t(W - 9 - c.tw('HI 99999'), 8, 'HI 99999', LAMP)
    c.tc(80, 24, 'FREAKONIA', POSTIT, S16, sh=RED)
    c.tc(80, 25, 'FREAKONIA', POSTIT, S16)
    c.tc(80, 46, 'PRESS START', PAPERL)
    c.r(52, 55, 56, 1, m(TV, .72))
    c.poly([(104, 74), (104, 58), (110, 58), (110, 62), (116, 62), (116, 56), (122, 56), (122, 62), (128, 62), (128, 58), (134, 58), (134, 74)], SHADOW, STEEL)
    c.r(117, 66, 4, 8, DARK)
    c.r(0, 74, W, 16, ORANGE)
    for y in (74, 80, 86): c.r(0, y, W, 1, m(ORANGE, .72))
    for j, y in enumerate((74, 80, 86)):
        for x in range((j % 2) * 6, W, 12): c.r(x, y, 1, 6, m(ORANGE, .72))
    c.r(0, 74, W, 1, INK)
    c.spr(30, 64, ['.rrr.', 'rrrrr', '.ppp.', '.ddd.', 'ddddd', 'd...d', 'k...k', 'kk.kk', '.....', '.....'],
          {'r': RED, 'p': PAPERL, 'd': DENIM, 'k': INK})
    for x in (46, 54, 62): c.r(x, 62, 2, 3, POSTIT)
    c.spr(70, 63, ['..gg...', '.gggg.g', 'ggkgggg', 'gggggg.', '.g..g..', 'kk.kk..'], {'g': OKN, 'k': INK})
    frame = TVPL
    c.r(0, 0, W, 4, frame); c.r(0, H - 3, W, 3, frame); c.r(0, 0, 4, H, frame); c.r(W - 4, 0, 4, H, frame)
    for (x, y) in ((4, 4), (W - 5, 4), (4, H - 4), (W - 5, H - 4)): c.p(x, y, frame)
    c.r(0, 0, W, 1, INK); c.r(0, H - 1, W, 1, INK); c.r(0, 0, 1, H, INK); c.r(W - 1, 0, 1, H, INK)
    return c

# ══ GAMEDEV ═════════════════════════════════════════════════════════════
def gamedev_1():
    c = Cv(); wall(c, 64); desk(c, 64, seed=3)
    c.r(112, 8, 4, 56, m(PAPER, .72))
    c.box(34, 4, 78, 58, TVP, hi=PAPERL, lo=TVPL)
    c.box(40, 9, 66, 44, DARK)
    rng = random.Random(5); y = 12; ind = 0
    cols = [TV, POSTIT, PAPERL, LAMP, OKN, TVPL]
    while y < 49:
        ln = rng.randrange(8, 36); x = 43 + ind * 4
        while ln > 0 and x < 102:
            seg = min(ln, rng.randrange(3, 12)); c.r(x, y, min(seg, 102 - x), 1, rng.choice(cols)); x += seg + 2; ln -= seg
        y += 3; ind = max(0, min(3, ind + rng.choice((-1, 0, 0, 1))))
    c.r(43 + 8, 48, 3, 2, POSTIT)
    c.r(62, 62, 22, 4, TVPL); c.r(62, 62, 22, 1, INK)
    c.box(98, 2, 16, 14, POSTIT, hi=PAPERL); c.t(100, 6, 'BUG', INK)
    c.r(32, 82, 84, 2, m(WOOD, .72))
    c.box(30, 70, 84, 12, TVP, hi=PAPERL, lo=TVPL)
    for row in range(3):
        for k in range(12): c.r(33 + k * 6 + row, 72 + row * 3, 4, 2, TVPL)
    c.r(50, 79, 40, 1, TVPL)
    c.box(10, 66, 16, 16, DENIM, hi=m(DENIM, 1), lo=m(DENIM, .72)); c.r(13, 67, 10, 5, TVPL); c.r(19, 68, 2, 3, INK)
    c.r(13, 74, 10, 7, PAPERL); c.r(14, 76, 8, 1, TVPL); c.r(14, 78, 6, 1, TVPL)
    c.box(124, 56, 15, 18, RED, hi=ORANGE, lo=m(RED, .72)); c.box(138, 60, 5, 9, RED); c.r(139, 61, 3, 7, PAPER)
    c.r(125, 57, 13, 2, m(WOOD, .48))
    for k, (dx, dy) in enumerate(((128, 50), (129, 47), (128, 44), (132, 51), (133, 48), (132, 45))): c.p(dx, dy, TVPL)
    c.r(122, 74, 19, 1, m(WOOD, .72))
    return c

def gamedev_2():
    c = Cv(); wall(c, 72); desk(c, 72, seed=4)
    c.box(16, 2, 128, 70, TVP, hi=PAPERL, lo=TVPL)
    c.box(21, 6, 118, 58, DARK)
    c.r(23, 8, 114, 54, m(DENIM, .48))
    c.box(26, 10, 104, 50, PAPERL)
    c.r(27, 11, 102, 7, DENIM); c.t(29, 12, 'SPRITE.EXE', PAPERL)
    c.box(121, 12, 6, 5, RED)
    gx, gy, cs = 30, 21, 3
    sp = ['....kk....', '...kssk...', '..kssssk..', '..kskksk..', '..kssssk..', '...kkkk...', '..krrdrk..',
          '.ksrrddsk.', '.kkrrddkk.', '...krdk...', '...kddk...', '..kk..kk..']
    c.r(gx, gy, 10 * cs + 1, 12 * cs + 1, DOT1)
    pal = {'k': INK, 's': TVPL, 'r': RED, 'd': DENIM}
    for j, row in enumerate(sp):
        for i, ch in enumerate(row):
            col = pal.get(ch, PAPERL if (i + j) % 2 else PAPER)
            if j >= 9 and ch == 'd' and i > 4: col = PAPER
            c.r(gx + 1 + i * cs, gy + 1 + j * cs, cs - 1, cs - 1, col)
    c.ln([(gx + 22, gy + 30), (gx + 28, gy + 24)], WOOD, 2); c.p(gx + 21, gy + 31, INK); c.r(gx + 28, gy + 23, 2, 2, RED)
    for k, col in enumerate((INK, TVPL, RED, DENIM, POSTIT, OKN)):
        c.box(68 + (k % 2) * 8, 22 + (k // 2) * 8, 7, 7, col)
    c.r(75, 29, 9, 1, POSTIT); c.r(75, 37, 1, 0, POSTIT)
    c.box(67, 29, 9, 9, DENIM, o=POSTIT)
    c.box(90, 21, 36, 36, PAPER, o=TVPL)
    for j, row in enumerate(sp):
        for i, ch in enumerate(row):
            if ch in pal: c.r(98 + i * 2, 33 - 12 + j * 2 + 4, 2, 2, pal[ch])
    c.r(70, 64, 20, 8, TVPL); c.r(70, 64, 20, 1, INK)
    c.r(66, 88, 30, 2, m(WOOD, .72))
    return c

# ══ ESPORTS ═════════════════════════════════════════════════════════════
def esports_1():
    c = Cv(); wall(c, 34)
    c.r(0, 34, W, H - 34, DENIM); c.r(0, 34, W, 1, INK)
    for k in range(-20, W, 22): c.ln([(k, 90), (k + 30, 34)], m(DENIM, .72))
    for k in range(-9, W, 22): c.ln([(k, 90), (k + 30, 34)], SKY)
    c.dith(28, 74, 106, 6, m(DENIM, .48))
    c.r(36, 15, 20, 4, TVPL); c.r(36, 15, 20, 1, INK); c.r(104, 15, 20, 4, TVPL); c.r(104, 15, 20, 1, INK)
    c.box(28, 18, 104, 58, TVP, hi=PAPERL, lo=TVPL)
    c.r(29, 19, 1, 56, TVP); c.r(130, 19, 1, 56, TVPL)
    c.box(50, 23, 60, 40, GREY)
    c.r(53, 26, 54, 34, STEEL)
    for i in range(53, 107, 2): c.p(i, 26, m(STEEL, .72))
    for (x, y) in ((58, 30), (98, 31), (61, 52), (101, 54), (80, 29)): c.p(x, y, POSTIT); c.p(x - 1, y, LAMP); c.p(x + 1, y, LAMP); c.p(x, y - 1, LAMP); c.p(x, y + 1, LAMP)
    word = 'VICTORIA'
    c.tc(80, 37, word, POSTIT, S8, sh=m(RED, .72))
    c.r(60, 48, 40, 3, INK); c.r(61, 49, 38, 1, OKN)
    c.t(68, 54, '+25 LP', TV)
    c.r(55, 64, 3, 2, RED)
    c.r(34, 38, 12, 4, INK); c.r(38, 34, 4, 12, INK); c.p(39, 39, GREY)
    c.ell(114, 40, 8, 8, RED); c.ell(121, 33, 8, 8, RED); c.p(116, 42, ORANGE); c.p(123, 35, ORANGE)
    c.r(70, 68, 7, 2, TVPL); c.r(83, 68, 7, 2, TVPL)
    for k in range(4): c.r(112 + k * 3, 62 + k % 2, 1, 6, TVPL)
    trophy(c, 136, 50)
    return c

def esports_2():
    c = Cv(DARK)
    for (x0, x1) in ((20, 52), (108, 140)):
        for y in range(0, 60):
            a = x0 + (y * (x0 - 80)) // 160; b = x1 + (y * (x1 - 80)) // 160
            for x in range(min(a, b), max(a, b)):
                if (x + y) % 2 == 0: c.p(x, y, m(LAMP, .48))
    c.box(30, 6, 100, 44, STEEL, o=INK)
    c.r(32, 8, 96, 40, DARK)
    c.r(34, 10, 44, 9, DENIM); c.r(82, 10, 44, 9, m(RED, .72))
    c.t(37, 12, 'AZUL', PAPERL); c.t(124 - c.tw('ROJO'), 12, 'ROJO', PAPERL)
    c.tc(80, 22, 'VS', POSTIT, S16, sh=m(RED, .72))
    for k in range(5):
        c.box(35 + k * 8, 36, 7, 9, SKY, o=INK); c.r(37 + k * 8, 37, 3, 3, PAPERL)
        c.box(85 + k * 8, 36, 7, 9, ORANGE, o=INK); c.r(87 + k * 8, 37, 3, 3, PAPERL)
    c.r(36, 46, 38, 1, TV); c.r(86, 46, 30, 1, RED)
    c.r(0, 58, W, 10, STEEL); c.r(0, 58, W, 1, INK)
    for x in range(2, W, 6): c.r(x, 63, 3, 1, TV)
    trophy(c, 70, 38)
    rng = random.Random(4)
    for row, y in enumerate((72, 79, 86)):
        for x in range(-4 + row * 3, W, 9):
            yy = y + rng.randrange(-1, 2)
            c.ell(x, yy, 7, 7, SHADOW, DARK); c.r(x, yy + 6, 7, 6, SHADOW)
            if rng.random() < .18: c.r(x + 2, yy - 6, 1, 5, TVPL); c.r(x + 1, yy - 8, 3, 3, rng.choice([POSTIT, TV]))
    return c

# ══ NBA ═════════════════════════════════════════════════════════════════
def parquet(c, y0):
    c.r(0, y0, W, H - y0, ORANGE)
    for y in range(y0 + 3, H, 4): c.r(0, y, W, 1, m(ORANGE, .72))
    rng = random.Random(2)
    for y in range(y0, H, 4):
        for _ in range(4): c.r(rng.randrange(W), y, 1, 3, m(ORANGE, .72))
    c.r(0, y0, W, 1, INK)

def nba_1():
    c = Cv(SHADOW)
    c.dith(0, 0, W, 66, DARK)
    for x in range(0, W, 12):
        for y in range(4, 40, 7): c.p(x + (y % 3), y, TVPL)
    parquet(c, 66)
    c.ln([(0, 80), (W, 74)], PAPERL)
    c.r(128, 30, 5, 37, STEEL); c.r(128, 30, 5, 1, INK); c.r(128, 30, 1, 37, INK)
    c.r(118, 26, 15, 4, STEEL)
    c.box(66, 6, 56, 36, PAPERL, hi=PAPERL, lo=TVP)
    c.r(82, 20, 24, 16, INK); c.r(84, 22, 20, 12, PAPERL); c.r(66, 6, 56, 2, RED)
    c.ell(80, 40, 30, 6, None, m(RED, .72)); c.ln([(80, 42), (109, 42)], ORANGE, 2)
    for k in range(6):
        x = 82 + k * 5
        c.ln([(x, 44), (x + 3, 50), (x, 56)], PAPERL)
    c.ln([(84, 56), (104, 56)], PAPERL); c.ln([(83, 50), (106, 50)], PAPERL)
    c.ell(86, 22, 16, 16, ORANGE)
    c.ln([(94, 23), (94, 36)], INK); c.ln([(87, 30), (100, 30)], INK)
    c.ln([(89, 24), (91, 30), (89, 36)], INK); c.ln([(99, 24), (97, 30), (99, 36)], INK)
    c.p(89, 25, POSTIT); c.p(90, 24, POSTIT)
    for k, (x, y) in enumerate(((70, 12), (64, 16), (72, 20))): c.r(x - 18, y, 12, 1, PAPERL)
    c.dith(84, 76, 20, 3, m(ORANGE, .48))
    c.t(8, 8, '24', RED, S16, sh=INK); c.t(8, 26, 'SEG', TVPL)
    return c

def nba_2():
    c = Cv(SHADOW); c.dith(0, 0, W, 64, DARK)
    c.ln([(50, 0), (50, 8)], TVPL); c.ln([(110, 0), (110, 8)], TVPL)
    c.box(22, 8, 116, 44, STEEL)
    c.r(25, 11, 110, 38, DARK)
    c.t(30, 14, 'KARLETE', TV); c.t(130 - c.tw('BABYLON'), 14, 'BABYLON', LAMP)
    c.t(32, 26, '98', POSTIT, S16); c.t(128 - c.tw('99', S16), 26, '99', POSTIT, S16)
    c.tc(80, 25, '4º', PAPERL); c.tc(80, 37, '0:01', RED)
    c.r(36, 44, 3, 2, LAMP); c.r(40, 44, 3, 2, LAMP)
    parquet(c, 64)
    c.ln([(0, 76), (W, 70)], PAPERL)
    c.dith(66, 84, 22, 3, m(ORANGE, .48))
    c.ell(68, 58, 18, 18, ORANGE)
    c.ln([(77, 59), (77, 74)], INK); c.ln([(69, 67), (84, 67)], INK)
    c.ln([(71, 60), (73, 67), (71, 74)], INK); c.ln([(83, 60), (81, 67), (83, 74)], INK)
    c.p(71, 61, POSTIT); c.p(72, 60, POSTIT)
    for k in range(3): c.r(90 + k * 3, 60 + k * 4, 6, 1, PAPERL)
    return c

# ══ GOT ═════════════════════════════════════════════════════════════════
def got_1():
    c = Cv(); stone(c, 90)
    c.glow(146, 40, 22, m(LAMP, .72))
    c.box(2, 62, 156, 7, WOOD, hi=ORANGE, lo=m(WOOD, .72)); c.r(10, 69, 4, 21, m(WOOD, .72)); c.r(140, 69, 4, 21, m(WOOD, .72))
    x = 8; rng = random.Random(3)
    cols = [RED, DENIM, FELT, PURPLE, m(RED, .72), WOOD]
    for i in range(5):
        w = rng.randrange(8, 12); h = rng.randrange(36, 46); col = cols[i]
        c.box(x, 62 - h, w, h, col, lo=m(col, .72)); c.r(x + 1, 62 - h + 4, w - 2, 2, GOLD); c.r(x + 1, 62 - 7, w - 2, 2, GOLD)
        c.r(x + 2, 62 - h + 10, w - 4, 6, m(col, .72))
        x += w
    c.dith(x + 1, 59, 12, 3, TVPL); c.ln([(x, 20), (x + 14, 30)], TVPL); c.ln([(x + 14, 22), (x, 32)], TVPL)
    x += 16
    c.poly([(x, 61), (x + 10, 61), (x + 26, 26), (x + 16, 26)], cols[5], INK); c.ln([(x + 6, 55), (x + 19, 30)], GOLD)
    c.box(98, 56, 28, 6, WOOD, hi=ORANGE); c.r(101, 50, 3, 6, m(WOOD, .72)); c.r(120, 50, 3, 6, m(WOOD, .72))
    c.ell(102, 22, 20, 34, m(RED, .72))
    for j, y in enumerate(range(26, 54, 4)):
        for xx in range(104 + (j % 2) * 2, 121, 4):
            if c.im.getpixel((xx, y)) == hx(m(RED, .72)): c.p(xx, y, RED); c.p(xx + 1, y + 1, RED); c.p(xx - 1, y + 1, RED); c.p(xx, y + 2, m(RED, .48))
    c.r(106, 27, 2, 5, ORANGE); c.p(107, 25, POSTIT)
    c.box(140, 44, 9, 18, PAPERL, lo=TVP); c.r(144, 41, 1, 3, INK)
    c.ell(141, 32, 7, 10, POSTIT, ORANGE); c.r(143, 36, 3, 4, PAPERL)
    c.p(141, 45, PAPERL); c.r(147, 46, 1, 4, TVP)
    return c

def got_2():
    c = Cv(); stone(c, 90)
    c.ell(40, 2, 80, 40, INK, INK); c.r(40, 22, 80, 40, INK)
    c.ell(42, 4, 76, 38, DARK, DARK); c.r(42, 22, 76, 38, DARK)
    c.dith(42, 30, 76, 30, m(DENIM, .48))
    c.r(42, 44, 76, 8, SKY); c.r(42, 44, 76, 1, PAPERL); c.r(42, 51, 76, 1, m(SKY, .72))
    for x in range(44, 118, 7): c.r(x, 45, 1, 6, m(SKY, .72))
    c.r(42, 52, 76, 8, m(FELT, .48))
    rng = random.Random(9)
    for _ in range(40):
        x, y = rng.randrange(43, 117), rng.randrange(6, 58)
        if c.im.getpixel((x, y)) != hx(INK): c.p(x, y, PAPERL)
    c.box(34, 58, 92, 6, TVPL, hi=PAPERL, lo=GREY)
    c.spr(82, 44, ['....kkk.......', '...kkwkk......', '..kkkkkk......', 'yykkkkkkkk....', '...kkkkkkkkk..',
                   '....kkkkkkkkkk', '.....kkkkkkk..', '......k..k....', '.....kk.kk....'], {'k': INK, 'w': PAPERL, 'y': STEEL})
    c.r(0, 66, W, 24, WOOD); c.r(0, 66, W, 1, INK); c.r(0, 67, W, 1, ORANGE)
    for y in (72, 78, 84): c.r(0, y, W, 1, m(WOOD, .72))
    c.box(14, 68, 80, 18, PAPERL, lo=PAPER)
    c.box(10, 66, 7, 22, PAPER, lo=TVP); c.box(91, 66, 7, 22, PAPER, lo=TVP)
    c.ln([(22, 72), (30, 70), (34, 75), (44, 73), (50, 78), (60, 74), (70, 76), (82, 71)], DENIM)
    c.ln([(24, 82), (36, 80), (46, 83)], DENIM)
    c.ln([(55, 78), (59, 82)], RED); c.ln([(59, 78), (55, 82)], RED)
    c.ell(74, 77, 9, 9, RED); c.p(77, 79, m(RED, .72)); c.p(78, 80, m(RED, .72))
    c.glow(128, 64, 16, m(LAMP, .72))
    c.box(124, 66, 8, 14, PAPERL, lo=TVP); c.ell(125, 56, 6, 9, POSTIT, ORANGE); c.r(127, 60, 2, 3, PAPERL)
    return c

# ══ MAGIC ═══════════════════════════════════════════════════════════════
FRAMES = [(PAPERL, POSTIT, SKY), (DENIM, m(DENIM, .72), SKY), (GREY, DARK, PURPLE), (RED, m(RED, .72), LAMP),
          (FELT, m(FELT, .72), OKN), (POSTIT, ORANGE, SKY), (PURPLE, DARK, TV)]

def magic_1():
    c = Cv(); wall(c, 8); desk(c, 8, seed=6)
    c.r(16, 10, 136, 82, m(WOOD, .48))
    c.box(10, 4, 140, 84, PURPLE, lo=m(PURPLE, .72))
    c.box(14, 7, 64, 78, TVP, lo=TVPL); c.box(82, 7, 64, 78, TVP, hi=PAPERL)
    rng = random.Random(11)
    for page, x0 in enumerate((17, 85)):
        for j in range(3):
            for i in range(3):
                x, y = x0 + i * 20, 10 + j * 25
                if page == 1 and i == 2 and j == 2:
                    c.box(x, y, 18, 23, TVP, o=TVPL); c.dith(x + 1, y + 1, 16, 21, PAPERL); continue
                f, a, s = FRAMES[rng.randrange(len(FRAMES))]
                card(c, x, y, f, a, s, 18, 23)
                c.r(x, y, 1, 4, PAPERL)
    for (x, y) in ((87, 12), (104, 30), (90, 20)): c.p(x, y, PAPERL)
    for y in (18, 44, 70): c.ell(76, y, 8, 6, TVPL, STEEL)
    return c

def magic_2():
    c = Cv(m(PURPLE, .72))
    c.dith(0, 0, W, H, PURPLE)
    for k in range(0, 14): c.dith(k, k, W - 2 * k, 1, m(PURPLE, .48)); c.dith(k, H - 1 - k, W - 2 * k, 1, m(PURPLE, .48))
    for k, col in enumerate((PAPERL, DENIM, DARK, RED, FELT)):
        c.ell(8 + k * 11, 6, 9, 9, col, INK); c.p(10 + k * 11, 8, PAPERL if col != PAPERL else TVP)
    c.box(130, 6, 22, 20, POSTIT, hi=PAPERL, lo=m(POSTIT, .72)); c.tc(141, 12, '20', INK)
    rng = random.Random(12)
    for (x, y) in ((22, 30), (140, 40), (30, 66), (128, 72), (70, 8), (100, 14)):
        c.p(x, y, POSTIT); c.p(x - 1, y, LAMP); c.p(x + 1, y, LAMP); c.p(x, y - 1, LAMP); c.p(x, y + 1, LAMP)
    picks = [FRAMES[3], FRAMES[1], FRAMES[5], FRAMES[4], FRAMES[2]]
    for k, ang in enumerate((26, 13, 0, -13, -26)):
        cw = Cv(); cw.im = Image.new('RGBA', (28, 38), (0, 0, 0, 0)); cw.d = ImageDraw.Draw(cw.im)
        f, a, s = picks[k]
        def r(x, y, w, h, col, cw=cw):
            if w > 0 and h > 0: cw.d.rectangle([x, y, x + w - 1, y + h - 1], fill=col)
        r(0, 0, 28, 38, INK); r(1, 1, 26, 36, f); r(26, 1, 1, 36, m(f, .72)); r(1, 36, 26, 1, m(f, .72))
        r(3, 4, 22, 14, s); cw.d.polygon([(3, 17), (10, 7), (17, 17)], fill=a); cw.d.polygon([(12, 17), (19, 10), (25, 17)], fill=m(a, .72))
        r(3, 3, 22, 1, INK); r(3, 18, 22, 1, INK); r(3, 20, 22, 14, PAPER)
        for yy in range(22, 33, 3): r(5, yy, 18 - (yy % 5), 1, TVPL)
        im = cw.im.rotate(ang, resample=Image.NEAREST, expand=True)
        import math
        a_ = math.radians(ang); px = 80 - math.sin(a_) * 46; py = 98 - math.cos(a_) * 46
        c.im.paste(im, (int(px - im.width / 2), int(py - im.height / 2)), im)
    return c

# ══ WARHAMMER (Fantasy / The Old World) ═════════════════════════════════
def warhammer_1():
    c = Cv(); wall(c, 30)
    c.r(0, 30, W, H - 30, FELT); c.r(0, 30, W, 1, INK)
    for y in range(36, H, 8): c.r(0, y, W, 1, m(FELT, .72))
    for x in range(4, W, 8): c.r(x, 31, 1, H - 31, m(FELT, .72))
    for x in range(4, W, 40): c.r(x, 31, 1, H - 31, OKN)
    c.r(0, 30, W, 3, m(FELT, .48))
    c.box(12, 50, 16, 20, SKY, hi=PAPERL, lo=m(SKY, .72)); c.dith(13, 56, 14, 13, TVPL); c.r(13, 55, 14, 1, PAPERL)
    c.ln([(20, 50), (24, 40)], WOOD, 2)
    c.box(8, 74, 34, 12, PAPERL, lo=TVP)
    c.ell(11, 76, 8, 6, RED, RED); c.ell(21, 77, 7, 5, DENIM, DENIM); c.ell(30, 76, 7, 6, POSTIT, POSTIT)
    c.dith(48, 80, 44, 5, m(FELT, .48))
    c.ell(46, 72, 42, 13, INK, INK); c.ell(47, 72, 40, 10, m(FELT, .48), m(FELT, .48)); c.r(49, 76, 36, 1, OKN)
    c.ln([(84, 8), (80, 64)], WOOD, 2); c.poly([(85, 8), (94, 11), (85, 15)], RED, INK)
    knight(c, 56, 42, tab=RED, tab2=DENIM, armor=TVPL, legs=PRIMER, k=2)
    c.box(50, 54, 14, 17, DENIM, lo=m(DENIM, .72)); c.r(56, 58, 2, 6, POSTIT); c.r(54, 59, 6, 2, POSTIT); c.r(53, 61, 2, 2, POSTIT); c.r(59, 61, 2, 2, POSTIT); c.r(54, 65, 6, 1, POSTIT)
    c.r(64, 46, 2, 2, PAPERL); c.r(66, 50, 1, 2, PAPERL)
    for k, col in enumerate((RED, DENIM, POSTIT, PURPLE)):
        x = 104 + k * 13; y = 52 + (k % 2) * 4
        c.box(x, y + 3, 11, 13, TVP, hi=PAPERL, lo=TVPL); c.r(x + 1, y + 9, 9, 6, col)
        c.box(x - 1, y, 13, 4, col, hi=m(col, 1)); c.r(x + 1, y + 1, 3, 1, PAPERL)
    c.ln([(98, 86), (134, 40)], WOOD, 2); c.ln([(134, 40), (138, 35)], STEEL, 2); c.r(138, 33, 2, 2, RED)
    return c

def warhammer_2():
    c = Cv(SKY)
    c.dith(0, 0, W, 14, m(SKY, .72))
    for (x, y) in ((18, 10), (70, 6), (112, 14)): c.r(x, y, 18, 3, PAPERL); c.r(x + 4, y - 2, 9, 2, PAPERL)
    c.poly([(0, 44), (30, 30), (64, 40), (100, 28), (W, 40), (W, 50), (0, 50)], m(FELT, .72), m(FELT, .72))
    c.poly([(104, 36), (104, 18), (110, 18), (110, 22), (114, 22), (114, 14), (120, 14), (120, 22), (126, 22), (126, 18), (132, 18), (132, 36)], TVPL, GREY)
    for x in (105, 115, 127): c.r(x, 15 if x == 115 else 19, 2, 2, GREY)
    c.r(116, 4, 1, 10, INK); c.poly([(117, 4), (124, 6), (117, 8)], RED, INK)
    c.r(116, 28, 4, 8, GREY)
    c.r(0, 46, W, H - 46, FELT); c.r(0, 46, W, 1, m(FELT, .72))
    rng = random.Random(8)
    for _ in range(30): x, y = rng.randrange(W), rng.randrange(48, H); c.p(x, y, OKN); c.p(x + 1, y - 1, OKN)
    c.dith(32, 82, 84, 3, m(FELT, .48))
    c.box(30, 54, 84, 30, WOOD, hi=ORANGE, lo=m(WOOD, .72))
    c.r(76, 18, 1, 40, WOOD); c.box(77, 18, 14, 11, RED); c.p(83, 21, POSTIT); c.r(82, 22, 3, 1, POSTIT); c.p(83, 23, POSTIT); c.r(81, 25, 5, 1, POSTIT)
    for row in range(2):
        for i in range(6):
            x = 33 + i * 13; y = 46 + row * 14
            if row == 0: c.r(x + 9, y - 10, 1, 12, WOOD); c.p(x + 9, y - 11, PAPERL)
            knight(c, x, y, tab=RED if (i + row) % 2 else DENIM, tab2=DENIM if (i + row) % 2 else RED)
    die6(c, 124, 70, 12, RED); die6(c, 138, 74, 10, DENIM)
    return c

# ══ ROL ═════════════════════════════════════════════════════════════════
def rol_1():
    c = Cv(); felt_grid(c)
    c.dith(4, 44, 48, 46, m(FELT, .48))
    c.box(2, 40, 46, 50, PAPERL, lo=PAPER)
    c.t(6, 44, 'PJ', INK); c.r(18, 47, 26, 1, TVPL)
    for k, lab in enumerate(('PV', 'CO', 'PX')):
        c.t(6, 54 + k * 9, lab, m(RED, .72) if k == 0 else INK); c.box(20, 53 + k * 9, 22, 7, PAPER, o=TVPL)
    c.t(22, 55, '12', INK)
    c.ln([(44, 86), (60, 66)], POSTIT, 2); c.ln([(60, 66), (63, 62)], PAPER, 2); c.p(64, 61, INK)
    cx, cy, R = 92, 44, 26
    top, ur, lr, bot, ll, ul = (cx, cy - R), (cx + 22, cy - 13), (cx + 22, cy + 13), (cx, cy + R), (cx - 22, cy + 13), (cx - 22, cy - 13)
    A, B, C = (cx, cy - 13), (cx + 12, cy + 9), (cx - 12, cy + 9)
    c.dith(cx - 20, cy + 22, 46, 6, m(FELT, .48))
    c.poly([top, ur, lr, bot, ll, ul], m(RED, .72))
    c.poly([A, ul, top], ORANGE); c.poly([A, top, ur], RED)
    c.poly([C, ul, ll], RED); c.poly([B, ur, lr], m(RED, .48)); c.poly([C, ll, bot], m(RED, .72)); c.poly([B, bot, lr], m(RED, .48))
    c.poly([A, ul, C], RED); c.poly([A, B, ur], m(RED, .72)); c.poly([B, C, bot], m(RED, .72))
    c.poly([A, B, C], RED)
    c.tc(cx, cy - 1, '20', PAPERL)
    for (x, y) in ((cx - 30, cy - 22), (cx + 30, cy - 24), (cx + 34, cy + 2)):
        c.p(x, y, POSTIT); c.p(x - 1, y, PAPERL); c.p(x + 1, y, PAPERL); c.p(x, y - 1, PAPERL); c.p(x, y + 1, PAPERL)
    die6(c, 128, 60, 14, DENIM)
    c.poly([(140, 6), (152, 28), (128, 28)], POSTIT); c.ln([(140, 6), (140, 28)], m(POSTIT, .72))
    c.poly([(22, 6), (32, 18), (22, 30), (12, 18)], PAPERL); c.ln([(12, 18), (32, 18)], TVPL); c.poly([(22, 18), (32, 18), (22, 30)], TVP)
    return c

def rol_2():
    c = Cv(SHADOW)
    c.dith(0, 0, W, 60, DARK)
    c.glow(140, 44, 22, m(LAMP, .48))
    c.r(0, 60, W, 30, FELT)
    for y in range(65, H, 8): c.r(0, y, W, 1, m(FELT, .72))
    for x in range(4, W, 8): c.r(x, 61, 1, H - 61, m(FELT, .72))
    c.r(0, 60, W, 1, INK)
    for ex in (62, 86):
        c.ell(ex, 12, 12, 8, PAPERL); c.r(ex + 5, 14, 3, 4, INK); c.p(ex + 5, 14, PAPERL)
    c.ln([(60, 10), (72, 13)], INK, 2); c.ln([(98, 10), (86, 13)], INK, 2)
    c.poly([(16, 26), (52, 22), (52, 74), (16, 70)], m(PURPLE, .72))
    c.poly([(108, 22), (144, 26), (144, 70), (108, 74)], m(PURPLE, .72))
    c.box(52, 20, 56, 56, PURPLE, lo=m(PURPLE, .72))
    for k in range(5): c.ln([(20, 32 + k * 8), (48, 29 + k * 8)], TVPL); c.ln([(112, 29 + k * 8), (140, 32 + k * 8)], TVPL)
    c.r(56, 24, 48, 9, m(PURPLE, .48)); c.tc(80, 26, 'MASTER', POSTIT)
    c.spr(60, 38, ['...........kk...........',
                   '..........kkkk..........',
                   'k.........kkkk.........k',
                   'kk.......kkkkkk.......kk',
                   'kkk....kkkkkkkkkk....kkk',
                   '.kkkkkkkkkkkkkkkkkkkkkk.',
                   '..kkkkkkkkkkkkkkkkkkkk..',
                   '....kkkkkkkkkkkkkkkk....',
                   '.......kkkkkkkkkk.......',
                   '........kk....kk........',
                   '.......kk......kk.......'], {'k': INK})
    c.spr(62, 37 + 3, ['..........y.'], {'y': POSTIT})
    c.r(56, 68, 48, 1, POSTIT)
    knight(c, 26, 66, tab=DENIM, tab2=RED)
    c.ell(24, 83, 16, 5, INK, INK)
    c.spr(118, 66, ['..www..', '.wkwkw.', '..www..', '...w...', '.wwwww.', 'w.www.w', '..w.w..', '..w.w..', '..w.w..', '.ww.ww.'], {'w': PAPERL, 'k': INK})
    c.ell(114, 76, 16, 5, INK, INK)
    die6(c, 70, 78, 8, RED); die6(c, 84, 80, 7, PAPERL, INK)
    c.box(136, 50, 8, 14, PAPERL, lo=TVP); c.ell(137, 40, 6, 9, POSTIT, ORANGE); c.r(139, 44, 2, 3, PAPERL)
    return c

# ══ IA ══════════════════════════════════════════════════════════════════
def ia_1():
    """El robot de hojalata, tecleando en el PC."""
    c = Cv(); wall(c, 64); desk(c, 64, seed=6)
    # monitor, con un «HOLA» en la pantalla
    c.box(8, 8, 70, 50, TVP, hi=PAPERL, lo=TVPL); c.box(14, 13, 58, 37, DARK)
    c.t(18, 17, '> HOLA', TV); c.t(18, 27, '> SOY', TV); c.t(18, 37, '> KARLETE', POSTIT)
    c.r(66, 53, 5, 2, OKN)
    c.box(32, 57, 24, 8, TVPL); c.r(26, 65, 36, 3, INK); c.r(27, 65, 34, 2, TVP)
    # robot: antena, cabeza, cuerpo y llave de cuerda
    c.r(114, 4, 1, 7, INK); c.box(112, 1, 5, 5, RED, hi=ORANGE)
    c.box(98, 10, 34, 24, TVPL, hi=PAPERL, lo=PRIMER)
    c.box(94, 17, 5, 10, RED, lo=m(RED, .72)); c.box(131, 17, 5, 10, RED, lo=m(RED, .72))
    c.box(102, 15, 11, 9, DARK); c.box(117, 15, 11, 9, DARK)
    c.r(103, 18, 5, 4, TV); c.r(118, 18, 5, 4, TV); c.p(104, 18, PAPERL); c.p(119, 18, PAPERL)
    c.box(105, 27, 20, 5, INK)
    for k in range(6): c.r(106 + k * 3, 28, 2, 3, POSTIT)
    c.r(109, 34, 12, 3, INK); c.r(110, 34, 10, 2, PRIMER)
    c.box(96, 36, 38, 34, SKY, hi=PAPERL, lo=m(SKY, .72))
    for (x, y) in ((98, 38), (131, 38), (98, 67), (131, 67)): c.p(x, y, INK)
    c.box(103, 42, 24, 14, PAPERL, o=INK); c.r(105, 52, 20, 1, TVPL)
    c.ln([(115, 53), (121, 45)], RED); c.p(115, 53, INK)
    for k, col in enumerate((RED, POSTIT, OKN)): c.box(105 + k * 7, 60, 5, 5, col)
    c.r(134, 50, 5, 3, INK); c.box(138, 44, 5, 6, GOLD); c.box(138, 53, 5, 6, GOLD); c.r(138, 49, 5, 5, INK); c.r(139, 50, 3, 3, GOLD)
    # teclado y brazos
    c.r(40, 84, 66, 2, m(WOOD, .72))
    c.box(38, 73, 66, 11, TVP, hi=PAPERL, lo=TVPL)
    for row in range(3):
        for k in range(9): c.r(41 + k * 6 + row, 75 + row * 3, 4, 2, TVPL)
    for (y0, y1) in ((44, 68), (52, 74)):
        c.ln([(97, y0), (88, y0 + 10), (80, y1)], INK, 5); c.ln([(97, y0), (88, y0 + 10), (80, y1)], TVPL, 3)
        c.box(74, y1 - 1, 9, 6, RED, hi=ORANGE)
    c.box(140, 68, 13, 13, DENIM, lo=m(DENIM, .72)); c.box(152, 71, 5, 7, DENIM); c.r(153, 72, 2, 5, PAPER); c.r(143, 73, 6, 1, PAPERL); c.r(143, 76, 4, 1, PAPERL)
    return c

def ia_2():
    """Kinder no se fía del chatbot."""
    c = Cv(); wall(c, 68); desk(c, 68, seed=8)
    c.box(56, 3, 98, 62, TVP, hi=PAPERL, lo=TVPL); c.box(61, 8, 88, 50, DARK); c.r(63, 10, 84, 46, STEEL)
    c.r(63, 10, 84, 8, m(DENIM, .72)); c.r(66, 12, 3, 4, OKN); c.t(72, 11, 'CHATBOT', PAPERL)
    # carita del bot y sus mensajes
    c.box(66, 21, 13, 11, TVPL, hi=PAPERL); c.r(68, 24, 3, 3, INK); c.r(74, 24, 3, 3, INK); c.r(69, 29, 7, 1, INK); c.r(72, 19, 1, 2, INK)
    c.box(82, 20, 56, 12, PAPERL); c.t(85, 23, 'SOY GATO', INK)
    c.box(104, 35, 40, 11, POSTIT); c.t(107, 37, '¿GUAU?', INK)
    c.box(82, 49, 20, 7, PAPERL)
    for k in range(3): c.r(86 + k * 5, 52, 2, 2, GREY)
    c.box(94, 63, 24, 6, TVPL); c.r(86, 68, 40, 3, INK); c.r(87, 68, 38, 2, TVP)
    c.box(84, 76, 60, 11, TVP, hi=PAPERL, lo=TVPL)
    for row in range(3):
        for k in range(8): c.r(87 + k * 6 + row, 78 + row * 3, 4, 2, TVPL)
    # Kinder: negro, hocico gris y collar rojo, con la cabeza ladeada
    FUR, FURL = SHADOW, GREY
    c.poly([(8, 90), (9, 72), (15, 62), (38, 62), (45, 74), (46, 90)], FUR)
    c.r(15, 61, 24, 4, INK); c.r(16, 62, 22, 2, RED); c.box(25, 63, 5, 6, GOLD)
    c.poly([(9, 40), (4, 22), (9, 19), (19, 30)], FUR); c.poly([(9, 35), (7, 25), (10, 23), (15, 30)], m(RED, .48), None)
    c.poly([(33, 27), (42, 13), (47, 17), (44, 35)], FUR); c.poly([(37, 27), (42, 18), (44, 20), (42, 30)], m(RED, .48), None)
    c.ell(8, 25, 38, 38, FUR)
    for (x, y) in ((14, 31), (17, 29), (20, 28)): c.r(x, y, 2, 1, FURL)
    c.r(18, 35, 7, 7, PAPERL); c.r(33, 33, 7, 7, PAPERL)
    c.r(22, 37, 3, 4, INK); c.r(37, 35, 3, 4, INK)
    c.ln([(16, 32), (24, 34)], FURL, 2); c.ln([(32, 29), (40, 27)], FURL, 2)
    c.ell(23, 42, 22, 16, TVPL); c.r(33, 43, 8, 5, INK); c.p(34, 44, PAPERL)
    c.ln([(37, 48), (37, 52), (31, 53)], INK); c.ln([(37, 52), (42, 51)], INK)
    c.t(22, 5, '?', RED, S16)
    return c

SCENES = {
    'gaming': [gaming_1, gaming_2], 'gamedev': [gamedev_1, gamedev_2], 'esports': [esports_1, esports_2],
    'nba': [nba_1, nba_2], 'got': [got_1, got_2], 'magic': [magic_1, magic_2],
    'warhammer': [warhammer_1, warhammer_2], 'rol': [rol_1, rol_2],
    'ia': [ia_1, ia_2],
}

def main():
    out = P('assets', 'img', 'news', 'cuarto'); os.makedirs(out, exist_ok=True)
    tiles = []
    for topic, fns in SCENES.items():
        for n, fn in enumerate(fns, 1):
            im = fn().im.resize((W * K, H * K), Image.NEAREST)
            im.save(os.path.join(out, '%s-%d.webp' % (topic, n)), 'WEBP', lossless=True, method=6)
            tiles.append(im)
    print('imágenes de noticias: ok:', len(tiles))
    if '--sheet' in sys.argv:
        f = sys.argv[sys.argv.index('--sheet') + 1]
        cols = 4; tw, th = W * 2, H * 2
        sheet = Image.new('RGB', (cols * (tw + 6) + 6, ((len(tiles) + cols - 1) // cols) * (th + 6) + 6), hx(INK))
        for i, im in enumerate(tiles):
            sheet.paste(im.resize((tw, th), Image.NEAREST), (6 + (i % cols) * (tw + 6), 6 + (i // cols) * (th + 6)))
        sheet.save(f)

if __name__ == '__main__':
    main()
