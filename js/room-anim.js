/* ════════════════════════════════════════════════════════════════════
   VIDA DEL CUARTO — animaciones en píxeles reales (448×264), 10 fps
   Coordenadas exportadas desde Blender (docs/lab/anim.json)
   ════════════════════════════════════════════════════════════════════ */
var Anim = (function () {
  'use strict';
  var W = 448, H = 264;
  var cv = document.getElementById('anim'), ctx = cv.getContext('2d');
  var layer = document.createElement('canvas'); layer.width = W; layer.height = H;
  var lx = layer.getContext('2d');
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var night = function () { return document.body.dataset.time === 'night'; };

  var TV = { tl: [84.62, 141.82], tr: [105.71, 131.15], bl: [84.62, 161.3] }, GW = 21, GH = 19;
  var PC = { tl: [325.88, 114.43], tr: [342.55, 122.03], bl: [325.88, 131.9] }, PW = 17, PH = 17, PCLED = [338.24, 147.76];
  var pcCanvas = document.createElement('canvas'); pcCanvas.width = PW; pcCanvas.height = PH; var pcx = pcCanvas.getContext('2d');
  var TWEETERS = [[121.14, 112], [155.93, 94.5]], DOG = [181.82, 196], TAIL = [154.64, 179.45], KARL = [241.89, 113.0], LAMP = [226.52, 72], WIN = [307.96, 46.83];
  var BOOSTER = [252.48, 244.2];   // sobre de Magic (anim.json → booster)
  var PLANTS = [[330, 88], [272, 60], [305, 74], [141, 22]];   // encima de cada maceta (SillPot, B, C y D: tres en la ventana y una en la estantería)
  var RETRO = { tl: [186.93, 91.66], tr: [203.8, 83.12], bl: [186.93, 111.14] }, RW = 17, RH = 19;   // la tele culona (anim.json → retro)
  var retroC = document.createElement('canvas'); retroC.width = RW; retroC.height = RH; var rcx = retroC.getContext('2d');
  var wagUntil = -1, hoverDog = false;

  var game = document.createElement('canvas'); game.width = GW; game.height = GH;
  var gx = game.getContext('2d');

  var f = 0, last = 0, started = false, feedUntil = -1, waterUntil = -1, flyFrom = -1, flyKind = 'dragon';
  function P(c, x, y, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), 1, 1); }
  function sprite(c, rows, x, y, col, flip) {
    c.fillStyle = col;
    for (var r = 0; r < rows.length; r++) for (var i = 0; i < rows[r].length; i++) {
      var ch = flip ? rows[r][rows[r].length - 1 - i] : rows[r][i];
      if (ch !== '.') c.fillRect(Math.round(x) + i, Math.round(y) + r, 1, 1);
    }
  }
  function bb(id) { return (window.FKMAP && FKMAP.bbox[id]) || null; }

  // Recorta el contenido de la capa a la región del mapa y lo pinta en el cuarto
  function commit(regionId) {
    var rc = window.FKMAP && FKMAP.region[regionId]; if (!rc) return;
    lx.setTransform(1, 0, 0, 1, 0, 0);
    lx.globalCompositeOperation = 'destination-in'; lx.drawImage(rc, 0, 0);
    lx.globalCompositeOperation = 'source-over'; ctx.drawImage(layer, 0, 0);
    lx.clearRect(0, 0, W, H);
  }

  // ── 📺 La tele: un plataformas de 21×19 píxeles ───────────────────────
  var HERO = [['RRR', 'SSS', 'BBB', 'B.B'], ['RRR', 'SSS', 'BBB', '.B.']];
  function drawGame() {
    var g = gx;
    g.fillStyle = '#6fc3c9'; g.fillRect(0, 0, GW, GH);
    // nubes lentas
    var cx = 22 - (Math.floor(f / 3) % 30);
    sprite(g, ['.XX.', 'XXXX'], cx, 2, '#efe4cc'); sprite(g, ['.XX.', 'XXXX'], cx + 15, 4, '#efe4cc');
    // suelo con scroll
    for (var x = 0; x < GW; x++) {
      P(g, x, 15, '#3e6b50');
      for (var y = 16; y < GH; y++) P(g, x, y, ((x + f) % 4 === 0 && y === 17) ? '#5e3b26' : '#8a5a3b');
    }
    // bloque «?» y monedas
    var bx = ((30 - f % 30) + 30) % 30 - 4;
    g.fillStyle = (f % 6 < 3) ? '#f2c14e' : '#d98c3a'; g.fillRect(bx, 7, 3, 3);
    P(g, bx + 1, 8, '#8a5a3b');
    for (var k = 0; k < 2; k++) { var mx = ((14 + k * 6 - f) % 24 + 24) % 24; if (f % 4 !== 0) P(g, mx, 5, '#f2c14e'); }
    // tubería sincronizada con el salto del héroe
    var phase = f % 20, pipeX = 10 - phase; if (pipeX < -3) pipeX += 20;
    g.fillStyle = '#3e6b50'; g.fillRect(pipeX, 12, 3, 3); g.fillStyle = '#5a8f5e'; g.fillRect(pipeX - 1, 11, 5, 1);
    var JUMP = [0, 2, 4, 5, 6, 5, 4, 2], jy = phase < 8 ? JUMP[phase] : 0;
    var fr = HERO[(f >> 1) % 2];
    for (var r = 0; r < 4; r++) for (var i = 0; i < 3; i++) {
      var ch = fr[r][i]; if (ch === '.') continue;
      P(g, 5 + i, 11 + r - jy, ch === 'R' ? '#c8412f' : ch === 'S' ? '#d98c3a' : '#3c5a8f');
    }
    // enemigo que camina hacia ti
    var ex = ((26 - (f * 0.5 | 0)) % 30 + 30) % 30 - 4;
    g.fillStyle = '#5e3b26'; g.fillRect(ex, 13, 2, 2); P(g, ex + (f % 2), 12, '#5e3b26');
    // ¡NUEVO! en la esquina cuando hay gaming reciente (cartel parpadeante tipo «PRESS START»)
    if (window.FK_STATE && FK_STATE.tv && (f % 20) < 13) {
      g.fillStyle = '#c8412f'; g.fillRect(GW - 6, 1, 5, 7); g.fillStyle = '#fff8e6'; g.fillRect(GW - 4, 2, 1, 3); g.fillRect(GW - 4, 6, 1, 1); }
    // scanlines
    g.fillStyle = 'rgba(0,0,0,.14)'; for (var s = 0; s < GH; s += 2) g.fillRect(0, s, GW, 1);

    var a = (TV.tr[0] - TV.tl[0]) / GW, b = (TV.tr[1] - TV.tl[1]) / GW,
        c = (TV.bl[0] - TV.tl[0]) / GH, d = (TV.bl[1] - TV.tl[1]) / GH;
    lx.imageSmoothingEnabled = false;
    lx.setTransform(a, b, c, d, TV.tl[0], TV.tl[1]); lx.drawImage(game, 0, 0);
    commit(24);
  }

  // ── 📺 La tele culona: lo que echan ahora en el canal 1 de Nostalgia TV, en miniatura ──
  // Misma parrilla que js/nostalgia-tv.js (bloques de 30 min; de 3:00 a 7:00, carta de ajuste).
  var NTP = ['#0b0a10', '#2b211c', '#5a5550', '#a8a294', '#fff8e6', '#c8412f', '#902f22', '#e07a1f', '#f2c14e', '#3e6b50', '#7fd07f', '#34507a', '#6fc3c9', '#9ec7d8', '#6b4c8f', '#e8b4a0'];
  var RETRO_INK = { bola: 7, nube: 8, caja: 8, balon: 4, globulo: 5, tetera: 3, canasta: 7, pizza: 8, telarana: 3, alcantarilla: 10, coche: 8, luna: 8, gargola: 3, volcan: 7, donut: 15, montana: 4, libreta: 0, muralla: 3, cristal: 12 };
  function retroNow() {
    if (typeof NT_PROGRAMAS === 'undefined') return null;
    var d = new Date(), h = d.getHours(); if (h >= 3 && h < 7) return 'carta';
    var list = NT_PROGRAMAS.filter(function (p) { return p.ch === 1; }), m = Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 60000);
    return list[Math.floor(m / 30) % list.length];
  }
  // GIFs de js/nostalgia-gifs.js: se carga solo el de lo que se emite (cambia de escena cada 20 s, como en la página)
  var rgImg = null;
  function retroGif(it) {
    var g = typeof NT_GIFS !== 'undefined' && window.NTGif && NT_GIFS[it.id]; if (!g) return false;
    var list = typeof g === 'string' ? [g] : g;
    rgImg = NTGif.get(list[Math.floor(Date.now() / 20000) % list.length]).frame();
    return !!rgImg;
  }
  function drawRetro() {
    var g = rcx, it = retroNow(), k, x, y;
    if (it === 'carta' || !it) {   // carta de ajuste
      [4, 8, 12, 10, 14, 5, 11].forEach(function (c, i) { g.fillStyle = NTP[c]; g.fillRect(Math.round(i * RW / 7), 0, Math.ceil(RW / 7), 13); });
      g.fillStyle = NTP[0]; g.fillRect(0, 13, RW, 6); g.fillStyle = NTP[4]; for (x = 1; x < RW; x += 4) g.fillRect(x, 15, 2, 2);
    } else if (retroGif(it)) {   // el GIF de la serie (si lo hay), recortado a la pantallita
      var iw = rgImg.naturalWidth || rgImg.width, ih = rgImg.naturalHeight || rgImg.height, sc = Math.max(RW / iw, RH / ih);
      g.imageSmoothingEnabled = true; g.drawImage(rgImg, (RW - iw * sc) / 2, (RH - ih * sc) / 2, iw * sc, ih * sc);
    } else if (!reduced && (f % 80) < 4) {   // zapping: nieve
      for (y = 0; y < RH; y++) for (x = 0; x < RW; x++) { g.fillStyle = NTP[[0, 2, 3, 4][(Math.random() * 4) | 0]]; g.fillRect(x, y, 1, 1); }
    } else {
      var e = it.est || { bg: [0, 11] };
      for (y = 0; y < RH; y++) { g.fillStyle = NTP[y < 9 ? e.bg[0] : e.bg[1]]; g.fillRect(0, y, RW, 1); }
      if (e.gr != null) { g.fillStyle = NTP[e.gr]; g.fillRect(0, 14, RW, 5); }
      // el objeto de la serie: una mancha que bota (y parpadea a ratos, como un dibujo animado)
      var ink = NTP[RETRO_INK[e.s] != null ? RETRO_INK[e.s] : 8], by = 7 - [0, 1, 2, 2, 1, 0][(f >> 1) % 6];
      g.fillStyle = ink; g.fillRect(6, by, 5, 5); g.fillRect(7, by - 1, 3, 7); g.fillRect(5, by + 1, 7, 3);
      g.fillStyle = NTP[4]; g.fillRect(7, by + 1, 1, 1);
      // el rótulo de abajo (sale y se va)
      if ((f % 120) > 30 && (f % 120) < 100) { g.fillStyle = NTP[11]; g.fillRect(1, 15, RW - 2, 3); g.fillStyle = NTP[8]; g.fillRect(1, 15, 1, 3); g.fillStyle = NTP[4]; for (k = 3; k < RW - 3; k += 2) g.fillRect(k, 16, 1, 1); }
    }
    g.fillStyle = 'rgba(0,0,0,.16)'; for (k = 0; k < RH; k += 2) g.fillRect(0, k, RW, 1);
    var a = (RETRO.tr[0] - RETRO.tl[0]) / RW, b = (RETRO.tr[1] - RETRO.tl[1]) / RW,
        c = (RETRO.bl[0] - RETRO.tl[0]) / RH, d = (RETRO.bl[1] - RETRO.tl[1]) / RH;
    lx.imageSmoothingEnabled = false;
    lx.setTransform(a, b, c, d, RETRO.tl[0], RETRO.tl[1]); lx.drawImage(retroC, 0, 0);
    commit(29);
  }

  // ── 🖥️ El PC: editor de código con scroll y compilación ───────────
  var CODE_COLS = ['#6fc3c9', '#f2c14e', '#eadfc8', '#c8412f', '#5a8f5e'];
  function drawPC() {
    var g = pcx; g.fillStyle = '#14121a'; g.fillRect(0, 0, PW, PH);
    g.fillStyle = '#2a2430'; g.fillRect(0, 0, PW, 2);                       // barra de título
    P(g, 1, 0, '#c8412f'); P(g, 3, 0, '#f2c14e'); P(g, 5, 0, '#5a8f5e');
    g.fillStyle = '#2e3a4a'; g.fillRect(0, 2, 3, PH - 2);                   // árbol de ficheros
    var scroll = Math.floor(f / 2);
    for (var row = 0; row < 7; row++) {
      var ln = row + scroll, y = 3 + row * 2, indent = (ln * 7) % 4, len = 3 + (ln * 13) % 9;
      g.fillStyle = CODE_COLS[(ln * 3) % CODE_COLS.length]; g.fillRect(4 + indent, y, Math.min(len, PW - 5 - indent), 1);
      if ((ln * 5) % 3 === 0) { g.fillStyle = CODE_COLS[(ln + 1) % CODE_COLS.length]; g.fillRect(4 + indent + len + 1, y, 2, 1); }
    }
    if (f % 60 > 50) { g.fillStyle = '#3e6b50'; g.fillRect(3, PH - 4, PW - 3, 3); g.fillStyle = '#eadfc8'; g.fillRect(5, PH - 3, 6, 1); } // «BUILD OK»
    else if (f % 4 < 2) { g.fillStyle = '#eadfc8'; g.fillRect(4 + ((scroll * 3) % 8), 15, 1, 1); }                          // cursor
    var a = (PC.tr[0] - PC.tl[0]) / PW, b = (PC.tr[1] - PC.tl[1]) / PW, c = (PC.bl[0] - PC.tl[0]) / PH, d = (PC.bl[1] - PC.tl[1]) / PH;
    lx.imageSmoothingEnabled = false; lx.setTransform(a, b, c, d, PC.tl[0], PC.tl[1]); lx.drawImage(pcCanvas, 0, 0);
    commit(28);
    if (f % 6 < 4) P(ctx, PCLED[0], PCLED[1], '#5a8f5e');                   // LED de actividad del disco
  }

  // ── 🌸 El póster de Kawaii BI: al pasar el ratón o mirarlo, las barras crecen y salen florecillas ──
  // El dibujo ya trae las barras enteras: aquí solo se tapan con el papel de su misma columna hasta que «crecen».
  var KAWAII = { x: 363, y: 12.78, slope: 0.4559, paper: 30, base: 38, bars: [[4, 3], [7, 5], [10, 4], [13, 8]] };   // columna y alto de cada barra (anim del póster, 1 texel = 1 px)
  var FLOWER = ['.P.', 'PYP', '.P.'], kwHover = false, kwFrom = -1, kwUntil = -1, kwArt = {}, flowers = [];
  function kwY(col, row) { return Math.ceil(KAWAII.y + KAWAII.slope * col + row - 0.5); }
  function kwPaper(m, x, y) {
    if (!kwArt[m]) {
      var im = document.querySelector('.room-' + m); if (!im || !im.complete || !im.naturalWidth) return null;
      var c = document.createElement('canvas'); c.width = W; c.height = H; var g = c.getContext('2d'); g.drawImage(im, 0, 0); kwArt[m] = g.getImageData(0, 0, W, H).data;
    }
    var o = (y * W + x) * 4, d = kwArt[m]; return 'rgb(' + d[o] + ',' + d[o + 1] + ',' + d[o + 2] + ')';
  }
  function drawKawaii() {
    var on = kwHover || f < kwUntil, t = (f - kwFrom) % 40, m = night() ? 'night' : 'day';
    if (on) {
      KAWAII.bars.forEach(function (b, j) {
        var h = Math.max(0, Math.min(b[1], t - j * 3));
        for (var i = 0; i < 2; i++) for (var k = h; k < b[1]; k++) {
          var x = KAWAII.x + b[0] + i, col = kwPaper(m, x, kwY(b[0] + i, KAWAII.paper));
          if (col) P(ctx, x, kwY(b[0] + i, KAWAII.base - k), col);
        }
      });
      if (t % 7 === 3) flowers.push({ x: KAWAII.x + 3 + (t * 11) % 24, y: kwY((t * 11) % 24, 2), a: 0 });
    }
    flowers = flowers.filter(function (w) { return w.a < 18; });
    flowers.forEach(function (w) {
      w.a++; w.y -= 0.7; w.x += Math.sin(w.a * 0.5) * 0.6; if (w.a > 13 && w.a % 2) return;
      FLOWER.forEach(function (r, j) { for (var i = 0; i < 3; i++) if (r[i] !== '.') P(ctx, Math.round(w.x) + i, Math.round(w.y) + j, r[i] === 'Y' ? '#f2c14e' : (m === 'day' ? '#c8412f' : '#e8b4a0')); });
    });
  }

  // ── ❗ Marcas de novedades (como las misiones de un RPG) ──────────────
  var BANG = ['.XX.', '.XX.', '.XX.', '.XX.', '....', '.XX.'];
  var BANG_AT = { 22: [400, 71] };   // el del corcho, a la derecha: encima tiene el póster de Kawaii BI
  function drawBangs() {
    if (!window.FK_NEWS || !window.FKMAP) return;
    Object.keys(FK_NEWS).forEach(function (k, i) {
      var b = FKMAP.bbox[k]; if (!b) return;
      var at = BANG_AT[k], x = at ? at[0] : Math.round((b.x0 + b.x1) / 2) - 2, y = (at ? at[1] : Math.max(2, b.y0 - 10)) + ((f + i * 3) % 8 < 4 ? 0 : -1);
      ctx.fillStyle = '#2b211c'; ctx.fillRect(x - 1, y - 1, 6, 8);
      sprite(ctx, BANG, x, y, '#f2c14e');
    });
  }

  // ── 🐟 El acuario ─────────────────────────────────────────────────────
  var FISH = ['.CCC.', 'CCCCE', '.CCC.'];
  var fishes = [{ x: 0, y: 0.35, d: 1, v: 0.6, c: '#d98c3a' }, { x: 0.5, y: 0.55, d: -1, v: 0.45, c: '#c8412f' }, { x: 0.8, y: 0.7, d: -1, v: 0.8, c: '#f2c14e' }];
  var bubbles = [];
  function drawWater() {
    var b = bb(25); if (!b) return;
    var w = b.x1 - b.x0 + 1, h = b.y1 - b.y0 + 1;
    lx.fillStyle = '#5fb0c4'; lx.fillRect(b.x0, b.y0, w, h);
    lx.fillStyle = '#9ec7d8'; lx.fillRect(b.x0, b.y0, w, 2);
    for (var x = b.x0; x <= b.x1; x++) {
      if ((x + f) % 7 === 0) P(lx, x, b.y0 + 3 + ((x * 3 + f) % 3), '#9ec7d8');
      P(lx, x, b.y1, '#c9a13c'); if ((x * 7) % 3 === 0) P(lx, x, b.y1 - 1, '#8a5a3b');
    }
    // algas que se mecen
    [0.15, 0.3, 0.85].forEach(function (p, k) {
      var x0 = b.x0 + Math.round(w * p), len = 7 + (k * 3) % 5;
      for (var i = 0; i < len; i++) P(lx, x0 + Math.round(Math.sin(f * 0.35 + i * 0.6 + k) * (i / len) * 1.6), b.y1 - 1 - i, i % 2 ? '#3e6b50' : '#5a8f5e');
    });
    // peces
    var feeding = f < feedUntil;
    fishes.forEach(function (fi, k) {
      if (fi.px === undefined) { fi.px = b.x0 + 2 + fi.x * (w - 8); }
      fi.px += fi.d * fi.v * (feeding ? 1.6 : 1);
      if (fi.px < b.x0 + 1) { fi.px = b.x0 + 1; fi.d = 1; } if (fi.px > b.x1 - 6) { fi.px = b.x1 - 6; fi.d = -1; }
      if (Math.random() < 0.01) fi.d *= -1;
      var ty = feeding ? b.y0 + 3 : b.y0 + fi.y * (h - 4);
      fi.py = fi.py === undefined ? ty : fi.py + (ty - fi.py) * 0.2;
      var y = fi.py + Math.round(Math.sin(f * 0.3 + k * 2));
      sprite(lx, FISH, fi.px, y, fi.c, fi.d < 0);
      P(lx, fi.d > 0 ? fi.px + 3 : fi.px + 1, y + 1, '#2b211c');
    });
    // burbujas
    if (f % 4 === 0) bubbles.push({ x: b.x0 + Math.round(w * (0.2 + Math.random() * 0.6)), y: b.y1 - 2 });
    bubbles = bubbles.filter(function (bu) { bu.y -= 0.7; return bu.y > b.y0 + 1; });
    bubbles.forEach(function (bu) { P(lx, bu.x + Math.round(Math.sin(bu.y) * 0.6), bu.y, '#efe4cc'); });
    // comida
    if (feeding) for (var c = 0; c < 6; c++) P(lx, b.x0 + 4 + c * Math.floor(w / 7), b.y0 + 1 + ((f + c * 3) % 6), '#f2c14e');
    commit(25);
  }

  // ── ☁️ / ✨ La ventana ────────────────────────────────────────────────
  var CLOUD = ['..XXX....', '.XXXXXX..', 'XXXXXXXXX'];
  // Luna 9×9 (c = cráter), centrada en (4,4)
  var MOON = ('...xxx...' + '.xxxxcx..' + '.xcxxxxx.' + 'xxxxxccxx' + 'xxcxxccxx' + 'xxccxxxxx' + '.xxxxxcx.' + '..xcxxx..' + '...xxx...');
  var stars = null, moonAt = null;
  // La luna va en el cristal más alto y a la derecha donde quepa entera (sin tapar el marco)
  function findMoonSpot(b) {
    var R = FKMAP.raw, r = 8, best = null; if (!R) return null;
    for (var y = b.y0 + r; y <= b.y1 - r; y++) for (var x = b.x0 + r; x <= b.x1 - r; x++) {
      var ok = true;
      for (var dy = -r; dy <= r && ok; dy++) for (var dx = -r; dx <= r; dx++) if (R[(y + dy) * W + x + dx] !== 26) { ok = false; break; }
      if (ok && (!best || (y - x) < (best[1] - best[0]))) best = [x, y];
    }
    return best;
  }
  // Cielo de fondo: bandas horizontales con tramado Bayer (de arriba a abajo)
  var SKY_DAY = ['#72909b', '#9ec7d8', '#bbd8e4', '#d8e8ee'], SKY_NIGHT = ['#14121a', '#1c1d2a', '#2e3a4a', '#34507a'];
  var B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function skyFill(b, pal) {
    var h = b.y1 - b.y0 + 1, n = pal.length - 1;
    for (var y = b.y0; y <= b.y1; y++) {
      var t = (y - b.y0) / h * n, i = Math.floor(t), fr = t - i;
      for (var x = b.x0; x <= b.x1; x++) {
        var k = (fr * 16 > B4[(y % 4) * 4 + x % 4]) ? Math.min(i + 1, n) : i;
        lx.fillStyle = pal[k]; lx.fillRect(x, y, 1, 1);
      }
    }
  }
  var BIRD = [['X...X', '.X.X.'], ['.....', 'XX.XX']];
  function drawSky() {
    var b = bb(26); if (!b) return;
    var w = b.x1 - b.x0 + 1, h = b.y1 - b.y0 + 1, season = window.FK_SEASON, halloween = season === 'halloween';
    skyFill(b, night() ? SKY_NIGHT : SKY_DAY);
    if (!night()) {
      // ☀️ sol en el cristal de arriba a la izquierda, con rayos que laten
      var sx = b.x0 + 12, sy = b.y0 + 12;
      for (var yy = -6; yy <= 6; yy++) for (var xx = -6; xx <= 6; xx++) {
        var rr = xx * xx + yy * yy;
        if (rr <= 10) P(lx, sx + xx, sy + yy, '#fff8e6');
        else if (rr <= 17) P(lx, sx + xx, sy + yy, '#f2c14e');
        else if (rr <= 30 && (xx === 0 || yy === 0 || xx === yy || xx === -yy) && (f % 10 < 5 || rr <= 24)) P(lx, sx + xx, sy + yy, '#f2c14e');
      }
      [0, 0.45, 0.8].forEach(function (p, k) {
        var span = w + 24, x = b.x0 - 12 + (((p * span - f * (0.15 + k * 0.05)) % span) + span) % span;
        sprite(lx, CLOUD, x, b.y0 + 6 + k * Math.round(h / 4), k === 1 ? '#efe4cc' : '#fff8e6');
      });
      // pájaros cruzando de vez en cuando
      var bt = f % 300;
      if (bt < 60) for (var q = 0; q < 3; q++) sprite(lx, BIRD[(f + q) % 2], b.x0 + w - bt * (w + 20) / 60 + q * 7, b.y0 + h * 0.45 + q * 3 - (q === 1 ? 4 : 0), '#2b211c');
    } else {
      if (!stars) { stars = []; for (var i = 0; i < 16; i++) stars.push([b.x0 + ((i * 37) % w), b.y0 + ((i * 53) % Math.max(4, Math.round(h * 0.7)))]); }
      stars.forEach(function (s, i) { if ((f + i * 7) % 23 > 3) P(lx, s[0], s[1], i % 3 ? '#eadfc8' : '#c9a13c'); });
      // 🌕 Luna llena con halo escalonado
      if (!moonAt) moonAt = findMoonSpot(b) || [b.x1 - 12, b.y0 + 30];
      var mx = moonAt[0], my = moonAt[1];
      for (var yy = -9; yy <= 9; yy++) for (var xx = -9; xx <= 9; xx++) {
        var rr = xx * xx + yy * yy;
        if (rr <= 20) P(lx, mx + xx, my + yy, MOON[(yy + 4) * 9 + xx + 4] === 'c' ? (halloween ? '#902f22' : '#a8a090') : (halloween ? '#f0a04b' : '#eadfc8'));
        else if (rr <= 42 && (xx + yy) % 2 === 0) P(lx, mx + xx, my + yy, '#34507a');
        else if (rr <= 72 && (xx + yy + 1) % 4 === 0) P(lx, mx + xx, my + yy, '#2e3a4a');
      }
      // nube que tapa la luna de vez en cuando
      var cx = b.x0 - 14 + ((f * 0.12) % (w + 28));
      sprite(lx, CLOUD, cx, my - 1, '#2e3a4a'); sprite(lx, ['XXXXXXX'], cx + 1, my + 2, '#2a2430');
      // 🦇 murciélago cruzando
      var bt = f % (halloween ? 70 : 230);
      if (bt < 40) { var bx = b.x0 + bt * (w / 40), by = b.y0 + 12 + Math.sin(bt * 0.7) * 3;
        sprite(lx, (f % 2) ? ['X.X.X', '.XXX.'] : ['.XXX.', 'X.X.X'], bx, by, '#14121a'); }
      var sp = f % 140; if (sp < 7) for (var t = 0; t < 4; t++) P(lx, b.x0 + 6 + sp * 4 - t, b.y0 + 2 + sp * 2 - t * 0.5, t ? '#c9a13c' : '#eadfc8');
    }
    // ❄ / 🎉 Temporadas (room.js → window.FK_SEASON): nieve en Navidad, confeti el Día del Orgullo Friki
    if (season === 'navidad' || season === 'orgullo') {
      var CONF = ['#c8412f', '#f2c14e', '#6fc3c9', '#5a8f5e'];
      for (var n = 0; n < 24; n++) {
        var sp2 = 0.35 + (n % 3) * 0.15, yy2 = b.y0 + ((n * 23 + f * sp2) % h), xx2 = b.x0 + ((n * 37) % w) + Math.round(Math.sin((f + n * 5) * 0.15));
        P(lx, xx2, yy2, season === 'navidad' ? (night() ? '#eadfc8' : '#fff8e6') : CONF[n % 4]);
        if (season === 'navidad' && !night() && n % 2) { P(lx, xx2 + 1, yy2, '#fff8e6'); P(lx, xx2, yy2 + 1, '#fff8e6'); P(lx, xx2 + 1, yy2 + 1, '#d8e8ee'); }
      }
    }
    // 🐉 lo que pasa cuando te asomas (Anim.flyby): un dragón, una nave o una estrella fugaz gorda
    var ft = f - flyFrom;
    if (flyFrom >= 0 && ft < 50) {
      var fx = b.x0 - 16 + ft * (w + 32) / 50, fy = b.y0 + h * 0.35 + Math.sin(ft * 0.5) * 3;
      if (flyKind === 'dragon') sprite(lx, (ft % 4 < 2) ? ['X.......X', 'XX.....XX', '.XXXXXXX.', '...XXXXXX', '....X..XX'] : ['.........', '.XXXXXXX.', 'XXXXXXXXX', '...XXXXXX', '....X..XX'], fx, fy, night() ? '#c9a13c' : '#902f22');
      else if (flyKind === 'ufo') { sprite(lx, ['..XXX..', '.XXXXX.', 'XXXXXXX'], fx, fy, '#6fc3c9'); if (ft % 2) P(lx, fx + 3, fy + 4, '#f2c14e'); }
      else for (var s2 = 0; s2 < 6; s2++) P(lx, fx - s2, fy - s2 * 0.5 + ft * 0.4, s2 ? '#f2c14e' : '#fff8e6');
    }
    commit(26);
  }

  // ── 🎚️ Ecualizador de la minicadena ──────────────────────────────────
  function drawEq() {
    var b = bb(27); if (!b) return;
    lx.fillStyle = '#14121a'; lx.fillRect(b.x0, b.y0, b.x1 - b.x0 + 1, b.y1 - b.y0 + 2);
    var h = b.y1 - b.y0 + 1;
    for (var x = b.x0; x <= b.x1; x++) {
      var v = Math.round((Math.sin(f * 0.9 + x * 1.7) * 0.5 + 0.5) * h);
      for (var y = 0; y < v; y++) P(lx, x, b.y1 + 1 - y, y > h * 0.6 ? '#f0a04b' : '#6fc3c9');
    }
    commit(27);
  }

  // ── ♪ Notas, zZz, polvo y polilla (sin recorte) ──────────────────────
  var NOTES = [['.XXX', '.X.X', '.X..', '.X..', 'XX..', 'XX..'], ['.XXXX', '.X..X', '.X..X', 'XX.XX', 'XX.XX']];
  var notes = [], zs = [];
  function drawFree() {
    var day = !night();
    var cols = day ? ['#c8412f', '#3c5a8f', '#3e6b50', '#d98c3a'] : ['#f0a04b', '#6fc3c9', '#c9a13c', '#eadfc8'];
    if (f % 9 === 0) { var sp = TWEETERS[(f / 9) % 2]; notes.push({ x: sp[0] - 2, y: sp[1] - 8, a: 0, s: NOTES[(Math.random() * 2) | 0], c: cols[(f / 9 | 0) % cols.length] }); }
    notes = notes.filter(function (n) { return n.a < 24; });
    notes.forEach(function (n) {
      n.a++; n.y -= 1; n.x += Math.sin(n.a * 0.6) * 0.7 + 0.25;
      if (n.a > 17 && n.a % 2) return;
      sprite(ctx, n.s, n.x + 1, n.y + 1, day ? 'rgba(43,33,28,.45)' : 'rgba(0,0,0,.6)');
      sprite(ctx, n.s, n.x, n.y, n.c);
    });
    // cola del perrete: lenta dormido, a tope si lo acaricias o pasas el ratón
    var fast = f < wagUntil || hoverDog, ang = fast ? Math.sin(f * 2.2) * 0.9 : (f % 40 < 8 ? Math.sin(f * 1.2) * 0.5 : 0.15);
    var tc = '#1d1a19';
    for (var t = 0; t < 6; t++) {
      var tx = TAIL[0] - 1 - t * Math.cos(ang - 0.35), ty = TAIL[1] - t * Math.sin(ang + 0.55) * 0.9;
      P(ctx, tx, ty, tc); if (t < 3) P(ctx, tx, ty + 1, tc);
    }
    // zZz del perrete (si está despierto por las caricias, no ronca)
    var dream = !fast && (f % 260) > 200;
    if (dream) {
      var dx = DOG[0] + 6, dy = DOG[1] - 30, fg = day ? '#2b211c' : '#eadfc8', bgc = day ? '#fff8e6' : '#2a2430';
      P(ctx, DOG[0] + 2, DOG[1] - 9, fg); P(ctx, DOG[0] + 4, DOG[1] - 13, fg); ctx.fillStyle = fg; ctx.fillRect(DOG[0] + 5, DOG[1] - 18, 2, 2);
      ctx.fillRect(dx - 1, dy - 1, 17, 11); ctx.fillStyle = bgc; ctx.fillRect(dx, dy, 15, 9);
      var thing = (f / 260 | 0) % 3;
      if (thing === 0) sprite(ctx, ['XX.......XX', 'XXXXXXXXXXX', 'XX.......XX'], dx + 2, dy + 3, day ? '#8a5a3b' : '#eadfc8');              // hueso
      else if (thing === 1) { sprite(ctx, ['.XXX.', 'XXXXX', 'XXXXX', '.XXX.'], dx + 5, dy + 2, '#c8412f'); P(ctx, dx + 6, dy + 3, '#fff8e6'); } // pelota
      else sprite(ctx, ['X...X', 'XX.XX', 'XXXXX', '.XXX.', '..X..'], dx + 5, dy + 2, '#c8412f');                                        // corazón
    } else if (f % 16 === 0 && !fast) zs.push({ x: DOG[0] + 2, y: DOG[1] - 10, a: 0 });
    zs = zs.filter(function (z) { return z.a < 26; });
    zs.forEach(function (z) {
      z.a++; z.y -= 0.45; z.x += 0.3;
      var big = z.a > 12, shape = big ? ['XXXX', '..X.', '.X..', 'XXXX'] : ['XXX', '.X.', 'XXX'];
      if (z.a > 22 && z.a % 2) return;
      sprite(ctx, shape, z.x, z.y, day ? '#2b211c' : '#eadfc8');
    });
    if (day) {
      // motas de polvo en el rayo de sol
      for (var i = 0; i < 18; i++) {
        if ((f + i * 5) % 13 > 9) continue;
        var x = WIN[0] - 60 + ((i * 29) % 70) + Math.sin(f * 0.05 + i) * 3;
        var y = WIN[1] + 15 + ((f * 0.25 + i * 17) % 110);
        P(ctx, x, y, i % 2 ? '#fff8e6' : '#f2c14e');
      }
    } else {
      // polilla dando vueltas al flexo
      var mx = LAMP[0] + Math.cos(f * 0.8) * 7 + (Math.random() - 0.5), my = LAMP[1] + 6 + Math.sin(f * 1.3) * 4;
      P(ctx, mx, my, '#eadfc8'); P(ctx, mx, my + 1, '#a8a090');
      if (f % 2) { P(ctx, mx - 1, my - 1, '#eadfc8'); P(ctx, mx + 1, my - 1, '#eadfc8'); } else { P(ctx, mx - 1, my, '#c9a13c'); P(ctx, mx + 1, my, '#c9a13c'); }
    }
    // Karlete pensando (cuando está en casa)
    if (window.FKMAP && FKMAP.karlHome && f % 70 > 50) {
      var bx = KARL[0] + 8, by = KARL[1] - 20, fg = day ? '#2b211c' : '#eadfc8', bgc = day ? '#fff8e6' : '#2a2430';
      ctx.fillStyle = fg; ctx.fillRect(bx - 1, by - 1, 13, 7); ctx.fillStyle = bgc; ctx.fillRect(bx, by, 11, 5);
      for (var dd = 0; dd < 3; dd++) if ((f >> 1) % 4 > dd) P(ctx, bx + 2 + dd * 3, by + 2, fg);
      P(ctx, bx + 1, by + 6, fg); P(ctx, bx, by + 7, fg);
    }
    // riego
    if (f < waterUntil) PLANTS.forEach(function (p, j) { for (var k = 0; k < 2; k++) P(ctx, p[0] - 1 + k * 2, p[1] - 6 + ((f * 3 + k * 4 + j * 3) % 8), '#6fc3c9'); });
  }

  // ── 🐕 Kinder respira: el lomo sube un píxel al inspirar ─────────────
  // Se calcula el borde superior del perrete (zona 14) y se repite la fila de
  // encima con el color real del lomo (muestreado de la imagen del cuarto).
  var back = null;
  function buildBack() {
    var b = bb(14); if (!b || !FKMAP.raw) return;
    var w = b.x1 - b.x0 + 1, from = b.x0 + Math.round(w * 0.3), to = b.x0 + Math.round(w * 0.68);
    var src = {};
    ['day', 'night'].forEach(function (m) {
      var im = document.querySelector('.room-' + m), c = document.createElement('canvas'); c.width = W; c.height = H;
      var x = c.getContext('2d'); x.drawImage(im, 0, 0); src[m] = x.getImageData(0, 0, W, H).data;
    });
    back = [];
    for (var x = from; x <= to; x++) for (var y = b.y0; y <= b.y1; y++) if (FKMAP.raw[y * W + x] === 14) {
      var o = (y * W + x) * 4, col = function (d) { return 'rgb(' + d[o] + ',' + d[o + 1] + ',' + d[o + 2] + ')'; };
      back.push({ x: x, y: y, day: col(src.day), night: col(src.night) }); break;
    }
  }
  function drawBreath() {
    if (!back) { if (window.FKMAP && document.querySelector('.room-night').naturalWidth && document.querySelector('.room-day').naturalWidth) buildBack(); if (!back) return; }
    var cyc = f % 32, up = (cyc >= 6 && cyc < 18) && f >= wagUntil;   // inspira 1,2 s · espira 2 s
    if (!up) return;
    var m = night() ? 'night' : 'day', n = back.length;
    back.forEach(function (p, i) { if (i > 0 && i < n - 1) { ctx.fillStyle = p[m]; ctx.fillRect(p.x, p.y - 1, 1, 1); } });
  }

  // ── 💡 El flexo parpadea de madrugada (de vez en cuando, nunca seguido) ─
  var flickAt = 120 + (Math.random() * 200 | 0);
  function drawFlicker() {
    if (!night()) return;
    var k = f - flickAt;
    if (k > 6) { flickAt = f + 250 + (Math.random() * 350 | 0); return; }
    if (k === 0 || k === 2 || k === 3) { ctx.fillStyle = 'rgba(12,10,18,' + (k === 2 ? .45 : .28) + ')'; ctx.fillRect(0, 0, W, H); }
  }

  // ── 💡 Luz de noche: charco del flexo, resplandor de la tele y del PC, luz de luna ──
  // Anillos escalonados con tramado ordenado (Bayer 4×4) → luz «en píxeles», sin degradados suaves.
  var gcv = document.getElementById('glow'), gctx = gcv.getContext('2d'), glows = null;
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function makeGlow(cx, cy, rx, ry, rgb, maxA, steps) {
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var x = c.getContext('2d'), im = x.createImageData(W, H), d = im.data;
    for (var py = Math.max(0, cy - ry | 0); py < Math.min(H, cy + ry + 1); py++) for (var px = Math.max(0, cx - rx | 0); px < Math.min(W, cx + rx + 1); px++) {
      var u = (px - cx) / rx, v = (py - cy) / ry, r = Math.sqrt(u * u + v * v); if (r >= 1) continue;
      var lvl = Math.floor((1 - r) * (1 - r) * steps + BAYER[(py % 4) * 4 + px % 4] / 16) / steps; if (lvl <= 0) continue;
      var o = (py * W + px) * 4; d[o] = rgb[0]; d[o + 1] = rgb[1]; d[o + 2] = rgb[2]; d[o + 3] = Math.round(Math.min(1, lvl) * maxA);
    }
    x.putImageData(im, 0, 0); return c;
  }
  function drawGlow() {
    if (!night()) { if (glows) gctx.clearRect(0, 0, W, H); return; }
    if (!glows) glows = {
      lamp: makeGlow(LAMP[0] + 8, LAMP[1] + 40, 90, 60, [240, 160, 75], 38, 3),
      core: makeGlow(LAMP[0] + 4, LAMP[1] + 22, 30, 20, [255, 210, 140], 30, 2),
      tv: makeGlow(TV.tl[0] + 10, TV.tl[1] + 14, 50, 38, [111, 195, 201], 50, 3),
      pc: makeGlow(PC.tl[0] + 8, PC.tl[1] + 12, 34, 26, [111, 195, 201], 40, 3),
      moon: makeGlow(WIN[0] + 10, WIN[1] + 25, 70, 60, [120, 150, 200], 26, 3)
    };
    gctx.clearRect(0, 0, W, H);
    var flick = f - flickAt >= 0 && f - flickAt <= 3;
    gctx.globalAlpha = flick ? 0.35 : 1; gctx.drawImage(glows.lamp, 0, 0); gctx.drawImage(glows.core, 0, 0);
    gctx.globalAlpha = 0.6 + ((f * 7) % 5) / 10; gctx.drawImage(glows.tv, 0, 0);   // la tele parpadea con el juego
    gctx.globalAlpha = 0.85; gctx.drawImage(glows.pc, 0, 0);
    gctx.globalAlpha = 1; gctx.drawImage(glows.moon, 0, 0);
  }

  // ── 📌 Estados por contenido: cosas que aparecen en el cuarto si hay novedades ──
  // Superficie de una zona del mapa: por columna, primer y último píxel de la zona,
  // para pegar cosas «en la pared» siguiendo la perspectiva.
  var surfCache = {};
  function surf(id) {
    if (surfCache[id]) return surfCache[id];
    var b = bb(id), R = window.FKMAP && FKMAP.raw; if (!b || !R) return null;
    var top = {}, bot = {};
    for (var x = b.x0; x <= b.x1; x++) for (var y = b.y0; y <= b.y1; y++) if (R[y * W + x] === id) { if (top[x] === undefined) top[x] = y; bot[x] = y; }
    return (surfCache[id] = { b: b, top: top, bot: bot });
  }
  function onSurf(S, u, v) {            // u, v ∈ [0,1] → píxel sobre la superficie
    var x = Math.round(S.b.x0 + u * (S.b.x1 - S.b.x0)), t = S.top[x], bo = S.bot[x];
    if (t === undefined) return null; return [x, Math.round(t + v * (bo - t))];
  }
  function patch(S, u, v, w, h, fill, edge) {   // rectángulo «pegado» a la pared (sigue la pendiente de la zona)
    var p0 = onSurf(S, u, v); if (!p0) return null;
    var p1 = onSurf(S, Math.min(1, u + w / (S.b.x1 - S.b.x0)), v) || [p0[0] + w, p0[1]], slope = (p1[1] - p0[1]) / Math.max(1, p1[0] - p0[0]);
    for (var i = 0; i < w; i++) { var x = p0[0] + i, y0 = Math.round(p0[1] + i * slope);
      ctx.fillStyle = edge; ctx.fillRect(x, y0, 1, h); if (i > 0 && i < w - 1) { ctx.fillStyle = fill; ctx.fillRect(x, y0 + 1, 1, h - 2); } }
    return { x: p0[0], y: p0[1], slope: slope };
  }
  function drawStates() {
    var st = window.FK_STATE; if (!st || !window.FKMAP) return;
    var day = !night(), ink = day ? '#2b211c' : '#14121a';
    // Corcho: un recorte recién clavado (aletea un poco) + chinchetas rojas = noticias de la semana
    var C = surf(22);
    if (C) {
      if (st.freshClip) {
        var flap = (f % 40) < 3 ? 1 : 0, r = patch(C, 0.62, 0.52, 9, 8 - flap, day ? '#efe4cc' : '#a8a090', ink);
        if (r) { for (var l = 0; l < 3; l++) { ctx.fillStyle = ink; for (var i = 2; i < 7 - (l === 2 ? 2 : 0); i++) ctx.fillRect(r.x + i, Math.round(r.y + 2 + l * 2 + i * r.slope), 1, 1); } }
      }
      var PINS = [[0.18, 0.22], [0.45, 0.18], [0.78, 0.25], [0.3, 0.7], [0.86, 0.68]];
      for (var p = 0; p < st.pins; p++) { var q = onSurf(C, PINS[p][0], PINS[p][1]); if (!q) continue;
        P(ctx, q[0], q[1], '#c8412f'); P(ctx, q[0] + 1, q[1], '#c8412f'); P(ctx, q[0], q[1] - 1, day ? '#e86a55' : '#c8412f'); P(ctx, q[0] + 1, q[1] + 1, ink); }
    }
    // Post-its: uno nuevo, azul, cuando hay entrada reciente en el devlog
    var Pb = bb(11);
    if (Pb && st.devlog) {
      // a la izquierda de los dos post-its, con su misma inclinación (la de la pared del fondo: ½ px por px)
      var pi = { x: Pb.x0 - 10, y: Pb.y0 + 9, slope: 0.5 };
      for (var c = 0; c < 8; c++) { var cy = Math.round(pi.y + c * pi.slope);
        ctx.fillStyle = ink; ctx.fillRect(pi.x + c, cy, 1, 9); if (c > 0 && c < 7) { ctx.fillStyle = '#9ec7d8'; ctx.fillRect(pi.x + c, cy + 1, 1, 7); } }
      if (pi) { ctx.fillStyle = '#3c5a8f'; for (var k = 1; k < 5; k++) ctx.fillRect(pi.x + k, Math.round(pi.y + 3 + k * pi.slope), 1, 1);
        if (f % 30 < 15) P(ctx, pi.x + 6, Math.round(pi.y + 6 + 6 * pi.slope), '#efe4cc'); }   // esquina que se levanta
    }
    // Carpeta de Magic: el sobre brilla (destellos en cruz que giran alrededor)
    if (st.magic) {
      var bx = BOOSTER[0], by = BOOSTER[1];
      for (var s2 = 0; s2 < 3; s2++) {
        var ph = (f + s2 * 9) % 27; if (ph > 8) continue;
        var ang = s2 * 2.1 + f * 0.05, sx = Math.round(bx + Math.cos(ang) * 7), sy = Math.round(by - 3 + Math.sin(ang) * 4);
        var col = ph < 3 || ph > 6 ? '#f2c14e' : '#fff8e6', len = ph < 2 || ph > 7 ? 0 : ph < 4 || ph > 5 ? 1 : 2;
        P(ctx, sx, sy, col); for (var L = 1; L <= len; L++) { P(ctx, sx - L, sy, col); P(ctx, sx + L, sy, col); P(ctx, sx, sy - L, col); P(ctx, sx, sy + L, col); }
      }
    }
  }

  function render() {
    ctx.clearRect(0, 0, W, H); drawGlow();
    drawGame(); drawRetro(); drawPC(); drawWater(); drawSky(); drawEq(); drawBreath(); drawStates(); drawKawaii(); drawFree(); drawBangs(); drawFlicker();
  }
  function tick(ts) {
    if (ts - last >= 100) { last = ts; f++; render(); }
    requestAnimationFrame(tick);
  }
  return {
    start: function () { if (started) return; started = true; if (reduced) { f = 5; render(); } else requestAnimationFrame(tick); },
    feed: function () { feedUntil = f + 70; if (reduced) render(); },
    water: function () { waterUntil = f + 25; },
    wag: function () { wagUntil = f + 30; },
    flyby: function (kind) { flyFrom = f; flyKind = kind || 'dragon'; if (reduced) render(); },
    hoverDog: function (v) { hoverDog = v; },
    hoverKawaii: function (v) { if (v && !kwHover && f >= kwUntil) kwFrom = f; kwHover = v; },
    kawaii: function () { if (f >= kwUntil && !kwHover) kwFrom = f; kwUntil = f + 40; },
    tv: TV   // la pantalla de la tele (la usa el zoom infinito, js/room-zoom.js)
  };
})();
