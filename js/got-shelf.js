/* Freakonia 2.0 · GoT = «la estantería» (got.html)
   · Marcador: días sin The Winds of Winter (en vivo desde el 12/07/2011), bajas de la lista y cuervos enviados a GRRM.
   · Los lomos se sacan (y te llevan a su libro). El hueco de TWoW suelta polvo cada vez que miras si ha salido.
   · Cuervos a GRRM con excusas. Estandartes que se juran. Tres huevos de dragón. R + L = ?
   · La lista de bajas se tacha sola por temporada (Jon se tacha y se destacha). Nieva más cuanto más bajas… hasta la T8.
   · La escalera del caos de Meñique. Dracarys (y Konami) = dragones.
   Guardado en localStorage 'fk_got'. Sonido: FK.sound (apagado por defecto). */
(function () {
  'use strict';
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
  function ac() { var c = window.FK && FK.sound ? FK.sound.ctx() : null; return c && c.state === 'running' ? c : null; }
  function tone(type, f0, f1, vol, dur, at) {
    var c = ac(); if (!c) return; var t = c.currentTime + (at || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + .02);
  }
  var nbuf = null;
  function noise(dur, vol, freq, at, type) {
    var c = ac(); if (!c) return; var t = c.currentTime + (at || 0);
    if (!nbuf) { nbuf = c.createBuffer(1, c.sampleRate, c.sampleRate); var d = nbuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = nbuf; f.type = type || 'lowpass'; f.frequency.value = freq || 4000;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f); f.connect(g); g.connect(c.destination); s.start(t); s.stop(t + dur + .02);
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
    trophy: function () { notes([784, 988, 1175, 1568], 'square', .04, .06); }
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
    shMsg.textContent = '¿Ha salido ya The Winds of Winter? ' + GAP_SAY[(save.checks - 1) % GAP_SAY.length] + ' (Mirado ' + save.checks + (save.checks === 1 ? ' vez)' : ' veces)');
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
  var houseB = $('house-b');
  function setHouse(h, quiet) {
    var bn = document.querySelector('.bn[data-h="' + h + '"]'); if (!bn) return;
    all('.bn').forEach(function (b) { var on = b === bn; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    houseB.textContent = bn.querySelector('.bn-ico').textContent + ' ' + bn.querySelector('.bn-name').textContent;
    if (quiet) return;
    save.house = h; persist(); sfx('flag'); say(HOUSE_SAY[h]);
    achieve('oath', 'Juramento', 'Has jurado lealtad a una casa. Ya puedes traicionarla en la temporada siguiente.');
  }
  all('.bn').forEach(function (b) { b.addEventListener('click', function () { setHouse(b.dataset.h); }); });
  if (save.house) setHouse(save.house, true);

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
  document.addEventListener('visibilitychange', function () { document.title = document.hidden ? '❄ Se acerca el invierno… — Freakonia' : TITLE; });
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
