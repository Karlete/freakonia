/* Freakonia 2.0 · GAMING = «la tele y la consola» (gaming.html)
   · Marcador arcade: puntos por explorar (cada fase vista, cintas, bloques…), récord y créditos.
   · La tele: canal 1 = KINDER RUN (minijuego: Kinder salta dados y polillas y coge monedas),
     canal 2 = teletexto con las últimas de gaming (ARTICLES_INDEX), canal 3 = efemérides (GAMING_HISTORY).
     Teclea un número de página (100, 150…) como en un teletexto de verdad.
   · Mapa del mundo: Kinder camina hasta la fase que estás leyendo.
   · Fases: Game Boy en 4 verdes, menú de RPG en la SNES, tarjeta de memoria en la PlayStation, MS-DOS en el PC.
   · Videoclub: vídeos de YouTube con fachada (youtube-nocookie solo al pulsar).
   · Todas las fotos se pixelan al vuelo (img.px → canvas con tramado), como el cuarto.
   Estado en localStorage 'fk_gaming' (sin cookies). Sonido: FK.sound (apagado por defecto). */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var body = document.body;
  var reduced = window.FK ? FK.reduced : false;
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function pad(n, l) { n = String(Math.max(0, Math.floor(n))); while (n.length < l) n = '0' + n; return n; }
  function css(name) { return getComputedStyle(body).getPropertyValue(name).trim(); }
  function hexRgb(h) { h = h.replace('#', ''); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }
  function inView(e, m) { var r = e.getBoundingClientRect(); m = m || 0; return r.bottom > m && r.top < innerHeight - m; }

  // ── Partida guardada ─────────────────────────────────────────────────
  var save = {};
  try { save = JSON.parse(localStorage.getItem('fk_gaming') || '{}'); } catch (e) {}
  save.ach = save.ach || []; save.hi = save.hi || 1993; save.runHi = save.runHi || 0; save.credits = save.credits || 0;
  function persist() { try { localStorage.setItem('fk_gaming', JSON.stringify(save)); } catch (e) {} }

  // ── Sonido chiptune (sintetizado, 0 KB) ──────────────────────────────
  function ac() { var c = window.FK && FK.sound ? FK.sound.ctx() : null; return c && c.state === 'running' ? c : null; }
  function tone(type, f0, f1, vol, dur, at) {
    var c = ac(); if (!c) return; var t = c.currentTime + (at || 0);
    var o = c.createOscillator(), g = c.createGain(); o.type = type;
    o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + .02);
  }
  var nbuf = null;
  function noise(dur, vol, freq, at) {
    var c = ac(); if (!c) return; var t = c.currentTime + (at || 0);
    if (!nbuf) { nbuf = c.createBuffer(1, c.sampleRate * .5, c.sampleRate); var d = nbuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = nbuf; f.type = 'lowpass'; f.frequency.value = freq || 4000;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(c.destination); s.start(t); s.stop(t + dur + .02);
  }
  function notes(seq, type, vol, step) { seq.forEach(function (f, i) { if (f) tone(type || 'square', f, f, vol || .05, (step || .09) * .95, i * (step || .09)); }); }
  var SFX = {
    blip: function () { tone('square', 880, 880, .04, .05); },
    move: function () { tone('square', 660, 660, .03, .03); },
    jump: function () { tone('square', 300, 720, .05, .12); },
    coin: function () { tone('square', 988, 988, .05, .07); tone('square', 1319, 1319, .05, .25, .07); },
    hit: function () { noise(.25, .12, 1800); tone('square', 220, 55, .06, .35); },
    start: function () { notes([523, 659, 784, 1047, 0, 784, 1047], 'square', .05, .08); },
    clear: function () { notes([392, 523, 659, 784, 659, 784, 1047], 'square', .045, .07); },
    over: function () { notes([392, 330, 262, 196], 'triangle', .08, .18); },
    trophy: function () { notes([784, 988, 1175, 1568], 'square', .04, .06); },
    stat: function () { noise(.3, .08, 6000); },
    vcr: function () { noise(.08, .1, 600); tone('sine', 120, 60, .12, .15, .05); noise(.4, .03, 2500, .2); },
    key: function () { noise(.02, .05, 3000); }
  };
  function sfx(n) { try { SFX[n](); } catch (e) {} }

  // ── Marcador ─────────────────────────────────────────────────────────
  var score = 0, scoreEl = $('score'), hiEl = $('hi'), creditsEl = $('credits'), worldEl = $('world');
  function paintScore() {
    scoreEl.textContent = pad(score, 6); hiEl.textContent = pad(Math.max(save.hi, score), 6);
    scoreEl.classList.remove('roll'); void scoreEl.offsetWidth; scoreEl.classList.add('roll');
  }
  function addPoints(n, x, y) {
    score += n; if (score > save.hi) { save.hi = score; persist(); }
    paintScore();
    if (x != null) {
      var p = el('span', 'pt', '+' + n); p.style.left = Math.round(x) + 'px'; p.style.top = Math.round(y) + 'px';
      $('pts').appendChild(p); setTimeout(function () { p.remove(); }, 1000);
    }
  }
  function paintCredits() { creditsEl.textContent = pad(save.credits, 2); }
  paintScore(); paintCredits();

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
  (function note() {
    var h = new Date().getHours(), t = $('karl-text');
    if (h >= 0 && h < 6) t.textContent = 'Son las ' + h + ' de la madrugada. Una partida más y a dormir. (Mentira.)';
    else if (save.runHi > 0) t.textContent = 'Tu récord en Kinder Run es de ' + save.runHi + '. Kinder dice que puedes más. Kinder no dice nada, es un perro.';
  })();

  // ── Fotos pixeladas (img.px → canvas con tramado; data-pal="gb" = 4 verdes) ──
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pixelize(img) {
    if (img.dataset.done) return; img.dataset.done = 1;
    var go = function () {
      var w = +img.dataset.pw || 96, h = Math.max(1, Math.round(w * img.naturalHeight / img.naturalWidth));
      var c = document.createElement('canvas'); c.width = w; c.height = h; c.className = 'pxc';
      var x = c.getContext('2d'); x.drawImage(img, 0, 0, w, h);
      var d = x.getImageData(0, 0, w, h), p = d.data, gb = img.dataset.pal === 'gb';
      var pal = gb ? ['--gb-3', '--gb-2', '--gb-1', '--gb-0'].map(function (v) { return hexRgb(css(v)); }) : null;
      var lv = 6, step = 255 / (lv - 1);
      for (var i = 0; i < p.length; i += 4) {
        var px = (i / 4) % w, py = ((i / 4) / w) | 0, b = BAYER[(py % 4) * 4 + px % 4] / 16 - .5;
        if (gb) {
          var l = (p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11) / 255, k = Math.max(0, Math.min(3, Math.round(l * 3 + b * .9)));
          p[i] = pal[k][0]; p[i + 1] = pal[k][1]; p[i + 2] = pal[k][2];
        } else for (var j = 0; j < 3; j++) p[i + j] = Math.max(0, Math.min(255, Math.round((p[i + j] + b * step * .55) / step) * step));
      }
      x.putImageData(d, 0, 0);
      if (img.alt) { c.setAttribute('role', 'img'); c.setAttribute('aria-label', img.alt); } else c.setAttribute('aria-hidden', 'true');
      img.parentNode.insertBefore(c, img); img.hidden = true;
    };
    if (img.complete && img.naturalWidth) go(); else img.addEventListener('load', go);
  }
  var pxImgs = Array.prototype.slice.call(document.querySelectorAll('img.px'));
  if ('IntersectionObserver' in window) {
    var pio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { pio.unobserve(e.target); e.target.loading = 'eager'; pixelize(e.target); } }); }, { rootMargin: '400px 0px' });
    pxImgs.forEach(function (i) { pio.observe(i); });
  } else pxImgs.forEach(pixelize);

  // ── La tele: escala entera ───────────────────────────────────────────
  var screenEl = $('screen'), tvCol = document.querySelector('.tv-col');
  function fitTv() {
    var avail = tvCol.clientWidth - 72, s = Math.min(5, Math.floor(avail / 192));
    var byH = Math.floor((innerHeight - 220) / 144); if (byH >= 2) s = Math.min(s, byH);
    if (s >= 2) { body.classList.remove('tv-fluid'); body.style.setProperty('--tvs', s); body.style.setProperty('--tf', (s * 192 / 256) + 'px'); }
    else {   // móvil: la pantalla ocupa el ancho (la escala deja de ser entera)
      body.classList.add('tv-fluid'); var w = screenEl.clientWidth || avail;
      body.style.setProperty('--tvs', (w / 192).toFixed(3)); body.style.setProperty('--tf', (w / 256).toFixed(3) + 'px');
    }
  }
  fitTv(); addEventListener('resize', function () { fitTv(); fitMap(); fitSide(); });

  // ════════════════════════════════════════════════════════════════════
  //  KINDER RUN (canal 1)
  // ════════════════════════════════════════════════════════════════════
  var cv = $('game'), g = cv.getContext('2d'), W = 192, H = 144, GROUND = 122;
  var PAL = {
    day: { sky: '#9ec7d8', sky2: '#b5d4e1', cloud: '#fff8e6', hill: '#3e6b50', hill2: '#2d4d3a', ground: '#8a5a3b', top: '#3e6b50', dot: '#634129', dog: '#2b211c', rim: null, eye: '#fff8e6', collar: '#c8412f', coin: '#f2c14e', coinLo: '#745d25', die: '#fff8e6', ink: '#2b211c', d20: '#c8412f', d20hi: '#d98c3a', sun: '#f2c14e', moth: '#c9bfab', cart: '#5a5550', label: '#f2c14e' },
    night: { sky: '#14121a', sky2: '#1c1a24', cloud: '#2a2430', hill: '#2e3a4a', hill2: '#212a36', ground: '#5a4a3a', top: '#34507a', dot: '#41352a', dog: '#0b0a10', rim: '#6fc3c9', eye: '#eadfc8', collar: '#b23a2b', coin: '#c9a13c', coinLo: '#745d25', die: '#eadfc8', ink: '#14121a', d20: '#b23a2b', d20hi: '#f0a04b', sun: '#eadfc8', moth: '#a8a090', cart: '#5a4a3a', label: '#c9a13c' }
  };
  // Sprites en texto: cada letra es un color de la paleta (. = transparente)
  var DOG = ['...........kk...', '..........kkk...', '..........kkkkk.', 'k.........kkekkk', '.k........kkkkk.', '..k......rrkk...', '...kkkkkkkkkk...', '..kkkkkkkkkkk...', '..kkkkkkkkkk....'];
  var LEGS = { a: ['..k.k.....k.k...', '.k...k...k...k..'], b: ['...kk......kk...', '...kk......kk...'], j: ['..kk.......kk...', '................'], x: ['..kkkkkkkkkk....', '................'] };
  var SPR = {
    d6: { w: 8, h: 8, rows: ['iiiiiiii', 'iwwwwwwi', 'iwiwwwwi', 'iwwwwwwi', 'iwwwiwwi', 'iwwwwiwi', 'iwwwwwwi', 'iiiiiiii'] },
    d20: { w: 11, h: 10, rows: ['....iii....', '..iirrrii..', '.irrrhrrri.', 'irrrhhhrrri', 'irrhrrrhrri', 'irhhhhhhhri', 'irrrhrhrrri', '.irrrhrrri.', '..iirrrii..', '....iii....'] },
    cart: { w: 10, h: 11, rows: ['.gggggggg.', 'gggggggggg', 'gllllllllg', 'glikiikilg', 'gllllllllg', 'gliiilllig', 'gllllllllg', 'gggggggggg', 'gggggggggg', 'gg.gg.gg.g', 'gg.gg.gg.g'] },
    moth: { w: 9, h: 5, rows: ['m.......m', 'mm.....mm', 'mmmikimmm', '.mmmkmmm.', '..mm.mm..'] },
    moth2: { w: 9, h: 5, rows: ['.........', 'mm.....mm', 'mmmikimmm', 'mmmmkmmmm', 'm.m...m.m'] },
    coin: { w: 6, h: 6, rows: ['.cccc.', 'ccwccc', 'cwcccd', 'ccccdd', 'cccddd', '.dddd.'] }
  };
  function colorOf(ch, P) { return { k: P.dog, e: P.eye, r: P.collar, i: P.ink, w: P.die, h: P.d20hi, g: P.cart, l: P.label, m: P.moth, c: P.coin, d: P.coinLo }[ch] || (ch === 'r' ? P.d20 : null); }
  function drawRows(rows, x, y, P, flip, remap) {
    for (var j = 0; j < rows.length; j++) for (var i = 0; i < rows[j].length; i++) {
      var ch = rows[j][flip ? rows[j].length - 1 - i : i]; if (ch === '.') continue;
      g.fillStyle = (remap && remap[ch]) || colorOf(ch, P); g.fillRect(x + i, y + j, 1, 1);
    }
  }
  function drawDog(x, y, frame, P, flip, ctx) {
    var rows = DOG.concat(LEGS[frame]);
    if (P.rim) {   // de noche, la tele ilumina el borde de Kinder
      g.fillStyle = P.rim;
      for (var j = 0; j < rows.length; j++) for (var i = 0; i < 16; i++) {
        if (rows[j][flip ? 15 - i : i] === '.') continue;
        var nb = [[1, 0], [-1, 0], [0, -1]];
        for (var n = 0; n < nb.length; n++) { var ii = i + nb[n][0], jj = j + nb[n][1], r = rows[jj], c = r ? r[flip ? 15 - ii : ii] : undefined; if (c === undefined || c === '.') { g.fillRect(x + ii, y + jj, 1, 1); } }
      }
    }
    drawRows(rows, x, y, P, flip);
  }

  var game = { state: 'title', t: 0, speed: 1.6, dist: 0, pts: 0, coins: 0, y: GROUND - 11, vy: 0, obs: [], items: [], next: 120, over: 0, ai: true, hillOff: 0, cloudOff: 0, groundOff: 0, cont: 0 };
  var STARS = []; for (var s = 0; s < 32; s++) STARS.push([(s * 73) % W, (s * 37) % 68 + 4, s % 3]);
  function reset(ai) {
    game.t = 0; game.speed = 1.6; game.dist = 0; game.pts = 0; game.coins = 0; game.y = GROUND - 11; game.vy = 0;
    game.obs = []; game.items = []; game.next = 140; game.ai = ai;
  }
  function onGround() { return game.y >= GROUND - 11; }
  function jump() { if (onGround()) { game.vy = -5.6; sfx('jump'); } }
  function spawn() {
    var r = Math.random(), type = r < .4 ? 'd6' : r < .72 ? 'd20' : r < .88 ? 'cart' : 'moth';
    if (type === 'moth' && game.pts < 150) type = 'd6';
    var s = SPR[type], o = { type: type, x: W + 4, w: s.w, h: s.h, y: type === 'moth' ? GROUND - 30 : GROUND - s.h };
    game.obs.push(o);
    if (Math.random() < .45) game.items.push({ x: W + 40 + Math.random() * 40, y: GROUND - 26 - Math.floor(Math.random() * 18), got: false });
    game.next = 90 + Math.random() * 110 + game.speed * 14;
  }
  function hit(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }
  function step() {
    game.t++;
    var sp = game.state === 'over' ? 0 : game.speed;
    game.cloudOff += sp * .15; game.hillOff += sp * .45; game.groundOff += sp;
    if (game.state === 'over') { return; }
    game.speed = Math.min(4.2, game.speed + .0009);
    game.dist += sp; game.next -= sp; if (game.next <= 0) spawn();
    game.vy += .35; game.y = Math.min(GROUND - 11, game.y + game.vy); if (onGround()) game.vy = 0;
    var dogBox = { x: 43, y: game.y + 2, w: 11, h: 9 };
    // IA de la demo: salta cuando hay algo delante en el suelo
    if (game.ai) {
      var near = game.obs.filter(function (o) { return o.x > 30 && o.x < 40 + game.speed * 16 + 10; });
      if (near.some(function (o) { return o.type !== 'moth'; }) && !near.some(function (o) { return o.type === 'moth' && o.x < 70; })) jump();
    }
    game.obs.forEach(function (o) { o.x -= sp; });
    game.obs = game.obs.filter(function (o) { return o.x > -16; });
    game.items.forEach(function (c) {
      c.x -= sp;
      if (!c.got && hit(dogBox, { x: c.x, y: c.y, w: 6, h: 6 })) {
        c.got = true; game.coins++; game.pts += 50;
        if (!game.ai) { sfx('coin'); }
      }
    });
    game.items = game.items.filter(function (c) { return c.x > -8 && !c.got; });
    if (game.t % 6 === 0) game.pts++;
    for (var i = 0; i < game.obs.length; i++) {
      var o = game.obs[i];
      if (hit(dogBox, { x: o.x + 1, y: o.y + 1, w: o.w - 2, h: o.h - 2 })) {
        if (game.ai) { reset(true); return; }
        gameOver(); return;
      }
    }
  }
  function render() {
    var P = PAL[window.FK ? FK.time() : 'day'] || PAL.day, night = P === PAL.night;
    g.fillStyle = P.sky; g.fillRect(0, 0, W, H);
    g.fillStyle = P.sky2; [[76, 2], [84, 3], [90, 6], [97, 30]].forEach(function (b) { g.fillRect(0, b[0], W, b[1]); });   // bandas del horizonte
    if (night) { STARS.forEach(function (s) { var x = ((s[0] - game.cloudOff * .3) % W + W) % W; g.fillStyle = P.sun; if ((game.t + s[0]) % 90 > (s[2] ? 6 : 0)) g.fillRect(Math.floor(x), s[1], 1, 1); }); }
    // sol / luna
    g.fillStyle = P.sun; g.fillRect(150, 16, 14, 14); g.fillRect(148, 18, 18, 10); g.fillRect(152, 14, 10, 18);
    if (night) { g.fillStyle = P.sky; g.fillRect(156, 14, 10, 12); g.fillRect(154, 18, 2, 6); }
    // nubes
    g.fillStyle = P.cloud;
    for (var c = 0; c < 4; c++) { var cx = ((c * 83 + 20 - game.cloudOff) % (W + 60) + W + 60) % (W + 60) - 40, cy = 22 + (c * 17) % 34; g.fillRect(Math.floor(cx), cy, 28, 6); g.fillRect(Math.floor(cx) + 6, cy - 4, 14, 4); }
    // colinas en dos planos
    for (var x = 0; x < W; x += 4) {
      var wx = x + game.hillOff * .5, h1 = 26 + Math.round(10 * Math.sin(wx / 41) + 6 * Math.sin(wx / 17));
      g.fillStyle = P.hill2; g.fillRect(x, GROUND - h1 - 10, 4, h1 + 10);
    }
    for (var x2 = 0; x2 < W; x2 += 4) {
      var wx2 = x2 + game.hillOff, h2 = 14 + Math.round(8 * Math.sin(wx2 / 29) + 4 * Math.sin(wx2 / 11));
      g.fillStyle = P.hill; g.fillRect(x2, GROUND - h2, 4, h2);
    }
    // suelo
    g.fillStyle = P.ground; g.fillRect(0, GROUND, W, H - GROUND);
    g.fillStyle = P.top; g.fillRect(0, GROUND, W, 3);
    g.fillStyle = P.dot; for (var d = 0; d < W + 16; d += 16) { var dx = Math.floor(d - game.groundOff % 16); g.fillRect(dx, GROUND + 8, 4, 2); g.fillRect(dx + 8, GROUND + 16, 4, 2); g.fillRect(dx + 3, GROUND + 22, 2, 2); }
    // monedas, obstáculos y Kinder
    game.items.forEach(function (it) { var s = SPR.coin, sh = (Math.floor(game.t / 6) % 4 === 0); drawRows(sh ? s.rows.map(function (r) { return r.replace(/w/g, 'c'); }) : s.rows, Math.floor(it.x), it.y, P); });
    game.obs.forEach(function (o) {
      var s = o.type === 'moth' ? (Math.floor(game.t / 5) % 2 ? SPR.moth : SPR.moth2) : SPR[o.type];
      drawRows(s.rows, Math.floor(o.x), Math.floor(o.y), P, false, o.type === 'd20' ? { r: P.d20 } : null);
    });
    var frame = game.state === 'over' ? 'x' : !onGround() ? 'j' : (Math.floor(game.t / 6) % 2 ? 'a' : 'b');
    drawDog(40, Math.floor(game.y), frame, P, false);
    if (game.state === 'over') { g.fillStyle = P.eye; g.fillRect(52, Math.floor(game.y) - 6, 2, 2); g.fillRect(55, Math.floor(game.y) - 9, 3, 3); }   // zZz de Kinder
  }

  // Textos encima del juego
  var ui = $('game-ui'), lastUi = '';
  function setUi(html) { if (html !== lastUi) { ui.innerHTML = html; lastUi = html; } }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function paintUi() {
    var top = '<span class="gu-score">Puntos ' + pad(game.ai ? 0 : game.pts, 6) + '</span><span class="gu-hi">Récord ' + pad(save.runHi, 6) + '</span>';
    if (game.state === 'title') setUi(top.replace('Puntos 000000', '') + '<span class="gu-mid"><span class="gu-title">Kinder Run</span><span class="gu-sub">Salta los dados. Esquiva la polilla.</span><span class="gu-blink">Pulsa Start</span><span class="gu-small">' + (save.credits ? 'Créditos ' + pad(save.credits, 2) : 'Free play · Karlete invita') + '</span></span><span class="gu-demo">Demo</span>');
    else if (game.state === 'ready') setUi(top + '<span class="gu-mid"><span class="gu-title">¿Listo?</span></span>');
    else if (game.state === 'play') setUi(top);
    else if (game.state === 'over') setUi(top + '<span class="gu-mid"><span class="gu-title">Game over</span><span class="gu-sub">' + game.pts + ' puntos · ' + game.coins + ' monedas</span><span class="gu-blink">¿Continuar? ' + game.cont + '</span><span class="gu-small">Start para reintentar</span></span>');
  }

  var OVER_LINES = [
    'Kinder no ha muerto: se ha tumbado. Es su especialidad.',
    'Ese dado estaba ahí desde 1993. Lo sabías.',
    'Tranquilo, a mí también me pasa. Sobre todo con el d20.',
    'Insert coin. O no, que es gratis. Pero inserta, que suena bien.',
    'La polilla es de verdad. Vive en mi flexo. No paga alquiler.'
  ];
  var overCount = 0, contT;
  function gameOver() {
    game.state = 'over'; sfx('hit'); setTimeout(function () { sfx('over'); }, 300);
    var fresh = game.pts > save.runHi;
    if (fresh) { save.runHi = game.pts; persist(); }
    var r = cv.getBoundingClientRect();
    addPoints(game.pts, r.left + r.width / 2 - 20, r.top + r.height / 3);
    if (game.pts >= 500) achieve('run500', 'Perro corredor', '500 puntos en Kinder Run. Kinder quiere su premio.');
    say(fresh && save.runHi > 50 ? '¡Récord nuevo: ' + game.pts + '! Lo apunto en la nevera.' : OVER_LINES[overCount++ % OVER_LINES.length]);
    game.cont = 9; clearInterval(contT);
    // ¿Top 10? Iniciales como en la recreativa (js/fk2/hiscore.js); al cerrar la tabla, a la pantalla de título
    if (window.FK && FK.hiscore && FK.hiscore.enter('kinder-run', game.pts, toTitle)) return;
    contT = setInterval(function () {
      if (game.state !== 'over') return clearInterval(contT);
      game.cont--; if (game.cont < 0) { clearInterval(contT); toTitle(); } else { paintUi(); sfx('move'); }
    }, 1000);
  }
  function toTitle() { clearInterval(contT); reset(true); game.state = 'title'; paintUi(); }
  var started = false;
  function start() {
    if (ch !== 1) setCh(1);
    clearInterval(contT);
    if (save.credits > 0) { save.credits--; persist(); paintCredits(); }
    reset(false); game.state = 'ready'; paintUi(); sfx('start');
    if (!started) { started = true; say('¡Ese es mi perro! Bueno, mi perro en 16 píxeles. Espacio, ↑ o toca la pantalla para saltar.'); }
    setTimeout(function () { if (game.state === 'ready') { game.state = 'play'; paintUi(); } }, 900);
    wake();
  }
  function press() {   // botón A, espacio o toque en la pantalla
    if (game.state === 'play') jump();
    else if (game.state === 'title' || game.state === 'over') start();
  }

  // Bucle a 60 pasos por segundo; se para si la tele no se ve, si no está en el canal 1 o con la pestaña oculta
  var acc = 0, last = 0, raf = 0, uiT = 0;
  function loop(ts) {
    raf = 0;
    if (!visible()) return;
    if (!last) last = ts; acc += Math.min(100, ts - last); last = ts;
    var demo = game.state === 'title';
    if (!(demo && reduced)) while (acc >= 1000 / 60) { if (game.state !== 'ready') step(); else game.t++; acc -= 1000 / 60; }
    else acc = 0;
    render();
    if (ts - uiT > 100) { uiT = ts; paintUi(); }
    raf = requestAnimationFrame(loop);
  }
  var tvVisible = true;
  function visible() { return tvVisible && ch === 1 && !document.hidden; }
  function wake() { if (!raf && visible()) { last = 0; raf = requestAnimationFrame(loop); } }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { tvVisible = es[0].isIntersecting; if (!tvVisible && game.state === 'play') { /* pausa natural */ } wake(); }).observe(screenEl);
  document.addEventListener('visibilitychange', function () { document.title = document.hidden ? '⏸ Pausa — Kinder te espera' : TITLE; wake(); });
  var TITLE = document.title;

  cv.addEventListener('pointerdown', function (e) { e.preventDefault(); press(); });
  $('btn-start').addEventListener('click', function () { start(); });
  $('btn-a').addEventListener('click', function () { press(); });
  $('btn-select').addEventListener('click', function () { setCh(ch % 3 + 1); });
  document.addEventListener('keydown', function (e) {
    if (/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName)) return;
    var onTv = inView(screenEl, 60);
    if (ch === 1 && onTv && (e.code === 'Space' || e.key === 'ArrowUp' || e.key === 'w')) {
      if (game.state === 'play') { e.preventDefault(); jump(); }
      else if (e.code === 'Space' && (game.state === 'title' || game.state === 'over') && document.activeElement === document.body) { e.preventDefault(); start(); }
    }
    if (e.key === 'Enter' && onTv && ch === 1 && (game.state === 'title' || game.state === 'over') && document.activeElement === document.body) start();
  });

  // ════════════════════════════════════════════════════════════════════
  //  CANALES · estática · teletexto
  // ════════════════════════════════════════════════════════════════════
  var ch = 1, chBtns = Array.prototype.slice.call(document.querySelectorAll('.tv-ch button')), osd = $('osd'), stc = $('static'), sx = stc.getContext('2d');
  var ttx = $('ttx'), page = 100, osdT;
  function staticBurst(cb) {
    if (reduced) { cb(); return; }
    screenEl.classList.add('switching'); sfx('stat');
    var n = 0, id = setInterval(function () {
      var im = sx.createImageData(96, 72);
      for (var i = 0; i < im.data.length; i += 4) { var v = Math.random() * 255 | 0; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
      sx.putImageData(im, 0, 0);
      if (++n > 4) { clearInterval(id); screenEl.classList.remove('switching'); cb(); }
    }, 60);
  }
  function showOsd(t) { osd.textContent = t; osd.classList.add('show'); clearTimeout(osdT); osdT = setTimeout(function () { osd.classList.remove('show'); }, 1800); }
  function setCh(n, pg) {
    staticBurst(function () {
      ch = n; chBtns.forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.ch === n ? 'true' : 'false'); });
      showOsd('CH 0' + n);
      if (n === 1) { ttx.hidden = true; wake(); }
      else { if (game.state === 'play' || game.state === 'ready' || game.state === 'over') toTitle(); ttx.hidden = false; showPage(pg || (n === 2 ? 100 : 150)); }
    });
  }
  // Hasta que pruebas un canal, los botones se encienden por turnos y una flecha los señala
  if (!save.chTried) body.classList.add('hint-ch');
  chBtns.forEach(function (b) { b.addEventListener('click', function () {
    sfx('blip'); setCh(+b.dataset.ch);
    if (!save.chTried) { save.chTried = 1; persist(); body.classList.remove('hint-ch'); }
  }); });

  var DAYS = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB'], MON = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
  var typed = '';
  function header() {
    var d = new Date(), hh = pad(d.getHours(), 2) + ':' + pad(d.getMinutes(), 2) + ':' + pad(d.getSeconds(), 2);
    var pn = typed ? ('P' + (typed + '___').slice(0, 3)) : 'P' + page;
    return '<p><span class="g">' + pn + '</span> <span class="y">FREAKOTEXT</span> ' + page + ' <span class="c">' + DAYS[d.getDay()] + ' ' + pad(d.getDate(), 2) + ' ' + MON[d.getMonth()] + '</span> <span class="y" id="ttx-clock">' + hh + '</span></p>';
  }
  var FAST = '<div class="fast"><button type="button" class="r" data-go="100">Noticias</button><button type="button" class="g" data-go="150">Historia</button><button type="button" class="y" data-go="1">Kinder Run</button><button type="button" class="c" data-go="map">Mundo</button></div>';
  var histIdx = 0;
  function gamingNews() {
    var A = typeof ARTICLES_INDEX !== 'undefined' ? ARTICLES_INDEX : [];
    function pd(s) { var p = (s || '').split('/'); return p.length === 3 ? new Date(+p[2], +p[1] - 1, +p[0]).getTime() : 0; }
    return A.filter(function (a) { return a.topic === 'gaming'; }).sort(function (a, b) { return pd(b.date) - pd(a.date); }).slice(0, 5);
  }
  function weekHistory() {
    if (typeof GAMING_HISTORY === 'undefined') return [];
    var out = [], t = new Date();
    for (var o = 0; o <= 6; o++) { var d = new Date(t); d.setDate(t.getDate() - o); var k = pad(d.getDate(), 2) + '-' + pad(d.getMonth() + 1, 2); (GAMING_HISTORY[k] || []).forEach(function (ev) { out.push({ k: k, ev: ev, o: o }); }); }
    return out;
  }
  function showPage(p) {
    page = p; typed = '';
    var html = header();
    if (p === 100) {
      html += '<p class="bar dh mosaic">▀▄▀ GAMING ▄▀▄</p><p class="c">Últimas noticias · pulsa para leer</p>';
      gamingNews().forEach(function (a, i) {
        html += '<a class="row" href="articles/' + esc(a.id) + '.html"><span class="y">' + (101 + i) + '</span><span class="t">' + esc(a.title) + '</span></a>';
      });
      html += '<p class="g">Pág. 150: historia · 300: ¿te has enterado?</p>';
    } else if (p === 150) {
      var H = weekHistory();
      html += '<p class="bar dh mosaic">▀▄ ESTA SEMANA ▄▀</p><p class="c">Hoy en la historia del gaming</p>';
      if (!H.length) html += '<p class="wrap hist">Esta semana no hay efemérides registradas. Kinder tampoco recuerda nada.</p>';
      else {
        histIdx = (histIdx + H.length) % H.length; var it = H[histIdx], parts = it.k.split('-');
        html += '<p class="y">' + parts[0] + ' ' + MON[+parts[1] - 1] + ' ' + it.ev.year + ' · hace ' + (new Date().getFullYear() - it.ev.year) + ' años</p>';
        html += '<p class="hist">' + esc(it.ev.emoji + ' ' + it.ev.text) + '</p>';
        if (H.length > 1) html += '<div class="nav"><button type="button" data-hist="-1">◄</button><span class="c">' + (histIdx + 1) + '/' + H.length + '</span><button type="button" data-hist="1">►</button></div>';
      }
    } else if (p === 300) {
      html += quizPage();
    } else if (p === 888) {
      html += '<p class="bar dh">SUBTÍTULOS</p><p class="wrap hist">[Kinder ladra a la tele]<br>[Karlete: «¡Que no es otro perro!»]<br>[Kinder sigue ladrando]</p>';
    } else if (p === 404) {
      html += '<p class="bar dh">PÁGINA 404</p><p class="wrap hist">Muy gracioso. Esto es un teletexto de 1995: aquí no hay errores 404, hay «página no disponible».</p>';
    } else {
      html += '<p class="bar dh">PÁG. ' + p + '</p><p class="wrap hist">Página no disponible. Karlete aún no la ha escrito. Prueba la 100, la 150… o la 888.</p>';
    }
    html += FAST; ttx.innerHTML = html;
  }
  // ── Pág. 300: «¿Te has enterado?» — test de la última tanda del corcho (js/preguntas-data.js) ──
  // Cada pregunta se contesta una vez; cada acierto da 1 crédito para Kinder Run.
  save.quiz = save.quiz || {};
  function quizSet() {
    var Q = (typeof FK_PREGUNTAS !== 'undefined' ? FK_PREGUNTAS : []).filter(function (q) { return q.tipo === 'quiz'; });
    return Q.length ? Q.filter(function (q) { return q.fecha === Q[0].fecha; }) : [];
  }
  function quizPage() {
    var Q = quizSet(), h = '<p class="bar dh mosaic">¿TE HAS ENTERADO?</p>';
    if (!Q.length) return h + '<p class="wrap hist">Esta semana no hay test. Karlete está pintando y no ha preparado preguntas.</p>';
    var right = Q.filter(function (q) { return save.quiz[q.id] === q.ok; }).length, cur = null;
    for (var i = 0; i < Q.length; i++) if (save.quiz[Q[i].id] == null) { cur = i; break; }
    h += '<p class="c">Corcho del ' + Q[0].fecha.slice(0, 5) + ' · aciertos ' + right + '/' + Q.length + '</p>';
    if (cur !== null) {
      var q = Q[cur];
      h += '<p class="wrap hist"><span class="y">' + (301 + cur) + '</span> ' + esc(q.ask) + '</p>';
      q.opts.forEach(function (o, k) { h += '<button type="button" class="qopt" data-quiz="' + esc(q.id) + '" data-opt="' + k + '"><span class="' + ['r', 'g', 'y'][k % 3] + '">' + 'ABC'[k] + '</span> ' + esc(o) + '</button>'; });
      h += '<p class="g">Cada acierto = 1 crédito</p>';
    } else {
      h += '<p class="wrap hist">' + (right === Q.length ? '¡Pleno! Te lo has leído todo. Kinder te mira con respeto.' : right ? 'Has acertado ' + right + ' de ' + Q.length + '. Algo has leído. Algo.' : 'Cero. ¿Seguro que has pasado por el corcho?') + '</p>';
      Q.forEach(function (q) { var ok = save.quiz[q.id] === q.ok;
        h += '<a class="row" href="articles/' + esc(q.art || '') + '.html"><span class="' + (ok ? 'g">✔' : 'r">✘') + '</span><span class="t">' + esc(q.opts[q.ok]) + '</span></a>'; });
    }
    return h;
  }
  function answerQuiz(id, k) {
    var q = quizSet().filter(function (x) { return x.id === id; })[0]; if (!q || save.quiz[id] != null) return;
    save.quiz[id] = k;
    if (k === q.ok) { save.credits = Math.min(99, save.credits + 1); paintCredits(); sfx('coin'); say('¡Correcto! +1 crédito. Se nota que lees el corcho.'); }
    else { sfx('hit'); say('Nope. Era «' + q.opts[q.ok] + '». Está en el corcho, por si quieres repasar.'); }
    persist();
    var Q = quizSet();
    if (Q.every(function (x) { return save.quiz[x.id] != null; }) && Q.every(function (x) { return save.quiz[x.id] === x.ok; })) achieve('enterado', 'Te has enterado', 'Pleno en el test del teletexto. Te has leído la tanda entera.');
    showPage(300);
  }
  ttx.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.quiz) { answerQuiz(b.dataset.quiz, +b.dataset.opt); return; }
    sfx('blip');
    if (b.dataset.hist) { histIdx += +b.dataset.hist; showPage(150); return; }
    var go = b.dataset.go;
    if (go === '1') setCh(1); else if (go === 'map') $('map').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    else showPage(+go);
  });
  setInterval(function () { var c = $('ttx-clock'); if (c && !ttx.hidden) { var d = new Date(); c.textContent = pad(d.getHours(), 2) + ':' + pad(d.getMinutes(), 2) + ':' + pad(d.getSeconds(), 2); } }, 1000);
  // Teclear números de página, como en un teletexto de verdad
  document.addEventListener('keydown', function (e) {
    if (!/^[0-9]$/.test(e.key) || /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName) || !inView(screenEl, 60)) return;
    typed += e.key; sfx('key');
    showOsd('P' + (typed + '___').slice(0, 3));
    if (!ttx.hidden) { var h = ttx.querySelector('p'); if (h) h.outerHTML = header(); }
    if (typed.length === 3) {
      var p = +typed; typed = '';
      achieve('ttx', 'Teletexto', 'Has tecleado una página. Como en 1995.');
      if (ch !== 1) showPage(p); else setCh(2, p);
    }
  });

  // ════════════════════════════════════════════════════════════════════
  //  MAPA DEL MUNDO + fases
  // ════════════════════════════════════════════════════════════════════
  var map = $('map'), mc = $('map-c'), mx = mc.getContext('2d'), MS = 4, MW = 320, MH = 64;
  var nodes = Array.prototype.slice.call(document.querySelectorAll('.map-nodes a'));
  var walker = { x: 0, target: 0, stage: -1, flip: false, t: 0 }, mapRaf = 0;
  function fitMap() {
    var w = map.clientWidth - 8; MS = w >= 1100 ? 4 : w >= 640 ? 3 : 2;
    MW = Math.floor(w / MS); mc.width = MW; mc.height = MH; mc.style.width = MW * MS + 'px'; mc.style.height = MH * MS + 'px';
    walker.x = nodeX(Math.max(0, walker.stage)); walker.target = walker.x; drawMap();
  }
  function nodeX(i) { var n = nodes.length, cols = getComputedStyle(document.querySelector('.map-nodes')).gridTemplateColumns.split(' ').length; if (cols < n) return Math.round((i + .5) * MW / n); var r = nodes[i].getBoundingClientRect(), m = mc.getBoundingClientRect(); return Math.round((r.left + r.width / 2 - m.left) / MS); }
  function drawMap() {
    var P = PAL[window.FK ? FK.time() : 'day'] || PAL.day, ctx = mx;
    ctx.fillStyle = P.hill2; ctx.fillRect(0, 0, MW, MH);
    ctx.fillStyle = P.hill; for (var y = 0; y < MH; y += 2) for (var x = (y / 2) % 2 * 2; x < MW; x += 4) ctx.fillRect(x, y, 1, 1);   // hierba tramada
    // agua arriba, arena abajo
    ctx.fillStyle = P.sky; ctx.fillRect(0, 0, MW, 6); ctx.fillStyle = P.cloud; for (var w2 = (walker.t >> 3) % 8; w2 < MW; w2 += 8) ctx.fillRect(w2, 2, 3, 1);
    // árboles
    for (var t = 7; t < MW; t += 23) { var ty = 12 + (t * 7) % 10; if (Math.abs(ty - 40) < 8) continue; ctx.fillStyle = P.dot; ctx.fillRect(t + 2, ty + 5, 1, 3); ctx.fillStyle = P.top; ctx.fillRect(t, ty, 5, 5); ctx.fillRect(t + 1, ty - 2, 3, 2); }
    for (var t2 = 15; t2 < MW; t2 += 31) { var ty2 = 50 + (t2 * 3) % 8; ctx.fillStyle = P.top; ctx.fillRect(t2, ty2, 4, 4); ctx.fillStyle = P.dot; ctx.fillRect(t2 + 1, ty2 + 4, 1, 2); }
    // camino
    var x0 = nodeX(0), x1 = nodeX(nodes.length - 1);
    ctx.fillStyle = P.ground; ctx.fillRect(x0, 38, x1 - x0, 6);
    ctx.fillStyle = P.cloud; for (var p = x0; p < x1; p += 6) ctx.fillRect(p, 40, 2, 2);
    // nodos
    nodes.forEach(function (n, i) {
      var nx = nodeX(i), done = n.classList.contains('seen');
      ctx.fillStyle = P.ink; ctx.fillRect(nx - 6, 34, 12, 14);
      ctx.fillStyle = i === walker.stage ? P.coin : done ? P.top : P.d20; ctx.fillRect(nx - 5, 35, 10, 12);
      ctx.fillStyle = P.cloud; ctx.fillRect(nx - 1, 39, 2, 4);
      if (i === nodes.length - 1) { ctx.fillStyle = P.d20; ctx.fillRect(nx - 7, 22, 14, 10); ctx.fillStyle = P.ink; ctx.fillRect(nx - 7, 20, 3, 2); ctx.fillRect(nx - 1, 20, 3, 2); ctx.fillRect(nx + 5, 20, 2, 2); ctx.fillRect(nx - 2, 27, 4, 5); }   // el videoclub, un castillo
    });
    // Kinder en el mapa
    var gx = g; g = ctx;
    var moving = Math.abs(walker.target - walker.x) > .5, fr = moving ? (Math.floor(walker.t / 4) % 2 ? 'a' : 'b') : 'b';
    drawDog(Math.round(walker.x) - 8, 24, fr, P, walker.flip);
    g = gx;
  }
  var mapSeen = true;
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { mapSeen = es[0].isIntersecting; }).observe(map);
  function mapLoop() {
    mapRaf = 0; walker.t++;
    var d = walker.target - walker.x, ds = side.target - side.y, moving = false;
    if (Math.abs(d) > .5) { walker.x += Math.sign(d) * Math.min(Math.abs(d), reduced ? 999 : 2); walker.flip = d < 0; moving = true; }
    if (Math.abs(ds) > .5) { side.y += Math.sign(ds) * Math.min(Math.abs(ds), reduced ? 999 : 1); moving = true; }
    if (moving && walker.t % 8 === 0 && (mapSeen || side.on)) sfx('move');   // los pasos solo suenan si ves a Kinder
    drawMap(); if (side.on) drawSide();
    if (moving) mapRaf = requestAnimationFrame(mapLoop);
  }
  function walkTo(i) {
    walker.stage = i; walker.target = nodeX(i); side.target = sideY(i) - 17;
    nodes.forEach(function (n, j) { n.classList.toggle('here', j === i); });
    sideLinks.forEach(function (n, j) { n.classList.toggle('here', j === i); if (j === i) n.setAttribute('aria-current', 'step'); else n.removeAttribute('aria-current'); });
    $('sm-world').textContent = nodes[i].querySelector('.n').textContent;
    if (!mapRaf) mapRaf = requestAnimationFrame(mapLoop);
  }
  nodes.forEach(function (n, i) { n.addEventListener('click', function () { sfx('blip'); walkTo(i); }); });

  // ── Mapa lateral (pantallas anchas): el mapa te acompaña al bajar ──
  var sm = $('sidemap'), sc = $('side-c'), sx2 = sc.getContext('2d'), SW = 36, SH = 168;
  var sideLinks = Array.prototype.slice.call(sm.querySelectorAll('ol a'));
  var side = { y: 0, target: 0, on: false, fits: false, k: 3 };
  function sideY(i) { return 14 + i * 28; }
  function fitSide() {
    var main = document.querySelector('main'), gutter = (innerWidth - main.getBoundingClientRect().width) / 2;
    var opts = [[3, 1], [2, 1], [3, 0], [2, 0]], pick = null;
    for (var o = 0; o < opts.length && !pick; o++) {
      var k = opts[o][0], full = opts[o][1], w = SW * k + (full ? 130 : 0) + 28, h = SH * k + 110;
      if (w + 24 <= gutter && h <= innerHeight - 90) pick = { k: k, full: full, w: w };
    }
    side.fits = !!pick;
    if (pick) {
      side.k = pick.k; sc.style.width = SW * pick.k + 'px'; sc.style.height = SH * pick.k + 'px';
      sm.style.setProperty('--smk', pick.k); sm.classList.toggle('slim', !pick.full);
      sm.style.left = Math.max(8, Math.round((gutter - pick.w) / 2)) + 'px';
    }
    sideCheck();
  }
  function sideCheck() {
    var mr = map.getBoundingClientRect(), end = $('videoclub').getBoundingClientRect();
    var on = side.fits && mr.bottom < 0 && end.bottom > innerHeight * .35;
    if (on === side.on) return;
    side.on = on; sm.classList.toggle('on', on);
    if (on) { side.y = side.target; drawSide(); }
  }
  var sideTick = false;
  addEventListener('scroll', function () { if (!sideTick) { sideTick = true; requestAnimationFrame(function () { sideTick = false; sideCheck(); }); } }, { passive: true });
  function drawSide() {
    var P = PAL[window.FK ? FK.time() : 'day'] || PAL.day, ctx = sx2, cx = 18;
    ctx.fillStyle = P.hill2; ctx.fillRect(0, 0, SW, SH);
    ctx.fillStyle = P.hill; for (var y = 0; y < SH; y += 2) for (var x = (y / 2) % 2 * 2; x < SW; x += 4) ctx.fillRect(x, y, 1, 1);
    for (var t = 6; t < SH; t += 19) { var tx = (t * 7) % 2 ? 1 : 29; ctx.fillStyle = P.dot; ctx.fillRect(tx + 2, t + 5, 1, 3); ctx.fillStyle = P.top; ctx.fillRect(tx, t, 5, 5); ctx.fillRect(tx + 1, t - 2, 3, 2); }
    ctx.fillStyle = P.ground; ctx.fillRect(cx - 3, sideY(0), 6, sideY(5) - sideY(0));
    ctx.fillStyle = P.cloud; for (var p = sideY(0); p < sideY(5); p += 6) ctx.fillRect(cx - 1, p, 2, 2);
    sideLinks.forEach(function (a, i) {
      var ny = sideY(i), done = nodes[i].classList.contains('seen');
      ctx.fillStyle = P.ink; ctx.fillRect(cx - 6, ny - 6, 12, 12);
      ctx.fillStyle = i === walker.stage ? P.coin : done ? P.top : P.d20; ctx.fillRect(cx - 5, ny - 5, 10, 10);
      ctx.fillStyle = P.cloud; ctx.fillRect(cx - 1, ny - 2, 2, 4);
    });
    var gx = g; g = ctx;
    var moving = Math.abs(side.target - side.y) > .5, fr = moving ? (Math.floor(walker.t / 4) % 2 ? 'a' : 'b') : 'b';
    drawDog(cx - 8, Math.round(side.y), fr, P, side.target < side.y);
    g = gx;
  }
  sideLinks.forEach(function (a, i) {
    a.addEventListener('click', function (e) {
      e.preventDefault(); sfx('blip'); walkTo(i);
      var t = document.querySelector(a.getAttribute('href')); t.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
      history.replaceState(null, '', a.getAttribute('href'));
    });
  });
  sm.querySelector('.sm-up').addEventListener('click', function (e) { e.preventDefault(); sfx('blip'); map.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' }); });

  fitMap(); walkTo(0); side.y = side.target; fitSide();
  if (window.FK) FK.onTime(function () { drawMap(); if (side.on) drawSide(); });

  // Fases: al entrar en una, «READY!», puntos y Kinder camina hasta ella
  var stages = Array.prototype.slice.call(document.querySelectorAll('[data-world]')), seen = {};
  if ('IntersectionObserver' in window) {
    var sio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var i = stages.indexOf(e.target), w = e.target.dataset.world;
        worldEl.textContent = w; walkTo(i);
        if (seen[i]) return; seen[i] = 1; nodes[i].classList.add('seen');
        var head = e.target.querySelector('.stage-head'), r = head.getBoundingClientRect();
        var rd = el('span', 'ready', i === stages.length - 1 ? '¡Fase extra!' : '¡Ready!'); rd.setAttribute('aria-hidden', 'true'); head.appendChild(rd); setTimeout(function () { rd.remove(); }, 1700);
        addPoints(1000, r.left + 120, r.top + 10); sfx('clear');
        if (Object.keys(seen).length === stages.length) {
          achieve('world', 'Mundo 1 completado', 'Has recorrido todas mis consolas.');
          setTimeout(function () { say('Has recorrido todas mis consolas. Ahora ya sabes por qué no tengo ahorros.'); }, 1200);
        }
      });
    }, { threshold: 0, rootMargin: '-45% 0px -45% 0px' });
    stages.forEach(function (s) { sio.observe(s); });
  }

  // ── 1-3 SNES: menú de objetos ────────────────────────────────────────
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.snes-list [role="tab"]'));
  function selTab(t, focus) {
    tabs.forEach(function (b) { var on = b === t; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; $(b.getAttribute('aria-controls')).hidden = !on; });
    if (focus) t.focus(); sfx('move');
  }
  tabs.forEach(function (t, i) {
    t.tabIndex = i ? -1 : 0;
    t.addEventListener('click', function () { selTab(t); });
    t.addEventListener('keydown', function (e) {
      var k = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0; if (!k) return;
      e.preventDefault(); selTab(tabs[(i + k + tabs.length) % tabs.length], true);
    });
  });

  // ── 1-4 PlayStation: tarjeta de memoria ──────────────────────────────
  var blocks = Array.prototype.slice.call(document.querySelectorAll('#mc-grid [role="option"]')), viewed = {};
  function selBlock(b, focus) {
    blocks.forEach(function (x) { var on = x === b; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; });
    $('mc-name').textContent = b.dataset.name;
    var desc = $('mc-desc'); desc.innerHTML = '';
    if (b.dataset.chapa) {
      desc.appendChild(document.createTextNode('Uno de los 14 juegos de PlayStation que repaso en mi Freakochapa, con su puntuación en Freakcoins. '));
      var a = el('a', null, 'Cargar partida ►'); a.href = 'articles/freakochapa-ps1-biblioteca-historia-2026.html'; desc.appendChild(a);
      $('mc-tags').textContent = 'Bloque 1 · Freakochapa PS1';
    } else { desc.textContent = b.dataset.desc; $('mc-tags').textContent = b.dataset.tags || ''; }
    if (focus) b.focus(); sfx('move');
    if (!viewed[b.dataset.name]) { viewed[b.dataset.name] = 1; var r = b.getBoundingClientRect(); addPoints(50, r.left, r.top); }
    if (Object.keys(viewed).length === blocks.length) achieve('memcard', 'Tarjeta llena', 'Has mirado los 15 bloques. Ni una partida borrada.');
  }
  blocks.forEach(function (b, i) {
    b.tabIndex = i ? -1 : 0;
    b.addEventListener('click', function () { selBlock(b); });
    b.addEventListener('keydown', function (e) {
      var k = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 5, ArrowUp: -5 }[e.key]; if (!k) return;
      e.preventDefault(); var j = i + k; if (j >= 0 && j < blocks.length) selBlock(blocks[j], true);
    });
  });
  viewed[blocks[0].dataset.name] = 1;

  // ── 1-5 PC: el MS-DOS escribe solo al llegar ─────────────────────────
  var dos = $('dos');
  if (!reduced && 'IntersectionObserver' in window) {
    var lines = Array.prototype.slice.call(dos.querySelectorAll('.ln, .dir > div, .dos-photo'));
    dos.classList.add('typing');
    var dio = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return; dio.disconnect();
      var i = 0, id = setInterval(function () {
        if (i >= lines.length) { clearInterval(id); dos.classList.remove('typing'); return; }
        lines[i++].classList.add('on'); sfx('key');
      }, 110);
    }, { threshold: .15 });
    dio.observe(dos);
  }

  // ── Videoclub: vídeos con fachada y últimos vídeos ───────────────────
  Array.prototype.forEach.call(document.querySelectorAll('button.yt[data-yt]'), function (b) {
    b.addEventListener('click', function () {
      var f = document.createElement('iframe'); f.className = 'yt-frame';
      f.src = 'https://www.youtube-nocookie.com/embed/' + b.dataset.yt + '?autoplay=1&rel=0';
      f.title = b.getAttribute('aria-label') || 'Vídeo'; f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture'; f.allowFullscreen = true;
      b.replaceWith(f); sfx('vcr');
      var r = f.getBoundingClientRect(); addPoints(200, r.left + 20, r.top + 20);
      achieve('vhs', 'Rebobinado', 'Has metido una cinta en el vídeo. Sé amable, rebobina.');
    });
  });
  var shorts = $('shorts');
  if (shorts && window.SANPRIETO_VIDEOS) SANPRIETO_VIDEOS.forEach(function (v) {
    var li = el('li'), a = el('a'); a.href = 'https://www.youtube.com/watch?v=' + v.id; a.target = '_blank'; a.rel = 'noopener noreferrer';
    var cvw = el('span', 'cv'), im = el('img', 'px'); im.src = 'assets/img/youtube/' + v.id + '.jpg'; im.alt = v.title; im.loading = 'lazy'; im.dataset.pw = 160;
    cvw.appendChild(im); cvw.appendChild(el('span', 'vhs-play', v.type === 'short' ? '▶ Short' : '▶ Vídeo'));
    a.appendChild(cvw); a.appendChild(el('span', 't', v.title)); li.appendChild(a); shorts.appendChild(li);
    if (pio) pio.observe(im); else pixelize(im);
  });

  // ── Moneda ───────────────────────────────────────────────────────────
  var COIN_LINES = ['Clinc. Gracias. Va a la hucha de Fallen Valkyrie.', 'Otra moneda. ¿Sabes que esto es gratis?', 'Vale, ya tienes {n} créditos. Me estás haciendo rico en dinero imaginario.', 'El recreativo de mi barrio habría cerrado contigo dentro.', 'Para. Bueno, no pares. Suena muy bien.'];
  var coinN = 0;
  $('coin').addEventListener('click', function () {
    save.credits = Math.min(99, save.credits + 1); persist(); paintCredits(); sfx('coin');
    var b = $('coin'); b.classList.remove('clink'); void b.offsetWidth; b.classList.add('clink');
    achieve('coin', 'Moneda insertada', 'Ha caído en la ranura. No se devuelve.');
    say(COIN_LINES[Math.min(coinN++, COIN_LINES.length - 1)].replace('{n}', save.credits));
    paintUi();
  });

  // ── Konami ───────────────────────────────────────────────────────────
  var KON = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'], kp = 0;
  document.addEventListener('keydown', function (e) {
    var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    kp = k === KON[kp] ? kp + 1 : (k === KON[0] ? 1 : 0);
    if (kp === KON.length) { kp = 0; achieve('konami', 'Código Konami', '+30 vidas. No sirven para nada, pero molan.'); say('↑↑↓↓←→←→BA. Respeto. Te has ganado 30 vidas y mi admiración.'); addPoints(3000, innerWidth / 2, 80); }
  });

  // ── Inactividad: la tele vuelve a la demo ────────────────────────────
  var idleT, idleSaid = false;
  function idle() { clearTimeout(idleT); idleT = setTimeout(function () { if (!idleSaid && inView(screenEl)) { idleSaid = true; say('¿Sigues ahí? Kinder lleva un rato corriendo solo. Pulsa Start, que se cansa.'); } }, 60000); }
  ['pointerdown', 'keydown', 'scroll'].forEach(function (ev) { addEventListener(ev, idle, { passive: true }); }); idle();

  // ── Botones del marcador: sonido y flexo ─────────────────────────────
  var sndBtn = $('snd');
  function paintSnd() { var on = window.FK && FK.sound && FK.sound.on(); sndBtn.textContent = on ? '🔊 Sí' : '🔈 No'; sndBtn.setAttribute('aria-pressed', on ? 'true' : 'false'); sndBtn.title = on ? 'Sonido encendido (chiptune)' : 'Sonido apagado'; }
  if (window.FK && FK.sound) sndBtn.addEventListener('click', function () { FK.sound.set(!FK.sound.on()); paintSnd(); setTimeout(function () { sfx('coin'); }, 60); });
  else sndBtn.hidden = true;
  paintSnd();
  var lamp = $('lamp');
  function paintLamp() { var d = window.FK ? FK.time() === 'day' : true; lamp.textContent = d ? '☀' : '☾'; lamp.setAttribute('aria-label', d ? 'Es de día: apagar la luz' : 'Es de noche: encender la luz'); }
  if (window.FK) { lamp.addEventListener('click', function () { FK.toggleTime(); sfx('blip'); }); FK.onTime(paintLamp); }
  paintLamp();

  // ── Encender la tele ─────────────────────────────────────────────────
  chBtns[0].setAttribute('aria-pressed', 'true');
  reset(true); paintUi(); render();
  if (!reduced) { body.classList.add('tv-on'); setTimeout(function () { body.classList.remove('tv-on'); body.classList.add('tv-ready'); }, 900); }
  else body.classList.add('tv-ready');
  wake();
})();
