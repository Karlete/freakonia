/* Freakonia 2.0 · GoT = «la estantería» (got.html)
   · Marcador: días sin The Winds of Winter (en vivo desde el 12/07/2011), bajas de la lista y cuervos enviados a GRRM.
   · Los lomos se sacan (y te llevan a su libro). El hueco de TWoW suelta polvo cada vez que miras si ha salido.
   · Cuervos a GRRM con excusas. Estandartes que se juran. Tres huevos de dragón. R + L = ?
   · La lista de bajas se tacha sola por temporada (Jon se tacha y se destacha). Nieva más cuanto más bajas… hasta la T8.
   · El mapa de Poniente (pixel, zoom, viajes) y la ruta del caballero en el borde izquierdo.
   · La escalera del caos de Meñique. Dracarys (y Konami) = dragones.
   Guardado en localStorage 'fk_got'. Sonido: FK.sound (apagado por defecto). */
(function () {
  'use strict';
  function TT(t) { return t && window.FK && FK.t ? FK.t(t) : t; }
  document.documentElement.classList.add('js');
  var $ = function (id) { return document.getElementById(id); };
  var reduced = window.FK ? FK.reduced : false, IO = 'IntersectionObserver' in window;
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  var save = {};
  try { save = JSON.parse(localStorage.getItem('fk_got') || '{}'); } catch (e) {}
  save.ach = save.ach || []; save.ravens = save.ravens || 0; save.checks = save.checks || 0;
  function persist() { try { localStorage.setItem('fk_got', JSON.stringify(save)); } catch (e) {} }

  // ── Sonido ───────────────────────────────────────────────────────────
  var GAIN = 1.9;   // esta página suena un poco más alta que el resto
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
    book: function () { noise(.08, .06, 1800, 0, 'bandpass'); tone('triangle', 300, 220, .04, .08, .04); },
    dust: function () { noise(.5, .06, 700); },
    caw: function () { tone('sawtooth', 900, 520, .05, .14); tone('sawtooth', 860, 480, .05, .16, .2); },
    bell: function () { tone('sine', 220, 218, .08, 1.2); tone('sine', 440, 438, .03, .8); },
    flag: function () { noise(.2, .05, 2200, 0, 'bandpass'); notes([392, 523], 'square', .04, .1); },
    tap: function () { tone('square', 1200, 900, .04, .04); },
    crack: function () { noise(.12, .09, 5000, 0, 'highpass'); },
    hatch: function () { noise(.2, .08, 4000, 0, 'highpass'); notes([660, 880, 1320], 'square', .05, .08); },
    roar: function () { tone('sawtooth', 200, 70, .08, .9); noise(1, .08, 900); },
    climb: function () { notes([523, 659], 'square', .04, .06); },
    fall: function () { tone('square', 600, 80, .06, .6); noise(.4, .08, 600, .3); },
    reveal: function () { notes([392, 494, 587, 784], 'triangle', .05, .12); },
    theme: function () {
      var c = ac(); if (!c) return;
      var B = .2, MEL = [[62, 2], [69, 1], [70, 1], [69, 1], [67, 1], [65, 2], [64, 1], [62, 1], [57, 2], [0, 1], [58, 1], [60, 1], [62, 1], [65, 2], [64, 1], [60, 1], [62, 4]];
      var BASS = [38, 38, 34, 34, 36, 36, 38, 38], f = function (m) { return 440 * Math.pow(2, (m - 69) / 12); }, t = 0;
      MEL.forEach(function (n) { if (n[0]) { tone('square', f(n[0]), f(n[0]), .05, n[1] * B * .9, t); tone('triangle', f(n[0] + 12), f(n[0] + 12), .02, n[1] * B * .5, t); } t += n[1] * B; });
      BASS.forEach(function (m, i) { tone('sawtooth', f(m), f(m), .035, B * 2.6, i * B * 3); noise(.08, .08, 180, i * B * 3); if (i % 2) noise(.05, .05, 1200, i * B * 3 + B * 1.5); });
    },
    trophy: function () { notes([784, 988, 1175, 1568], 'square', .04, .06); }
  };
  function sfx(n) { try { SFX[n](); } catch (e) {} }

  // ── Karlete y los logros ─────────────────────────────────────────────
  var sayEl = $('say'), sayT;
  function say(t) { t = TT(t); $('say-text').textContent = t; sayEl.hidden = false; clearTimeout(sayT); sayT = setTimeout(function () { sayEl.hidden = true; }, 4000 + t.length * 35); }
  sayEl.addEventListener('click', function () { sayEl.hidden = true; });
  var toast = $('toast'), toastT;
  function achieve(k, title, text) {
    if (save.ach.indexOf(k) >= 0) return; save.ach.push(k); persist();
    toast.innerHTML = ''; toast.appendChild(el('b', null, '🏆 Logro: ' + title)); toast.appendChild(document.createTextNode(text));
    toast.hidden = false; sfx('trophy'); clearTimeout(toastT); toastT = setTimeout(function () { toast.hidden = true; }, 4500);
  }

  // ── Días sin TWoW (A Dance with Dragons: 12 de julio de 2011) ────────
  var ADWD = Date.UTC(2011, 6, 12), days = Math.floor((Date.now() - ADWD) / 864e5), years = Math.floor(days / 365.25);
  var fmt = function (n) { return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
  $('twow-days').textContent = fmt(days) + ' días'; $('twow-days2').textContent = fmt(days);
  var ty = $('twow-years'); if (ty) ty.textContent = years;
  $('ravens').textContent = save.ravens;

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
  //  LA ESTANTERÍA: lomos y el hueco de TWoW
  // ════════════════════════════════════════════════════════════════════
  var shMsg = $('sh-msg');
  var BOOK_SAY = [
    'A Game of Thrones. Ned, no vayas al sur. Bueno, ve: si no, no hay libro.',
    'A Clash of Kings. Cinco reyes y ni uno que se peine.',
    'A Storm of Swords. El mejor de todos. No preguntes por la boda. NO preguntes.',
    'A Feast for Crows. Media saga de personajes. La otra media, en el siguiente.',
    'A Dance with Dragons. Lo terminé en 2011 y desde entonces miro el hueco de al lado.'
  ];
  all('.spine').forEach(function (b) {
    b.addEventListener('click', function () {
      var n = +b.dataset.book; all('.spine').forEach(function (s) { s.classList.toggle('out', s === b); }); sfx('book');
      shMsg.textContent = BOOK_SAY[n - 1];
      setTimeout(function () { b.classList.remove('out'); var t = $('libro-' + n); if (t) t.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); }, reduced ? 0 : 350);
    });
  });
  var GAP_SAY = [
    'Todavía no. Pero el polvo ya tiene su propio escudo de armas.',
    'No. Este hueco lleva reservado desde 2011. El alquiler lo pago yo.',
    'Que no. Hay un post-it. Lo ves, ¿no?',
    '¿Otra vez? Ni Hodor sujetó tanto una puerta.',
    'Sigue sin salir. Lo que sí ha salido: dos spinoffs, un videojuego y una pelusa nueva.',
    'Valar morghulis. Y valar esperar.',
    'Cuarta temporada de polvo. Ahora con más polvo.'
  ];
  var gap = $('gap'), fill = $('twow-fill'), pct = $('twow-pct');
  function jiggle() {
    var v = [99, 98, 99, 97, 99, 96, 99][save.checks % 7];
    if (fill) fill.style.width = v + '%'; if (pct) pct.textContent = 'Progreso: ' + v + '% (desde 2015)';
  }
  gap.addEventListener('click', function () {
    save.checks++; persist(); sfx('dust'); jiggle();
    gap.classList.remove('puff'); void gap.offsetWidth; gap.classList.add('puff');
    shMsg.textContent = TT('¿Ha salido ya The Winds of Winter?') + ' ' + TT(GAP_SAY[(save.checks - 1) % GAP_SAY.length]) + ' ' + TT('(Mirado ' + save.checks + (save.checks === 1 ? ' vez)' : ' veces)'));
    if (save.checks === 5) achieve('hope', 'Esperanza de lector', 'Has mirado cinco veces si ha salido TWoW. Bienvenido al club. Llevamos ' + years + ' años.');
  });

  // ════════════════════════════════════════════════════════════════════
  //  SPRITES: dragón (32×14, dos aleteos) y cuervo (12×8)
  // ════════════════════════════════════════════════════════════════════
  var DRAGON = [[
    '.........kk.....................',
    '........krrk....................',
    '.......krrrk....................',
    '......krrrrk....................',
    '.....krrrrk.....................',
    '....kkrrrkk.......kk............',
    '..kkkkkkkkkkkkk..kkkk...........',
    'kkk.kkkkkkkkkkkkkkkykk..........',
    'k.....kkkkkkkkkkkkkkkkkk........',
    '.......kkk...kkk.....kk.........',
    '.......k.....k..................',
    '................................',
    '................................',
    '................................'
  ], [
    '................................',
    '................................',
    '................................',
    '................................',
    '..................kk............',
    '.................kkkk...........',
    '..kkkkkkkkkkkkk..kkykk..........',
    'kkk.kkkkkkkkkkkkkkkkkkkk........',
    'k.....kkkkkkkkkkkkkkkk..........',
    '......krrrrkkkk.................',
    '.....krrrrk..kk.................',
    '....krrrk.......................',
    '....kk..........................',
    '................................'
  ]];
  var RAVEN = [['....kk......', '...kkkk.....', 'kkkkkkkyk...', '.kkkkkkkkkk.', '..kkkk......', '...k.k......'], ['............', '............', 'kkkkkkkyk...', '.kkkkkkkkkk.', '..kkkkk.....', '.kkk.k......']];
  function drawSprite(ctx, rows, pal, fire) {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    rows.forEach(function (r, y) { for (var x = 0; x < r.length; x++) { var c = r[x]; if (c !== '.') { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); } } });
    if (fire) for (var i = 0; i < 8; i++) { ctx.fillStyle = ['#e0602c', '#f2c14e', '#c8412f'][(Math.random() * 3) | 0]; ctx.fillRect(24 + i, 7 + ((Math.random() * 3) | 0) - 1 + (i > 4 ? ((Math.random() * 3) | 0) - 1 : 0), 1, 1); }
  }
  var DPAL = [{ k: '#1e1414', r: '#8f1d17', y: '#f2c14e' }, { k: '#2f4a26', r: '#c9a13c', y: '#f2c14e' }, { k: '#d8c7a0', r: '#c9a13c', y: '#8f1d17' }];
  var sky = $('sky');
  function fly(rows, pal, opts) {
    var c = document.createElement('canvas'); c.width = rows[0][0].length; c.height = rows[0].length;
    var x = c.getContext('2d'), f = 0;
    c.style.top = opts.top + 'px'; c.style.width = opts.w + 'px'; c.style.height = Math.round(opts.w * c.height / c.width) + 'px';
    c.style.animationDuration = opts.dur + 'ms'; c.style.animationDelay = (opts.delay || 0) + 'ms';
    drawSprite(x, rows[0], pal, opts.fire);
    var flap = setInterval(function () { f ^= 1; drawSprite(x, rows[f], pal, opts.fire && f === 0); }, 160);
    sky.appendChild(c);
    setTimeout(function () { clearInterval(flap); c.remove(); }, opts.dur + (opts.delay || 0) + 100);
  }

  // ════════════════════════════════════════════════════════════════════
  //  CUERVOS A GRRM
  // ════════════════════════════════════════════════════════════════════
  var EXCUSES = [
    'Respuesta de Santa Fe: «Está casi terminado». El cuervo trae matasellos de 2015.',
    'El cuervo vuelve sin carta. Dice que lo han tenido entretenido con otra precuela.',
    '«Sigo escribiendo». Adjunta una foto. Es un prólogo. De otro libro.',
    'Te devuelven el cuervo con un sello: «Devolver al remitente. El Muro».',
    'No contesta. El cuervo jura que lo vio escribiendo… en su blog, sobre otra cosa.',
    '«Este año seguro». El cuervo se ríe. Los cuervos no se ríen. Este sí.',
    'Respuesta: «Las ventanas del invierno están… entornadas».',
    'El cuervo ha vuelto con una invitación para el estreno de la temporada que viene. De la serie, claro.',
    'Ha llegado un cuervo de vuelta. Pone «Paciencia». Lleva puesto eso desde 2011.',
    'Ya no vuelve el cuervo. Ha formado familia en Santa Fe. Él sí avanza.'
  ];
  var rvMsg = $('raven-msg'), rvBusy = false;
  $('raven-b').addEventListener('click', function () {
    if (rvBusy) return; rvBusy = true;
    save.ravens++; persist(); $('ravens').textContent = save.ravens; sfx('caw');
    rvMsg.textContent = 'Cuervo nº ' + save.ravens + ' en camino a Santa Fe…';
    if (!reduced) fly(RAVEN, { k: '#14121a', y: '#f2c14e' }, { top: 40 + ((Math.random() * 120) | 0), w: 72, dur: 2600 });
    setTimeout(function () {
      rvBusy = false; sfx('caw');
      rvMsg.textContent = EXCUSES[(save.ravens - 1) % EXCUSES.length];
      if (save.ravens === 1) achieve('raven', 'Cuervo mensajero', 'Primer cuervo enviado a GRRM. Respuesta garantizada: ninguna útil.');
      if (save.ravens === 10) achieve('ravens10', 'Lord Comandante de la paciencia', 'Diez cuervos. Ni la Guardia de la Noche escribe tanto.');
    }, reduced ? 200 : 1800);
  });

  // ════════════════════════════════════════════════════════════════════
  //  ESTANDARTES: jura por una casa
  // ════════════════════════════════════════════════════════════════════
  var HOUSE_SAY = {
    stark: 'Stark. Se acerca el invierno… y lleva quince años acercándose, como el libro.',
    lannister: 'Lannister. Un Lannister siempre paga sus deudas. Yo, la cuota de HBO.',
    targaryen: 'Targaryen. Fuego y sangre. Buena elección… hasta la temporada 8.',
    baratheon: 'Baratheon. Nuestra es la furia. Y el vino. Sobre todo el vino.',
    tyrell: 'Tyrell. Crecer fuerte. Y si no, que se lo digan a Olenna.',
    martell: 'Martell. Nunca doblegado, nunca roto… salvo por la Montaña.',
    tully: 'Tully. Familia, deber, honor. Y fallar las flechas en el funeral.',
    arryn: 'Arryn. Tan alto como el honor. La Puerta de la Luna, más alta todavía.',
    greyjoy: 'Greyjoy. Lo que está muerto no puede morir. Lo que está pintado de negro, tampoco.'
  };
  // ── El escudo del título: dos espadas cruzadas (y el color de tu casa) ──
  function paintCrest(h) {
    var cv = document.getElementById('crest-c'); if (!cv) return; var x = cv.getContext('2d'); x.clearRect(0, 0, 32, 32);
    var cs = getComputedStyle(document.body), fill = h ? cs.getPropertyValue('--h-' + h).trim() : '';
    function px(a, b, c) { x.fillStyle = c; x.fillRect(a, b, 1, 1); }
    function sword(dir) {   // dir 1: empuñadura abajo-izquierda; -1: abajo-derecha
      var X = function (v) { return dir > 0 ? v : 31 - v; };
      for (var i = 0; i < 22; i++) { px(X(7 + i), 24 - i, '#b8bcc4'); px(X(8 + i), 24 - i, '#f4f8fb'); px(X(7 + i), 25 - i, '#5a5550'); }
      for (i = -3; i <= 3; i++) { px(X(6 + i), 23 + i, '#c9a13c'); px(X(7 + i), 23 + i, '#745d25'); }
      for (i = 0; i < 3; i++) { px(X(4 + i), 27 - i, '#6b4528'); px(X(5 + i), 27 - i, '#4a2f1e'); }
      px(X(3), 28, '#c9a13c'); px(X(2), 29, '#c9a13c'); px(X(3), 29, '#745d25');
    }
    sword(1); sword(-1);
    var rows = []; for (var y = 6; y <= 26; y++) { var w = y <= 19 ? 7 : 7 - (y - 19); if (w > 0) rows.push([y, 16 - w, 15 + w]); }
    rows.forEach(function (r) { for (var xx = r[1] - 1; xx <= r[2] + 1; xx++) px(xx, r[0], '#2b211c'); });
    px(9, 5, '#2b211c'); for (var t = 9; t <= 22; t++) px(t, 5, '#2b211c');
    rows.forEach(function (r, k) { for (var xx = r[1]; xx <= r[2]; xx++) { var c = fill || (xx < 16 ? '#3c5a8f' : '#8f1d17'); if (xx === r[1] || xx === r[2] || k === 0) c = '#c9a13c'; px(xx, r[0], c); } });
    if (!fill) { var cr = ['..g..g..g..', '..ggggggg..', '..gyggggg..', '..ggggggg..']; cr.forEach(function (r, y) { for (var xx = 0; xx < r.length; xx++) if (r[xx] !== '.') px(10 + xx, 12 + y, r[xx] === 'y' ? '#f4f8fb' : '#c9a13c'); }); }
    for (y = 8; y <= 17; y++) px(10, y, 'rgba(255,255,255,.25)');
    var bn = h && document.querySelector('.bn[data-h="' + h + '"] .bn-ico'); document.getElementById('crest-ico').textContent = bn ? bn.textContent : '';
  }
  var crestB = document.getElementById('crest');
  crestB.addEventListener('click', function () {
    crestB.classList.remove('clang'); void crestB.offsetWidth; crestB.classList.add('clang'); sfx('crack'); setTimeout(function () { sfx('theme'); }, 200);
    say(save.house ? 'Mi escudo, con los colores de mi casa. Que se entere todo Poniente.' : 'Un escudo sin casa: medio hielo, medio fuego. Jura por una en los estandartes y lo pinto.');
  });
  if (window.FK && FK.onTime) FK.onTime(function () { paintCrest(save.house); });

  var houseB = $('house-b');
  function setHouse(h, quiet) {
    var bn = document.querySelector('.bn[data-h="' + h + '"]'); if (!bn) return;
    all('.bn').forEach(function (b) { var on = b === bn; b.classList.toggle('on', on); b.classList.toggle('sworn', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    all('.swear').forEach(function (s) { var on = s.dataset.h === h; s.setAttribute('aria-pressed', on ? 'true' : 'false'); s.textContent = on ? '🤝 Ya juraste lealtad a esta casa' : s.dataset.t; });
    houseB.textContent = bn.querySelector('.bn-ico').textContent + ' ' + bn.querySelector('.bn-name').textContent;
    paintCrest(h);
    if (quiet) return;
    save.house = h; persist(); sfx('flag'); say(HOUSE_SAY[h]);
    achieve('oath', 'Juramento', 'Has jurado lealtad a una casa. Ya puedes traicionarla en la temporada siguiente.');
  }
  all('.swear').forEach(function (s) { s.dataset.t = s.textContent; s.addEventListener('click', function () { setHouse(s.dataset.h); }); });
  all('.bn').forEach(function (b) { b.addEventListener('click', function () { setHouse(b.dataset.h); showHouse(b.dataset.h, true); }); });
  if (save.house) setHouse(save.house, true); else paintCrest();

  // ── El libro de armas: blasones en pixel art (32×40), folios y el test del maestre ──
  var CHARGE = {
    stark: ['................', '...x.......x....', '...xx.....xx....', '...xxx...xxx....', '...xxxxxxxxx....', '..xxxxxxxxxxx...', '..xxoxxxxxoxx...', '..xxyxxxxxyxx...', '...xxxxxxxxx....', '....xxyyyxx.....', '....xxyoyxx.....', '.....xxyxx......', '......xxx.......', '.......x........'],
    lannister: ['.....x.x.x......', '...xxxxxxxxx....', '..xxxxxxxxxxx...', '.xxxyyyyyyyxxx..', '.xxyyyyyyyyyxx..', '.xxyoyyyyyoyxx..', '.xxyyyyyyyyyxx..', '.xxyyyyoyyyyxx..', '.xxxyyoooyyxxx..', '..xxxyyyyyxxx...', '...xxxxxxxxx....', '.....x.x.x......'],
    targaryen: ['.x.....x.....x..', 'xxo...xxo...xxo.', '.xx....x....xx..', '..xx...x...xx...', '...xx.xxx.xx....', 'x...xxxxxxx...x.', 'xx..xxxxxxx..xx.', 'xxx.xxxxxxx.xxx.', 'xxxxxxxxxxxxxxx.', '.xxxxxxxxxxxxx..', '...xxxxxxxxx....', '....xxx.xxx.....', '....x.....x.....', '.......xx.......', '........xxx.....'],
    baratheon: ['x..x.......x..x.', 'x..x.......x..x.', 'xx.xx.....xx.xx.', '.xxx.......xxx..', '..xxx.....xxx...', '....xx...xx.....', '...xxxxxxxxx....', '..xx.xxxxx.xx...', '.....xoxox......', '.....xxxxx......', '.....xxxxx......', '......xxx.......', '......xox.......', '.......x........'],
    tyrell: ['.....xxxxx......', '...xxyyyyyxx....', '..xyyxxxxxyyx...', '..xyxyyyyyxyx...', '.xyxyyxxxyyxyx..', '.xyxyxyyyxyxyx..', '.xyxyxyyxyyxyx..', '.xyxyyxxyyxyxx..', '..xyxyyyyxyyx...', '..xxyxxxxyyxx...', '...xxyyyyyxx....', '.....xxxxx......', '...oo..o..oo....', '..oooo.o.oooo...', '...oo..o..oo....', '.......o........'],
    martell: ['.......y........', '...x...y...x....', '....x..y..x.....', '.x...xxyxx...x..', '..x.xxxyxxx.x...', '...xxxxyxxxx....', 'xxxxxxxyxxxxxxx.', '...xxxxyxxxx....', '..x.xxxyxxx.x...', '.x...xxyxx...x..', '....x..y..x.....', '...x...y...x....', '.......y........', '......yyy.......', '.......y........'],
    tully: ['................', '..........x.....', '.........xx.....', '....xxxxxxx.....', '..xxxyyyyyxx....', '.xoxyyyyyyyxx..x', 'xxxxyyyyyyyyxxxx', '.xxxyyyyyyyyxxx.', '..xxxyyyyyyxx..x', '....xxxxxxxx....', '......x..x......'],
    arryn: ['.yy.............', 'y...............', 'y.......xx......', '.yy....xoxx.....', '.......xxxy.....', 'x.....xxxxx....x', 'xx...xxxxxxx..xx', 'xxx.xxxxxxxx.xxx', '.xxxxxxxxxxxxxx.', '..xxxxxxxxxxxx..', '....xxxxxxxx....', '......xxxx......', '.....x.xx.x.....', '....x..xx..x....', '.......xx.......'],
    greyjoy: ['.....xxxxx......', '....xxxxxxx.....', '...xxxxxxxxx....', '...xxoxxxoxx....', '...xxxxxxxxx....', '....xxxxxxx.....', '..x.x.x.x.x.x...', '.x..x.x.x.x..x..', '.x.x..x.x..x.x..', 'x..x.x..x.x..x..', '.x.x.x...x.x.x..', '..x...x.x...x...', '.x...x...x...x..']
  };
  // campo, campo 2 (o null), x, y, o — colores heráldicos de cada casa
  var TINCT = {
    stark: ['#d8d6cc', null, '#5a5a62', '#8a8a90', '#1c1a20'], lannister: ['#8f1d17', null, '#c9a13c', '#f2c14e', '#5a1210'],
    targaryen: ['#1c1a20', null, '#b8261c', '#e0604c', '#f2c14e'], baratheon: ['#e0b23c', null, '#1c1a20', '#3a3640', '#e0b23c'],
    tyrell: ['#3e6b50', null, '#c9a13c', '#f2c14e', '#1f3a2a'], martell: ['#d9822b', null, '#b8261c', '#f2c14e', '#5a1210'],
    tully: ['#3c5a8f', '#8f1d17', '#b8bcc4', '#f4f8fb', '#1c1a20'], arryn: ['#6fa0d0', null, '#f4f8fb', '#f4f8fb', '#1c1a20'],
    greyjoy: ['#1c1a20', null, '#c9a13c', '#f2c14e', '#1c1a20']
  };
  function blazon(cv, h) {
    var x = cv.getContext('2d'), T = TINCT[h], C = CHARGE[h]; x.clearRect(0, 0, 32, 40);
    function half(y) { return y <= 26 ? 15 : Math.max(0, 15 - Math.round((y - 26) * 1.15)); }
    for (var y = 0; y < 40; y++) {
      var w = half(y); if (w <= 0) continue;
      for (var xx = 16 - w; xx < 16 + w; xx++) {
        var edge = y < 2 || xx < 18 - w || xx >= 14 + w || half(y + 2) <= 0, c;
        if (edge) c = (y < 1 || xx === 16 - w || xx === 15 + w || half(y + 1) <= 0) ? '#2b211c' : '#c9a13c';
        else if (T[1]) c = y > 20 + Math.round(Math.sin(xx / 2.2) * 1.5) ? T[1] : T[0];
        else c = T[0];
        x.fillStyle = c; x.fillRect(xx, y, 1, 1);
      }
    }
    x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(4, 3, 1, 20);
    var oy = Math.round(20 - C.length / 2) - 1;
    C.forEach(function (r, ry) { for (var i = 0; i < r.length; i++) { var k = r[i]; if (k === '.') continue; x.fillStyle = k === 'x' ? T[2] : k === 'y' ? T[3] : T[4]; x.fillRect(8 + i, oy + ry, 1, 1); } });
  }
  var houses = all('.house'), armC = $('arm-c'), armI = 0, armWords = $('arm-words'), armN = $('arm-n');
  save.folios = save.folios || [];
  function showHouse(h, scroll) {
    var k = houses.findIndex ? houses.findIndex(function (a) { return a.dataset.h === h; }) : -1; if (k < 0) return;
    armI = k; houses.forEach(function (a, i) { a.classList.toggle('on', i === k); });
    all('.bn').forEach(function (b) { b.classList.toggle('view', b.dataset.h === h); });
    blazon(armC, h); armC.setAttribute('aria-label', TT('Blasón de la ' + houses[k].querySelector('h3').textContent.replace(/^\S+\s/, '')));
    if (!reduced) { armC.classList.remove('flip'); void armC.offsetWidth; armC.classList.add('flip'); }
    armWords.textContent = houses[k].querySelector('.hs-facts div:nth-child(3) dd').textContent; armN.textContent = (k + 1) + '/' + houses.length;
    if (save.folios.indexOf(h) < 0) { save.folios.push(h); persist(); if (save.folios.length === houses.length) achieve('armas', 'Heraldo de Poniente', 'Has leído los nueve folios del libro de armas. Ya puedes presentar justas.'); }
    if (scroll) $('armas').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  }
  function stepHouse(d) { sfx('tap'); showHouse(houses[(armI + d + houses.length) % houses.length].dataset.h); }
  $('arm-prev').addEventListener('click', function () { stepHouse(-1); });
  $('arm-next').addEventListener('click', function () { stepHouse(1); });
  $('armory').addEventListener('keydown', function (e) { if (e.target.tagName === 'INPUT') return; if (e.key === 'ArrowRight') { stepHouse(1); e.preventDefault(); } else if (e.key === 'ArrowLeft') { stepHouse(-1); e.preventDefault(); } });
  armC.addEventListener('click', function () { stepHouse(1); });
  showHouse(save.house || 'stark');
  document.addEventListener('fk:i18n', function () { armC.setAttribute('aria-label', TT(armC.getAttribute('aria-label'))); });

  // El test del maestre: cuatro preguntas, cada respuesta suma a dos o tres casas
  var QZ = [
    ['Te invitan a una boda en Los Gemelos. ¿Qué haces?', [['Voy, pero con cota de malla debajo', 'stark tully'], ['Mando a un primo y apuesto contra él', 'lannister tyrell'], ['Voy solo por el vino y el jabalí', 'baratheon martell'], ['No voy. Prefiero quemar el castillo', 'targaryen greyjoy']]],
    ['Elige arma.', [['La espada de mi padre', 'stark arryn'], ['Oro. Mucho oro', 'lannister tyrell'], ['Un dragón (o tres)', 'targaryen'], ['Lanza, martillo o hacha: lo que pille', 'martell baratheon greyjoy']]],
    ['¿Dónde te construyes el castillo?', [['Donde haga frío y nadie moleste', 'stark greyjoy'], ['Muy alto. Que suban ellos', 'arryn lannister'], ['Con río y jardín', 'tully tyrell'], ['Al sol, con playa', 'martell targaryen baratheon']]],
    ['Tu peor defecto:', [['Soy demasiado honrado', 'stark tully arryn'], ['Me cobro todas las deudas', 'lannister martell'], ['La furia. Y el vino', 'baratheon greyjoy'], ['Conspiro hasta dormido', 'tyrell targaryen']]]
  ];
  var qQ = $('qz-q'), qO = $('qz-o'), qP = $('qz-p'), score = {};
  function quizStep(n) {
    if (n === QZ.length) return quizEnd();
    qQ.textContent = (n + 1) + '. ' + TT(QZ[n][0]); qO.textContent = ''; qP.textContent = 'Pregunta ' + (n + 1) + ' de ' + QZ.length;
    QZ[n][1].forEach(function (o) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'opt'; b.textContent = TT(o[0]);
      b.addEventListener('click', function () { o[1].split(' ').forEach(function (h) { score[h] = (score[h] || 0) + 1; }); sfx('tap'); quizStep(n + 1); });
      qO.appendChild(b);
    });
    qO.firstChild.focus({ preventScroll: true });
  }
  function quizEnd() {
    var best = houses.map(function (a) { return a.dataset.h; }).reduce(function (m, h) { return (score[h] || 0) > (score[m] || 0) ? h : m; }, 'stark');
    var art = document.querySelector('.house[data-h="' + best + '"]'), name = art.querySelector('h3').textContent;
    qQ.textContent = 'El maestre ha deliberado.'; qP.textContent = ''; qO.textContent = '';
    var res = document.createElement('div'); res.className = 'qz-res';
    var cv = document.createElement('canvas'); cv.width = 32; cv.height = 40; cv.setAttribute('aria-hidden', 'true'); blazon(cv, best);
    var tx = document.createElement('div');
    tx.innerHTML = '<p>Eres de la <b></b>.</p><p class="qz-v"></p><p class="qz-btns"></p>';
    tx.querySelector('b').textContent = name.replace(/^\S+\s/, ''); tx.querySelector('.qz-v').textContent = art.querySelector('.hs-v p').textContent;
    var bs = tx.querySelector('.qz-btns');
    [['🤝 Jurar lealtad', function () { setHouse(best); }], ['📜 Ver su folio', function () { showHouse(best, true); }], ['🎲 Repetir', function () { score = {}; quizStep(0); }]].forEach(function (d) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'fk-btn fk-btn--ghost'; b.textContent = d[0]; b.addEventListener('click', d[1]); bs.appendChild(b); bs.appendChild(document.createTextNode(' '));
    });
    res.appendChild(cv); res.appendChild(tx); qO.appendChild(res); sfx('flag');
    achieve('quiz', 'Sangre de ' + name.replace(/^\S+\s(Casa\s)?/, ''), 'El maestre ha hablado. Discutírselo no cambia nada (lo ha escrito con tinta).');
  }
  $('qz-start').addEventListener('click', function () { score = {}; quizStep(0); });

  // ── Cuervos posados por la página: se espantan al pulsarlos y traen carta ──
  var PERCHED = [
    '.......kk...', '......khkk..', '......kykbb.', '......kkkk..', '...kkhkkk...', '..kkhhkkk...', '.kkhkkkkk...', 'kkkkkkkk....', 'kkk.kkkk....', '.....g.g....', '.....g.g....'
  ];
  var LETTERS = [
    'Carta de Invernalia: «Se acerca el invierno». Llevan ocho temporadas diciéndolo.',
    'Carta de Desembarco del Rey: «Un Lannister siempre paga sus deudas». Adjunta factura.',
    'Carta del Muro: «Mi guardia ha terminado». Firmado: un hermano juramentado.',
    'Carta de Antigua: los maestres confirman que ha llegado el invierno. Con retraso.',
    'Carta de Santa Fe: «The Winds of Winter va bien». Sin fecha. Como siempre.',
    'Carta de Los Gemelos: estás invitado a una boda. Yo no iría.',
    'Carta de Rocadragón: «Dracarys». Solo pone eso. Mejor no contestar.',
    'Carta de Nido de Águilas: Robin quiere ver volar a alguien. No te acerques a la puerta.'
  ];
  var perches = all('.plaque, .shelf, .p-head, .valar, .quiz'), busy = [], MAXR = 3;
  function paintRaven(cv, f, three) {
    var x = cv.getContext('2d'), P = { k: '#14121a', h: '#34507a', y: three ? '#e0604c' : '#f2c14e', b: '#5a5550', g: '#5a5550' };
    x.clearRect(0, 0, 12, 12);
    PERCHED.forEach(function (r, y) { for (var i = 0; i < 12; i++) { var c = r[i]; if (c === '.') continue; if (f === 2 && c === 'y') c = 'k'; var yy = (f === 1 && y < 4) ? y + 1 : y; x.fillStyle = P[c]; x.fillRect(i, yy, 1, 1); } });
    if (three && f !== 2) { x.fillStyle = P.y; x.fillRect(8, 0 + (f === 1 ? 1 : 0), 1, 1); }
  }
  function landRaven(at) {
    if (!perches.length || document.querySelectorAll('.perch').length >= MAXR) return;
    var k = at, tries = 0;
    if (k === undefined) do { k = (Math.random() * perches.length) | 0; } while (busy.indexOf(k) >= 0 && ++tries < 20);
    busy.push(k); var host = perches[k], three = Math.random() < .2, rT = 0;
    var raven = document.createElement('button'); raven.type = 'button'; raven.className = 'perch' + (three ? ' three' : '');
    raven.setAttribute('aria-label', three ? 'El cuervo de tres ojos (púlsalo)' : 'Un cuervo posado con una carta (púlsalo)');
    var cv = document.createElement('canvas'); cv.width = 12; cv.height = 12; cv.setAttribute('aria-hidden', 'true'); raven.appendChild(cv);
    var note = document.createElement('span'); note.className = 'perch-note'; note.setAttribute('aria-hidden', 'true'); note.textContent = '✉'; raven.appendChild(note);
    raven.style.left = (45 + Math.random() * 45) + '%'; host.appendChild(raven);
    var fr = 0; paintRaven(cv, 0, three);
    if (!reduced) {
      // llega volando: baja desde arriba a pasos
      raven.classList.add('arrive');
      rT = setInterval(function () { if (document.hidden) return; fr = Math.random() < .25 ? 1 : Math.random() < .15 ? 2 : 0; paintRaven(cv, fr, three); if (Math.random() < .01) sfx('caw'); }, 700);
    }
    raven.addEventListener('click', function () {
      clearInterval(rT); var r = raven.getBoundingClientRect(); raven.remove(); busy.splice(busy.indexOf(k), 1); sfx('caw');
      if (!reduced) fly(RAVEN, { k: '#14121a', y: three ? '#e0604c' : '#f2c14e' }, { top: Math.max(0, r.top - 90), w: 60, dur: 1800 });
      save.caught = (save.caught || 0) + 1; persist();
      say(three ? 'El cuervo de tres ojos. Ya sabía que lo ibas a pulsar. Y sabe cómo acaba la T8, el pobre.' : LETTERS[(save.caught - 1) % LETTERS.length]);
      if (three) achieve('3eyes', 'El cuervo de tres ojos', 'Lo has visto. Él te vio a ti primero. Hace mil años.');
      if (save.caught === 5) achieve('ravens5', 'Maestre de los cuervos', 'Cinco cuervos espantados y cinco cartas leídas. La Ciudadela te quiere en plantilla.');
      setTimeout(function () { landRaven(); }, reduced ? 4000 : 5000 + Math.random() * 5000);
    });
  }
  // uno siempre en el título (para que se vea nada más entrar) y dos más repartidos
  landRaven(0); landRaven(); landRaven();
  // de vez en cuando cruza la pantalla una bandada (solo decorativa)
  if (!reduced) setInterval(function () {
    if (document.hidden) return; var n = 1 + ((Math.random() * 3) | 0), top = Math.random() * innerHeight * .3;
    for (var i = 0; i < n; i++) fly(RAVEN, { k: '#14121a', y: '#f2c14e' }, { top: top + i * 22, w: 40 + i * 6, dur: 5200 + i * 400, delay: i * 260 });
  }, 22000 + Math.random() * 8000);

  // ── Los huevos de dragón ─────────────────────────────────────────────
  var eggMsg = $('egg-msg'), born = 0, EGG_SAY = ['Se ha movido. Juraría que se ha movido.', '¡Crac! Algo arde por dentro.', ''];
  all('.egg').forEach(function (e) {
    var k = 0;
    e.addEventListener('click', function () {
      if (e.classList.contains('born')) return;
      k++; e.classList.remove('shake'); void e.offsetWidth; e.classList.add('shake');
      if (k < 3) { e.classList.toggle('k1', k === 1); e.classList.toggle('k2', k === 2); sfx(k === 1 ? 'tap' : 'crack'); eggMsg.textContent = EGG_SAY[k - 1]; return; }
      e.className = 'egg born'; e.setAttribute('aria-label', 'Dragón recién nacido');
      var c = document.createElement('canvas'); c.width = 32; c.height = 14; e.appendChild(c);
      var cx = c.getContext('2d'), f = 0, pal = DPAL[+e.dataset.egg]; drawSprite(cx, DRAGON[0], pal);
      if (!reduced) setInterval(function () { if (!document.hidden) { f ^= 1; drawSprite(cx, DRAGON[f], pal); } }, 400);
      sfx('hatch'); born++;
      eggMsg.textContent = ['¡Uno! Negro y rojo. Drogon, sin duda.', '¡Dos! Este muerde.', '¡Tres! Madre de dragones. Bueno, padre. De Freakonia.'][born - 1];
      if (born === 3) { achieve('mother', 'Madre de dragones', 'Tres huevos de piedra, tres dragones. Ahora baja del todo y di «Dracarys».'); say('Fuego y sangre. Ahora ya sabes qué hace el botón de abajo del todo.'); }
    });
  });

  // ── R + L = ? ────────────────────────────────────────────────────────
  var rlj = $('rlj');
  rlj.addEventListener('click', function () {
    var open = rlj.getAttribute('aria-expanded') !== 'true';
    rlj.setAttribute('aria-expanded', open ? 'true' : 'false'); $('rlj-x').textContent = open ? 'J' : '?';
    if (open) { sfx('reveal'); say('Rhaegar + Lyanna = Jon. Ya lo sabías. Lo sabíamos todos desde 1996.'); achieve('rlj', 'R+L=J', 'La teoría más famosa del fandom, confirmada. En la serie. En los libros… cuando salgan.'); }
  });

  // ════════════════════════════════════════════════════════════════════
  //  LA LISTA: se tacha sola por temporada
  // ════════════════════════════════════════════════════════════════════
  var items = all('#lista li'), deathsEl = $('deaths'), seenS = {};
  var S_SAY = { t1: 'Ned. Primera temporada. Avisados estabais.', t3: 'La Boda Roja. Todavía no lo he superado.', t5: 'Jon Snow, apuñalado. Fin. (Pasa a la temporada 6.)', t6: 'Jon ha vuelto. Lo tacho… y lo destacho. Esta serie me rompe los rotuladores.', t8: 'Se acabó. Valar morghulis.' };
  function countDeaths() { deathsEl.textContent = items.filter(function (li) { return li.classList.contains('x'); }).length; }
  function reachSeason(s) {
    if (seenS[s]) return; seenS[s] = 1;
    var n = +s.slice(1), any = false;
    items.forEach(function (li, i) {
      var at = +li.dataset.at.slice(1);
      if (at <= n && !li.classList.contains('x') && !li.classList.contains('back')) { setTimeout(function () { li.classList.add('x'); countDeaths(); }, i * 60); any = true; }
    });
    if (n >= 6) { var jon = items.filter(function (li) { return li.textContent.indexOf('Jon Snow') >= 0; })[0]; if (jon && !jon.classList.contains('back')) setTimeout(function () { jon.classList.remove('x'); jon.classList.add('back'); countDeaths(); }, 400); }
    if (any) sfx('bell');
    if (S_SAY[s]) say(S_SAY[s]);
    if (n === 8) achieve('list', 'Valar morghulis', 'La lista entera, tachada. Bueno, menos Jon. Jon nunca muere del todo.');
  }
  if (IO) { var sio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) reachSeason(e.target.dataset.s); }); }, { threshold: .35 }); all('.season').forEach(function (s) { sio.observe(s); }); }
  countDeaths();

  // ════════════════════════════════════════════════════════════════════
  //  LA NIEVE: cuanto más bajas, más nieva… hasta la T8
  // ════════════════════════════════════════════════════════════════════
  var snow = $('snow'), sx = snow.getContext('2d'), flakes = [], SC = 3, target = 0, winterOver = false, t8 = $('t8'), snowT = 0;
  function sizeSnow() { snow.width = Math.ceil(innerWidth / SC); snow.height = Math.ceil(innerHeight / SC); }
  sizeSnow(); addEventListener('resize', sizeSnow);
  function snowTarget() {
    if (!t8) return 0;
    var r = t8.getBoundingClientRect(), end = scrollY + r.bottom;
    if (r.bottom < innerHeight * .4) {
      if (!winterOver) { winterOver = true; say('El Rey de la Noche, muerto en un episodio. Ocho temporadas avisando de que se acercaba el invierno… y ha durado lo que un capítulo.'); }
      return 0;
    }
    return Math.min(1, Math.max(0, scrollY / Math.max(1, end - innerHeight)));
  }
  function snowFrame() {
    if (document.hidden) return;
    target = snowTarget();
    var want = Math.round(target * target * 220);
    while (flakes.length < want) flakes.push({ x: Math.random() * snow.width, y: -2 - Math.random() * snow.height * .3, v: .3 + Math.random() * .7, w: Math.random() < .2 ? 2 : 1, ph: Math.random() * 6 });
    if (flakes.length > want) flakes.splice(0, Math.max(1, Math.ceil((flakes.length - want) * .08)));
    sx.clearRect(0, 0, snow.width, snow.height);
    sx.fillStyle = '#f4f8fb';
    for (var i = flakes.length - 1; i >= 0; i--) {
      var f = flakes[i]; f.y += f.v; f.ph += .05; f.x += Math.sin(f.ph) * .3;
      if (f.y > snow.height) { if (flakes.length > want) { flakes.splice(i, 1); continue; } f.y = -2; f.x = Math.random() * snow.width; }
      sx.fillRect(Math.round(f.x), Math.round(f.y), f.w, f.w);
    }
  }
  if (!reduced) snowT = setInterval(snowFrame, 66);

  // ════════════════════════════════════════════════════════════════════
  //  LA ESCALERA DEL CAOS
  // ════════════════════════════════════════════════════════════════════
  var ladder = $('ladder'), rungs = all('li', ladder).reverse(), climbB = $('climb'), step = 0;
  climbB.addEventListener('click', function () {
    if (ladder.classList.contains('broken')) {
      ladder.classList.remove('broken'); rungs.forEach(function (r) { r.classList.remove('up', 'top'); }); step = 0; climbB.textContent = '🪜 Subir un peldaño'; return;
    }
    var r = rungs[step]; if (!r) return;
    rungs.forEach(function (q) { q.classList.remove('top'); }); r.classList.add('up', 'top'); step++; sfx('climb');
    if (step === rungs.length) {
      climbB.disabled = true;
      setTimeout(function () {
        ladder.classList.add('broken'); sfx('fall'); climbB.disabled = false; climbB.textContent = '🪜 Volver a empezar';
        say('«Lord Baelish, ¿cómo os declaráis?». Siete temporadas de jugadas maestras y lo despachan en una escena. Muerte indigna.');
        achieve('chaos', 'El caos es una escalera', 'Has subido todos los peldaños de Meñique. Y te has caído con él.');
      }, 700);
    }
  });

  // ════════════════════════════════════════════════════════════════════
  //  DRACARYS
  // ════════════════════════════════════════════════════════════════════
  var burning = false;
  function dracarys(n) {
    if (burning) return; burning = true; sfx('roar');
    if (!reduced) {
      for (var i = 0; i < n; i++) fly(DRAGON, DPAL[i % 3], { top: 10 + (i * 37) % 200, w: 192 - (i % 3) * 32, dur: 3200 + (i % 3) * 400, delay: i * 260, fire: true });
      document.body.classList.add('burning');
    }
    setTimeout(function () { burning = false; document.body.classList.remove('burning'); }, reduced ? 300 : 3800 + n * 260);
    achieve('dracarys', 'Dracarys', 'Fuego de dragón sobre Freakonia. Las cortinas del cuarto ya no tienen arreglo.');
  }
  $('dracarys').addEventListener('click', function () { dracarys(3); say('Dracarys. Tres dragones. Y yo sin extintor.'); });

  // ════════════════════════════════════════════════════════════════════
  //  EL MAPA DE PONIENTE (terreno 320×398 pintado con nuestra paleta)
  // ════════════════════════════════════════════════════════════════════
  var MW = 1012, MH = 1261, TW = 320, TH = 398;
  // clases del PNG: 0 mar · 1 llanura · 2 bosque · 3 colinas · 4 montaña · 5 nieve · 6 arena · 7 lago
  var SRC = [[47, 95, 138], [168, 178, 106], [79, 122, 58], [201, 167, 122], [168, 138, 98], [232, 238, 242], [227, 201, 138], [111, 168, 200]];
  var LOOK = [['#2f5f8a', '#336592'], ['#a8b26a', '#9da862'], ['#4f7a3a', '#3e6330'], ['#c9a77a', '#bb9a6e'], ['#a88a62', '#d8c7a0'], ['#e8eef2', '#d5dde3'], ['#e3c98a', '#d6b878'], ['#6fa8c8', '#7fb6d4']];
  var terrain = document.createElement('canvas'); terrain.width = TW; terrain.height = TH;
  var terrainReady = [];
  function hash(x, y) { var h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >> 13)) * 1274126177; return ((h ^ (h >> 16)) >>> 0) / 4294967296; }
  function shade(hex, f) { var n = parseInt(hex.slice(1), 16); return 'rgb(' + Math.min(255, Math.round((n >> 16) * f)) + ',' + Math.min(255, Math.round(((n >> 8) & 255) * f)) + ',' + Math.min(255, Math.round((n & 255) * f)) + ')'; }
  (function loadTerrain() {
    var img = new Image();
    img.onload = function () {
      var c = document.createElement('canvas'); c.width = TW; c.height = TH; var x = c.getContext('2d'); x.drawImage(img, 0, 0);
      var d = x.getImageData(0, 0, TW, TH).data, cl = new Int8Array(TW * TH);
      for (var i = 0; i < TW * TH; i++) { var best = 0, bd = 1e9; for (var k = 0; k < 8; k++) { var dr = d[i * 4] - SRC[k][0], dg = d[i * 4 + 1] - SRC[k][1], db = d[i * 4 + 2] - SRC[k][2], dd = dr * dr + dg * dg + db * db; if (dd < bd) { bd = dd; best = k; } } cl[i] = best; }
      var t = terrain.getContext('2d');
      for (var y = 0; y < TH; y++) for (var xx = 0; xx < TW; xx++) {
        var j = y * TW + xx, k2 = cl[j], L = LOOK[k2], col = (k2 === 2 || k2 === 5) ? L[(xx + y) % 2 && hash(xx, y) < .5 ? 1 : 0] : L[hash(xx, y) < (k2 === 0 ? .04 : .18) ? 1 : 0];
        var sea = function (q) { return q < 0 || q >= TW * TH ? true : cl[q] === 0; };
        if (k2 === 0) { if (!sea(j - 1) || !sea(j + 1) || !sea(j - TW) || !sea(j + TW)) col = '#4a86b4'; }
        else if (sea(j + TW) || sea(j + 1)) col = shade(L[0], .72);
        else if (k2 === 4 && cl[j - TW] !== 4) col = L[1];
        t.fillStyle = col; t.fillRect(xx, y, 1, 1);
      }
      // El Muro
      t.fillStyle = '#2b211c'; for (var w = 0; w <= 36; w++) { var wy = Math.round(87.3 - w * 4.8 / 36); t.fillRect(156 + w, wy - 1, 1, 3); }
      t.fillStyle = '#f4f8fb'; for (w = 0; w <= 36; w++) { wy = Math.round(87.3 - w * 4.8 / 36); t.fillRect(156 + w, wy, 1, 1); }
      var cbs = terrainReady; terrainReady = 'done'; cbs.forEach(function (f) { f(); });
    };
    img.src = 'assets/img/got/poniente.png';
  })();
  function onTerrain(f) { if (terrainReady === 'done') f(); else terrainReady.push(f); }

  var places = {};
  all('.at-index [data-p]').forEach(function (d) { places[d.dataset.p] = { name: d.querySelector('dt').firstChild.textContent.trim(), r: d.dataset.r, h: d.dataset.h, d: d.querySelector('dd').textContent }; });
  all('.pin').forEach(function (p) { var pl = places[p.dataset.p]; if (pl) { pl.x = parseFloat(p.style.getPropertyValue('--x')) / 100 * MW; pl.y = parseFloat(p.style.getPropertyValue('--y')) / 100 * MH; pl.el = p; } });

  // ── El caballero (9×9) ──
  var KN = ['....k....', '...kbk...', '...kgk..l', '..kbrbk.l', '..kbbbk.l', '.hhhhhhhl', 'hhhhhhhh.', '.h.h..h.h', '.h.h..h.h'];
  var KPAL = { k: '#2b211c', b: '#3c5a8f', r: '#c8412f', g: '#b8bcc4', h: '#6b4528', l: '#f2c14e' };
  function drawKnight(ctx, ox, oy, s, flip) { KN.forEach(function (r, y) { for (var x = 0; x < 9; x++) { var c = r[flip ? 8 - x : x]; if (c !== '.') { ctx.fillStyle = KPAL[c]; ctx.fillRect(ox + x * s, oy + y * s, s, s); } } }); }

  // ── El atlas: zoom, arrastre, fichas ──
  var vp = $('at-vp'), world = $('at-world'), atC = $('at-c'), pathC = $('at-path'), px = pathC.getContext('2d');
  onTerrain(function () { atC.getContext('2d').drawImage(terrain, 0, 0); });
  var V = { z: 1, x: 0, y: 0 };
  function baseH() { return vp.clientHeight; }
  function clampV() {
    var W = baseH() * TW / TH * V.z, H = baseH() * V.z, vw = vp.clientWidth, vh = vp.clientHeight;
    V.x = W <= vw ? (vw - W) / 2 : Math.min(0, Math.max(vw - W, V.x));
    V.y = H <= vh ? (vh - H) / 2 : Math.min(0, Math.max(vh - H, V.y));
  }
  function applyV(anim) {
    clampV(); world.classList.toggle('anim', !!anim && !reduced);
    var H = baseH() * V.z; world.style.width = (H * TW / TH) + 'px'; world.style.height = H + 'px'; world.style.left = V.x + 'px'; world.style.top = V.y + 'px';
    world.classList.toggle('z2', V.z >= 2.2); world.classList.toggle('z3', V.z >= 4);
  }
  function zoomAt(f, cx, cy, anim) {
    var nz = Math.min(10, Math.max(1, V.z * f)); if (nz === V.z) return;
    if (cx == null) { cx = vp.clientWidth / 2; cy = vp.clientHeight / 2; }
    V.x = cx - (cx - V.x) * nz / V.z; V.y = cy - (cy - V.y) * nz / V.z; V.z = nz; applyV(anim);
  }
  function centerOn(mx, my, z, anim) {
    V.z = z; var H = baseH() * z, W = H * TW / TH;
    V.x = vp.clientWidth / 2 - mx / MW * W; V.y = vp.clientHeight / 2 - my / MH * H; applyV(anim);
  }
  function fitBox(x0, y0, x1, y1) {
    var z = Math.min(10, Math.max(1, Math.min(vp.clientWidth / ((x1 - x0 + 160) / MW * baseH() * TW / TH), vp.clientHeight / ((y1 - y0 + 160) / MH * baseH()))));
    centerOn((x0 + x1) / 2, (y0 + y1) / 2, z, true);
  }
  applyV(); addEventListener('resize', function () { applyV(); });
  vp.addEventListener('wheel', function (e) { e.preventDefault(); var b = vp.getBoundingClientRect(); zoomAt(e.deltaY < 0 ? 1.25 : 0.8, e.clientX - b.left, e.clientY - b.top); }, { passive: false });
  var ptrs = {}, drag = null, moved = 0, pinch = 0;
  vp.addEventListener('pointerdown', function (e) {
    ptrs[e.pointerId] = { x: e.clientX, y: e.clientY }; moved = 0;
    var ids = Object.keys(ptrs);
    if (ids.length === 2) { var a = ptrs[ids[0]], b = ptrs[ids[1]]; pinch = Math.hypot(a.x - b.x, a.y - b.y); drag = null; }
    else drag = { x: e.clientX, y: e.clientY, vx: V.x, vy: V.y };
  });
  vp.addEventListener('pointermove', function (e) {
    if (!ptrs[e.pointerId]) return; ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
    var ids = Object.keys(ptrs);
    if (ids.length === 2 && pinch) { var a = ptrs[ids[0]], b = ptrs[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y), r = vp.getBoundingClientRect(); zoomAt(d / pinch, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top); pinch = d; moved = 99; return; }
    if (!drag) return; var dx = e.clientX - drag.x, dy = e.clientY - drag.y; moved = Math.max(moved, Math.abs(dx) + Math.abs(dy));
    if (moved > 4) { if (!vp.classList.contains('drag')) { vp.classList.add('drag'); try { vp.setPointerCapture(e.pointerId); } catch (er) {} } V.x = drag.vx + dx; V.y = drag.vy + dy; applyV(); }
  });
  function endPtr(e) { delete ptrs[e.pointerId]; if (Object.keys(ptrs).length < 2) pinch = 0; if (!Object.keys(ptrs).length) { drag = null; vp.classList.remove('drag'); } }
  vp.addEventListener('pointerup', endPtr); vp.addEventListener('pointercancel', endPtr);
  vp.addEventListener('keydown', function (e) {
    var k = e.key, step = 60;
    if (k === '+' || k === '=') zoomAt(1.25); else if (k === '-') zoomAt(.8);
    else if (k === 'ArrowLeft') { V.x += step; applyV(); } else if (k === 'ArrowRight') { V.x -= step; applyV(); }
    else if (k === 'ArrowUp') { V.y += step; applyV(); } else if (k === 'ArrowDown') { V.y -= step; applyV(); } else return;
    e.preventDefault();
  });
  $('at-in').addEventListener('click', function () { zoomAt(1.5, null, null, true); sfx('tap'); });
  $('at-out').addEventListener('click', function () { zoomAt(1 / 1.5, null, null, true); sfx('tap'); });
  $('at-fit').addEventListener('click', function () { V.z = 1; applyV(true); sfx('tap'); });

  save.seen = save.seen || [];
  var seenEl = $('at-seen'), nPlaces = Object.keys(places).length; seenEl.textContent = save.seen.length;
  function select(id, quiet) {
    var p = places[id]; if (!p) return;
    all('.pin.on').forEach(function (q) { q.classList.remove('on'); }); if (p.el) p.el.classList.add('on');
    $('ac-k').textContent = '📍 ' + TT(p.r); $('ac-n').textContent = TT(p.name); $('ac-h').textContent = TT(p.h || 'Sin casa propia'); $('ac-d').textContent = TT(p.d);
    if (!quiet) sfx('flag');
    if (save.seen.indexOf(id) < 0) {
      save.seen.push(id); persist(); seenEl.textContent = save.seen.length;
      if (save.seen.length === 10) achieve('map10', 'Explorador de Poniente', 'Diez lugares visitados. Más que Ned en toda su vida.');
      if (save.seen.length === nPlaces) achieve('mapall', 'Maestre cartógrafo', 'Todos los lugares del mapa. La Ciudadela te espera (con los orinales).');
    }
  }
  function focusPlace(id) { var p = places[id]; if (!p) return; centerOn(p.x, p.y, Math.max(V.z, 4), true); select(id); }
  all('.pin').forEach(function (p) { p.addEventListener('click', function () { if (moved > 4) return; select(p.dataset.p); }); });
  var norm = function (s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
  var q = $('at-q');
  function search() {
    var v = norm(q.value.trim()); if (!v) return;
    var id = Object.keys(places).filter(function (k) { return norm(places[k].name).indexOf(v) >= 0 || norm(TT(places[k].name)).indexOf(v) >= 0; })[0];
    if (id) { focusPlace(id); q.value = TT(places[id].name); } else { $('ac-k').textContent = '🔍 Sin resultados'; $('ac-n').textContent = (window.FK && FK.lang === 'en' ? '' : '¿') + q.value + '?'; $('ac-h').textContent = ''; $('ac-d').textContent = 'Eso no sale en mi mapa. Igual está en Essos. O en The Winds of Winter, que tampoco ha salido.'; sfx('tap'); }
  }
  q.addEventListener('change', search); q.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); search(); } });
  // los «📍 Dónde» de las temporadas llevan al mapa
  all('.goto').forEach(function (b) { b.addEventListener('click', function () { $('mapa').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); setTimeout(function () { focusPlace(b.dataset.p); }, reduced ? 0 : 600); }); });

  // ── Los grandes viajes ──
  var TRIPS = {
    ned: [['invernalia', 'foso-cailin', 'los-gemelos', 'posada', 'desembarco'], 'T1: Ned baja por el Camino Real para ser Mano del Rey. Billete de ida.'],
    arya: [['desembarco', 'harrenhal', 'los-gemelos', 'posada', 'nido-aguilas'], 'T2–T4: de Desembarco a Harrenhal, la Boda Roja vista desde fuera, Aguja en la posada y el Nido de Águilas… con Lysa ya muerta.'],
    jon: [['invernalia', 'castillo-negro', 'craster', 'puno', 'castillo-negro', 'casa-austera', 'castillo-negro'], 'T1–T5: del Muro a Casa Austera, ida y vuelta. A la vuelta le esperan con cuchillos.'],
    jaime: [['aguasdulces', 'harrenhal', 'desembarco'], 'T2–T3: Brienne devuelve a Jaime a la capital. Llega con una mano menos.']
  };
  var tripRaf = 0;
  function playTrip(key, btn) {
    var T = TRIPS[key], pts = T[0].map(function (id) { return places[id]; });
    all('.trip').forEach(function (b) { b.classList.toggle('on', b === btn); });
    all('.pin.trip-on').forEach(function (p) { p.classList.remove('trip-on'); });
    pts.forEach(function (p) { if (p.el) p.el.classList.add('trip-on'); });
    var xs = pts.map(function (p) { return p.x; }), ys = pts.map(function (p) { return p.y; });
    fitBox(Math.min.apply(0, xs), Math.min.apply(0, ys), Math.max.apply(0, xs), Math.max.apply(0, ys));
    $('ac-k').textContent = '🧭 Gran viaje'; $('ac-n').textContent = btn.textContent; $('ac-h').textContent = T[0].map(function (id) { return TT(places[id].name); }).join(' → '); $('ac-d').textContent = TT(T[1]);
    var segs = [], total = 0; for (var i = 1; i < pts.length; i++) { var L = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); segs.push(L); total += L; }
    var t0 = performance.now(), dur = reduced ? 1 : 2600 + total * 2; cancelAnimationFrame(tripRaf); sfx('caw');
    (function frame(now) {
      var f = Math.min(1, (now - t0) / dur), walk = f * total, hx = pts[0].x, hy = pts[0].y, flip = false;
      px.clearRect(0, 0, MW, MH); px.lineCap = 'square';
      px.beginPath(); px.moveTo(pts[0].x, pts[0].y);
      var left = walk;
      for (var s = 0; s < segs.length; s++) {
        var a = pts[s], b = pts[s + 1], g = Math.min(1, left / segs[s]); if (g <= 0) break;
        hx = a.x + (b.x - a.x) * g; hy = a.y + (b.y - a.y) * g; flip = b.x < a.x; px.lineTo(hx, hy); left -= segs[s];
      }
      px.setLineDash([10, 8]); px.lineWidth = 7; px.strokeStyle = '#2b211c'; px.stroke(); px.lineWidth = 4; px.strokeStyle = '#f2c14e'; px.stroke(); px.setLineDash([]);
      drawKnight(px, Math.round(hx - 13), Math.round(hy - 26), 3, flip);
      if (f < 1) tripRaf = requestAnimationFrame(frame);
      else achieve('trip', 'Camino Real', 'Primer gran viaje completado. Sin caerte del caballo. Ned no puede decir lo mismo.');
    })(t0);
  }
  all('.trip').forEach(function (b) { b.addEventListener('click', function () { playTrip(b.dataset.t, b); }); });

  // ════════════════════════════════════════════════════════════════════
  //  LA RUTA DEL CABALLERO (borde izquierdo): baja por Poniente al bajar por la página
  // ════════════════════════════════════════════════════════════════════
  var route = $('route'), rtTab = $('rt-tab'), rtC = $('rt-c'), rtx = rtC.getContext('2d'), rtK = $('rt-knight'), rtKx = rtK.getContext('2d');
  var CROP = [290, 160, 480, 1040];   // x, y, ancho, alto en el sistema del mapa
  var stops = all('.rt-stops a').map(function (a) {
    var li = a.parentNode, sx = parseFloat(li.style.getPropertyValue('--x')); if (sx < 30) li.classList.add('a-l'); else if (sx > 70) li.classList.add('a-r'); return { a: a, li: li, sec: document.querySelector(a.getAttribute('href')), x: parseFloat(li.style.getPropertyValue('--x')), y: parseFloat(li.style.getPropertyValue('--y')), cap: a.dataset.cap };
  });
  var rtProg = { i: 0, f: 0 }, lastX = 0, kFlip = false;
  function drawRoute() {
    if (terrainReady !== 'done') return;
    var W = rtC.width, H = rtC.height;
    rtx.drawImage(terrain, CROP[0] / MW * TW, CROP[1] / MH * TH, CROP[2] / MW * TW, CROP[3] / MH * TH, 0, 0, W, H);
    var P = stops.map(function (s) { return [s.x / 100 * W, s.y / 100 * H]; });
    rtx.fillStyle = '#2b211c'; for (var i = 1; i < P.length; i++) dots(P[i - 1], P[i], '#2b211c', 1);
    for (i = 1; i <= rtProg.i && i < P.length; i++) dots(P[i - 1], P[i], '#f2c14e', 1);
    if (rtProg.i + 1 < P.length) dots(P[rtProg.i], lerp(P[rtProg.i], P[rtProg.i + 1], rtProg.f), '#f2c14e', 1);
  }
  function lerp(a, b, f) { return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }
  function dots(a, b, col, s) { var n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3); rtx.fillStyle = col; for (var k = 0; k <= n; k++) { var p = lerp(a, b, n ? k / n : 0); rtx.fillRect(Math.round(p[0]), Math.round(p[1]), s, s); } }
  function routeTick() {
    var mid = innerHeight * .4, i = 0;
    stops.forEach(function (s, k) { if (s.sec && s.sec.getBoundingClientRect().top <= mid) i = k; });
    var f = 0, nx = stops[i + 1];
    if (nx && nx.sec) { var t0 = stops[i].sec.getBoundingClientRect().top, t1 = nx.sec.getBoundingClientRect().top; f = Math.min(1, Math.max(0, (mid - t0) / Math.max(1, t1 - t0))); }
    rtProg = { i: i, f: f };
    var a = stops[i], b = nx || a, x = a.x + (b.x - a.x) * f, y = a.y + (b.y - a.y) * f;
    if (Math.abs(x - lastX) > .05) kFlip = x < lastX; lastX = x;
    rtK.style.left = x + '%'; rtK.style.top = y + '%';
    rtKx.clearRect(0, 0, 9, 9); drawKnight(rtKx, 0, 0, 1, kFlip);
    stops.forEach(function (s, k) { s.li.classList.toggle('on', k === i); s.li.classList.toggle('done', k < i); });
    $('rt-now').textContent = '📍 ' + TT(a.cap);
    drawRoute();
  }
  onTerrain(routeTick);
  var rtk = false; addEventListener('scroll', function () { if (!rtk) { rtk = true; requestAnimationFrame(function () { rtk = false; routeTick(); }); } }, { passive: true });
  rtTab.addEventListener('click', function () { var o = route.classList.toggle('open'); rtTab.setAttribute('aria-expanded', o ? 'true' : 'false'); sfx('tap'); });
  stops.forEach(function (s) { s.a.addEventListener('click', function () { sfx('book'); if (innerWidth < 1900) { route.classList.remove('open'); rtTab.setAttribute('aria-expanded', 'false'); } }); });
  routeTick();
  document.addEventListener('fk:i18n', function () { all('#at-names option').forEach(function (o) { o.value = TT(o.value); }); routeTick(); });

  // ── Pestañas ─────────────────────────────────────────────────────────
  var tabs = all('.tabs a'), secs = tabs.map(function (a) { return document.querySelector(a.getAttribute('href')); }), tk = false;
  function onScroll() {
    var mid = innerHeight * .5, cur = -1;
    secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < mid) cur = i; });
    tabs.forEach(function (a, i) { a.classList.toggle('on', i === cur); });
  }
  addEventListener('scroll', function () { if (!tk) { tk = true; requestAnimationFrame(function () { tk = false; onScroll(); }); } }, { passive: true });
  onScroll();

  // ── Konami: seis dragones ────────────────────────────────────────────
  var KON = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'], kp = 0;
  document.addEventListener('keydown', function (e) {
    var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    kp = k === KON[kp] ? kp + 1 : (k === KON[0] ? 1 : 0);
    if (kp === KON.length) { kp = 0; dracarys(6); say('↑↑↓↓←→←→BA… ¡La Danza de Dragones entera! Desembarco del Rey ya no existe. Otra vez.'); achieve('dance', 'La Danza de Dragones', 'Seis dragones de golpe. Ni en House of the Dragon se atreven.'); }
  });

  // ── Pestaña del navegador, sonido y flexo ────────────────────────────
  var TITLE = document.title;
  document.addEventListener('visibilitychange', function () { document.title = document.hidden ? TT('❄ Se acerca el invierno… — Freakonia') : TT(TITLE); });
  var sndBtn = $('snd');
  function paintSnd() { var on = window.FK && FK.sound && FK.sound.on(); sndBtn.textContent = on ? '🔊 Sí' : '🔈 No'; sndBtn.setAttribute('aria-pressed', on ? 'true' : 'false'); }
  if (window.FK && FK.sound) sndBtn.addEventListener('click', function () { FK.sound.set(!FK.sound.on()); paintSnd(); setTimeout(function () { sfx('blip'); }, 60); });
  else sndBtn.hidden = true;
  paintSnd();
  var lamp = $('lamp');
  function paintLamp() { var d = window.FK ? FK.time() === 'day' : true; lamp.textContent = d ? '☀' : '☾'; lamp.setAttribute('aria-label', d ? 'Es de día: apagar la luz' : 'Es de noche: encender la luz'); }
  if (window.FK) { lamp.addEventListener('click', function () { FK.toggleTime(); sfx('blip'); }); FK.onTime(paintLamp); }
  paintLamp();
  jiggle();
})();
