# Freakonia 2.0 · iconos y tarjetas para compartir
#   python _gen_social.py
# Genera, con los colores del design system 2.0 (css/fk2/tokens.css, paleta de día) y el arte real del cuarto:
#   · Favicon = un post-it del cuarto con chincheta y la F en tinta:
#     assets/icons/favicon.svg, favicon-16x16.png, favicon-32x32.png, apple-touch-icon.png (180),
#     favicon-192x192.png, favicon-512x512.png (maskable) y /favicon.ico (16 + 32).
#   · Tarjetas Open Graph (1200×630) en assets/img/og/: la portada (el cuarto entero) y una por página
#     (su objeto del cuarto en grande, recortado con la máscara assets/room/mask.png, gris = id × 8).
# Requiere Pillow, fontTools y brotli (para leer las fuentes woff2 de assets/fonts/fk2/).
import io, os, struct
from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont

ROOT = os.path.dirname(os.path.abspath(__file__))
P = lambda *a: os.path.join(ROOT, *a)

# ── Paleta de día (tokens.css) ─────────────────────────────────────────
BG, PANEL, INK, SOFT = '#efe4cc', '#fff8e6', '#2b211c', '#5a5550'
ACCENT, ACCENT_INK, NOTE, NOTE_72 = '#c8412f', '#902f22', '#f2c14e', '#ae8b38'
DOT1, DOT2, SCREEN = '#d9cbb0', '#e3d6bc', '#14121a'
SKY = '#9ec7d8'   # --c-sky (post-it azul)

def rgb(h, a=255):
    h = h.lstrip('#'); return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)

def font(name, size):
    t = TTFont(P('assets', 'fonts', 'fk2', name + '.woff2')); t.flavor = None
    b = io.BytesIO(); t.save(b); b.seek(0)
    return ImageFont.truetype(b, size)

# ══ FAVICON: el post-it con chincheta ══════════════════════════════════
def postit32():
    """32×32: post-it amarillo con la esquina doblada, sombra dura, chincheta roja y la F en tinta."""
    px = {}
    def put(x, y, c): px[(x, y)] = c
    def rect(x0, y0, x1, y1, c):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1): put(x, y, c)
    FOLD = 6
    def inside(x, y): return (x - 21) + (y - 22) < FOLD + 1 or x < 22 or y < 23
    # sombra dura (1 px abajo a la derecha)
    for y in range(7, 31):
        for x in range(5, 30):
            if x >= 29 or y >= 30:
                if inside(x - 1, y - 1): put(x, y, INK)
    # papel con contorno y la esquina doblada
    for y in range(6, 30):
        for x in range(4, 29):
            if not inside(x, y): continue
            edge = x in (4, 28) or y in (6, 29) or not inside(x + 1, y) or not inside(x, y + 1) or not inside(x + 1, y + 1)
            put(x, y, INK if edge else NOTE)
    for y in range(23, 30):   # la solapa doblada: una franja más oscura junto al corte
        for x in range(22, 29):
            k = (x - 21) + (y - 22)
            if 4 <= k <= 5 and px.get((x, y)) == NOTE: put(x, y, NOTE_72)
    rect(8, 9, 24, 9, NOTE_72)   # renglón de arriba (pegamento)
    # la F (trazo de 4 px)
    rect(10, 12, 13, 26, INK); rect(10, 12, 22, 15, INK); rect(10, 18, 19, 21, INK)
    # la chincheta
    for (y, x0, x1) in [(1, 15, 16), (2, 14, 17), (3, 13, 18), (4, 13, 18), (5, 14, 17)]:
        rect(x0, y, x1, y, ACCENT)
    rect(13, 5, 18, 5, ACCENT_INK); rect(14, 6, 17, 6, ACCENT_INK); put(14, 2, PANEL); put(15, 2, PANEL); put(14, 3, PANEL)
    rect(19, 3, 19, 5, INK); rect(15, 7, 18, 7, INK)  # sombra de la chincheta
    return px

