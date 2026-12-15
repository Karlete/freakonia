/* Freakonia 2.0 · Rol = «la mesa de rol» (rol.html)
   · Marcador = tu hoja de personaje: PV, Cordura, PX (y nivel) y tiradas.
   · La bandeja de dados (d4–d100) fija a la derecha: dados en pixel art que ruedan, críticos y pifias. Tecla R = d20.
   · La pantalla del máster con ojos que miran (y que te pillan si espías detrás).
   · El recorte de 1994 se corrige con boli rojo. JOC: los sobres sin vender entierran el logo. El cofre de la colección.
   · Los cuatro mundos con su minijuego: críticos de MERP, Tormentosa (Ley/Caos), Cordura de Cthulhu y el dado salvaje del D6.
   · Crea tu personaje (BRP, d100 o D6) y llévalo a la partida. La mesa de Colins con sus diez sillas. ¡Tirad iniciativa!
   Guardado en localStorage 'fk_rol'. Sonido: FK.sound (apagado por defecto). */
(function () {
  'use strict';
  // El inglés (js/fk2/i18n.js): lo que se compone a trozos (la hoja de personaje, el dado salvaje) se traduce trozo a trozo
  function T(t) { return window.FK && FK.t ? FK.t(t) : t; }
  document.documentElement.classList.add('js');
  var $ = function (id) { return document.getElementById(id); };
  var reduced = window.FK ? FK.reduced : false, IO = 'IntersectionObserver' in window;
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function rnd(n) { return 1 + Math.floor(Math.random() * n); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function dice(n, s) { var t = 0; for (var i = 0; i < n; i++) t += rnd(s); return t; }

  var save = {};
  try { save = JSON.parse(localStorage.getItem('fk_rol') || '{}'); } catch (e) {}
  save.ach = save.ach || []; save.xp = save.xp || 0; save.rolls = save.rolls || 0; save.seen = save.seen || []; save.cards = save.cards || 0;
  if (save.hpMax == null) { save.hpMax = 12; save.hp = 12; }
  if (save.sanMax == null) { save.sanMax = 60; save.san = 60; }
  function persist() { try { localStorage.setItem('fk_rol', JSON.stringify(save)); } catch (e) {} }

  // ── Sonido ───────────────────────────────────────────────────────────
  var GAIN = 1.9;
  function ac() { var c = window.FK && FK.sound ? FK.sound.ctx() : null; return c && c.state === 'running' ? c : null; }
  function tone(type, f0, f1, vol, dur, at) {
    var c = ac(); if (!c) return; var t = c.currentTime + (at || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol * GAIN, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + .02);
  }
  var nbuf = null;
  function noise(dur, vol, freq, at, type) {
    var c = ac(); if (!c) return; var t = c.currentTime + (at || 0);
    if (!nbuf) { nbuf = c.createBuffer(1, c.sampleRate, c.sampleRate); var d = nbuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = nbuf; f.type = type || 'lowpass'; f.frequency.value = freq || 4000;
    g.gain.setValueAtTime(vol * GAIN, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f); f.connect(g); g.connect(c.destination); s.start(t); s.stop(t + dur + .02);
  }
  function notes(seq, type, vol, step) { seq.forEach(function (f, i) { if (f) tone(type || 'square', f, f, vol || .05, (step || .09) * .95, i * (step || .09)); }); }
  var SFX = {
    blip: function () { tone('square', 880, 880, .04, .05); },
    dice: function () { for (var i = 0; i < 5; i++) noise(.035, .09, 2600 + Math.random() * 1800, i * .07 + Math.random() * .03, 'bandpass'); tone('square', 1400, 900, .02, .03, .38); },
    crit: function () { notes([523, 659, 784, 1047, 784, 1047], 'square', .05, .08); },
    fumble: function () { notes([392, 370, 349, 262], 'triangle', .07, .22); },
    page: function () { noise(.08, .06, 1800, 0, 'bandpass'); tone('triangle', 300, 220, .04, .08, .04); },
    stamp: function () { noise(.06, .12, 900); tone('square', 120, 80, .06, .1); },
    chest: function () { tone('sawtooth', 120, 200, .05, .3); notes([0, 0, 988, 1319, 1568, 1976], 'square', .04, .07); },
    card: function () { noise(.05, .06, 3000, 0, 'highpass'); noise(.05, .05, 3000, .08, 'highpass'); },
    sword: function () { noise(.25, .08, 5000, 0, 'highpass'); tone('sawtooth', 160, 60, .06, .5, .05); },
    soul: function () { tone('sine', 220, 110, .07, .8); tone('sine', 330, 165, .04, .8); },
    mad: function () { tone('sawtooth', 70, 90, .05, 1.2); tone('sine', 466, 440, .03, 1.2); },
    blaster: function () { tone('square', 1800, 200, .05, .18); },
    level: function () { notes([523, 784, 1047, 1568], 'square', .05, .07); },
    trophy: function () { notes([784, 988, 1175, 1568], 'square', .04, .06); }
  };
  function sfx(n) { try { SFX[n](); } catch (e) {} }

  // ── Karlete, logros, PX ──────────────────────────────────────────────
  var sayEl = $('say'), sayT;
  function say(t) { $('say-text').textContent = t; sayEl.hidden = false; clearTimeout(sayT); sayT = setTimeout(function () { sayEl.hidden = true; }, 4000 + t.length * 35); }
  sayEl.addEventListener('click', function () { sayEl.hidden = true; });
  var toast = $('toast'), toastT;
  function achieve(k, title, text) {
    if (save.ach.indexOf(k) >= 0) return; save.ach.push(k); persist();
    toast.innerHTML = ''; toast.appendChild(el('b', null, '🏆 Logro: ' + title)); toast.appendChild(document.createTextNode(text));
    toast.hidden = false; sfx('trophy'); clearTimeout(toastT); toastT = setTimeout(function () { toast.hidden = true; }, 4500);
    xp(10);
  }
  function level() { return 1 + Math.floor(save.xp / 100); }
  function xp(n) {
    var before = level(); save.xp += n; persist(); hud();
    if (level() > before) { sfx('level'); say('¡Subes a nivel ' + level() + '! El máster te mira con desconfianza y empieza a buscar un dragón más grande.'); if (level() >= 3) achieve('lvl3', 'Veterano de la mesa', 'Nivel 3. Ya no eres un novato: ahora eres un novato con experiencia.'); }
  }
  function hud() {
    $('hp').textContent = save.hp + '/' + save.hpMax; $('san').textContent = save.san; $('xp').textContent = save.xp;
    $('lvl').textContent = 'NV ' + level(); $('rolls').textContent = save.rolls;
  }
  hud();

  // ════════════════════════════════════════════════════════════════════
  //  FOTOS PIXELADAS
  // ════════════════════════════════════════════════════════════════════
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pixelize(img) {
    if (img.dataset.done) return; img.dataset.done = 1;
    var go = function () {
      var w = +img.dataset.pw || 96, h = Math.max(1, Math.round(w * img.naturalHeight / img.naturalWidth));
      var c = document.createElement('canvas'); c.width = w; c.height = h; c.className = 'pxc';
      var x = c.getContext('2d'); x.drawImage(img, 0, 0, w, h);
      var d = x.getImageData(0, 0, w, h), p = d.data, step = 255 / 5;
      for (var i = 0; i < p.length; i += 4) {
        var px = (i / 4) % w, py = ((i / 4) / w) | 0, b = BAYER[(py % 4) * 4 + px % 4] / 16 - .5;
        for (var j = 0; j < 3; j++) p[i + j] = Math.max(0, Math.min(255, Math.round((p[i + j] + b * step * .55) / step) * step));
      }
      x.putImageData(d, 0, 0);
      if (img.alt) { c.setAttribute('role', 'img'); c.setAttribute('aria-label', img.alt); } else c.setAttribute('aria-hidden', 'true');
      img.parentNode.insertBefore(c, img); img.hidden = true;
    };
    if (img.complete && img.naturalWidth) go(); else img.addEventListener('load', go);
  }
  var pics = all('img.px');
  if (IO) { var pio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { pio.unobserve(e.target); e.target.loading = 'eager'; pixelize(e.target); } }); }, { rootMargin: '400px 0px' }); pics.forEach(function (i) { pio.observe(i); }); }
  else pics.forEach(pixelize);

  // ════════════════════════════════════════════════════════════════════
  //  PIXEL ART: polígonos rellenos sin suavizado y cifras de 3×5
  // ════════════════════════════════════════════════════════════════════
  var FONT = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001010010010', '111101111101111', '111101111001111'];
  function digits(x, s, cx, cy, col, sc) {
    sc = sc || 1; var w = s.length * 4 * sc - sc, x0 = Math.round(cx - w / 2), y0 = Math.round(cy - 2.5 * sc);
    x.fillStyle = col;
    for (var k = 0; k < s.length; k++) { var g = FONT[+s[k]]; for (var i = 0; i < 15; i++) if (g[i] === '1') x.fillRect(x0 + k * 4 * sc + (i % 3) * sc, y0 + Math.floor(i / 3) * sc, sc, sc); }
  }
  function inside(px, py, v) { var c = false; for (var i = 0, j = v.length - 1; i < v.length; j = i++) { if (((v[i][1] > py) !== (v[j][1] > py)) && (px < (v[j][0] - v[i][0]) * (py - v[i][1]) / (v[j][1] - v[i][1]) + v[i][0])) c = !c; } return c; }
  function poly(x, v, fill, shade, line, W, H) {
    var minX = W, maxX = 0, minY = H, maxY = 0; v.forEach(function (p) { minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); });
    var cy = (minY + maxY) / 2;
    for (var yy = Math.max(0, Math.floor(minY) - 1); yy <= Math.min(H - 1, Math.ceil(maxY) + 1); yy++) for (var xx = Math.max(0, Math.floor(minX) - 1); xx <= Math.min(W - 1, Math.ceil(maxX) + 1); xx++) {
      if (!inside(xx + .5, yy + .5, v)) continue;
      var edge = !inside(xx - .5, yy + .5, v) || !inside(xx + 1.5, yy + .5, v) || !inside(xx + .5, yy - .5, v) || !inside(xx + .5, yy + 1.5, v);
      x.fillStyle = edge ? line : (yy > cy + 2 ? shade : fill); x.fillRect(xx, yy, 1, 1);
    }
  }
  var SIDES = { 4: 3, 6: 4, 8: 4, 10: 5, 12: 5, 20: 6, 100: 5 };
  function dieVerts(d, cx, cy, r, a) {
    var n = SIDES[d], off = d === 4 ? -Math.PI / 2 : d === 6 ? Math.PI / 4 : d === 20 ? Math.PI / 6 : -Math.PI / 2, v = [];
    for (var i = 0; i < n; i++) { var t = off + a + i * 2 * Math.PI / n; v.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r * (d === 8 ? 1.2 : 1)]); }
    return v;
  }
  function drawDie(x, d, cx, cy, val, a, st) {
    var fill = st === 'c' ? '#f2c14e' : '#f2e6c8', ink = st === 'f' ? '#b8261c' : '#2b211c';
    poly(x, dieVerts(d, cx, cy, d === 4 ? 21 : d === 10 ? 15 : 18, a), fill, st === 'c' ? '#c9a13c' : '#e2d6b6', '#2b211c', 96, 64);
    if (val != null) digits(x, String(val), cx, cy + (d === 4 ? 4 : 0), ink, 2);
  }

  // ════════════════════════════════════════════════════════════════════
  //  LA BANDEJA DE DADOS
  // ════════════════════════════════════════════════════════════════════
  var tray = $('tray'), trayTab = $('tray-tab'), trayC = $('tray-c').getContext('2d'), trayN = $('tray-n'), trayL = $('tray-l'), trayLog = $('tray-log'), rollId = 0;
  trayTab.addEventListener('click', function () { var o = tray.classList.toggle('open'); trayTab.setAttribute('aria-expanded', o ? 'true' : 'false'); sfx('blip'); });
  function paintTray(list) { trayC.clearRect(0, 0, 96, 64); list.forEach(function (d) { drawDie(trayC, d.d, d.x, d.y, d.v, d.a, d.s); }); }
  // Tira un dado en la bandeja. Devuelve una promesa con el resultado (d100 = dos d10: decenas y unidades).
  function roll(d, label, quiet) {
    var id = ++rollId, r = rnd(d), st = '';
    if (d === 20) st = r === 20 ? 'c' : r === 1 ? 'f' : '';
    if (d === 100) st = r <= 5 ? 'c' : r >= 96 ? 'f' : '';
    var tens = d === 100 ? (r === 100 ? 0 : Math.floor(r / 10)) * 10 : 0, units = d === 100 ? r % 10 : 0;
    var finalDice = d === 100 ? [{ d: 10, x: 29, y: 33, v: tens === 0 ? '00' : String(tens), a: .2, s: st }, { d: 10, x: 67, y: 33, v: units, a: -.15, s: st }] : [{ d: d, x: 48, y: 33, v: r, a: 0, s: st }];
    save.rolls++; persist(); hud(); if (!quiet) sfx('dice');
    return new Promise(function (res) {
      var finish = function () {
        if (id !== rollId) return res(r);
        paintTray(finalDice); trayN.textContent = r; trayL.textContent = (label || 'd' + d) + (st === 'c' ? ' · ¡CRÍTICO!' : st === 'f' ? ' · PIFIA' : '');
        tray.classList.remove('crit', 'fumble'); void tray.offsetWidth; if (st) tray.classList.add(st === 'c' ? 'crit' : 'fumble');
        var li = el('li', st === 'c' ? 'c' : st === 'f' ? 'f' : '', 'd' + d + ':' + r); trayLog.insertBefore(li, trayLog.firstChild); while (trayLog.children.length > 8) trayLog.removeChild(trayLog.lastChild);
        if (d === 20 && st === 'c') { sfx('crit'); confetti(); achieve('nat20', '¡Veinte natural!', 'Un 20 en el d20. Que conste en acta: hoy los dados te quieren.'); }
        if (d === 20 && st === 'f') { sfx('fumble'); say(pick(['Un 1. Te tropiezas con tu propia espada. El bardo ya está componiendo la canción.', 'Pifia. Disparas la flecha… hacia atrás. El grupo se agacha.', 'Un 1. El dado se ha caído debajo de la mesa y aun así ha salido 1.'])); achieve('nat1', 'Pifia legendaria', 'Un 1 en el d20. El que pifia paga las patatas: regla de oro número 4.'); }
        if (save.rolls >= 50) achieve('rolls50', 'Dado gastado', 'Cincuenta tiradas. A este d20 ya se le están borrando los números.');
        res(r);
      };
      if (reduced) return finish();
      var f = 0, x0 = 8, y0 = 10 + Math.random() * 40, a = Math.random() * 6;
      var tick = function () {
        if (id !== rollId) return res(r);
        if (f >= 8) return finish();
        var k = f / 8, list = [];
        if (d === 100) { list.push({ d: 10, x: x0 + (32 - x0) * k, y: y0 + (34 - y0) * k, v: rnd(9), a: a + f }); list.push({ d: 10, x: x0 + 6 + (64 - x0 - 6) * k, y: 64 - y0 + (34 - 64 + y0) * k, v: rnd(9), a: -a - f }); }
        else list.push({ d: d, x: x0 + (48 - x0) * k, y: y0 + (33 - y0) * k + (f % 2 ? -3 : 0), v: rnd(d), a: a + f * .9 });
        paintTray(list); f++; setTimeout(tick, 60);
      };
      tick();
    });
  }
  all('.die-b').forEach(function (b) { b.addEventListener('click', function () { var d = +b.dataset.d; roll(d).then(function () { if (save.rolls === 1) say('Primera tirada. Bienvenido a la mesa. Los dados no se tocan, salvo los tuyos.'); }); }); });
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'r' || e.key === 'R') && !e.ctrlKey && !e.metaKey && !e.altKey && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) roll(20, 'd20 (tecla R)');
  });
  paintTray([{ d: 20, x: 48, y: 33, v: 20, a: 0, s: '' }]);

  function confetti(n, colors) {
    if (reduced) return; var fx = $('fx'); colors = colors || ['#f2c14e', '#e0604c', '#6fc3c9', '#7fd07f', '#d070c0'];
    for (var i = 0; i < (n || 40); i++) { var c = el('i'); c.style.left = Math.random() * 100 + '%'; c.style.setProperty('--c', pick(colors)); c.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px'); c.style.setProperty('--d', (1 + Math.random() * 1.2) + 's'); c.style.animationDelay = Math.random() * .4 + 's'; fx.appendChild(c); (function (c) { setTimeout(function () { c.remove(); }, 2800); })(c); }
  }

  // ════════════════════════════════════════════════════════════════════
  //  LA PANTALLA DEL MÁSTER: los ojos y lo que hay detrás
  // ════════════════════════════════════════════════════════════════════
  var gm = $('gm'), eyes = $('gm-eyes').getContext('2d'), look = 0, blink = false, peekY = 0, peekT = 0;
  function paintEyes() {
    var x = eyes, o = peekY; x.clearRect(0, 0, 48, 16);
    x.fillStyle = '#4a2f1e'; x.fillRect(10, o, 28, 6); x.fillRect(8, o + 2, 32, 4);
    x.fillStyle = '#d9a066'; x.fillRect(10, o + 6, 28, 10);
    x.fillStyle = '#2b211c'; x.fillRect(14, o + 7, 6, 1); x.fillRect(28, o + 7, 6, 1);
    if (blink) { x.fillRect(14, o + 10, 6, 1); x.fillRect(28, o + 10, 6, 1); return; }
    x.fillStyle = '#f4f8fb'; x.fillRect(14, o + 9, 6, 3); x.fillRect(28, o + 9, 6, 3);
    x.fillStyle = '#14121a'; x.fillRect(16 + look, o + 9, 2, 3); x.fillRect(30 + look, o + 9, 2, 3);
  }
  paintEyes();
  if (!reduced) {
    document.addEventListener('pointermove', function (e) { var r = gm.getBoundingClientRect(), mid = r.left + r.width / 2, nl = e.clientX < mid - 120 ? -2 : e.clientX > mid + 120 ? 2 : 0; if (nl !== look) { look = nl; paintEyes(); } });
    setInterval(function () { if (document.hidden) return; blink = true; paintEyes(); setTimeout(function () { blink = false; paintEyes(); }, 140); }, 3200);
    setInterval(function () { if (document.hidden || gm.classList.contains('open')) return; peekT++; var target = peekT % 3 === 0 ? 7 : 0, step = function () { if (peekY === target) return; peekY += peekY < target ? 1 : -1; paintEyes(); setTimeout(step, 60); }; step(); }, 2600);
  }
  $('peek').addEventListener('click', function () {
    if (gm.classList.contains('open')) return;
    gm.classList.add('open'); $('gm-notes').hidden = false; $('peek').hidden = true; sfx('page');
    if (save.hp > 1) save.hp--; persist(); hud();
    say('¡Eh! ¡Eso no se mira! El máster te ha pillado: pierdes 1 PV por tramposo. Y que conste que el dragón iba a salir igual.');
    achieve('peek', 'Ojo de máster', 'Has mirado detrás de la pantalla. Ahora sabes que el plan B es un meteorito.');
  });
  $('gm-close').addEventListener('click', function () { gm.classList.remove('open'); $('gm-notes').hidden = true; $('peek').hidden = false; $('peek').focus(); sfx('blip'); });

  // ── Índice: pestaña activa y PX por descubrir cada capítulo ─────────
  var railLinks = all('.rail ol a'), rail = $('rail');
  function railAway() { rail.classList.toggle('away', scrollY > innerHeight * .8); }
  addEventListener('scroll', railAway, { passive: true }); railAway();
  var tabs = all('.tabs a'), parts = tabs.map(function (a) { return $(a.getAttribute('href').slice(1)); });
  if (IO) {
    var sio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return; var id = e.target.id;
        tabs.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + id); });
        railLinks.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + id); });
        if (save.seen.indexOf(id) < 0) { save.seen.push(id); xp(10); if (save.seen.length === parts.length) achieve('all', 'Campaña completa', 'Has leído los seis capítulos del manual. Eso no lo hace ni el máster.'); }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    parts.forEach(function (p) { if (p) sio.observe(p); });
  }

  // ── I · El recorte de 1994 ───────────────────────────────────────────
  var tab = $('tabloid');
  tab.addEventListener('click', function () {
    if (tab.classList.contains('fixed')) { say('Ya está corregido. Bulo con sello y todo. Los dados de veinte caras siguen sin abducir a nadie.'); return; }
    tab.classList.add('fixed'); sfx('stamp'); xp(10);
    say('Corregido con boli rojo. Lo único peligroso de nuestras partidas era el bardo intentando seducir al dragón.');
    achieve('bulo', 'Fact-checker de los 90', 'Has sellado el bulo. Treinta años tarde, pero con sello rojo.');
  });

  // ════════════════════════════════════════════════════════════════════
  //  II · JOC: el almacén de cartas sin vender
  // ════════════════════════════════════════════════════════════════════
  var wc = $('cards-c').getContext('2d'), CARD = ['#3c5a8f', '#9b2a1f', '#c9a13c', '#2f5a3a', '#efe4cc', '#6b1f2a'], pile = [], heights = [];
  for (var i = 0; i < 20; i++) heights.push(0);
  function seeded(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function placeCard(r) {
    var b = Math.max(0, Math.min(19, Math.round((r() + r() + r()) / 3 * 19))), x = b * 8 + Math.floor(r() * 3) - 1, y = 80 - 5 - heights[b];
    heights[b] = Math.min(76, heights[b] + 2 + Math.floor(r() * 2)); if (b > 0) heights[b - 1] = Math.max(heights[b - 1], heights[b] - 6); if (b < 19) heights[b + 1] = Math.max(heights[b + 1], heights[b] - 6);
    return { x: x, y: y, c: CARD[Math.floor(r() * CARD.length)] };
  }
  function paintPile(fall) {
    wc.clearRect(0, 0, 160, 80);
    pile.concat(fall || []).forEach(function (k) { wc.fillStyle = '#2b211c'; wc.fillRect(k.x, k.y, 9, 5); wc.fillStyle = k.c; wc.fillRect(k.x + 1, k.y + 1, 7, 3); wc.fillStyle = '#f4ecd6'; wc.fillRect(k.x + 4, k.y + 2, 1, 1); });
  }
  var rng = seeded(1985); for (i = 0; i < Math.min(save.cards, 400); i++) pile.push(placeCard(rng)); paintPile();
  $('cards-n').textContent = save.cards;
  $('packs').addEventListener('click', function () {
    sfx('card'); var newOnes = []; for (var k = 0; k < 8; k++) newOnes.push(placeCard(rng));
    save.cards += 8; persist(); $('cards-n').textContent = save.cards; xp(2);
    var done = function () { pile = pile.concat(newOnes); if (pile.length > 400) pile = pile.slice(-400); paintPile(); };
    if (reduced) done(); else {
      var f = 0, step = function () { if (f > 6) return done(); paintPile(newOnes.map(function (c, j) { return { x: c.x, y: Math.min(c.y, -10 + (c.y + 10) * (f / 6) + j), c: c.c }; })); f++; setTimeout(step, 50); }; step();
    }
    var n = save.cards;
    if (n === 8) say('Ocho cartas de un sobre que nadie compró. Al almacén. Con las otras.');
    else if (n === 40) say('Cuarenta cartas. Van tapando el logo. Así se hunde una editorial: sobre a sobre.');
    if (n >= 160) achieve('joc', 'Almacén de JOC', 'Has enterrado el logo bajo cartas sin vender. Demasiado realista. Demasiado triste.');
  });

  // ════════════════════════════════════════════════════════════════════
  //  III · EL COFRE
  // ════════════════════════════════════════════════════════════════════
  var chest = $('chest'), cc = $('chest-c').getContext('2d'), loot = $('loot');
  function paintChest(open) {
    var x = cc; x.clearRect(0, 0, 48, 40);
    function r(a, b, w, h, c) { x.fillStyle = c; x.fillRect(a, b, w, h); }
    if (open) {
      r(4, 2, 40, 12, '#2b211c'); r(6, 4, 36, 8, '#4a2f1e'); r(4, 2, 40, 2, '#c9a13c');
      r(6, 14, 36, 6, '#2b211c'); for (var k = 0; k < 14; k++) r(8 + k * 2.4 | 0, 14 + (k % 3), 2, 2, k % 2 ? '#f2c14e' : '#c9a13c');
      r(20, 12, 2, 2, '#f4f8fb'); r(30, 15, 1, 1, '#f4f8fb');
    } else {
      r(6, 8, 36, 2, '#2b211c'); r(4, 10, 40, 10, '#2b211c'); r(6, 10, 36, 8, '#8a5a3b'); r(6, 12, 36, 1, '#6b4528'); r(6, 15, 36, 1, '#6b4528');
      r(10, 10, 3, 9, '#c9a13c'); r(35, 10, 3, 9, '#c9a13c'); r(6, 8, 36, 2, '#a86f3c');
    }
    r(4, 20, 40, 18, '#2b211c'); r(6, 20, 36, 16, '#8a5a3b'); r(6, 25, 36, 1, '#6b4528'); r(6, 30, 36, 1, '#6b4528');
    r(10, 20, 3, 16, '#c9a13c'); r(35, 20, 3, 16, '#c9a13c'); r(4, 20, 40, 2, '#c9a13c');
    r(21, open ? 21 : 17, 6, 7, '#c9a13c'); r(23, open ? 23 : 19, 2, 3, '#2b211c');
    r(6, 36, 36, 2, '#4a2f1e');
  }
  paintChest(false);
  chest.addEventListener('click', function () {
    var open = !loot.classList.contains('open');
    if (open) {
      chest.classList.remove('shake'); void chest.offsetWidth; chest.classList.add('shake'); sfx('chest');
      setTimeout(function () { paintChest(true); loot.classList.add('open'); }, reduced ? 0 : 300);
      chest.querySelector('.chest-l').textContent = '🔒 Cerrar el cofre'; chest.setAttribute('aria-expanded', 'true');
      if (!save.chest) { save.chest = 1; persist(); xp(15); }
      say('Botín: un legendario, dos épicos y un raro. Mirar sí. Tocar no. Prestar, ni en sueños.');
      achieve('chest', 'Botín de mazmorra', 'Has abierto el cofre de Karlete. La trampa era el apego emocional.');
    } else {
      loot.classList.remove('open'); paintChest(false); sfx('blip');
      chest.querySelector('.chest-l').textContent = '🗝 Abrir el cofre'; chest.setAttribute('aria-expanded', 'false');
    }
  });

  // ════════════════════════════════════════════════════════════════════
  //  IV · LOS CUATRO MUNDOS
  // ════════════════════════════════════════════════════════════════════
  var spines = all('.spine-m'), manuals = all('.manual');
  manuals.forEach(function (m) { m.setAttribute('role', 'tabpanel'); m.setAttribute('aria-labelledby', 'tab-' + m.dataset.w); });
  function showWorld(w, focus) {
    spines.forEach(function (s) { var on = s.dataset.w === w; s.setAttribute('aria-selected', on ? 'true' : 'false'); s.tabIndex = on ? 0 : -1; if (on && focus) s.focus(); });
    manuals.forEach(function (m) { m.classList.toggle('on', m.dataset.w === w); });
    save.worlds = save.worlds || []; if (save.worlds.indexOf(w) < 0) { save.worlds.push(w); xp(5); if (save.worlds.length === 4) achieve('worlds', 'Cuatro mundos, una mesa', 'Has abierto los cuatro manuales. Eso no lo hacía ni mi grupo.'); }
  }
  spines.forEach(function (s, i) {
    s.addEventListener('click', function () { sfx('page'); showWorld(s.dataset.w); });
    s.addEventListener('keydown', function (e) { var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; e.preventDefault(); showWorld(spines[(i + d + spines.length) % spines.length].dataset.w, true); });
  });
  showWorld('merp');

  function pressGroup(btns, on) { btns.forEach(function (b) { b.setAttribute('aria-pressed', b === on ? 'true' : 'false'); b.classList.toggle('on', b === on); }); }

  // MERP · la tabla de críticos
  var sevs = all('.sev-b'), sev = 0, CRIT = [
    'Golpe flojo. El orco se ríe. Tú no.', 'Le rozas la capa. Pierde algo de dignidad (y tú también).', 'Golpe en el brazo: pierde un asalto maldiciendo en una lengua que no conoces.',
    'Le abollas el yelmo. Ahora oye campanas.', 'Golpe en la pierna: cojea el resto del combate.', 'Le partes el escudo. Lo mira como quien mira un móvil con la pantalla rota.',
    'Golpe en el costado: aturdido 2 asaltos.', 'Desarmado. Su espada sale volando y se clava en la mesa (la de verdad).', 'Golpe en el pecho: cae de rodillas, aturdido 3 asaltos.',
    'Le atraviesas el hombro. Ese brazo ya no es suyo.', 'Golpe en el cuello: muere en 6 asaltos. Clásico de MERP: lento, detallado y sin piedad.', 'Golpe en el ojo: muere en 3 asaltos. El máster disfruta leyéndolo en voz alta.',
    'Le atraviesas el corazón. Muere al instante.', 'Crítico perfecto. Lo partes en dos. Los bardos ya están componiendo la canción.'
  ];
  sevs.forEach(function (b) { b.addEventListener('click', function () { sev = +b.dataset.s; pressGroup(sevs, b); sfx('blip'); }); });
  $('crit-roll').addEventListener('click', function () {
    var out = $('crit-out'); out.textContent = '🎲 Rodando…';
    roll(100, 'Crítico ' + 'ABCDE'[sev]).then(function (r) {
      var idx = Math.min(13, Math.floor((r - 1) / 10) + sev); out.className = 'mg-out' + (idx >= 10 ? ' bad' : '');
      out.innerHTML = ''; out.appendChild(el('b', null, 'd100 = ' + r + ' · crítico ' + 'ABCDE'[sev] + ' → ')); out.appendChild(document.createTextNode(CRIT[idx]));
      sfx(idx >= 10 ? 'sword' : 'blip'); xp(2);
      if (idx === 13) achieve('bard', 'Los bardos cantarán', 'Crítico perfecto en la tabla de MERP. El orco no sale en la canción.');
    });
  });

  // Stormbringer · la espada negra
  var souls = 0, friends = 3, lc = 50, VICTIMS = ['un guerrero de Pan Tang', 'un mercader de Ilmiora', 'un pirata de las Ciudades Púrpura', 'un hechicero de Pan Tang', 'un mercenario de Jharkor', 'un noble de Lormyr', 'un sacerdote de Chardros'];
  function paintSword() { $('souls').textContent = souls; $('friends').textContent = friends; $('lc-mark').style.setProperty('--lc', lc + '%'); }
  paintSword();
  $('sword').addEventListener('click', function () {
    var out = $('sword-out'), hr = $('house-rules').checked;
    roll(100, 'Tormentosa').then(function (r) {
      sfx('sword');
      if (r <= (hr ? 3 : 12) && friends > 0) {
        friends--; out.className = 'mg-out bad'; sfx('soul');
        out.textContent = 'd100 = ' + r + '. La espada tenía hambre… y se ha bebido el alma de tu compañero. La hoja canta de gusto. Tú no.' + (hr ? ' (Ni con las reglas de la casa: has tenido mala suerte.)' : '');
        if (!friends) { say('Te has quedado sin amigos, como Elric al final de la saga. La espada ríe. Tú no.'); achieve('alone', 'Solo con la espada', 'Tormentosa se ha bebido a todo tu grupo. Moorcock estaría orgulloso. Tus amigos, no.'); setTimeout(function () { friends = 3; paintSword(); }, 4000); }
      } else {
        souls++; lc = Math.min(100, lc + 6); out.className = 'mg-out good';
        if (save.hp < save.hpMax) { save.hp++; persist(); hud(); }
        out.textContent = 'd100 = ' + r + '. Tormentosa se bebe el alma de ' + pick(VICTIMS) + '. Su fuerza pasa a ti (+1 PV). El Caos sonríe.';
        if (lc >= 100) achieve('chaos', 'Señor del Caos', 'La balanza ha caído del lado del Caos. Arioco te manda saludos.');
      }
      xp(2); paintSword();
    });
  });
  $('house-rules').addEventListener('change', function (e) { sfx('page'); say(e.target.checked ? 'Reglas de la casa activadas: mis apuntes de los 90. La espada sigue teniendo hambre, pero menos.' : 'Reglas originales. Que Arioco os pille confesados.'); });

  // Cthulhu · tirada de Cordura
  var tent = el('canvas', 'tentacles'); tent.width = 160; tent.height = 16; tent.setAttribute('aria-hidden', 'true'); document.body.appendChild(tent);
  var tx = tent.getContext('2d'), tf = 0;
  setInterval(function () {
    if (!document.body.classList.contains('san-2') || reduced) return; tf++; tx.clearRect(0, 0, 160, 16);
    for (var k = 0; k < 9; k++) { var bx = 8 + k * 18; for (var yy = 0; yy < 16; yy++) { var w = Math.max(1, Math.round((16 - yy) / 5)); tx.fillStyle = yy > 12 ? '#1f3529' : '#2f5a4a'; tx.fillRect(bx + Math.round(Math.sin(yy / 3 + tf / 2 + k) * 3) - (w >> 1), 15 - yy + (k % 3), w, 1); } }
  }, 180);
  function paintSan() {
    var p = Math.round(save.san / save.sanMax * 100);
    $('san-fill').style.setProperty('--s', p + '%'); $('san-fill').parentNode.classList.toggle('low', p < 40);
    document.body.classList.toggle('san-1', save.san < 45 && save.san >= 25); document.body.classList.toggle('san-2', save.san < 25);
    hud();
  }
  paintSan();
  var SAN_MSG = ['Pasas la página. Una ilustración te mira. No debería poder mirarte.', 'Las letras del libro se mueven si no las miras directamente.', 'Oyes agua goteando. Estás en un cuarto sin grifos.', 'Hueles a sal. En tu cuarto no hay mar. Que tú sepas.', 'Te descubres escribiendo palabras que no conoces en el margen de la hoja de personaje.'];
  $('tome').addEventListener('click', function () {
    var out = $('san-out');
    if (save.san <= 0) { out.className = 'mg-out bad'; out.textContent = 'No te queda Cordura que perder. Solo puedes pasar una temporada en Arkham.'; return; }
    roll(100, 'Tirada de Cordura').then(function (r) {
      var ok = r <= save.san;
      var go = function (loss) {
        save.san = Math.max(0, save.san - loss); persist(); paintSan(); sfx('mad'); xp(2);
        out.className = 'mg-out ' + (ok ? 'good' : 'bad');
        out.textContent = 'd100 = ' + r + (ok ? ' (≤ ' + (save.san + loss) + '): superada. Pierdes 1. ' : ': fallada. Pierdes ' + loss + ' (1D6). ') + pick(SAN_MSG);
        if (save.san <= 0) { say('Cordura a cero. Tu investigador se ha unido a los que cantan en la costa. Te espera el sanatorio de Arkham.'); achieve('mad', 'Ph\'nglui mglw\'nafh', 'Has perdido toda la Cordura leyendo un libro. Como yo con los manuales de JOC, pero peor.'); }
        else if (save.san < 25) say('Las letras se retuercen. Algo sube por el borde de la pantalla. No mires abajo. (Has mirado.)');
      };
      if (ok) go(1); else roll(6, 'Pérdida de Cordura (1D6)', true).then(go);
    });
  });
  $('arkham').addEventListener('click', function () {
    save.san = save.sanMax; persist(); paintSan(); sfx('level');
    $('san-out').className = 'mg-out good'; $('san-out').textContent = 'Una temporada en el sanatorio de Arkham: Cordura de vuelta a ' + save.sanMax + '. Las enfermeras no hacen preguntas. Mejor.';
  });

  // La Guerra de las Galaxias · el dado salvaje
  var sks = all('.sk-b'), skill = sks[0], force = $('force'), DIFF = [['Fácil', 10], ['Moderada', 15], ['Difícil', 20], ['Muy difícil', 25]];
  sks.forEach(function (b) { b.addEventListener('click', function () { skill = b; pressGroup(sks, b); sfx('blip'); }); });
  force.addEventListener('click', function () { var on = force.getAttribute('aria-pressed') !== 'true'; force.setAttribute('aria-pressed', on ? 'true' : 'false'); sfx(on ? 'level' : 'blip'); if (on) say('Punto de Fuerza gastado: esta tirada, el doble de dados. Úsalo con cabeza, o el Lado Oscuro te pasa factura.'); });
  function ddEl(v, cls) { return el('span', 'dd' + (cls ? ' ' + cls : ''), String(v)); }
  $('sw-roll').addEventListener('click', function () {
    var n = +skill.dataset.n, pips = +skill.dataset.p, useF = force.getAttribute('aria-pressed') === 'true', box = $('sw-dice'), out = $('sw-out');
    if (useF) { n *= 2; pips *= 2; }
    var normal = []; for (var k = 0; k < n - 1; k++) normal.push(rnd(6));
    roll(6, 'Dado salvaje').then(function (w) {
      var chain = [w], total, explode = 0, comp = false, removed = -1;
      if (w === 6) { var nx; do { nx = rnd(6); chain.push(nx); explode++; } while (nx === 6 && chain.length < 8); }
      if (w === 1) { comp = true; if (normal.length) { var hi = Math.max.apply(null, normal); removed = normal.indexOf(hi); } }
      box.innerHTML = '';
      normal.forEach(function (v, i) { box.appendChild(ddEl(v, i === removed ? 'out' : '')); });
      chain.forEach(function (v, i) { box.appendChild(ddEl(v, 'wild' + (comp ? ' out' : ''))); if (i < chain.length - 1) box.appendChild(el('span', 'dd plus', '+')); });
      if (pips) box.appendChild(el('span', 'dd plus', '+' + pips));
      total = normal.reduce(function (s, v, i) { return s + (i === removed ? 0 : v); }, 0) + (comp ? 0 : chain.reduce(function (s, v) { return s + v; }, 0)) + pips;
      var df = pick(DIFF), okk = total >= df[1];
      sfx('blaster'); xp(2);
      out.className = 'mg-out ' + (okk ? 'good' : 'bad');
      out.textContent = skill.textContent.trim() + (useF ? ' ×2 (' + T('Fuerza') + ')' : '') + ' → ' + total + ' ' + T('contra dificultad') + ' ' + T(df[0]) + ' (' + df[1] + '): ' +
        T(okk ? pick(['¡Hecho! El soldado imperial falla, como siempre.', '¡Lo consigues! Han Solo estaría casi orgulloso.', 'Éxito. Y sin que el droide se queje.']) : pick(['Fallas. El halcón hace un ruido raro.', 'No llega. El cazarrecompensas sonríe.', 'Fallo. El máster dice «tengo un mal presentimiento sobre esto».'])) +
        (explode ? ' ' + T('(El dado salvaje ha explotado ' + explode + ' ' + (explode > 1 ? 'veces' : 'vez') + '.)') : '') + (comp ? ' ' + T('Complicación: el salvaje sacó 1, se van él y tu dado más alto.') : '');
      if (useF) { force.setAttribute('aria-pressed', 'false'); }
      if (explode >= 2) achieve('wild', 'El dado salvaje', 'Tu dado salvaje ha explotado dos veces seguidas. Esa es la Fuerza, o un dado trucado.');
    });
  });

  // ════════════════════════════════════════════════════════════════════
  //  V · CREA TU PERSONAJE
  // ════════════════════════════════════════════════════════════════════
  var wbs = all('.w-b'), world = 'storm', cs = $('cs'), cur = null;
  var HOW = {
    merp: 'MERP: las características van de 1 a 100. Aquí tiramos d100 y repetimos lo que salga por debajo de 20. Pueblo y profesión, al azar (como los dioses).',
    storm: 'Stormbringer usa el BRP: 3D6 por característica (TAM e INT, 2D6+6). Los PV, aquí en versión corta, salen de la CON.',
    cthu: 'La Llamada de Cthulhu usa el BRP: 3D6 (TAM e INT, 2D6+6; EDU, 3D6+3). PV = media de CON y TAM. Cordura = POD × 5.',
    sw: 'D6: seis atributos con 18D repartidos, entre 2D y 4D cada uno. Empiezas con 1 Punto de Fuerza. Y sin Lado Oscuro (de momento).'
  };
  var NAMES = {
    merp: [['Bel', 'Hal', 'Ar', 'Dor', 'Ere', 'Gil', 'Tho', 'Mel', 'Bran', 'Fin'], ['adan', 'egar', 'wen', 'ion', 'ric', 'dir', 'mor', 'las', 'bor', 'ian']],
    storm: [['El', 'Yy', 'Dra', 'Mor', 'Val', 'Sa', 'Ka', 'Rhi', 'Zan', 'Myr'], ['ric', 'rkoon', 'dan', 'vash', 'lith', 'oran', 'eth', 'miel', 'gol', 'ys']],
    cthu: [['Ernesto', 'Amparo', 'Julián', 'Remedios', 'Arturo', 'Clara', 'Fermín', 'Elvira', 'Tomás', 'Pilar'], ['Vidal', 'Montes', 'Ibarra', 'Sáez', 'Peñalver', 'Ruiz de Arana', 'Lozano', 'Echegaray']],
    sw: [['Kel', 'Jax', 'Mira', 'Tor', 'Vena', 'Dax', 'Rho', 'Sela', 'Bix', 'Oona'], ['Vorn', 'Tal', 'Dreyer', 'Kass', 'Ondo', 'Brask', 'Sorell', 'Quint']]
  };
  var WHO = {
    merp: [['hobbit de la Comarca', 'enano de las Montañas Azules', 'elfo silvano', 'dúnadan del Norte', 'hombre de Gondor', 'hombre de Bree'], ['guerrero', 'explorador', 'mago', 'animista', 'montaraz', 'bardo']],
    storm: [['de Ilmiora', 'de Pan Tang', 'de Tarkesh', 'de Jharkor', 'de las Ciudades Púrpura', 'de Vilmir', 'de Lormyr'], ['guerrero', 'ladrón', 'marinero', 'sacerdote', 'mercader', 'noble venido a menos', 'hechicero aprendiz']],
    cthu: [['Madrid, 1925', 'Salamanca, 1925', 'Barcelona, 1925', 'Arkham, 1925', 'Cáceres, 1925'], ['profesor de lenguas muertas', 'periodista', 'anticuario', 'médico rural', 'detective privado', 'bibliotecaria', 'fotógrafo', 'diletante con demasiado dinero']],
    sw: [['humano', 'wookiee', 'twi\'lek', 'droide con ideas propias', 'rodiano', 'mon calamari'], ['contrabandista', 'piloto rebelde', 'cazarrecompensas', 'aprendiz de jedi', 'mecánico', 'noble rebelde', 'explorador']]
  };
  var GEAR = {
    merp: ['espada larga', 'capa élfica (de segunda mano)', 'cuerda de 15 m', 'pipa y hierba de la Comarca', 'arco corto', 'lembas (dos, a compartir)', 'mapa de Eriador con manchas de cerveza'],
    storm: ['espada de bronce', 'amuleto de un Señor de la Ley', 'botella de vino de Ilmiora', 'cota de cuero', 'daga escondida en la bota', 'pergamino de invocación (sin probar)'],
    cthu: ['revólver del 38 (seis balas)', 'linterna', 'cuaderno de notas', 'carné de la biblioteca de la universidad', 'billete de tren a Arkham', 'petaca de coñac', 'lupa'],
    sw: ['pistola bláster', 'comunicador', 'medpac', 'chaleco con demasiados bolsillos', 'hidrollave', 'dados de sabacc trucados', 'una deuda con un hutt']
  };
  var FLAW = ['Tiene miedo a los dados de cuatro caras.', 'Cree que es el protagonista. No lo es.', 'Siempre abre la puerta equivocada.', 'Habla con los PNJ en voz alta y con acento.', 'Su madre no sabe que es aventurero.', 'Ha robado a su propio grupo. Dos veces.', 'Lleva tres temporadas buscando a su padre. Ni lo busca, en realidad.', 'Lee el final de los módulos.'];
  function rollChar() {
    var w = world, c = { w: w, gear: [], st: [] }, N = NAMES[w], W = WHO[w];
    if (w === 'merp') { c.name = pick(N[0]) + pick(N[1]); c.sub = pick(W[0]) + ' · ' + pick(W[1]); ['FUE', 'AGI', 'CON', 'INT', 'ITU', 'PRE'].forEach(function (k) { var v; do { v = rnd(100); } while (v < 20); c.st.push([k, v]); }); c.hp = 20 + Math.round(c.st[2][1] / 10); c.der = [['PV (simplificado)', c.hp], ['Nivel', 1]]; }
    else if (w === 'sw') {
      c.name = pick(N[0]) + ' ' + pick(N[1]); c.sub = pick(W[0]) + ' · ' + pick(W[1]);
      var att = [2, 2, 2, 2, 2, 2], left = 6; while (left) { var k = Math.floor(Math.random() * 6); if (att[k] < 4) { att[k]++; left--; } }
      ['DES', 'CON', 'MEC', 'PER', 'FUE', 'TEC'].forEach(function (k, i) { c.st.push([k, att[i] + 'D']); }); c.hp = 12; c.der = [['Puntos de Fuerza', 1], ['Lado Oscuro', 0], ['Estado', 'Sano']];
    } else {
      c.name = w === 'storm' ? pick(N[0]) + pick(N[1]) + ' ' + pick(W[0]) : pick(N[0]) + ' ' + pick(N[1]);
      c.sub = w === 'storm' ? pick(W[1]) : pick(W[1]) + ' · ' + pick(W[0]);
      var keys = w === 'storm' ? ['FUE', 'CON', 'TAM', 'INT', 'POD', 'DES', 'CAR'] : ['FUE', 'CON', 'TAM', 'INT', 'POD', 'DES', 'APA', 'EDU'];
      keys.forEach(function (k) { c.st.push([k, k === 'TAM' || k === 'INT' ? dice(2, 6) + 6 : k === 'EDU' ? dice(3, 6) + 3 : dice(3, 6)]); });
      var g = function (k) { return c.st.filter(function (s) { return s[0] === k; })[0][1]; };
      if (w === 'storm') { c.hp = g('CON'); c.der = [['PV', c.hp], ['Almas', 0]]; }
      else { c.hp = Math.ceil((g('CON') + g('TAM')) / 2); c.san = g('POD') * 5; c.der = [['PV', c.hp], ['Cordura', c.san], ['Suerte', g('POD') * 5], ['Idea', g('INT') * 5]]; }
    }
    var gear = GEAR[w].slice(); for (var i = 0; i < 3; i++) c.gear.push(gear.splice(Math.floor(Math.random() * gear.length), 1)[0]);
    c.flaw = pick(FLAW);
    return c;
  }
  function renderChar(c) {
    cs.innerHTML = ''; cs.className = 'cs w-' + c.w; void cs.offsetWidth; cs.classList.add('fresh');
    var wname = document.querySelector('.w-b[data-w="' + c.w + '"]').textContent;
    var top = el('div', 'cs-top'), l = el('div'); l.appendChild(el('p', 'cs-world', wname)); l.appendChild(el('p', 'cs-name', c.name.replace(/ (de .+)$/, function (m, o) { return ' ' + T(o); }))); l.appendChild(el('p', 'cs-sub', c.sub.split(' · ').map(T).join(' · '))); top.appendChild(l);
    top.appendChild(el('p', 'cs-world', 'Jugador: tú · Máster: Karlete')); cs.appendChild(top);
    var ul = el('ul', 'cs-stats');
    c.st.forEach(function (s) { var v = s[1], n = typeof v === 'number' ? v : parseInt(v, 10), li = el('li'); var hi = c.w === 'merp' ? n >= 90 : c.w === 'sw' ? n >= 4 : n >= 16, lo = c.w === 'merp' ? n < 35 : c.w === 'sw' ? false : n <= 6; if (hi) li.className = 'hi'; else if (lo) li.className = 'lo'; var ab = el('abbr', null, s[0]); li.appendChild(ab); li.appendChild(el('b', null, String(v))); ul.appendChild(li); });
    cs.appendChild(ul);
    var der = el('p', 'cs-der'); c.der.forEach(function (d) { var s = el('span', null, T(d[0]) + ': '); s.appendChild(el('b', null, String(d[1]))); der.appendChild(s); }); cs.appendChild(der);
    var cols = el('div', 'cs-cols'), a = el('div'), b = el('div');
    a.appendChild(el('h4', null, '🎒 Equipo')); var gu = el('ul'); c.gear.forEach(function (g) { gu.appendChild(el('li', null, g)); }); a.appendChild(gu);
    b.appendChild(el('h4', null, '📝 Notas del máster')); var nu = el('ul'); nu.appendChild(el('li', null, 'Nivel de peligro: alto.')); nu.appendChild(el('li', null, c.w === 'storm' ? 'No tocar espadas negras.' : c.w === 'cthu' ? 'No leer libros raros. (Los leerá.)' : c.w === 'sw' ? 'No apostar en sabacc.' : 'No ponerse anillos encontrados.')); b.appendChild(nu);
    cols.appendChild(a); cols.appendChild(b); cs.appendChild(cols);
    cs.appendChild(el('p', 'cs-flaw', '⚠ Defecto: ' + c.flaw));
  }
  function setWorld(w) { world = w; pressGroup(wbs, document.querySelector('.w-b[data-w="' + w + '"]')); $('cs-how').textContent = HOW[w]; }
  wbs.forEach(function (b) { b.addEventListener('click', function () { setWorld(b.dataset.w); sfx('blip'); }); });
  setWorld('storm');
  $('cs-roll').addEventListener('click', function () {
    sfx('dice'); roll(6, 'Características', true);
    cur = rollChar(); renderChar(cur); $('cs-save').disabled = false; $('cs-print').disabled = false; xp(5);
    achieve('sheet', 'Hoja nueva', 'Has creado un personaje. Escrito a lápiz, por si acaso.');
    var top = cur.st.some(function (s) { return s[1] === 18 || s[1] === 100; });
    if (top) { say('¡Un 18! Eso en mi mesa se celebraba con patatas. Y luego el personaje moría igual.'); achieve('hero', 'Tirada heroica', 'Un máximo en una característica. El máster ya está preparando algo peor.'); }
  });
  $('cs-save').addEventListener('click', function () {
    if (!cur) return; save.char = cur; save.hpMax = Math.max(1, cur.hp); save.hp = save.hpMax;
    if (cur.san) { save.sanMax = cur.san; save.san = cur.san; }
    persist(); paintSan(); hud(); sfx('level');
    say(cur.name + ' se sienta a la mesa. PV ' + save.hpMax + (cur.san ? ', Cordura ' + cur.san : '') + '. Lo verás en el marcador. Que no se te muera en la primera sesión.');
  });
  $('cs-print').addEventListener('click', function () { if (cur) window.print(); });
  if (save.char) { cur = save.char; setWorld(cur.w); renderChar(cur); cs.classList.remove('fresh'); $('cs-save').disabled = false; $('cs-print').disabled = false; }

  // ════════════════════════════════════════════════════════════════════
  //  VI · LA MESA DE COLINS
  // ════════════════════════════════════════════════════════════════════
  var tc = $('table-c').getContext('2d'), seats = all('.seat'), SEATS_AT = [[18, 48], [52, 14], [84, 14], [116, 14], [148, 14], [182, 48], [148, 82], [116, 82], [84, 82], [52, 82]];
  (function paintTable() {
    var x = tc; function r(a, b, w, h, c) { x.fillStyle = c; x.fillRect(a, b, w, h); }
    r(0, 0, 200, 96, '#3a2a1c'); for (var k = 0; k < 96; k += 8) r(0, k, 200, 1, '#2e2016');
    SEATS_AT.forEach(function (p) { r(p[0] - 7, p[1] - 7, 14, 14, '#2b211c'); r(p[0] - 6, p[1] - 6, 12, 12, '#6b4528'); });
    r(28, 24, 144, 48, '#2b211c'); r(30, 26, 140, 44, '#8a5a3b'); for (k = 30; k < 170; k += 20) r(k, 26, 1, 44, '#7a4f33');
    r(32, 38, 10, 20, '#1c2a4a'); r(42, 36, 2, 24, '#c9a13c');
    var sheets = [[56, 30], [88, 30], [120, 30], [150, 30], [56, 56], [88, 56], [120, 56], [150, 56]];
    sheets.forEach(function (s, i) { r(s[0] - 5, s[1] - 3, 10, 8, '#f4ecd6'); r(s[0] - 4, s[1] - 1, 6, 1, '#c9d6e0'); r(s[0] - 4, s[1] + 1, 7, 1, '#c9d6e0'); r(s[0] + 3 - (i % 2) * 6, s[1] + 3, 2, 2, ['#b8261c', '#f2c14e', '#3c5a8f', '#2f5a3a'][i % 4]); });
    [[70, 46, '#e0604c'], [104, 44, '#f2c14e'], [136, 47, '#3c5a8f']].forEach(function (c) { r(c[0], c[1], 6, 6, '#2b211c'); r(c[0] + 1, c[1] + 1, 4, 4, c[2]); });
    r(96, 42, 4, 6, '#b8322a'); r(96, 42, 4, 1, '#f4ecd6');
    r(112, 46, 8, 6, '#c9a13c'); r(113, 45, 6, 1, '#f2c14e');
  })();
  seats.forEach(function (b, i) { var li = b.parentNode; li.style.setProperty('--x', (SEATS_AT[i][0] / 200 * 100) + '%'); li.style.setProperty('--y', (SEATS_AT[i][1] / 96 * 100) + '%'); });
  var QUIPS = [
    'El máster. Detrás de su pantalla nadie sabe lo que tira. Ni él.',
    '«¿Puedo robarle?» «A tu propio grupo, no.» «¿Y si no se entera?»',
    'Se ha leído el módulo. Sabe que el tabernero es el villano. Sonríe demasiado.',
    'El bardo. Intenta seducir al dragón. Una vez le salió bien. Una.',
    'Dibuja el mapa en papel cuadriculado. Si el grupo se pierde, la culpa es suya.',
    '«En la página 87 pone…» Lleva veinte minutos. La partida, en pausa.',
    'Trae las patatas y la Fanta. El héroe que esta mesa no merece.',
    'Tercer personaje de la campaña. Ya ni le pone nombre: «Guerrero 3».',
    'Llega a las doce. «¿Qué me he perdido?» Todo. Te has perdido todo.',
    'Habla con el acento de su personaje. Todo el rato. Hasta para pedir el baño.'
  ];
  save.sat = save.sat || [];
  seats.forEach(function (b, i) {
    b.addEventListener('click', function () {
      seats.forEach(function (s) { s.classList.toggle('on', s === b); }); sfx('blip');
      $('seat-out').textContent = (i + 1) + ' · ' + QUIPS[i];
      if (save.sat.indexOf(i) < 0) { save.sat.push(i); persist(); xp(2); if (save.sat.length === 10) achieve('table', 'Mesa completa', 'Diez sillas, diez jugadores, un máster. Así eran los viernes en Colins.'); }
    });
  });
  $('initiative').addEventListener('click', function () {
    var who = ['Tú', 'el bardo', 'el ladrón', 'el del mapa', 'el que llega tarde'], res = who.map(function (w) { return [w, rnd(20)]; });
    res.sort(function (a, b) { return b[1] - a[1]; });
    roll(20, 'Tu iniciativa', false); sfx('sword');
    say('¡Iniciativa! ' + res.map(function (r) { return r[0] + ' ' + r[1]; }).join(' · ') + '. ' + (res[0][0] === 'Tú' ? 'Actúas el primero. Hazlo bien, que te miran.' : 'No vas el primero. Como siempre, el bardo tampoco.'));
    if (res[0][0] === 'Tú') confetti(30);
  });

  // ── Pestaña del navegador, sonido y flexo ────────────────────────────
  var TITLE = document.title;
  document.addEventListener('visibilitychange', function () { document.title = document.hidden ? '🎲 ¡Te toca tirar! — Freakonia' : TITLE; });
  var sndBtn = $('snd');
  function paintSnd() { var on = window.FK && FK.sound && FK.sound.on(); sndBtn.textContent = on ? '🔊 Sí' : '🔈 No'; sndBtn.setAttribute('aria-pressed', on ? 'true' : 'false'); }
  if (window.FK && FK.sound) sndBtn.addEventListener('click', function () { FK.sound.set(!FK.sound.on()); paintSnd(); setTimeout(function () { sfx('blip'); }, 60); });
  else sndBtn.hidden = true;
  paintSnd();
  var lamp = $('lamp');
  function paintLamp() { var d = window.FK ? FK.time() === 'day' : true; lamp.textContent = d ? '☀' : '☾'; lamp.setAttribute('aria-label', d ? 'Es de día: apagar la luz' : 'Es de noche: encender la luz'); }
  if (window.FK) { lamp.addEventListener('click', function () { FK.toggleTime(); sfx('blip'); }); FK.onTime(paintLamp); }
  paintLamp();
})();
