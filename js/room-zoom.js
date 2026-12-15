/* ════════════════════════════════════════════════════════════════════
   EL ZOOM INFINITO (código Konami en el cuarto: ↑↑↓↓←→←→BA)
   La cámara se aleja… y el cuarto resulta ser un juego en la tele de otro cuarto, que está en la tele
   de otro, y luego en un navegador en pixel art con esta misma pestaña, que está en la tele de otro cuarto…
   Muñeca rusa infinita. Se pinta en píxeles reales (448×264, como el cuarto) a 10 fps, encima del escenario.
   La tele sale de room-anim.js (Anim.tv); los colores, de los tokens. Clic o una tecla: vuelta al cuarto.
   ════════════════════════════════════════════════════════════════════ */
var RoomZoom = (function () {
  'use strict';
  var W = 448, H = 264, GW = 21, GH = 19, LEVEL_MS = 2600, FPS = 10, MAXL = 12;
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var stage = document.getElementById('stage'), cv = null, ctx = null, run = null;

  // ── Afines 2D: [a, b, c, d, e, f] como setTransform (x' = a·x + c·y + e, y' = b·x + d·y + f) ──
  function mul(m, n) {
    return [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
      m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
  }
  function inv(m) {
    var det = m[0] * m[3] - m[1] * m[2];
    return [m[3] / det, -m[1] / det, -m[2] / det, m[0] / det, (m[2] * m[5] - m[3] * m[4]) / det, (m[1] * m[4] - m[0] * m[5]) / det];
  }
  function pt(m, x, y) { return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; }
  function fromPts(q0, q1, q2) { return [(q1[0] - q0[0]) / W, (q1[1] - q0[1]) / W, (q2[0] - q0[0]) / H, (q2[1] - q0[1]) / H, q0[0], q0[1]]; }

  // ── Las ventanas: dónde va el marco de dentro en cada tipo de marco ──
  var WIN = {}, TVQ = null;
  function setup() {
    var tv = (window.Anim && Anim.tv) || { tl: [84.62, 141.82], tr: [105.71, 131.15], bl: [84.62, 161.3] };
    var ux = [(tv.tr[0] - tv.tl[0]) / GW, (tv.tr[1] - tv.tl[1]) / GW], uy = [(tv.bl[0] - tv.tl[0]) / GH, (tv.bl[1] - tv.tl[1]) / GH];
    var s = GW / W, y0 = (GH - H * s) / 2;   // el cuarto cabe a lo ancho en la tele; arriba y abajo, negro
    WIN.room = [ux[0] * s, ux[1] * s, uy[0] * s, uy[1] * s, tv.tl[0] + uy[0] * y0, tv.tl[1] + uy[1] * y0];
    TVQ = [ux[0] * GW, ux[1] * GW, uy[0] * GH, uy[1] * GH, tv.tl[0], tv.tl[1]];   // la pantalla entera (unidad → tele)
    var ch = 214, cw = ch * W / H, cx = Math.round((W - cw) / 2), cy = 40;
    WIN.browser = [cw / W, 0, 0, ch / H, cx, cy];
    WIN.bRect = [cx, cy, cw, ch];
  }
  function kind(n) { return n % 4 === 3 ? 'browser' : 'room'; }

  // ── Los colores de los tokens ──
  var C = {};
  function tokens() {
    var cs = getComputedStyle(document.body);
    ['screen', 'panel', 'ink', 'ink-soft', 'bg', 'note', 'accent', 'link', 'on-note'].forEach(function (k) { C[k] = cs.getPropertyValue('--' + k).trim() || '#000'; });
  }

  // ── El navegador en pixel art, con esta misma pestaña ──
  var browserC = null;
  function paintBrowser() {
    browserC = document.createElement('canvas'); browserC.width = W; browserC.height = H;
    var x = browserC.getContext('2d'), r = WIN.bRect;
    function box(a, b, w, h, col) { x.fillStyle = col; x.fillRect(a, b, w, h); }
    box(0, 0, W, H, C.bg);
    box(6, 4, W - 12, H - 6, C.ink);                       // marco de la ventana
    box(8, 6, W - 16, 14, C.ink);                          // barra de pestañas
    box(12, 8, 150, 12, C.panel);                          // la pestaña activa
    box(16, 10, 8, 8, C.note); box(18, 11, 2, 2, C.accent); // favicon: post-it con chincheta
    box(W - 26, 10, 6, 6, C.accent); box(W - 36, 10, 6, 6, C['ink-soft']); box(W - 46, 10, 6, 6, C['ink-soft']);
    box(8, 20, W - 16, 16, C.panel);                       // barra de direcciones
    box(40, 23, W - 64, 10, C.bg);
    box(14, 24, 6, 8, C['ink-soft']); box(24, 24, 6, 8, C['ink-soft']);   // ◄ ►
    box(r[0] - 2, r[1] - 2, r[2] + 4, r[3] + 4, C.ink);    // hueco de la página
    x.fillStyle = C.ink; x.textBaseline = 'top';
    x.font = '8px Silkscreen, monospace';
    var title = (document.title || 'Freakonia').split(/\s[—|-]\s/)[0].toUpperCase();
    x.fillText(title.slice(0, 18), 28, 10);
    x.fillText('X', 146, 10);
    x.fillStyle = C.ink; x.fillText('FREAKONIA.COM', 44, 24);
  }

  function roomImg() {
    var t = document.body.dataset.time === 'night' ? 'night' : 'day';
    var im = document.querySelector('.room-' + t);
    return im && im.complete && im.naturalWidth ? im : document.querySelector('.room-day');
  }

  // ── Pintar un fotograma: p = niveles alejados (0 = el cuarto de verdad llena la pantalla) ──
  function draw(p) {
    var L = Math.floor(p) + 1, t = p - Math.floor(p);
    var winL = WIN[kind(L)], k = Math.abs(winL[0] * winL[3] - winL[1] * winL[2]), sk = Math.sqrt(k);
    var f = Math.pow(sk, 1 - t), w = (f - sk) / (1 - sk);   // zoom exponencial: la velocidad aparente es constante
    var q0 = [pt(winL, 0, 0), pt(winL, W, 0), pt(winL, 0, H)], q1 = [[0, 0], [W, 0], [0, H]];
    var q = q0.map(function (a, i) { return [a[0] + (q1[i][0] - a[0]) * w, a[1] + (q1[i][1] - a[1]) * w]; });
    var T = inv(fromPts(q[0], q[1], q[2])), img = roomImg(), anim = document.getElementById('anim');
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = C.screen; ctx.fillRect(0, 0, W, H);
    for (var n = L; n >= 0; n--) {
      if (Math.sqrt(Math.abs(T[0] * T[3] - T[1] * T[2])) * W < 3) break;   // ya no se ve: menos de 3 píxeles
      ctx.setTransform(T[0], T[1], T[2], T[3], T[4], T[5]);
      if (kind(n) === 'browser') ctx.drawImage(browserC, 0, 0);
      else { ctx.drawImage(img, 0, 0, W, H); if (n === 0 && anim) ctx.drawImage(anim, 0, 0); }
      if (n === 0) break;
      if (kind(n) === 'room') {   // la pantalla de la tele, a negro antes de meter el cuarto de dentro
        var U = mul(T, TVQ); ctx.setTransform(U[0], U[1], U[2], U[3], U[4], U[5]); ctx.fillStyle = C.screen; ctx.fillRect(0, 0, 1, 1);
      }
      T = mul(T, WIN[kind(n)]);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  function stop() {
    if (!run) return;
    clearInterval(run.timer); removeEventListener('keydown', run.key, true);
    var done = run.done; run = null;
    if (cv) { cv.remove(); cv = null; }
    if (typeof done === 'function') done();
  }

  // onBrowser: se llama la primera vez que aparece el navegador · done: al volver al cuarto
  function start(onBrowser, done) {
    if (run || !stage) return;
    setup(); tokens();
    cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.className = 'zoom-inf';
    cv.setAttribute('aria-hidden', 'true'); ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
    stage.appendChild(cv);
    run = { t0: performance.now(), done: done, told: false };
    var fontReady = document.fonts && document.fonts.load ? document.fonts.load('8px Silkscreen') : Promise.resolve();
    paintBrowser(); fontReady.then(function () { if (run) paintBrowser(); });
    run.key = function (e) { if (performance.now() - run.t0 < 600) return; e.preventDefault(); e.stopPropagation(); stop(); };
    addEventListener('keydown', run.key, true);
    cv.addEventListener('click', function (e) { e.stopPropagation(); if (run && performance.now() - run.t0 > 600) stop(); });   // el toque de la «A» no cuenta
    if (reduced) {   // sin movimiento: una sola estampa, el navegador con todo dentro
      draw(3); if (onBrowser) onBrowser();
      run.timer = setTimeout(stop, 9000); return;
    }
    function tick() {
      if (!run) return;
      var p = Math.min(MAXL, (performance.now() - run.t0) / LEVEL_MS);
      draw(p);
      if (!run.told && p >= 3) { run.told = true; if (onBrowser) onBrowser(); }
      if (p >= MAXL) stop();
    }
    tick(); run.timer = setInterval(tick, 1000 / FPS);
  }

  // still(p): un fotograma fijo (para probar: RoomZoom.start(); RoomZoom.still(2.5))
  function still(p) { if (!run) return; clearInterval(run.timer); draw(p); }
  return { start: start, stop: stop, still: still, running: function () { return !!run; } };
})();