def postit16():
    px = {}
    def rect(x0, y0, x1, y1, c):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1): px[(x, y)] = c
    rect(2, 4, 15, 15, INK)                       # sombra
    rect(1, 3, 14, 14, INK); rect(2, 4, 13, 13, NOTE)
    px[(14, 14)] = None; px[(13, 13)] = INK; px[(12, 13)] = NOTE_72; px[(13, 12)] = NOTE_72; px[(15, 15)] = None; px[(14, 15)] = INK; px[(15, 14)] = INK
    rect(4, 6, 5, 12, INK); rect(4, 6, 10, 7, INK); rect(4, 9, 8, 10, INK)   # la F
    rect(6, 0, 9, 0, ACCENT); rect(6, 1, 9, 2, ACCENT); px[(6, 0)] = PANEL; rect(6, 2, 9, 2, ACCENT_INK)  # chincheta
    return px

def raster(px, n, scale=1, bg=None, size=None):
    size = size or n * scale
    im = Image.new('RGBA', (size, size), rgb(bg) if bg else (0, 0, 0, 0))
    off = (size - n * scale) // 2
    d = ImageDraw.Draw(im)
    for (x, y), c in px.items():
        if c: d.rectangle([off + x * scale, off + y * scale, off + (x + 1) * scale - 1, off + (y + 1) * scale - 1], fill=rgb(c))
    return im

def svg(px, n):
    """Un <rect> por tira horizontal del mismo color (pesa poco)."""
    rects = []
    for y in range(n):
        x = 0
        while x < n:
            c = px.get((x, y))
            if not c: x += 1; continue
            x0 = x
            while x < n and px.get((x, y)) == c: x += 1
            rects.append(f'<rect x="{x0}" y="{y}" width="{x - x0}" height="1" fill="{c}"/>')
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {n} {n}" shape-rendering="crispEdges">{"".join(rects)}</svg>\n'

def ico(pngs):
    """ICO con entradas PNG (16 y 32)."""
    head = struct.pack('<HHH', 0, 1, len(pngs)); dirs = b''; data = b''; off = 6 + 16 * len(pngs)
    for size, blob in pngs:
        dirs += struct.pack('<BBBBHHII', size % 256, size % 256, 0, 0, 1, 32, len(blob), off); data += blob; off += len(blob)
    return head + dirs + data

def png_bytes(im):
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return b.getvalue()

def gen_icons():
    p32, p16 = postit32(), postit16()
    out = P('assets', 'icons'); os.makedirs(out, exist_ok=True)
    i16, i32 = raster(p16, 16), raster(p32, 32)
    i16.save(os.path.join(out, 'favicon-16x16.png'), optimize=True)
    i32.save(os.path.join(out, 'favicon-32x32.png'), optimize=True)
    raster(p32, 32, 5, BG, 180).save(os.path.join(out, 'apple-touch-icon.png'), optimize=True)   # iOS no admite transparencia
    raster(p32, 32, 5, BG, 192).save(os.path.join(out, 'favicon-192x192.png'), optimize=True)
    raster(p32, 32, 9, BG, 512).save(os.path.join(out, 'favicon-512x512.png'), optimize=True)   # 288 px de dibujo: cabe en el círculo seguro de «maskable» (radio 40 %)
    with open(os.path.join(out, 'favicon.svg'), 'w', encoding='utf-8') as f: f.write(svg(p32, 32))
    with open(P('favicon.ico'), 'wb') as f: f.write(ico([(16, png_bytes(i16)), (32, png_bytes(i32))]))
    print('iconos: ok')

# ══ TARJETAS PARA COMPARTIR (1200×630) ═════════════════════════════════
W, H = 1200, 630
ROOM = Image.open(P('assets', 'room', 'room_day_x1.png')).convert('RGBA')
MASK = Image.open(P('assets', 'room', 'mask.png')).convert('RGBA')
PARENT = {24: 1, 25: 18, 26: 12, 27: 9, 28: 20, 29: 23}   # trozos que pertenecen a otro objeto (como en room.js)

# El arte del cuarto también en WebP sin pérdida (lo que carga la web: ~4 veces menos que el PNG, píxel a píxel igual)
for _t in ('day', 'night'):
    Image.open(P('assets', 'room', 'room_%s_x1.png' % _t)).save(P('assets', 'room', 'room_%s_x1.webp' % _t), 'WEBP', lossless=True, method=6)
print('arte del cuarto en webp: ok')

