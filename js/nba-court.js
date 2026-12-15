/* Freakonia 2.0 · NBA = «la pista» (nba.html)
   · Marcador del pabellón: Karlete (local) contra Babylon, mi némesis del Fantasy, que siempre va uno por delante.
     Cuarto, reloj (lo que llevas leído del cuarto) y posesión de 24 s.
   · Tiros libres: mantén para cargar, suelta para tirar. 24 segundos. Física de verdad: aro, tablero y suelo.
   · Mates de 2016 en el videomarcador, pixelados en directo (el GIF se redibuja a 10 fps con tramado).
   · Jueces que sacan el 10, la madrugada del All-Star, la máquina de trades y el álbum de cromos.
   Récord y logros en localStorage 'fk_nba'. Sonido: FK.sound (apagado por defecto). */
(function () {
  'use strict';
  // El inglés (js/fk2/i18n.js): lo que se repinta a cada fotograma se traduce aquí (el marcador de tiros libres y el cuarto)
  function T(t) { return window.FK && FK.t ? FK.t(t) : t; }
  var EN = false; try { EN = localStorage.getItem('sp-lang') === 'en'; } catch (e) {}
  function Q(q) { return EN ? ({ '1º': 'Q1', '2º': 'Q2', '3º': 'Q3', '4º': 'Q4', DES: 'HT', PR: 'OT', FIN: 'END' })[q] || q : q; }
  document.documentElement.classList.add('js');
  var $ = function (id) { return document.getElementById(id); };
  var body = document.body, reduced = window.FK ? FK.reduced : false, IO = 'IntersectionObserver' in window;
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function pad(n, l) { n = String(Math.max(0, Math.floor(n))); while (n.length < l) n = '0' + n; return n; }
  function all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function inView(e, m) { var r = e.getBoundingClientRect(); m = m || 0; return r.bottom > m && r.top < innerHeight - m; }

  var save = {};
  try { save = JSON.parse(localStorage.getItem('fk_nba') || '{}'); } catch (e) {}
  save.ach = save.ach || []; save.best = save.best || 0;
  function persist() { try { localStorage.setItem('fk_nba', JSON.stringify(save)); } catch (e) {} }

  // ── Sonido ───────────────────────────────────────────────────────────
  function ac() { var c = window.FK && FK.sound ? FK.sound.ctx() : null; return c && c.state === 'running' ? c : null; }
  function tone(type, f0, f1, vol, dur, at) {
    var c = ac(); if (!c) return; var t = c.currentTime + (at || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + .02);
  }
  var nbuf = null;
  function noise(dur, vol, freq, at, type) {
    var c = ac(); if (!c) return; var t = c.currentTime + (at || 0);
    if (!nbuf) { nbuf = c.createBuffer(1, c.sampleRate * 1.2, c.sampleRate); var d = nbuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = nbuf; f.type = type || 'lowpass'; f.frequency.value = freq || 4000;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f); f.connect(g); g.connect(c.destination); s.start(t); s.stop(t + dur + .02);
  }
  function notes(seq, type, vol, step) { seq.forEach(function (f, i) { if (f) tone(type || 'square', f, f, vol || .05, (step || .09) * .95, i * (step || .09)); }); }
  var SFX = {
    blip: function () { tone('square', 880, 880, .04, .05); },
    bounce: function () { tone('sine', 140, 60, .18, .09); noise(.03, .06, 900); },
    rim: function () { tone('square', 1100, 900, .05, .12); tone('triangle', 520, 500, .05, .2); },
    board: function () { noise(.06, .1, 1200); tone('sine', 220, 180, .06, .08); },
    swish: function () { noise(.25, .07, 5000, 0, 'highpass'); },
    shoot: function () { tone('square', 300, 600, .03, .08); },
    buzzer: function () { tone('sawtooth', 220, 220, .07, .7); tone('square', 223, 223, .04, .7); },
    crowd: function () { noise(.9, .05, 1400, 0, 'bandpass'); },
    card: function () { noise(.03, .08, 3000); },
    no: function () { notes([330, 247], 'square', .05, .12); },
    trophy: function () { notes([784, 988, 1175, 1568], 'square', .04, .06); },
    fire: function () { noise(.5, .06, 700); notes([523, 659, 784, 1047], 'square', .04, .05); }
  };
  function sfx(n) { try { SFX[n](); } catch (e) {} }

  // ── Karlete y los logros ─────────────────────────────────────────────
  var sayEl = $('say'), sayT;
  function say(t) { $('say-text').textContent = t; sayEl.hidden = false; clearTimeout(sayT); sayT = setTimeout(function () { sayEl.hidden = true; }, 4000 + t.length * 35); }
  sayEl.addEventListener('click', function () { sayEl.hidden = true; });
  var toast = $('toast'), toastT;
  function achieve(k, title, text) {
    if (save.ach.indexOf(k) >= 0) return; save.ach.push(k); persist();
    toast.innerHTML = ''; toast.appendChild(el('b', null, '🏆 Logro: ' + title)); toast.appendChild(document.createTextNode(text));
    toast.hidden = false; sfx('trophy'); clearTimeout(toastT); toastT = setTimeout(function () { toast.hidden = true; }, 4500);
  }

  // ════════════════════════════════════════════════════════════════════
  //  MARCADOR: Karlete contra Babylon (que siempre va uno por delante)
  // ════════════════════════════════════════════════════════════════════
  var home = 0, away = 1, dream = false, homeEl = $('sc-home'), awayEl = $('sc-away'), babT;
  function bump(e) { e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); }
  function paintScore() { homeEl.textContent = pad(home, 2); awayEl.textContent = pad(away, 2); }
  function score(n, x, y) {
    home += n; paintScore(); bump(homeEl);
    if (x != null) { var p = el('span', 'pt', '+' + n); p.style.left = Math.round(x) + 'px'; p.style.top = Math.round(y) + 'px'; $('pts').appendChild(p); setTimeout(function () { p.remove(); }, 1000); }
    clearTimeout(babT);
    if (!dream) babT = setTimeout(function () { if (away <= home) { away = home + 1; paintScore(); bump(awayEl); } }, 900);   // Babylon siempre responde
    paintFinal();
  }
  paintScore();

  // Cuarto, reloj del cuarto y posesión
  var qtrs = all('.qtr'), seenQ = {}, qEl = $('sc-q'), clockEl = $('sc-clock'), shotEl = $('sc-shot'), curQ = null, shot = 24;
  function onScroll() {
    var mid = innerHeight * .45, cur = null;
    qtrs.forEach(function (q) { var r = q.getBoundingClientRect(); if (r.top < mid && r.bottom > mid) cur = q; });
    if (!cur) { qEl.textContent = Q(qtrs[0].getBoundingClientRect().top > mid ? '1º' : 'FIN'); clockEl.textContent = qtrs[0].getBoundingClientRect().top > mid ? '12:00' : '00:00'; return; }
    if (cur !== curQ) {
      curQ = cur; qEl.textContent = Q(cur.dataset.q); shot = 24; shotEl.textContent = '24';
      if (!seenQ[cur.id]) { seenQ[cur.id] = 1; var h = cur.querySelector('.q-head').getBoundingClientRect(); score(2, h.left + 40, h.top + 10); sfx('bounce'); }
    }
    var r = cur.getBoundingClientRect(), p = Math.min(1, Math.max(0, (mid - r.top) / r.height)), s = Math.round((1 - p) * 720);
    clockEl.textContent = pad(s / 60, 2) + ':' + pad(s % 60, 2);
    night();
  }
  var tick = false;
  addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(function () { tick = false; onScroll(); }); } }, { passive: true });
  setInterval(function () { if (document.hidden) return; shot = shot <= 0 ? 24 : shot - 1; shotEl.textContent = pad(shot, 2); }, 1000);

  // ── Fotos pixeladas y GIFs en directo ────────────────────────────────
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, w, h) {
    var d = x.getImageData(0, 0, w, h), p = d.data, step = 255 / 5;
    for (var i = 0; i < p.length; i += 4) {
      var px = (i / 4) % w, py = ((i / 4) / w) | 0, b = BAYER[(py % 4) * 4 + px % 4] / 16 - .5;
      for (var j = 0; j < 3; j++) p[i + j] = Math.max(0, Math.min(255, Math.round((p[i + j] + b * step * .55) / step) * step));
    }
    x.putImageData(d, 0, 0);
  }
  function pixelize(img) {
    if (img.dataset.done) return; img.dataset.done = 1;
    var go = function () {
      var w = +img.dataset.pw || 96, h = Math.max(1, Math.round(w * img.naturalHeight / img.naturalWidth));
      var c = document.createElement('canvas'); c.width = w; c.height = h; c.className = 'pxc';
      var x = c.getContext('2d'); x.drawImage(img, 0, 0, w, h); dither(x, w, h);
      if (img.alt) { c.setAttribute('role', 'img'); c.setAttribute('aria-label', img.alt); } else c.setAttribute('aria-hidden', 'true');
      img.parentNode.insertBefore(c, img); img.hidden = true;
    };
    if (img.complete && img.naturalWidth) go(); else img.addEventListener('load', go);
  }
  if (IO) { var pio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { pio.unobserve(e.target); e.target.loading = 'eager'; pixelize(e.target); } }); }, { rootMargin: '400px 0px' }); all('img.px').forEach(function (i) { pio.observe(i); }); }
  else all('img.px').forEach(pixelize);

  // GIF → canvas a 10 fps con tramado (el GIF sigue en la página, casi transparente, para que el navegador lo anime)
  var gifs = [];
  all('img.gif').forEach(function (img) {
    var fig = img.parentNode, c = document.createElement('canvas'), g = { img: img, c: c, x: c.getContext('2d'), on: false, ready: false };
    c.setAttribute('role', 'img'); c.setAttribute('aria-label', img.alt);
    function setup() { var w = +img.dataset.pw || 160; c.width = w; c.height = Math.max(1, Math.round(w * img.naturalHeight / img.naturalWidth)); g.ready = true; fig.insertBefore(c, img); fig.classList.add('live'); }
    if (img.complete && img.naturalWidth) setup(); else img.addEventListener('load', setup);
    gifs.push(g);
    if (IO) new IntersectionObserver(function (es) { g.on = es[0].isIntersecting; if (g.on) img.loading = 'eager'; }, { rootMargin: '200px 0px' }).observe(fig);
  });
  setInterval(function () {
    if (document.hidden) return;
    gifs.forEach(function (g) { if (!g.on || !g.ready) return; g.x.drawImage(g.img, 0, 0, g.c.width, g.c.height); dither(g.x, g.c.width, g.c.height); });
  }, reduced ? 1000 : 100);

  // ════════════════════════════════════════════════════════════════════
  //  TIROS LIBRES (192×144)
  // ════════════════════════════════════════════════════════════════════
  var cv = $('hoop'), g = cv.getContext('2d'), W = 192, H = 144, FLOOR = 126, GR = .16;
  var BOARD = { x: 170, y0: 36, y1: 64 }, RIM = { x0: 150, x1: 166, y: 60 };
  var P = { wood: '#c98b4f', woodLo: '#a86f3c', woodHi: '#d9a066', line: '#fff8e6', paint: '#3c5a8f', wall: '#1d1d30', wall2: '#2c2c48', crowd: ['#c8412f', '#f2c14e', '#6fc3c9', '#5a8f5e', '#d070c0', '#fff8e6'], rim: '#d9772b', net: '#fff8e6', board: '#fff8e6', boardIn: '#c8412f', ball: '#d9772b', ballLo: '#8a4a1f', skin: '#e0b48a', hair: '#2b211c', jersey: '#5b3c8f', num: '#f2c14e', shorts: '#5b3c8f', shoe: '#fff8e6', ink: '#14121a', fire: '#f2c14e' };
  var X0 = 36, Y0 = 92, ANG = 54 * Math.PI / 180;
  var V_IDEAL = (function () { var dx = (RIM.x0 + RIM.x1) / 2 - X0, dy = Y0 - RIM.y, c = Math.cos(ANG); return Math.sqrt(GR * dx * dx / (2 * c * c * (dx * Math.tan(ANG) - dy))); })();
  var ft = { state: 'idle', t: 0, left: 24, pts: 0, made: 0, streak: 0, charging: false, pow: 0, dir: 1, ball: null, netT: 0, cheer: 0, shooterT: 0 };
  var ui = $('ft-ui'), powEl = $('ft-pow'), bestEl = $('ft-best'); bestEl.textContent = save.best;
  function paintUi() {
    var h = '';
    if (ft.state === 'idle') h = '<span class="mid"><span class="big">' + T('24 segundos') + '</span><span class="sm">' + T('Mantén para cargar · suelta para tirar') + '</span><span class="blink">' + T('Pulsa para jugar') + '</span></span>';
    else if (ft.state === 'play') h = '<span class="tl">' + T('Puntos') + ' ' + pad(ft.pts, 2) + '</span><span class="tr">' + pad(Math.ceil(ft.left), 2) + '</span>' + (ft.streak >= 3 ? '<span class="fire">' + T('¡En llamas!') + '</span>' : '');
    else if (ft.state === 'over') h = '<span class="mid"><span class="big">' + T('¡Bocina!') + '</span><span class="sm">' + ft.pts + ' ' + T('puntos') + ' · ' + ft.made + ' ' + T('canastas') + '</span><span class="blink">' + T('Pulsa para otra') + '</span></span>';
    if (ui.innerHTML !== h) ui.innerHTML = h;
  }
  function drawBall(x, y, fire) {
    x = Math.round(x); y = Math.round(y);
    if (fire) { g.fillStyle = P.fire; g.fillRect(x - 6, y - 1, 3, 2); g.fillRect(x - 8, y, 2, 1); }
    g.fillStyle = P.ball; g.fillRect(x - 2, y - 3, 4, 6); g.fillRect(x - 3, y - 2, 6, 4);
    g.fillStyle = P.ballLo; g.fillRect(x - 3, y, 6, 1); g.fillRect(x, y - 3, 1, 6);
  }
  function drawShooter() {
    var crouch = ft.charging ? 2 : 0, up = ft.shooterT > 0, x = 30, y = FLOOR - 22 + crouch;
    g.fillStyle = P.shoe; g.fillRect(x, FLOOR - 2, 3, 2); g.fillRect(x + 5, FLOOR - 2, 3, 2);
    g.fillStyle = P.skin; g.fillRect(x + 1, y + 15, 2, 5 - crouch); g.fillRect(x + 5, y + 15, 2, 5 - crouch);    // piernas
    g.fillStyle = P.shorts; g.fillRect(x, y + 11, 8, 4);
    g.fillStyle = P.jersey; g.fillRect(x, y + 4, 8, 7); g.fillStyle = P.num; g.fillRect(x + 3, y + 6, 2, 3);      // el 8
    g.fillStyle = P.skin; g.fillRect(x + 2, y - 1, 5, 5); g.fillStyle = P.hair; g.fillRect(x + 2, y - 2, 5, 2);
    if (up) { g.fillStyle = P.skin; g.fillRect(x + 7, y - 4, 2, 8); g.fillRect(x - 1, y - 3, 2, 7); }
    else { g.fillStyle = P.skin; g.fillRect(x + 8, y + 5, 2, 4); g.fillRect(x - 2, y + 5, 2, 4); }
  }
  function render() {
    // gradas y pared
    g.fillStyle = P.wall; g.fillRect(0, 0, W, FLOOR);
    g.fillStyle = P.wall2; for (var r = 0; r < 4; r++) g.fillRect(0, 8 + r * 10, W, 2);
    for (var cy = 0; cy < 4; cy++) for (var cx = 4 + (cy % 2) * 3; cx < W - 30; cx += 7) {
      var jump = ft.cheer > 0 && ((cx + cy * 5 + ft.t) % 6 < 3) ? 2 : 0;
      g.fillStyle = P.crowd[(cx * 7 + cy * 3) % P.crowd.length]; g.fillRect(cx, 3 + cy * 10 - jump, 3, 3);
    }
    g.fillStyle = P.ink; g.fillRect(0, 44, W, 3);
    // parqué y líneas
    g.fillStyle = P.wood; g.fillRect(0, FLOOR, W, H - FLOOR);
    g.fillStyle = P.woodLo; for (var px = 0; px < W; px += 12) g.fillRect(px, FLOOR, 1, H - FLOOR);
    g.fillStyle = P.woodHi; g.fillRect(0, FLOOR, W, 1);
    g.fillStyle = P.paint; g.fillRect(122, FLOOR + 1, 70, H - FLOOR - 1);
    g.fillStyle = P.line; g.fillRect(122, FLOOR + 1, 1, H - FLOOR); g.fillRect(40, FLOOR + 6, 2, 2);
    // canasta
    g.fillStyle = P.ink; g.fillRect(176, 30, 4, FLOOR - 30); g.fillRect(170, 48, 8, 3);
    g.fillStyle = P.board; g.fillRect(BOARD.x, BOARD.y0, 3, BOARD.y1 - BOARD.y0);
    g.fillStyle = P.boardIn; g.fillRect(BOARD.x, 50, 3, 8);
    g.fillStyle = P.net; var sway = ft.netT > 0 ? (ft.netT % 4 < 2 ? 1 : -1) : 0;
    for (var n = 0; n < 5; n++) { var nx = RIM.x0 + 1 + n * 3.5; g.fillRect(Math.round(nx + sway * (n % 2)), RIM.y + 1, 1, 8 - Math.abs(n - 2)); }
    g.fillRect(RIM.x0 + 3, RIM.y + 5, RIM.x1 - RIM.x0 - 5, 1);
    drawShooter();
    if (ft.ball) drawBall(ft.ball.x, ft.ball.y, ft.streak >= 3);
    else if (ft.state !== 'over') drawBall(X0 + (ft.charging ? 0 : 2), Y0 + (ft.charging ? 4 : 0), ft.streak >= 3);
    g.fillStyle = P.rim; g.fillRect(RIM.x0, RIM.y, RIM.x1 - RIM.x0 + 4, 2);     // el aro, por delante del balón
  }
  function shootBall() {
    var v = V_IDEAL * (.55 + .6 * ft.pow);
    ft.ball = { x: X0, y: Y0, vx: v * Math.cos(ANG), vy: -v * Math.sin(ANG), touched: false, scored: false, bounces: 0, py: Y0 };
    ft.shooterT = 14; sfx('shoot');
  }
  function made(ball) {
    ball.scored = true; ft.made++; ft.streak++;
    var pts = ball.touched ? 2 : 3; if (ft.streak > 3) pts++;
    ft.pts += pts; ft.netT = 20; ft.cheer = 40; sfx('swish'); sfx('crowd');
    if (ft.streak === 3) sfx('fire');
    var r = cv.getBoundingClientRect(); score(pts, r.left + r.width * .75, r.top + r.height * .3);
    achieve('first', 'Primera canasta', 'Mentalidad Mamba: activada. Más o menos.');
    if (ft.streak === 3) achieve('fire', '¡En llamas!', 'Tres seguidas. Así ganaba yo los partidos en el patio del instituto (mentira).');
  }
  function physics() {
    var b = ft.ball; if (!b) return;
    b.py = b.y; b.vy += GR; b.x += b.vx; b.y += b.vy;
    // tablero
    if (b.vx > 0 && b.x + 3 >= BOARD.x && b.y > BOARD.y0 && b.y < BOARD.y1) { b.x = BOARD.x - 3; b.vx = -b.vx * .8; b.vy *= .9; b.touched = true; sfx('board'); }
    // aro (dos puntos: el de delante y el de atrás)
    [RIM.x0, RIM.x1 + 2].forEach(function (rx) {
      var dx = b.x - rx, dy = b.y - RIM.y, d = Math.sqrt(dx * dx + dy * dy);
      if (d < 4 && d > 0) {
        var nx = dx / d, ny = dy / d, dot = b.vx * nx + b.vy * ny;
        if (dot < 0) { b.vx -= 1.6 * dot * nx; b.vy -= 1.6 * dot * ny; b.vx *= .7; b.vy *= .7; b.touched = true; sfx('rim'); }
        b.x = rx + nx * 4; b.y = RIM.y + ny * 4;
      }
    });
    // canasta: cruza la altura del aro bajando y por dentro
    if (!b.scored && b.py < RIM.y && b.y >= RIM.y && b.x > RIM.x0 + 2 && b.x < RIM.x1) made(b);
    // suelo
    if (b.y + 3 >= FLOOR) { b.y = FLOOR - 3; b.vy = -b.vy * .55; b.vx *= .7; b.bounces++; sfx('bounce'); }
    if (b.bounces >= 2 || b.x < -10 || b.x > W + 10) {
      if (!b.scored) { ft.streak = 0; }
      ft.ball = null;
    }
  }
  var raf = 0, last = 0, acc = 0, ftOn = true;
  function loop(ts) {
    raf = 0; if (!last) last = ts; acc += Math.min(250, ts - last); last = ts;
    while (acc >= 1000 / 60) {
      acc -= 1000 / 60; ft.t++;
      if (ft.charging) { ft.pow += ft.dir * .022; if (ft.pow >= 1) { ft.pow = 1; ft.dir = -1; } if (ft.pow <= 0) { ft.pow = 0; ft.dir = 1; } }
      physics(); if (ft.netT > 0) ft.netT--; if (ft.cheer > 0) ft.cheer--; if (ft.shooterT > 0) ft.shooterT--;
    }
    if (ft.state === 'play') { ft.left = Math.max(0, (ft.end - performance.now()) / 1000); if (ft.left <= 0) endGame(); }   // 24 s de reloj real
    powEl.style.width = Math.round(ft.pow * 100) + '%';
    render(); paintUi();
    if (ftOn && !document.hidden && (ft.state === 'play' || ft.ball || ft.charging || ft.cheer || ft.netT)) raf = requestAnimationFrame(loop);
  }
  function wake() { if (!raf) { last = 0; raf = requestAnimationFrame(loop); } }
  function endGame() {
    ft.state = 'over'; ft.charging = false; sfx('buzzer');
    var rec = ft.pts > save.best; if (rec) { save.best = ft.pts; persist(); bestEl.textContent = save.best; }
    if (ft.made >= 10) achieve('ten', 'Diez en 24 segundos', 'Esto ya no es un tiro libre, es una exhibición.');
    if (window.FK && FK.hiscore) FK.hiscore.enter('tiros-libres', ft.pts);   // ¿top 10? iniciales (js/fk2/hiscore.js)
    say(rec && ft.pts > 0 ? '¡Récord: ' + ft.pts + ' puntos! Babylon dice que no cuenta porque no es Fantasy.' : ft.made === 0 ? 'Cero canastas. Tranquilo: llevo 14 años sin anillo y aquí sigo.' : ft.pts + ' puntos. Kobe tiraba 2000 al día. Tú llevas ' + ft.made + '.');
  }
  function down(e) {
    if (e) e.preventDefault();
    if (ft.state !== 'play') { ft.state = 'play'; ft.left = 24; ft.end = performance.now() + 24000; ft.pts = 0; ft.made = 0; ft.streak = 0; ft.ball = null; sfx('buzzer'); }
    if (ft.ball || ft.charging) return;
    ft.charging = true; ft.pow = 0; ft.dir = 1; wake();
  }
  function up(e) {
    if (e) e.preventDefault();
    if (!ft.charging) return; ft.charging = false; shootBall(); wake();
  }
  cv.addEventListener('pointerdown', down); cv.addEventListener('pointerup', up); cv.addEventListener('pointerleave', up);
  var shootBtn = $('ft-shoot');
  shootBtn.addEventListener('pointerdown', down); shootBtn.addEventListener('pointerup', up); shootBtn.addEventListener('pointerleave', up);
  shootBtn.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) down(e); });
  shootBtn.addEventListener('keyup', function (e) { if (e.key === 'Enter' || e.key === ' ') up(e); });
  document.addEventListener('keydown', function (e) {
    if (e.code !== 'Space' || e.repeat || document.activeElement === shootBtn || /^(INPUT|TEXTAREA|BUTTON|A|SELECT)$/.test((document.activeElement || {}).tagName) || !inView(cv, 40)) return;
    down(e);
  });
  document.addEventListener('keyup', function (e) { if (e.code === 'Space' && ft.charging && document.activeElement !== shootBtn) up(e); });
  if (IO) new IntersectionObserver(function (es) { ftOn = es[0].isIntersecting; if (ftOn) wake(); }).observe(cv);
  render(); paintUi();

  // ════════════════════════════════════════════════════════════════════
  //  JUECES, MADRUGADA, MULTITAP, TRADES, CROMOS Y FINAL
  // ════════════════════════════════════════════════════════════════════
  all('.judges').forEach(function (j) {
    var cards = all('li', j);
    function show() { cards.forEach(function (c, i) { setTimeout(function () { c.classList.add('up'); sfx('card'); if (i === cards.length - 1) { j.setAttribute('data-sum', '= 50'); } }, reduced ? 0 : 250 * i + 200); }); }
    if (IO) { var o = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { o.disconnect(); show(); } }, { threshold: .8 }); o.observe(j); } else show();
  });
  var gordonSaid = false;
  if (IO) new IntersectionObserver(function (es) { if (es[0].isIntersecting && !gordonSaid) { gordonSaid = true; setTimeout(function () { say('Cincuenta. Cincuenta. Cincuenta. Y aun así perdió. Sigo sin superarlo.'); }, 2000); } }, { threshold: .6 }).observe(all('.dunker')[1]);

  var taps = all('.taps li'), tapI = 0;
  setInterval(function () { if (document.hidden || reduced) return; taps.forEach(function (t, i) { t.classList.toggle('lit', i <= tapI); }); tapI = (tapI + 1) % (taps.length + 2); }, 450);

  var nightSec = $('allstar'), nightT = $('night-t'), beersEl = $('beers');
  function night() {
    var r = nightSec.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight * .5 - r.top) / r.height));
    var m = 30 + Math.round(p * 210), hh = Math.floor(m / 60), mm = m % 60;    // 00:30 → 04:00
    nightT.textContent = pad(hh, 2) + ':' + pad(mm, 2); beersEl.textContent = Math.round(p * 9);
  }

  var TRADES = [
    ['Rechazado.', 'Babylon dice que tu mejor jugador está lesionado. Lo está. Desde el martes.'],
    ['Rechazado.', 'El comisionado ha vetado el trade por «sospechosamente bueno para ti».'],
    ['Aceptado… ', '…para la temporada que viene. El jugador se ha retirado esta mañana.'],
    ['Rechazado.', 'En el grupo del Gallinero Fantasy ya se están riendo. 14 mensajes en 3 minutos.'],
    ['Rechazado.', 'Ofreces un base. Te piden tu anillo. No tienes anillo. Fin de la negociación.'],
    ['Rechazado.', 'Babylon: «Yo no negocio con la intrascendencia». Y se ha puesto el anillo de foto de perfil.'],
    ['INFAME.', 'Este trade quedará en la historia del Gallinero. Como todos los míos.']
  ];
  var tradeN = 0;
  $('trade-btn').addEventListener('click', function () {
    var t = TRADES[tradeN % TRADES.length], r = $('trade-r'); tradeN++;
    r.innerHTML = ''; r.appendChild(el('span', 'no', t[0])); r.appendChild(document.createTextNode(t[1])); sfx('no');
    if (tradeN === 5) achieve('trader', 'Trader infame', 'Cinco trades propuestos, cero aceptados. Bienvenido a mi vida.');
  });

  // Cromos: retratos pixel de 12×14 (pelo, piel, camiseta)
  var CROMOS = {
    wemby: { col: ['#2b211c', '#8a5a3b', '#8f8a80', '#14121a'], tall: true, back: 'Altura: sí. Envergadura: también. Lo tengo repetido en sueños.' },
    luka: { col: ['#8a6a1f', '#e0b48a', '#5b3c8f', '#f2c14e'], back: 'Triples desde la mitad de la pista. Y desde Eslovenia.' },
    sga: { col: ['#14121a', '#8a5a3b', '#3c5a8f', '#d9772b'], back: 'Dos MVP seguidos. Tiros libres: todos. Y los que no, también.' },
    tatum: { col: ['#14121a', '#8a5a3b', '#3e6b50', '#fff8e6'], back: 'Celtic de los pies a la cabeza. Le tengo respeto, que no cariño.' },
    jokic: { col: ['#5a4030', '#e0b48a', '#1d2a4a', '#f2c14e'], back: 'Triples-dobles hasta dormido. Y en verano, a ver caballos.' },
    lebron: { col: ['#14121a', '#8a5a3b', '#5b3c8f', '#f2c14e'], back: 'El Rey. Desde 2003 saliendo en los sobres. Nunca me quejé de repetirlo.' }
  };
  all('.card').forEach(function (b) {
    var k = b.dataset.c, cdat = CROMOS[k], cnv = b.querySelector('.c-art'), front = b.querySelector('.c-front').innerHTML, flipped = false;
    if (cdat && cnv) {
      var x = cnv.getContext('2d'), c = cdat.col;
      x.fillStyle = '#3c5a8f'; x.fillRect(0, 0, 12, 14);
      var top = cdat.tall ? 1 : 3;
      x.fillStyle = c[0]; x.fillRect(4, top, 4, 2);                       // pelo
      x.fillStyle = c[1]; x.fillRect(4, top + 2, 4, 3); x.fillRect(3, top + 3, 1, 1); x.fillRect(8, top + 3, 1, 1);   // cara
      x.fillStyle = '#14121a'; x.fillRect(5, top + 3, 1, 1); x.fillRect(7, top + 3, 1, 1);
      x.fillStyle = c[2]; x.fillRect(2, top + 5, 8, 14 - top - 5);        // camiseta
      x.fillStyle = c[3]; x.fillRect(5, top + 7, 2, 3);                   // número
      x.fillStyle = c[1]; x.fillRect(1, top + 6, 1, 4); x.fillRect(10, top + 6, 1, 4);   // brazos
    }
    b.addEventListener('click', function () {
      b.classList.remove('flip'); void b.offsetWidth; b.classList.add('flip'); sfx('card');
      setTimeout(function () {
        flipped = !flipped;
        if (flipped) { var f = b.querySelector('.c-front'); f.innerHTML = ''; f.appendChild(el('b', null, cdat ? 'Dorso' : '¿?')); f.appendChild(el('span', 'c-back', cdat ? cdat.back : (k === 'none3' ? 'Repe. Siempre salía el mismo. Lo cambiaba por chuches.' : 'Este cromo no lo tuve nunca. Lo tenía el de clase. Aún lo tiene.'))); }
        else { b.querySelector('.c-front').innerHTML = front; var nc = b.querySelector('.c-art'); if (nc && cnv) nc.getContext('2d').drawImage(cnv, 0, 0); }
      }, reduced ? 0 : 150);
      flips[k] = 1; if (Object.keys(flips).length === 6) achieve('album', 'Álbum revisado', 'Has mirado todos los cromos. Y sigue sin estar completo.');
    });
  });
  var flips = {};

  // El final: bocina y resultado (Babylon gana por uno… salvo en sueños)
  var fin = $('final'), finDone = false;
  function paintFinal() { $('fn-home').textContent = home; $('fn-away').textContent = dream ? away : Math.max(away, home + 1); }   // en el acta, Babylon ya ha respondido
  if (IO) new IntersectionObserver(function (es) {
    if (!es[0].isIntersecting || finDone) return; finDone = true; sfx('buzzer'); paintFinal();
    $('fn-say').textContent = dream ? 'Karlete gana. Por fin un anillo. (Es un sueño. No me despiertes.)' : 'Babylon gana por uno. Campeón vigente. «Hasta el año que viene, intrascendencia.»';
  }, { threshold: .6 }).observe(fin);

  // Konami: por una vez, el anillo (en sueños)
  var KON = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'], kp = 0;
  document.addEventListener('keydown', function (e) {
    var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    kp = k === KON[kp] ? kp + 1 : (k === KON[0] ? 1 : 0);
    if (kp === KON.length) {
      kp = 0; dream = true; clearTimeout(babT); home = away + 3; paintScore(); bump(homeEl); paintFinal(); fin.classList.add('won'); sfx('crowd'); sfx('fire');
      $('fn-say').textContent = 'Karlete gana. Por fin un anillo. (Es un sueño. No me despiertes.)';
      achieve('ring', 'Anillo (en sueños)', 'Triple sobre la bocina contra Babylon. Solo ha hecho falta un truco de 1986.');
      say('↑↑↓↓←→←→BA… ¡TRIPLE SOBRE LA BOCINA! Babylon, mírame. Bueno, no me mires, que es trampa.');
    }
  });

  // ── Pestaña, sonido y flexo ──────────────────────────────────────────
  var TITLE = document.title;
  document.addEventListener('visibilitychange', function () { document.title = document.hidden ? '⏱ Tiempo muerto — Freakonia' : TITLE; if (!document.hidden && ftOn) wake(); });
  var sndBtn = $('snd');
  function paintSnd() { var on = window.FK && FK.sound && FK.sound.on(); sndBtn.textContent = on ? '🔊 Sí' : '🔈 No'; sndBtn.setAttribute('aria-pressed', on ? 'true' : 'false'); }
  if (window.FK && FK.sound) sndBtn.addEventListener('click', function () { FK.sound.set(!FK.sound.on()); paintSnd(); setTimeout(function () { sfx('bounce'); }, 60); });
  else sndBtn.hidden = true;
  paintSnd();
  var lamp = $('lamp');
  function paintLamp() { var d = window.FK ? FK.time() === 'day' : true; lamp.textContent = d ? '☀' : '☾'; lamp.setAttribute('aria-label', d ? 'Es de día: apagar la luz' : 'Es de noche: encender la luz'); }
  if (window.FK) { lamp.addEventListener('click', function () { FK.toggleTime(); sfx('blip'); }); FK.onTime(paintLamp); }
  paintLamp();
  onScroll();
})();
