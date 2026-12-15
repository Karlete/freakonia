/* Freakonia 2.0 · Warhammer = «la mesa de pintar» (warhammer.html)
   · Pinta tu caballero bretoniano (40×40): 8 botes, 10 partes. El primer pincel es el de maquillaje de mi madre (te sales);
     al acabar, «lavado y luces» (sombras y brillos) y pincel bueno. Se guarda.
   · Los 16 ejércitos llegan en gris imprimación: «Pintar» los colorea a brochazos. Marcador: % del caballero y ejércitos pintados.
   · 2D6 en el marcador. El cambio de cajas de 1996 (Bretonianos ⇄ Hombres Lagarto).
   · El Fin de los Tiempos quema el mapa del Viejo Mundo según bajas; The Old World lo levanta de nuevo.
   · ¡Por la Dama! = carga de caballería… con TU caballero pintado.
   Guardado en localStorage 'fk_wh'. Sonido: FK.sound (apagado por defecto). */
(function () {
  'use strict';
  function T(t) { return t && window.FK && FK.t ? FK.t(t) : t; }
  document.documentElement.classList.add('js');
  var $ = function (id) { return document.getElementById(id); };
  var reduced = window.FK ? FK.reduced : false, IO = 'IntersectionObserver' in window;
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  var save = {};
  try { save = JSON.parse(localStorage.getItem('fk_wh') || '{}'); } catch (e) {}
  save.ach = save.ach || []; save.armies = save.armies || [];
  function persist() { try { localStorage.setItem('fk_wh', JSON.stringify(save)); } catch (e) {} }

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
    pot: function () { tone('triangle', 520, 700, .05, .08); },
    brush: function () { noise(.12, .07, 2600, 0, 'bandpass'); noise(.1, .05, 1800, .08, 'bandpass'); },
    splat: function () { noise(.15, .09, 600); tone('sine', 160, 90, .06, .12); },
    wash: function () { noise(.6, .06, 900); },
    roll: function () { for (var i = 0; i < 5; i++) noise(.03, .08, 3000, i * .07); },
    swap: function () { for (var i = 0; i < 6; i++) noise(.03, .05, 2500, i * .06); },
    burn: function () { noise(.8, .07, 500); },
    trumpet: function () { notes([392, 523, 659, 784, 0, 659, 784], 'sawtooth', .04, .12); },
    hooves: function () { for (var i = 0; i < 16; i++) noise(.03, .07, 700, i * .11 + (i % 2) * .04); },
    no: function () { notes([330, 247], 'square', .05, .12); },
    trophy: function () { notes([784, 988, 1175, 1568], 'square', .04, .06); }
  };
  function sfx(n) { try { SFX[n](); } catch (e) {} }

  // ── Karlete y los logros ─────────────────────────────────────────────
  var sayEl = $('say'), sayT;
  function say(t) { t = T(t); $('say-text').textContent = t; sayEl.hidden = false; clearTimeout(sayT); sayT = setTimeout(function () { sayEl.hidden = true; }, 4000 + t.length * 35); }
  sayEl.addEventListener('click', function () { sayEl.hidden = true; });
  var toast = $('toast'), toastT;
  function achieve(k, title, text) {
    if (save.ach.indexOf(k) >= 0) return; save.ach.push(k); persist();
    toast.innerHTML = ''; toast.appendChild(el('b', null, '🏆 Logro: ' + title)); toast.appendChild(document.createTextNode(text));
    toast.hidden = false; sfx('trophy'); clearTimeout(toastT); toastT = setTimeout(function () { toast.hidden = true; }, 4500);
  }

  // ════════════════════════════════════════════════════════════════════
  //  EL CABALLERO (40×40)
  // ════════════════════════════════════════════════════════════════════
  var POTS = [['Azul Dama', '#2f4a8f'], ['Rojo Bretón', '#b8322a'], ['Oro Grial', '#c9a13c'], ['Plata lanza', '#b8bcc4'], ['Marrón caballo', '#6b4a2e'], ['Blanco hueso', '#efe4cc'], ['Negro', '#2b211c'], ['Verde peana', '#4f7a3a']];
  var PRIMER = 8, ALLC = POTS.map(function (p) { return p[1]; }).concat(['#8a8a8a']);
  var PARTS = [   // nombre, rectángulos [x, y, w, h] en orden de dibujo
    ['Peana', [[7, 35, 28, 2], [5, 37, 32, 2]]],
    ['Crin y cola', [[6, 21, 3, 2], [5, 23, 3, 6]]],
    ['Caballo', [[9, 21, 20, 7], [10, 28, 3, 7], [14, 28, 3, 6], [24, 28, 3, 6], [28, 28, 3, 7], [27, 14, 5, 8], [30, 11, 7, 5], [35, 15, 3, 3], [31, 9, 2, 2]]],
    ['Crin y cola', [[26, 12, 2, 8]]],
    ['Gualdrapa', [[9, 20, 20, 5], [9, 25, 3, 5], [26, 25, 3, 5]]],
    ['Lanza', [[29, 0, 2, 30], [28, 0, 4, 2]]],
    ['Banderola', [[31, 3, 7, 2], [31, 5, 5, 2], [31, 7, 3, 1]]],
    ['Armadura', [[15, 19, 4, 8], [15, 9, 9, 11], [23, 12, 6, 3], [16, 3, 7, 7]]],
    ['Sobrevesta', [[16, 11, 7, 9]]],
    ['Escudo', [[10, 10, 6, 10], [11, 20, 4, 1]]],
    ['Penacho', [[17, 0, 5, 3], [15, 1, 2, 4]]]
  ];
  var NAMES = []; PARTS.forEach(function (p) { if (NAMES.indexOf(p[0]) < 0) NAMES.push(p[0]); });
  var N = 40, region = new Int8Array(N * N).fill(-1);
  PARTS.forEach(function (p) { var r = NAMES.indexOf(p[0]); p[1].forEach(function (q) { for (var y = q[1]; y < q[1] + q[3]; y++) for (var x = q[0]; x < q[0] + q[2]; x++) if (x >= 0 && x < N && y >= 0 && y < N) region[y * N + x] = r; }); });
  var VISOR = [[17, 6, 5, 1]], visor = new Uint8Array(N * N);
  VISOR.forEach(function (q) { for (var x = q[0]; x < q[0] + q[2]; x++) visor[q[1] * N + x] = 1; });
  var col = new Uint8Array(N * N).fill(PRIMER), painted = {};
  var K = save.knight;
  if (K && K.c && K.c.length === N * N) { for (var i = 0; i < N * N; i++) col[i] = +K.c[i]; painted = K.p || {}; }
  var washed = !!(K && K.w), goodBrush = !!(K && K.g), pot = 0;
  var kc = $('knight'), kx = kc.getContext('2d');
  function hex(h, f) { var n = parseInt(h.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; r = Math.min(255, Math.round(r * f)); g = Math.min(255, Math.round(g * f)); b = Math.min(255, Math.round(b * f)); return 'rgb(' + r + ',' + g + ',' + b + ')'; }
  var flock = (function () { var a = new Uint8Array(N * N); for (var i = 0; i < a.length; i++) a[i] = Math.random() < .35 ? 1 : 0; return a; })();
  function renderKnight(ctx, scale) {
    ctx = ctx || kx; scale = scale || 1;
    ctx.clearRect(0, 0, N * scale, N * scale);
    for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
      var i = y * N + x, r = region[i];
      if (r < 0) {   // perfil
        var edge = (x > 0 && region[i - 1] >= 0) || (x < N - 1 && region[i + 1] >= 0) || (y > 0 && region[i - N] >= 0) || (y < N - 1 && region[i + N] >= 0);
        if (edge) { ctx.fillStyle = '#14121a'; ctx.fillRect(x * scale, y * scale, scale, scale); }
        continue;
      }
      var c = ALLC[col[i]], f = 1;
      if (washed && col[i] !== PRIMER) {
        if (y < N - 1 && region[i + N] !== r) f = .62; else if (x < N - 1 && region[i + 1] !== r) f = .78;
        else if (y > 0 && region[i - N] !== r) f = 1.25;
        if (r === 0 && col[i] === 7 && flock[i]) f = 1.35;
      }
      ctx.fillStyle = visor[i] ? '#14121a' : f === 1 ? c : hex(c, f);
      ctx.fillRect(x * scale, y * scale, scale, scale);
    }
  }
  function storeKnight() { var s = ''; for (var i = 0; i < col.length; i++) s += col[i]; save.knight = { c: s, p: painted, w: washed, g: goodBrush }; persist(); }
  function pct() { return Math.round(Object.keys(painted).length / NAMES.length * 100); }
  var msgEl = $('pt-msg'), washBtn = $('wash');
  function paintUi() {
    $('mini-pct').textContent = pct() + '%';
    washBtn.disabled = pct() < 100 || washed;
    $('pt-brush').textContent = T(goodBrush ? '· Pincel: el bueno (de adulto)' : '· Pincel: el de maquillaje de mi madre');
    all('.part-b').forEach(function (b) { var r = +b.dataset.r; b.classList.toggle('done', !!painted[r]); var sw = -1; for (var i = 0; i < N * N; i++) if (region[i] === r) { sw = col[i]; break; } b.style.setProperty('--sw', ALLC[sw]); });
  }
  // botes y partes
  var potsUl = $('pots');
  POTS.forEach(function (p, k) {
    var li = el('li'), b = el('button', 'pot' + (k === 0 ? ' on' : '')); b.type = 'button'; b.style.setProperty('--pc', p[1]); b.title = p[0]; b.setAttribute('aria-label', 'Bote: ' + p[0]);
    b.addEventListener('click', function () { pot = k; all('.pot').forEach(function (q) { q.classList.toggle('on', q === b); }); sfx('pot'); msgEl.textContent = T('Bote:') + ' ' + T(p[0]) + '. ' + T('Ahora elige qué pintar.'); });
    li.appendChild(b); potsUl.appendChild(li);
  });
  var partsUl = $('parts');
  NAMES.forEach(function (n, r) {
    var li = el('li'), b = el('button', 'part-b'); b.type = 'button'; b.dataset.r = r; b.appendChild(el('i')); b.appendChild(document.createTextNode(n));
    b.addEventListener('click', function () { paintRegion(r); });
    li.appendChild(b); partsUl.appendChild(li);
  });
  var SPILL_SAY = ['Te has salido. Como con doce años.', 'Pincel de maquillaje: precisión de brocha gorda.', 'Un poco de ' + 'pintura en la armadura. Lo llamaremos «barro de batalla».', 'Esa mancha ya es parte de la heráldica.'];
  var spills = 0;
  function paintRegion(r) {
    for (var i = 0; i < N * N; i++) if (region[i] === r) col[i] = pot;
    var first = !painted[r]; painted[r] = 1;
    var spilled = false;
    if (!goodBrush && Math.random() < .55) {   // te sales
      var cand = [];
      for (var j = 0; j < N * N; j++) { if (region[j] < 0 || region[j] === r) continue; var x = j % N, y = (j / N) | 0; if ((x > 0 && region[j - 1] === r) || (x < N - 1 && region[j + 1] === r) || (y > 0 && region[j - N] === r) || (y < N - 1 && region[j + N] === r)) cand.push(j); }
      for (var s = 0; s < 3 + ((Math.random() * 4) | 0) && cand.length; s++) col[cand.splice((Math.random() * cand.length) | 0, 1)[0]] = pot;
      spilled = cand.length >= 0; spills++;
    }
    washed = false; renderKnight(); storeKnight(); paintUi();
    sfx(spilled ? 'splat' : 'brush');
    msgEl.textContent = spilled ? T(SPILL_SAY[spills % SPILL_SAY.length]) + ' (' + T(NAMES[r]) + ')' : T(NAMES[r]) + ': ' + T(POTS[pot][0]) + '. ' + T('Capa plana, sin sombrear. Muy 1996.');
    if (first && pct() === 100) { msgEl.textContent = '¡Todo pintado! Ahora sí: «Lavado y luces». Lo que yo no sabía hacer con doce años.'; say('Pintado entero. Capas planas, colores que a veces no pegan… perfecto. Es mi caballero.'); achieve('flat', 'Capa base', 'Caballero pintado entero. Plano, sin sombra, y precioso. Como los míos de 1996.'); }
  }
  kc.addEventListener('click', function (e) {
    var b = kc.getBoundingClientRect(), x = Math.floor((e.clientX - b.left) / b.width * N), y = Math.floor((e.clientY - b.top) / b.height * N);
    var r = region[y * N + x];
    if (r == null || r < 0) { msgEl.textContent = 'Eso es la alfombrilla de corte. No se pinta (aunque yo lo hice).'; return; }
    paintRegion(r);
  });
  washBtn.addEventListener('click', function () {
    washed = true; sfx('wash'); renderKnight(); storeKnight(); paintUi();
    var was = goodBrush; goodBrush = true; storeKnight(); paintUi();
    msgEl.textContent = 'Lavado en los huecos, luces en los cantos y flock en la peana. Esto ya no lo pinta un niño de doce años.';
    achieve('wash', 'Listo para la batalla', 'Lavado, luces y peana. Treinta años después, ya sé lo que es el sombreado.');
    if (!was) say('Desbloqueado: el pincel bueno. El de maquillaje se lo devuelvo a mi madre (no se lo devuelvo).');
    var cOf = function (name) { var r = NAMES.indexOf(name); for (var i = 0; i < N * N; i++) if (region[i] === r) return col[i]; };
    var her = [cOf('Escudo'), cOf('Gualdrapa'), cOf('Sobrevesta')];
    if (her.indexOf(0) >= 0 && her.indexOf(1) >= 0) achieve('bret', 'Colores de Bretonia', 'Azul y rojo en la heráldica. La Dama del Lago aprueba tu caballero.');
  });
  $('strip').addEventListener('click', function () {
    col.fill(PRIMER); painted = {}; washed = false; renderKnight(); storeKnight(); paintUi(); sfx('wash');
    msgEl.textContent = 'Al bote de decapante. Todos lo hicimos alguna vez. Gris imprimación otra vez.';
  });
  renderKnight(); paintUi();
  if (pct() === 100 && washed) msgEl.textContent = 'Tu caballero, tal y como lo dejaste. Listo para cargar abajo del todo.';

  // ════════════════════════════════════════════════════════════════════
  //  FOTOS PIXELADAS (y los ejércitos en gris imprimación)
  // ════════════════════════════════════════════════════════════════════
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pixelize(img, done) {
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
      if (done) done(c, x, d);
    };
    if (img.complete && img.naturalWidth) go(); else img.addEventListener('load', go);
  }
  function prime(c, x, d) {   // gris imprimación
    var g = x.createImageData(d.width, d.height), a = d.data, b = g.data;
    for (var i = 0; i < a.length; i += 4) { var l = (a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11) * .55 + 70; l = Math.round(l / 24) * 24; b[i] = b[i + 1] = b[i + 2] = l; b[i + 3] = 255; }
    x.putImageData(g, 0, 0); return g;
  }
  var armies = all('.army'), armyData = {};
  function paintArmy(card, instant) {
    var id = card.dataset.army, ad = armyData[id]; if (!ad || card.classList.contains('painted')) return;
    card.classList.add('painted');
    var w = ad.color.width, h = ad.color.height, cols = 10, k = 0;
    function stroke() {
      k++; var cw = Math.ceil(w / cols) * k;
      ad.x.putImageData(ad.color, 0, 0, 0, 0, Math.min(w, cw + ((k % 2) ? 3 : 0)), h);
      if (k < cols) setTimeout(stroke, 70);
    }
    if (instant || reduced) ad.x.putImageData(ad.color, 0, 0); else { stroke(); sfx('brush'); }
  }
  function countArmies() { $('armies-n').textContent = save.armies.length + '/16'; }
  var ARMY_SAY = {
    'bretonia': '¡Bretonia! Azul, rojo y oro. Pour la Dame. Este lo pinto con los ojos cerrados (y se nota).',
    'hombres-lagarto': 'El ejército de mi amigo. Lo pinto con cariño… y con rencor por todas las palizas.',
    'skaven': 'Ratas. Piedra bruja verde. Huele a alcantarilla hasta en píxel.',
    'orcos-y-goblins': '¡WAAAGH! Verde sobre verde. Imposible salirse.',
    'enanos': 'Barbas, runas y rencor. Se pintan solos: todo es marrón y dorado.',
    'condes-vampiro': 'Esqueletos: hueso sobre hueso. El ejército de los que pintan rápido.'
  };
  armies.forEach(function (card) {
    var id = card.dataset.army, img = card.querySelector('img.prime');
    pixelize(img, function (c, x, d) {
      armyData[id] = { x: x, color: d }; prime(c, x, d);
      if (save.armies.indexOf(id) >= 0) paintArmy(card, true);
    });
    card.querySelector('.ar-paint').addEventListener('click', function () {
      if (!armyData[id]) return;
      paintArmy(card);
      if (save.armies.indexOf(id) < 0) { save.armies.push(id); persist(); countArmies(); }
      say(ARMY_SAY[id] || 'Pintado. Imprimación, capa base y a la vitrina. Ojalá fuera tan rápido de verdad.');
      if (save.armies.length === 1) achieve('army1', 'Primer ejército', 'Del gris imprimación al color. El momento más bonito del hobby.');
      if (id === 'bretonia') achieve('dame', 'Pour la Dame', 'Bretonia pintada. Mi ejército de toda la vida.');
      if (save.armies.length === 16) achieve('all16', 'El Viejo Mundo a color', 'Los dieciséis ejércitos pintados. Yo no lo he conseguido ni en treinta años.');
    });
  });
  countArmies();
  // el resto de imágenes: pixeladas normales
  var rest = all('img.px:not(.prime)');
  if (IO) { var pio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { pio.unobserve(e.target); e.target.loading = 'eager'; pixelize(e.target); } }); }, { rootMargin: '400px 0px' }); rest.forEach(function (i) { pio.observe(i); }); }
  else rest.forEach(function (i) { pixelize(i); });
  all('img.prime').forEach(function (i) { i.loading = 'eager'; });

  // ════════════════════════════════════════════════════════════════════
  //  2D6
  // ════════════════════════════════════════════════════════════════════
  var FACES = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'], diceBtn = $('dice'), rolls = 0;
  diceBtn.addEventListener('click', function () {
    var a = 1 + ((Math.random() * 6) | 0), b = 1 + ((Math.random() * 6) | 0), s = a + b; rolls++;
    diceBtn.classList.remove('roll'); void diceBtn.offsetWidth; diceBtn.classList.add('roll'); sfx('roll');
    setTimeout(function () {
      $('d1').textContent = FACES[a - 1]; $('d2').textContent = FACES[b - 1];
      var t = s === 2 ? '¡Doble uno! El trebuchet acaba de aplastar a tu propio general. Clásico.'
        : s === 12 ? '¡Doble seis! Los Caballeros del Grial cargan… y aun así los Saurus de mi amigo aguantan.'
        : s === 7 ? 'Siete. Ni fu ni fa. Como mis primeras capas de pintura.'
        : s <= 5 ? s + '. Prueba de liderazgo fallada. Mis campesinos huyen. Como siempre.'
        : s + '. La carga se queda a una pulgada. Discusión con la cinta métrica: veinte minutos.';
      say(t);
      if (s === 2) achieve('snake', 'Trebuchet fratricida', 'Doble uno. Ha muerto tu general. Por tu propia artillería.');
      if (rolls === 10) achieve('dice10', 'Tirador compulsivo', 'Diez tiradas. Ya puedes jugar una partida de cinco horas.');
    }, reduced ? 0 : 500);
  });

  // ════════════════════════════════════════════════════════════════════
  //  EL CAMBIO DE CAJAS (120×44)
  // ════════════════════════════════════════════════════════════════════
  var sc = $('swap'), sx = sc.getContext('2d'), swapped = false, swapT = 0, swapRaf = 0;
  var minis = [];
  for (var m = 0; m < 6; m++) minis.push({ kind: m % 2 ? 'liz' : 'kn', side: m < 3 ? 0 : 1, slot: m % 3 });
  function miniPos(mi, t) {
    var target = mi.kind === 'kn' ? 0 : 1;   // los caballeros a mi lado (izquierda), los lagartos al suyo
    var from = mi.side, to = swapped ? target : from, f = swapped ? Math.min(1, t) : 0;
    var x0 = 8 + from * 64 + mi.slot * 14 + (mi.kind === 'liz' ? 4 : 0), x1 = 8 + to * 64 + mi.slot * 14 + (mi.kind === 'liz' ? 4 : 0);
    var hop = Math.sin(f * Math.PI) * (from !== to ? 10 : 0);
    return [Math.round(x0 + (x1 - x0) * f), Math.round(24 - hop + (mi.kind === 'liz' ? 2 : 0))];
  }
  function drawMini(kind, x, y) {
    if (kind === 'kn') { sx.fillStyle = '#2f4a8f'; sx.fillRect(x, y, 6, 8); sx.fillStyle = '#b8322a'; sx.fillRect(x + 1, y + 2, 4, 4); sx.fillStyle = '#b8bcc4'; sx.fillRect(x + 1, y - 4, 4, 4); sx.fillStyle = '#6b4a2e'; sx.fillRect(x + 7, y - 8, 1, 16); }
    else { sx.fillStyle = '#4f7a3a'; sx.fillRect(x, y, 6, 6); sx.fillRect(x + 2, y - 4, 4, 4); sx.fillRect(x - 2, y + 4, 3, 2); sx.fillStyle = '#c9a13c'; sx.fillRect(x + 4, y - 3, 1, 1); sx.fillStyle = '#b8bcc4'; sx.fillRect(x + 6, y - 2, 1, 8); }
    sx.fillStyle = '#14121a'; sx.fillRect(x - 1, y + 8, 8, 2);
  }
  function drawSwap() {
    sx.fillStyle = '#1f3f31'; sx.fillRect(0, 0, 120, 44);
    sx.fillStyle = '#3e6b55'; sx.fillRect(58, 0, 2, 44);
    sx.fillStyle = '#c9a13c'; sx.fillRect(4, 38, 50, 3); sx.fillRect(66, 38, 50, 3);   // las dos cajas
    minis.forEach(function (mi) { var p = miniPos(mi, swapT); drawMini(mi.kind, p[0], p[1]); });
  }
  drawSwap();
  $('swap-b').addEventListener('click', function () {
    if (swapped) { say('Ya está hecho. Ni se te ocurra deshacerlo: treinta años de amistad dependen de ese cambio.'); sfx('no'); return; }
    swapped = true; swapT = 0; sfx('swap');
    (function anim() { swapT += reduced ? 1 : .05; drawSwap(); if (swapT < 1) swapRaf = requestAnimationFrame(anim); else { say('Yo todos los Bretonianos, él todos los Hombres Lagarto. Ejército puro desde el primer día.'); achieve('swap', 'El gran trueque', 'Dos ejércitos completos sin gastar un duro más. Negociación de nivel 1996.'); } })();
  });

  // ════════════════════════════════════════════════════════════════════
  //  EL MAPA DEL VIEJO MUNDO: arde con el Fin y renace con The Old World
  // ════════════════════════════════════════════════════════════════════
  var MW = 200, MH = 100;
  function vnoise(seed) {   // ruido de valor suavizado, rejilla 8 px
    var G = 8, gw = MW / G + 2, gh = MH / G + 2, g = [], s = seed;
    for (var i = 0; i < gw * gh; i++) { s = (s * 16807) % 2147483647; g.push(s / 2147483647); }
    return function (x, y) {
      var gx = x / G, gy = y / G, x0 = gx | 0, y0 = gy | 0, fx = gx - x0, fy = gy - y0;
      var a = g[y0 * gw + x0], b = g[y0 * gw + x0 + 1], c = g[(y0 + 1) * gw + x0], d = g[(y0 + 1) * gw + x0 + 1];
      fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
      return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
    };
  }
  var n1 = vnoise(1996), n2 = vnoise(2015), n3 = vnoise(2024), land = new Uint8Array(MW * MH), burnT = new Float32Array(MW * MH), rift = new Uint8Array(MW * MH);
  for (var yy = 0; yy < MH; yy++) for (var xx = 0; xx < MW; xx++) {
    var i2 = yy * MW + xx, dx = (xx - 100) / 90, dy = (yy - 52) / 48, d = Math.sqrt(dx * dx + dy * dy);
    var v = n1(xx, yy) * .7 + n2(xx * 2 % MW, yy * 2 % MH) * .3 - d * .55;
    land[i2] = v > .05 ? (v > .32 ? 2 : 1) : 0;   // 0 mar, 1 llanura, 2 bosque/montaña
    burnT[i2] = Math.min(1, Math.max(0, (1 - (xx / MW * .5 + (1 - yy / MH) * .5)) * .8 + n3(xx, yy) * .35));   // arde desde el noreste (los Desiertos del Caos)
    rift[i2] = Math.abs(n2(xx, yy) - .5) < .025 ? 1 : 0;
  }
  var SITES = [[40, 50, 'b'], [105, 45, 'i'], [128, 70, 'e'], [150, 30, 'k']];   // Bretonia, Imperio, enanos, Kislev
  function drawMap(ctx, p, mode) {
    var img = ctx.createImageData(MW, MH), a = img.data, t = Date.now() / 120 | 0;
    for (var i = 0; i < MW * MH; i++) {
      var L = land[i], r, g, b, x = i % MW;
      if (!L) { var wave = ((i + t) % 37 === 0); r = 52; g = 80; b = wave ? 150 : 122; }
      else if (L === 1) { r = 79; g = 122; b = 58; } else { r = 47; g = 90; b = 70; }
      if (mode === 'burn' && L) {
        var bt = burnT[i];
        if (p > bt + .18) { r = 42; g = 34; b = 36; if (p > .8 && rift[i]) { r = 91; g = 60; b = 143; } }
        else if (p > bt) { var fl = (i * 7 + t) % 3; r = fl ? 217 : 242; g = fl === 1 ? 84 : fl ? 140 : 193; b = fl ? 43 : 78; }
      }
      if (mode === 'reborn' && L && x > p * MW) { var gr = (r + g + b) / 3 * .6; r = g = b = gr; }
      var k = i * 4; a[k] = r; a[k + 1] = g; a[k + 2] = b; a[k + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    if (mode === 'reborn' || p < .55) SITES.forEach(function (s) {   // castillos y banderas
      if (mode === 'reborn' && s[0] > p * MW) return;
      ctx.fillStyle = '#efe0bc'; ctx.fillRect(s[0], s[1], 5, 4); ctx.fillRect(s[0], s[1] - 2, 1, 2); ctx.fillRect(s[0] + 4, s[1] - 2, 1, 2);
      ctx.fillStyle = s[2] === 'b' ? '#2f4a8f' : s[2] === 'k' ? '#b8322a' : '#c9a13c'; ctx.fillRect(s[0] + 2, s[1] - 6, 1, 6); ctx.fillRect(s[0] + 3, s[1] - 6, 3, 2);
    });
  }
  var endSec = $('fin-tiempos'), mapEnd = $('map-end').getContext('2d'), mapLbl = $('map-lbl'), endOn = false, lastP = -1;
  var owC = $('map-ow').getContext('2d'), owP = 0, owDone = false;
  drawMap(mapEnd, 0, 'burn'); drawMap(owC, 0, 'reborn');
  function endP() { var r = endSec.getBoundingClientRect(); return Math.min(1, Math.max(0, (innerHeight * .6 - r.top) / (r.height * .75))); }
  function endTick() {
    if (!endOn) return;
    var p = endP();
    drawMap(mapEnd, p, 'burn');
    endSec.style.setProperty('--dark', (p * .85).toFixed(2));
    mapLbl.textContent = p < .2 ? T('El Viejo Mundo · 2014') : p < .9 ? T('El Viejo Mundo arde') + ' · ' + Math.round(p * 100) + '%' : T('Lo que queda · 2015');
    if (p > .95 && lastP <= .95) { sfx('burn'); achieve('end', 'El Fin de los Tiempos', 'Has visto arder el Viejo Mundo entero. Treinta y dos años, cinco libros.'); }
    lastP = p;
  }
  setInterval(function () { if (endOn && !document.hidden) endTick(); }, reduced ? 1000 : 150);
  if (IO) {
    new IntersectionObserver(function (es) { endOn = es[0].isIntersecting; }).observe(endSec);
    new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting || owDone) return; owDone = true;
      (function rise() { owP = Math.min(1, owP + (reduced ? 1 : .03)); drawMap(owC, owP, 'reborn'); if (owP < 1) setTimeout(rise, 60); else say('El Viejo Mundo respira de nuevo. Y Bretonia, en el lanzamiento. Lo sabía.'); })();
    }, { threshold: .5 }).observe($('map-ow'));
    var bio = new IntersectionObserver(function (es) { es.forEach(function (e, k) { if (e.isIntersecting) { bio.unobserve(e.target); setTimeout(function () { e.target.classList.add('lit'); }, k * 150); } }); }, { threshold: .6 });
    all('.tome').forEach(function (t) { bio.observe(t); });
  } else { endOn = true; drawMap(owC, 1, 'reborn'); }

  // ════════════════════════════════════════════════════════════════════
  //  ¡POR LA DAMA! — la carga con TU caballero
  // ════════════════════════════════════════════════════════════════════
  var cav = $('cavalry'), charging = false;
  function charge(n) {
    if (charging) return; charging = true; sfx('trumpet'); setTimeout(function () { sfx('hooves'); }, 500);
    var base = document.createElement('canvas'); base.width = N; base.height = N; renderKnight(base.getContext('2d'), 1);
    for (var k = 0; k < n; k++) {
      var c = document.createElement('canvas'); c.width = N; c.height = N; c.getContext('2d').drawImage(base, 0, 0);
      c.style.animationDelay = (k * 180) + 'ms'; c.style.bottom = (k % 2 ? 4 : 24) + 'px'; c.style.transform = 'translateX(-160px)';
      cav.appendChild(c);
    }
    setTimeout(function () { cav.innerHTML = ''; charging = false; }, 2600 + n * 180 + 200);
    achieve('charge', '¡Por la Dama!', 'Carga de caballería con tu propio caballero. Lo ha pintado un niño de doce años y se nota. Gloria.');
  }
  $('charge').addEventListener('click', function () {
    charge(reduced ? 0 : 6);
    say(pct() < 100 ? '¡Por la Dama! … Con caballeros en gris imprimación. Como en mis primeras partidas.' : '¡Por la Dama! Tus caballeros cargan contra todo lo que se mueva. Que es lo que tienen que hacer.');
  });

  // ── Pestañas ─────────────────────────────────────────────────────────
  var tabs = all('.tabs a'), secs = tabs.map(function (a) { return document.querySelector(a.getAttribute('href')); }), tk = false;
  function onScroll() {
    var mid = innerHeight * .5, cur = -1;
    secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < mid) cur = i; });
    tabs.forEach(function (a, i) { a.classList.toggle('on', i === cur); });
  }
  addEventListener('scroll', function () { if (!tk) { tk = true; requestAnimationFrame(function () { tk = false; onScroll(); }); } }, { passive: true });
  onScroll();

  // ── Konami: carga de los Caballeros del Grial (doce) ─────────────────
  var KON = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'], kp = 0;
  document.addEventListener('keydown', function (e) {
    var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    kp = k === KON[kp] ? kp + 1 : (k === KON[0] ? 1 : 0);
    if (kp === KON.length) { kp = 0; charge(reduced ? 0 : 12); say('↑↑↓↓←→←→BA… ¡Doce Caballeros del Grial! Ni en el torneo más caro del mundo. Pour la Dame!'); achieve('grail', 'Caballeros del Grial', 'Doce de golpe. Mi paga semanal de 1996 da para medio.'); }
  });

  // ── Pestaña del navegador, sonido y flexo ────────────────────────────
  var TITLE = document.title;
  document.addEventListener('visibilitychange', function () { document.title = document.hidden ? '🖌 Secando la pintura… — Freakonia' : TITLE; });
  var sndBtn = $('snd');
  function paintSnd() { var on = window.FK && FK.sound && FK.sound.on(); sndBtn.textContent = on ? '🔊 Sí' : '🔈 No'; sndBtn.setAttribute('aria-pressed', on ? 'true' : 'false'); }
  if (window.FK && FK.sound) sndBtn.addEventListener('click', function () { FK.sound.set(!FK.sound.on()); paintSnd(); setTimeout(function () { sfx('pot'); }, 60); });
  else sndBtn.hidden = true;
  paintSnd();
  var lamp = $('lamp');
  function paintLamp() { var d = window.FK ? FK.time() === 'day' : true; lamp.textContent = d ? '☀' : '☾'; lamp.setAttribute('aria-label', d ? 'Es de día: apagar la luz' : 'Es de noche: encender la luz'); }
  if (window.FK) { lamp.addEventListener('click', function () { FK.toggleTime(); sfx('blip'); }); FK.onTime(paintLamp); }
  paintLamp();
})();