def spot_mask(spot):
    mw, mh = MASK.size; m = MASK.load(); on = set()
    for y in range(mh):
        for x in range(mw):
            r, g, b, a = m[x, y]
            if a >= 128 and PARENT.get(round(r / 8), round(r / 8)) == spot: on.add((x, y))
    return on

def outlined(spot):
    """El cuarto con el objeto perfilado: 1 px de tinta y 1 px de post-it alrededor, como al pasar el ratón."""
    im = ROOM.copy(); px = im.load(); on = spot_mask(spot)
    ring1 = {(x + dx, y + dy) for (x, y) in on for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))} - on
    ring2 = {(x + dx, y + dy) for (x, y) in ring1 for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))} - on - ring1
    for (x, y) in ring1:
        if 0 <= x < im.width and 0 <= y < im.height: px[x, y] = rgb(NOTE)
    for (x, y) in ring2:
        if 0 <= x < im.width and 0 <= y < im.height: px[x, y] = rgb(INK)
    return im

def bbox(spot):
    mw, mh = MASK.size; m = MASK.load(); xs, ys = [], []
    for y in range(mh):
        for x in range(mw):
            r, g, b, a = m[x, y]
            if a < 128: continue
            sid = round(r / 8)
            if PARENT.get(sid, sid) == spot: xs.append(x); ys.append(y)
    return (min(xs), min(ys), max(xs), max(ys)) if xs else None

def wallpaper(im):
    d = ImageDraw.Draw(im)
    for y in range(0, im.height, 16):
        for x in range(0, im.width, 16):
            d.rectangle([x + 2, y + 2, x + 3, y + 3], fill=rgb(DOT1)); d.rectangle([x + 10, y + 10, x + 11, y + 11], fill=rgb(DOT2))

def crisp(d):
    d.fontmode = '1'   # sin suavizado: píxeles nítidos
    return d

def wrap(d, text, fnt, maxw):
    words, lines, line = text.split(), [], ''
    for w in words:
        t = (line + ' ' + w).strip()
        if d.textlength(t, font=fnt) > maxw and line: lines.append(line); line = w
        else: line = t
    if line: lines.append(line)
    return lines

def framed(im, art, x, y, border=6, shadow=12):
    d = ImageDraw.Draw(im)
    w, h = art.size
    d.rectangle([x + shadow, y + shadow, x + w + 2 * border + shadow - 1, y + h + 2 * border + shadow - 1], fill=rgb(INK))
    d.rectangle([x, y, x + w + 2 * border - 1, y + h + 2 * border - 1], fill=rgb(INK))
    im.paste(art, (x + border, y + border), art)

def pin(d, cx, y, col=ACCENT):
    d.rectangle([cx - 10, y, cx + 9, y + 15], fill=rgb(col)); d.rectangle([cx - 14, y + 4, cx + 13, y + 11], fill=rgb(col))
    d.rectangle([cx - 10, y + 12, cx + 9, y + 15], fill=rgb(ACCENT_INK)); d.rectangle([cx - 6, y + 3, cx - 3, y + 6], fill=rgb(PANEL))

def tape(d, x, y, text, fnt, fill=NOTE, ink=INK, pad=(14, 8)):
    w = d.textlength(text, font=fnt); a, b = fnt.getbbox(text)[1], fnt.getbbox(text)[3]
    d.rectangle([x + 4, y + 4, x + w + 2 * pad[0] + 4, y + (b - a) + 2 * pad[1] + 4], fill=rgb(INK, 90))
    d.rectangle([x, y, x + w + 2 * pad[0], y + (b - a) + 2 * pad[1]], fill=rgb(fill))
    d.text((x + pad[0], y + pad[1] - a), text, font=fnt, fill=rgb(ink))
    return y + (b - a) + 2 * pad[1]

T_SILK = lambda s: font('silkscreen', s)
T_PIX = lambda s: font('pixelify-sans', s)

def card_home():
    im = Image.new('RGBA', (W, H), rgb(BG)); wallpaper(im); d = crisp(ImageDraw.Draw(im))
    # banda de arriba: el cartel de la puerta
    d.rectangle([0, 0, W, 92], fill=rgb(INK))
    d.text((40, 22), 'FREAKONIA', font=T_SILK(48), fill=rgb(NOTE))
    d.text((40 + d.textlength('FREAKONIA', font=T_SILK(48)) + 28, 34), 'EL REINO FRIKI POR EXCELENCIA', font=T_SILK(24), fill=rgb(PANEL))
    f = T_SILK(16); t = 'GAMING · GAMEDEV · FANDOM'; d.text((W - 40 - d.textlength(t, font=f), 40), t, font=f, fill=rgb(NOTE))
    art = ROOM.resize((ROOM.width * 2, ROOM.height * 2), Image.NEAREST)   # 896×528, escala entera
    framed(im, art, 140, 98 - 6 + 4, border=4, shadow=0)
    # post-its a los lados
    def note(x, y, lines, rot, fill=NOTE):
        n = Image.new('RGBA', (124, 150), (0, 0, 0, 0)); nd = crisp(ImageDraw.Draw(n))
        nd.rectangle([4, 4, 123, 149], fill=rgb(INK, 110)); nd.rectangle([0, 0, 119, 145], fill=rgb(fill))
        yy = 14
        for i, l in enumerate(lines):
            fnt = T_SILK(16) if i == 0 else T_PIX(18)
            nd.text((10, yy), l, font=fnt, fill=rgb(INK)); yy += 26 if i == 0 else 22
        n = n.rotate(rot, resample=Image.NEAREST, expand=True); im.paste(n, (x, y), n)
    note(8, 150, ['¡PASA!', 'Cada objeto', 'es una', 'sección.', 'Toca lo que', 'quieras.'], 4)
    note(1064, 360, ['OJO', 'No pises', 'a Kinder:', 'está', 'durmiendo.'], -5, fill=SKY)
    return im

def card_page(spot, title, section, line, troll):
    im = Image.new('RGBA', (W, H), rgb(BG)); wallpaper(im); d = crisp(ImageDraw.Draw(im))
    x0, y0, x1, y1 = bbox(spot)
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    w, h = max(x1 - x0 + 24, 84), max(y1 - y0 + 24, 76)
    # recorte con algo de contexto, proporción del marco (520×470)
    BW, BH = 520, 470
    r = BW / BH
    if w / h > r: h = w / r
    else: w = h * r
    sx0 = int(max(0, min(ROOM.width - w, cx - w / 2))); sy0 = int(max(0, min(ROOM.height - h, cy - h / 2)))
    crop = outlined(spot).crop((sx0, sy0, sx0 + int(w), sy0 + int(h)))
    s = max(1, min(BW // crop.width, BH // crop.height))
    art = crop.resize((crop.width * s, crop.height * s), Image.NEAREST)
    # la «foto» del objeto, pinchada en la pared
    fx, fy = 60 + (BW - art.width) // 2, 70 + (BH - art.height) // 2
    framed(im, art, fx, fy)
    pin(d, fx + art.width // 2 + 6, fy - 10)
    # el texto, como en la página
    X, MAXW = 640, 510
    y = tape(d, X, 70, 'EL REINO FRIKI POR EXCELENCIA', T_SILK(16))
    y += 26
    ft = T_SILK(48 if len(title) <= 14 else 40)
    for l in wrap(d, title.upper(), ft, MAXW):
        d.text((X + 4, y + 4), l, font=ft, fill=rgb(NOTE)); d.text((X, y), l, font=ft, fill=rgb(INK)); y += ft.size + 10
    y += 4
    d.text((X, y), section.upper(), font=T_SILK(24), fill=rgb(ACCENT_INK)); y += 46
    fb = T_PIX(28)
    for l in wrap(d, line, fb, MAXW)[:4]:
        d.text((X, y), l, font=fb, fill=rgb(INK)); y += 38
    # pie: la dirección en una tecla de consola
    f = T_SILK(24); t = 'FREAKONIA.COM'; tw = d.textlength(t, font=f)
    d.rectangle([X + 6, 538, X + tw + 46, 590], fill=rgb(INK)); d.rectangle([X, 532, X + tw + 40, 584], fill=rgb(PANEL)); d.rectangle([X, 532, X + tw + 40, 584], outline=rgb(INK), width=4)
    d.text((X + 20, 546), t, font=f, fill=rgb(INK))
    # post-it con la frase troll, pegado torcido en el hueco
    n = Image.new('RGBA', (236, 132), (0, 0, 0, 0)); nd = crisp(ImageDraw.Draw(n))
    nd.rectangle([6, 6, 235, 131], fill=rgb(INK, 110)); nd.rectangle([0, 0, 229, 125], fill=rgb(NOTE))
    nd.rectangle([0, 0, 229, 10], fill=rgb(NOTE_72))
    yy = 22
    for l in wrap(nd, troll, T_PIX(24), 204)[:3]:
        nd.text((13, yy), l, font=T_PIX(24), fill=rgb(INK)); yy += 31
    n = n.rotate(-4, resample=Image.NEAREST, expand=True); im.paste(n, (930, 404), n)
    return im

PAGES = [
    ('gaming', 1, 'La tele y la consola', 'Gaming', 'Kinder Run en el canal 1, teletexto en el 2 y una fase por consola, de la Master System al MS-DOS.', 'Sopla el cartucho. Siempre funciona.'),
    ('warhammer', 2, 'La mesa de pintar', 'Warhammer', 'Pinta tu caballero bretoniano, colorea los 16 ejércitos y carga por la Dama.', 'No toques: la pintura está fresca.'),
    ('java', 3, 'El tocho', 'Java · JavaDev Bible', 'Mi Biblia de Java: el tocho de programación de los 90, gratis y en la web.', 'Pesa más que el portátil.'),
    ('got', 5, 'La estantería', 'Juego de Tronos', 'Días sin The Winds of Winter, el libro de armas y Poniente en pixel art.', 'Winter is coming. El libro, no.'),
    ('rol', 6, 'La mesa de rol', 'Rol', 'Dados que ruedan, la pantalla del máster y cuatro mundos con minijuego. ¡Tirad iniciativa!', 'Un 1 natural. Otra vez.'),
    ('quiz', 7, 'La ficha de friki', 'El póster de Godzilla', 'Hazte la cara en el fotomatón, reparte tus stats y llévate tu carnet sellado.', 'Sonríe al fotomatón. O Godzilla te pisa.'),
    ('nba', 8, 'La pista', 'NBA', 'Tiros libres con física, mates pixelados y yo contra Babylon, que siempre va uno por delante.', 'Babylon gana por uno. Siempre.'),
    ('social', 9, 'La minicadena', 'Social', 'Gira el dial: cinco emisoras, ocho piratas y Los 40 Frikis en el 97.7.', 'Súbele. Hasta el 11.'),
    ('2026', 10, 'Mi 2026', 'El calendario', 'El año friki hoja a hoja: las noticias por delante y, por detrás, lo que apunté a boli.', 'Arráncalas. Kinder las recoge.'),
    ('esports', 16, 'La partida', 'Esports', 'Dieciséis temporadas de League of Legends: una torre por temporada. ¡Victoria!', 'GG. Report jungla.'),
    ('gamedev', 20, 'Freakonia OS', 'GameDev', 'El PC por dentro: Fallen Valkyrie, el devlog y mis juegos de itch.io.', 'No apagues el PC: está compilando.'),
    ('magic', 21, 'La carpeta', 'Magic', 'Abre sobres de la era clásica, gira cartas para sacar maná y llena tu archivador.', 'Nunca juegues contra azul.'),
    ('news', 22, 'El corcho', 'Noticias', 'Todas las noticias clavadas en el corcho: filtra con las chinchetas y tira del hilo rojo.', 'Hilo rojo incluido. La conspiración, también.'),
    ('nostalgia', 23, 'La tele culona', 'Nostalgia TV', 'Los dibujos de la merienda, en directo: antena de cuernos, carta de ajuste, dos rombos y vídeo VHS.', 'Si no se ve, dale un golpe.'),
]

def gen_cards():
    out = P('assets', 'img', 'og'); os.makedirs(out, exist_ok=True)
    card_home().convert('RGB').save(os.path.join(out, 'freakonia.png'), optimize=True)
    for key, spot, title, section, line, troll in PAGES:
        card_page(spot, title, section, line, troll).convert('RGB').save(os.path.join(out, key + '.png'), optimize=True)
    print('tarjetas: ok:', 1 + len(PAGES))

if __name__ == '__main__':
    gen_icons(); gen_cards()
