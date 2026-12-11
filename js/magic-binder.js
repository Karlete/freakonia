/* Freakonia 2.0 · Magic = «la carpeta» (magic.html)
   · Reserva de maná en el marcador (blanco, azul, negro, rojo, verde). Se consigue:
     girando las cartas de los pilares (vuelven a enderezarse a los 8 s), girando las fundas de las ediciones (una vez cada una),
     eligiendo tu color y «jugando una tierra» al llegar a cada hoja.
   · Sobres de 8 cartas (1 tierra, 4 comunes, 2 infrecuentes, 1 rara; a veces foil; la Black Lotus, casi nunca).
     El primero es gratis; los demás cuestan 3 de maná. Lo que sale va a «tu archivador» del final.
   · El ciber de Cánovas: Magic en las mesas del fondo y Counter-Strike en LAN (canvas a 10 fps).
   · Ilustraciones de las cartas: generadas en píxel (simétricas por nombre), nada de arte oficial.
   Guardado en localStorage 'fk_magic'. Sonido: FK.sound (apagado por defecto). */
(function () {
  'use strict';
  document.documentElement.classList.add('js');
  var $ = function (id) { return document.getElementById(id); };
  var reduced = window.FK ? FK.reduced : false, IO = 'IntersectionObserver' in window;
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  var save = {};
  try { save = JSON.parse(localStorage.getItem('fk_magic') || '{}'); } catch (e) {}
  save.ach = save.ach || []; save.col = save.col || {}; save.packs = save.packs || 0;
  save.mana = save.mana || { w: 0, u: 0, b: 0, r: 0, g: 0 };
  function persist() { try { localStorage.setItem('fk_magic', JSON.stringify(save)); } catch (e) {} }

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
  var MANA_F = { w: 880, u: 660, b: 330, r: 523, g: 392 };
  var SFX = {
    blip: function () { tone('square', 880, 880, .04, .05); },
    mana: function (m) { var f = MANA_F[m] || 660; tone('triangle', f, f * 1.5, .06, .18); tone('square', f * 2, f * 2, .02, .08, .05); },
    tap: function () { noise(.05, .08, 2500); },
    tear: function () { noise(.35, .1, 3000, 0, 'highpass'); noise(.2, .06, 1200, .2); },
    deal: function () { noise(.03, .06, 4000); },
    flip: function () { noise(.04, .07, 2200); tone('square', 600, 900, .02, .05); },
    rare: function () { notes([784, 988, 1319], 'square', .045, .07); },
    lotus: function () { notes([523, 659, 784, 1047, 784, 1047, 1319, 1568], 'square', .05, .09); },
    no: function () { notes([330, 247], 'square', .05, .12); },
    life: function () { tone('sawtooth', 220, 110, .05, .15); },
    shot: function () { noise(.12, .1, 1600); tone('square', 120, 60, .05, .1); },
    trophy: function () { notes([784, 988, 1175, 1568], 'square', .04, .06); }
  };
  function sfx(n, a) { try { SFX[n](a); } catch (e) {} }

  // ── Karlete, logros y puntos flotantes ───────────────────────────────
  var sayEl = $('say'), sayT;
  function say(t) { $('say-text').textContent = t; sayEl.hidden = false; clearTimeout(sayT); sayT = setTimeout(function () { sayEl.hidden = true; }, 4000 + t.length * 35); }
  sayEl.addEventListener('click', function () { sayEl.hidden = true; });
  var toast = $('toast'), toastT;
  function achieve(k, title, text) {
    if (save.ach.indexOf(k) >= 0) return; save.ach.push(k); persist();
    toast.innerHTML = ''; toast.appendChild(el('b', null, '🏆 Logro: ' + title)); toast.appendChild(document.createTextNode(text));
    toast.hidden = false; sfx('trophy'); clearTimeout(toastT); toastT = setTimeout(function () { toast.hidden = true; }, 4500);
  }
  function floatAt(node, txt) {
    var r = node.getBoundingClientRect(), p = el('span', 'pt', txt);
    p.style.left = Math.round(r.left + r.width / 2 - 20) + 'px'; p.style.top = Math.round(r.top + 10) + 'px';
    $('pts').appendChild(p); setTimeout(function () { p.remove(); }, 1000);
  }

  // ════════════════════════════════════════════════════════════════════
  //  MANÁ
  // ════════════════════════════════════════════════════════════════════
  var COLORS = ['w', 'u', 'b', 'r', 'g'], pool = document.querySelector('.pool');
  function totalMana() { return COLORS.reduce(function (s, k) { return s + save.mana[k]; }, 0); }
  function paintMana(k) {
    COLORS.forEach(function (c) { $('m-' + c).textContent = save.mana[c]; });
    if (k) { var p = pool.querySelector('.pip.' + k); p.classList.remove('add'); void p.offsetWidth; p.classList.add('add'); }
  }
  function addMana(k, node) {
    save.mana[k] = Math.min(99, save.mana[k] + 1); persist(); paintMana(k); sfx('mana', k);
    if (node) floatAt(node, '+1');
    if (totalMana() >= 15) achieve('pool', 'Reserva llena', 'Quince de maná. En 1996 con esto bajabas el Shivan Dragon y aún te sobraba para hablar mal del rival.');
  }
  function spendMana(n) {   // del color que más haya
    if (totalMana() < n) return false;
    for (var i = 0; i < n; i++) { var k = COLORS.slice().sort(function (a, b) { return save.mana[b] - save.mana[a]; })[0]; save.mana[k]--; }
    persist(); paintMana(); return true;
  }
  paintMana();

  // ── Fotos pixeladas (tramado Bayer 4×4) ──────────────────────────────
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
  if (IO) { var pio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { pio.unobserve(e.target); e.target.loading = 'eager'; pixelize(e.target); } }); }, { rootMargin: '400px 0px' }); all('img.px').forEach(function (i) { pio.observe(i); }); }
  else all('img.px').forEach(pixelize);

  // ════════════════════════════════════════════════════════════════════
  //  LAS CARTAS (nombres reales de la era clásica; arte generado)
  // ════════════════════════════════════════════════════════════════════
  var CARDS = [
    { id: 'plains', n: 'Llanura', c: 'w', r: 'c', t: 'Tierra básica', land: 1 },
    { id: 'island', n: 'Isla', c: 'u', r: 'c', t: 'Tierra básica', land: 1 },
    { id: 'swamp', n: 'Pantano', c: 'b', r: 'c', t: 'Tierra básica', land: 1 },
    { id: 'mountain', n: 'Montaña', c: 'r', r: 'c', t: 'Tierra básica', land: 1 },
    { id: 'forest', n: 'Bosque', c: 'g', r: 'c', t: 'Tierra básica', land: 1 },
    { id: 'pacifism', n: 'Pacifism', c: 'w', r: 'c', t: 'Encantamiento' },
    { id: 'brainstorm', n: 'Brainstorm', c: 'u', r: 'c', t: 'Instantáneo' },
    { id: 'manowar', n: "Man-o'-War", c: 'u', r: 'c', t: 'Criatura' },
    { id: 'ritual', n: 'Dark Ritual', c: 'b', r: 'c', t: 'Instantáneo' },
    { id: 'hymn', n: 'Hymn to Tourach', c: 'b', r: 'c', t: 'Conjuro' },
    { id: 'ebon', n: 'Order of the Ebon Hand', c: 'b', r: 'c', t: 'Criatura' },
    { id: 'bolt', n: 'Lightning Bolt', c: 'r', r: 'c', t: 'Instantáneo' },
    { id: 'growth', n: 'Giant Growth', c: 'g', r: 'c', t: 'Instantáneo' },
    { id: 'elves', n: 'Llanowar Elves', c: 'g', r: 'c', t: 'Criatura' },
    { id: 'sliver', n: 'Muscle Sliver', c: 'g', r: 'c', t: 'Criatura' },
    { id: 'thopter', n: 'Ornithopter', c: 'a', r: 'c', t: 'Artefacto' },
    { id: 'swords', n: 'Swords to Plowshares', c: 'w', r: 'u', t: 'Instantáneo' },
    { id: 'serra', n: 'Serra Angel', c: 'w', r: 'u', t: 'Criatura' },
    { id: 'counter', n: 'Counterspell', c: 'u', r: 'u', t: 'Instantáneo' },
    { id: 'force', n: 'Force of Will', c: 'u', r: 'u', t: 'Instantáneo' },
    { id: 'whispers', n: 'Whispers of the Muse', c: 'u', r: 'u', t: 'Instantáneo' },
    { id: 'sengir', n: 'Sengir Vampire', c: 'b', r: 'u', t: 'Criatura' },
    { id: 'moon', n: 'Blood Moon', c: 'r', r: 'u', t: 'Encantamiento' },
    { id: 'wrath', n: 'Wrath of God', c: 'w', r: 'r', t: 'Conjuro', say: 'Wrath of God: se mueren todas las criaturas. Las tuyas también. Como en los torneos caseros.' },
    { id: 'kraken', n: 'Polar Kraken', c: 'u', r: 'r', t: 'Criatura', say: 'Polar Kraken. Ice Age, mi entrada. Once de fuerza y un mantenimiento que te dejaba sin tierras.' },
    { id: 'necro', n: 'Necropotence', c: 'b', r: 'r', t: 'Encantamiento', say: '¡Necropotence! Pagas vida y robas cartas. Así viví 1996: sin dormir y robando sobres.' },
    { id: 'vtutor', n: 'Vampiric Tutor', c: 'b', r: 'r', t: 'Instantáneo', say: 'Vampiric Tutor: busca la carta que quieras. Ojalá existiera para los cromos de la NBA.' },
    { id: 'shivan', n: 'Shivan Dragon', c: 'r', r: 'r', t: 'Criatura', say: 'Shivan Dragon. En Cánovas, el que lo tenía era el rey de la mesa del fondo. Durante una semana.' },
    { id: 'ball', n: 'Ball Lightning', c: 'r', r: 'r', t: 'Criatura', say: 'Ball Lightning: seis de daño y se muere. Como yo un viernes después del Counter.' },
    { id: 'grind', n: 'Grindstone', c: 'a', r: 'r', t: 'Artefacto', say: 'Grindstone. De Tempest, mi última era. Molía mazos y amistades.' },
    { id: 'rack', n: 'Scroll Rack', c: 'a', r: 'r', t: 'Artefacto', say: 'Scroll Rack. De Tempest. Para ordenar la mano, que es más de lo que hago con mi cuarto.' },
    { id: 'led', n: "Lion's Eye Diamond", c: 'a', r: 'r', t: 'Artefacto', say: "Lion's Eye Diamond. En los 90 alguien lo cambiaba por dos infrecuentes. Hoy vale un riñón." },
    { id: 'lotus', n: 'Black Lotus', c: 'a', r: 'm', t: 'Artefacto', say: '¡¿BLACK LOTUS?! … Vale, es de un sobre de una web pixelada. Pero aquí cuenta. Me tiemblan las manos.' }
  ];
  var BY = {}; CARDS.forEach(function (c) { BY[c.id] = c; });
  var PAL = {
    w: ['#f2e6c0', '#d9c98f', '#8a7a4a'], u: ['#5f93c8', '#3c5a8f', '#1d2a4a'], b: ['#5a4a5e', '#3a2f40', '#14121a'],
    r: ['#d9542b', '#a83a1f', '#4a1a10'], g: ['#5a8f5e', '#3e6b50', '#1d3a26'], a: ['#a8a090', '#7a7468', '#3a3632']
  };
  function seed(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return function () { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1000) / 1000; }; }
  function drawArt(cv, card) {
    var x = cv.getContext('2d'), W = 20, H = 14, p = PAL[card.c] || PAL.a, rnd = seed(card.id);
    cv.width = W; cv.height = H;
    if (card.land) {
      x.fillStyle = card.c === 'b' ? '#2a2430' : card.c === 'r' ? '#e0a070' : '#9ec7d8'; x.fillRect(0, 0, W, H);   // cielo
      if (card.c === 'w') { x.fillStyle = '#f2c14e'; x.fillRect(14, 2, 3, 3); x.fillStyle = '#d9c98f'; x.fillRect(0, 9, W, 5); x.fillStyle = '#8a7a4a'; for (var i = 0; i < W; i += 3) x.fillRect(i, 10 + (i % 2), 1, 1); }
      if (card.c === 'u') { x.fillStyle = '#3c5a8f'; x.fillRect(0, 8, W, 6); x.fillStyle = '#5a8f5e'; x.fillRect(6, 6, 8, 2); x.fillRect(8, 5, 4, 1); x.fillStyle = '#fff8e6'; x.fillRect(2, 10, 3, 1); x.fillRect(13, 12, 3, 1); }
      if (card.c === 'b') { x.fillStyle = '#3a4a2e'; x.fillRect(0, 10, W, 4); x.fillStyle = '#14121a'; x.fillRect(4, 4, 1, 7); x.fillRect(3, 5, 3, 1); x.fillRect(15, 3, 1, 8); x.fillRect(14, 5, 3, 1); x.fillStyle = '#c9a13c'; x.fillRect(10, 2, 1, 1); }
      if (card.c === 'r') { x.fillStyle = '#4a1a10'; x.beginPath(); x.moveTo(0, 14); x.lineTo(7, 3); x.lineTo(11, 8); x.lineTo(14, 5); x.lineTo(20, 14); x.fill(); x.fillStyle = '#fff8e6'; x.fillRect(6, 4, 2, 1); x.fillRect(13, 6, 2, 1); }
      if (card.c === 'g') { x.fillStyle = '#3e6b50'; x.fillRect(0, 11, W, 3); for (var t = 0; t < 4; t++) { var tx = 2 + t * 5; x.fillStyle = '#1d3a26'; x.fillRect(tx, 4 + (t % 2), 3, 6); x.fillStyle = '#5a4030'; x.fillRect(tx + 1, 10, 1, 2); } }
      return;
    }
    // fondo en bandas
    x.fillStyle = p[0]; x.fillRect(0, 0, W, H); x.fillStyle = p[1]; x.fillRect(0, 9, W, 5);
    for (var k = 0; k < 6; k++) { x.fillStyle = p[1]; x.fillRect((rnd() * W) | 0, (rnd() * 8) | 0, 1, 1); }
    if (card.id === 'lotus') {   // la flor, a mano
      x.fillStyle = '#14121a'; x.fillRect(0, 0, W, H); x.fillStyle = '#2a2430';
      [[9, 2], [8, 3], [10, 3], [6, 5], [12, 5], [7, 6], [11, 6], [9, 4], [9, 5], [8, 7], [10, 7], [9, 8]].forEach(function (q) { x.fillRect(q[0], q[1], 2, 2); });
      x.fillStyle = '#5a4a5e'; x.fillRect(9, 6, 2, 2); x.fillStyle = '#c9a13c'; x.fillRect(9, 10, 2, 3); return;
    }
    // bicho/símbolo simétrico 9×9 generado por el nombre
    var ox = 5, oy = 2, ink = p[2];
    for (var yy = 0; yy < 9; yy++) for (var xx = 0; xx < 5; xx++) {
      if (rnd() > (yy < 2 || yy > 7 ? .7 : .45)) { x.fillStyle = ink; x.fillRect(ox + xx, oy + yy, 1, 1); x.fillRect(ox + 8 - xx, oy + yy, 1, 1); }
    }
    if (card.t === 'Criatura') { x.fillStyle = '#fff8e6'; x.fillRect(ox + 2, oy + 3, 1, 1); x.fillRect(ox + 6, oy + 3, 1, 1); }
  }
  function cardEl(card, opts) {
    opts = opts || {};
    var b = el(opts.tag || 'button', 'mcard' + (card.r === 'r' || card.r === 'm' ? ' rare' : '') + (opts.foil ? ' foil' : '') + (opts.back ? ' back' : ''));
    if (b.tagName === 'BUTTON') b.type = 'button';
    b.appendChild(el('span', 'mn', card.n));
    var cv = el('canvas'); cv.setAttribute('aria-hidden', 'true'); drawArt(cv, card); b.appendChild(cv);
    var t = el('span', 'mt'); t.appendChild(el('span', null, card.t)); var r = el('i', 'rar ' + card.r); r.title = { c: 'Común', u: 'Infrecuente', r: 'Rara', m: 'Mítica' }[card.r]; t.appendChild(r); b.appendChild(t);
    b.setAttribute('aria-label', opts.back ? 'Carta boca abajo: pulsa para voltearla' : card.n + ' — ' + card.t + ' (' + r.title + ')');
    return b;
  }

  // ════════════════════════════════════════════════════════════════════
  //  EL SOBRE
  // ════════════════════════════════════════════════════════════════════
  var packBtn = $('pack'), pull = $('pull'), msg = $('bs-msg'), flipAll = $('flip-all'), again = $('to-binder'), forceLotus = false, open = [];
  again.textContent = '🃏 Otro sobre';
  (function drawPack() {
    var x = $('pack-c').getContext('2d'), W = 48, H = 72;
    x.fillStyle = '#2b211c'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#43365c'; x.fillRect(2, 4, W - 4, H - 8);
    for (var i = 0; i < W; i += 4) { x.fillStyle = '#9ec7d8'; x.fillRect(i, 0, 2, 3); x.fillRect(i + 2, H - 3, 2, 3); }   // dientes del envoltorio
    x.fillStyle = '#c9a13c'; x.fillRect(6, 10, W - 12, 2); x.fillRect(6, 54, W - 12, 2);
    var cols = ['#f2e6c0', '#5f93c8', '#5a4a5e', '#d9542b', '#5a8f5e'];
    cols.forEach(function (c, k) { var a = k / 5 * Math.PI * 2 - Math.PI / 2; x.fillStyle = c; x.fillRect(Math.round(24 + Math.cos(a) * 12) - 3, Math.round(32 + Math.sin(a) * 12) - 3, 6, 6); });
    x.fillStyle = '#1d1729'; x.fillRect(20, 28, 8, 8); x.fillStyle = '#c9a13c'; x.fillRect(22, 30, 4, 4);
    x.fillStyle = '#9ec7d8'; x.fillRect(8, 15, 2, 10); x.fillRect(10, 15, 1, 4);   // brillo del plástico
    x.fillStyle = '#c9a13c'; for (var s = 0; s < 6; s++) x.fillRect(10 + s * 5, 60, 3, 3);   // «8 cartas»
  })();
  function pick(r) { var pool = CARDS.filter(function (c) { return c.r === r && !c.land; }); return pool[(Math.random() * pool.length) | 0]; }
  function genPack() {
    var lands = CARDS.filter(function (c) { return c.land; }), out = [];
    out.push(lands[(Math.random() * lands.length) | 0]);
    var used = {};
    for (var i = 0; i < 4; i++) { var c; do { c = pick('c'); } while (used[c.id]); used[c.id] = 1; out.push(c); }
    for (var j = 0; j < 2; j++) { var u; do { u = pick('u'); } while (used[u.id]); used[u.id] = 1; out.push(u); }
    out.push(forceLotus || Math.random() < 1 / 120 ? BY.lotus : pick('r'));
    var foil = forceLotus ? 7 : Math.random() < 1 / 5 ? 1 + ((Math.random() * 7) | 0) : -1;
    forceLotus = false;
    return out.map(function (c, k) { return { card: c, foil: k === foil, shown: false }; });
  }
  function addToCol(card) { save.col[card.id] = (save.col[card.id] || 0) + 1; }
  function openPack() {
    if (save.packs > 0 && !spendMana(3)) {
      sfx('no'); pool.classList.remove('short'); void pool.offsetWidth; pool.classList.add('short');
      msg.textContent = 'Te falta maná: un sobre cuesta 3. Gira cartas de los pilares o de las ediciones.';
      say('Sin maná no hay sobre. En 1996 era sin pelas no hay sobre. Gira cartas, que algo sale.');
      return;
    }
    save.packs++; persist(); paintCounts();
    packBtn.classList.add('tear'); sfx('tear');
    setTimeout(function () {
      packBtn.classList.remove('tear'); packBtn.hidden = true;
      open = genPack(); pull.innerHTML = '';
      open.forEach(function (o, i) {
        var li = el('li'); li.style.animationDelay = (reduced ? 0 : i * 80) + 'ms';
        var b = cardEl(o.card, { back: true, foil: o.foil }); o.el = b;
        b.addEventListener('click', function () { reveal(o); });
        li.appendChild(b); pull.appendChild(li);
        setTimeout(function () { sfx('deal'); }, i * 80);
      });
      flipAll.hidden = false; again.hidden = true;
      msg.textContent = 'Pulsa cada carta para voltearla. La rara, la última. Como manda la tradición.';
      achieve('pack', 'Primer sobre', 'Ese olor a plástico de sobre recién abierto. Bueno, aquí no huele. Imagínatelo.');
    }, reduced ? 0 : 450);
  }
  function reveal(o) {
    if (o.shown) return; o.shown = true;
    var b = o.el; b.classList.add('turn'); sfx('flip');
    setTimeout(function () {
      b.classList.remove('back'); b.setAttribute('aria-label', o.card.n + ' — ' + o.card.t);
      addToCol(o.card); persist(); paintCounts(); paintAlbum(o.card.id);
      if (o.card.id === 'lotus') { sfx('lotus'); say(o.card.say); achieve('lotus', 'Black Lotus', 'La carta más famosa de la historia, en tu archivador. Pixelada, pero tuya.'); }
      else if (o.card.r === 'r') { sfx('rare'); say(o.card.say || 'Una rara. En el instituto esto se cambiaba por tres infrecuentes y un bocadillo.'); }
      if (o.foil) achieve('foil', 'Foil', 'Una carta brillante. En los 90 no existían; aquí sí, que esto es mi archivador.');
      if (open.every(function (q) { return q.shown; })) done();
    }, reduced ? 0 : 150);
  }
  function done() {
    flipAll.hidden = true; again.hidden = false;
    msg.textContent = save.packs > 1 || totalMana() >= 3 ? 'Al archivador (abajo del todo). Otro sobre: 3 de maná.' : 'Al archivador (abajo del todo). El siguiente cuesta 3 de maná: gira cartas para conseguirlo.';
  }
  packBtn.addEventListener('click', openPack);
  flipAll.addEventListener('click', function () { open.forEach(function (o, i) { setTimeout(function () { reveal(o); }, reduced ? 0 : i * 120); }); });
  again.addEventListener('click', function () { pull.innerHTML = ''; packBtn.hidden = false; again.hidden = true; openPack(); });

  // ── El archivador del final ──────────────────────────────────────────
  var grid = $('al-grid'), ORDER = { w: 0, u: 1, b: 2, r: 3, g: 4, a: 5 };
  var SORTED = CARDS.slice().sort(function (a, b) { return (a.land - b.land) || (ORDER[a.c] - ORDER[b.c]) || a.n.localeCompare(b.n); });
  function paintCounts() {
    $('packs-n').textContent = save.packs;
    $('cards-n').textContent = Object.keys(save.col).reduce(function (s, k) { return s + save.col[k]; }, 0);
  }
  function paintAlbum(newId) {
    var have = SORTED.filter(function (c) { return save.col[c.id]; });
    $('al-n').textContent = '· ' + have.length + ' de ' + CARDS.length + ' cartas distintas';
    $('al-empty').hidden = have.length > 0;
    grid.innerHTML = '';
    if (!have.length) return;
    SORTED.forEach(function (c) {
      var li = el('li');
      if (save.col[c.id]) {
        var m = cardEl(c, { tag: 'div' }); m.setAttribute('role', 'img');
        if (save.col[c.id] > 1) m.appendChild(el('span', 'cnt', '×' + save.col[c.id]));
        li.appendChild(m); if (c.id === newId) li.className = 'new';
      } else { var s = el('div', 'slot', '?'); s.setAttribute('aria-label', 'Hueco vacío'); s.setAttribute('role', 'img'); li.appendChild(s); }
      grid.appendChild(li);
    });
    if (have.length >= 10) achieve('ten', 'Diez distintas', 'Diez cartas distintas. Ya puedes hacer un mazo malo. Como los míos.');
    if (have.length >= CARDS.length - 1) achieve('full', 'Archivador completo', 'Todas (bueno, menos la Lotus, quizá). Yo nunca lo conseguí. Enhorabuena, supongo.');
  }
  paintCounts(); paintAlbum();
  if (!save.packs) msg.textContent = 'Pulsa el sobre. El primero es gratis; los demás, 3 de maná.';
  else msg.textContent = 'Cada sobre: 3 de maná. Llevas ' + totalMana() + '.';

  // ════════════════════════════════════════════════════════════════════
  //  GIRAR CARTAS (tap): pilares, fundas y colores
  // ════════════════════════════════════════════════════════════════════
  var taps = 0;
  function tapped() { taps++; if (taps === 10) achieve('tapper', 'Mano rápida', 'Diez giros. En 1996 te habrían acusado de hacer trampas.'); }
  all('.pcard').forEach(function (c) {
    function go(e) {
      if (e && e.target.closest('a')) return;
      if (c.classList.contains('spent')) { say('Esa carta está girada. Fase de enderezar en unos segundos. Las reglas son las reglas.'); sfx('no'); return; }
      c.classList.add('tapped', 'spent'); sfx('tap'); addMana(c.dataset.m, c); tapped();
      if (taps === 1) say('¡Tap! Girar una carta es lo más Magic que hay. Te da maná. Y el maná abre sobres.');
      setTimeout(function () { c.classList.remove('tapped'); }, 900);
      setTimeout(function () { c.classList.remove('spent'); }, 8000);
    }
    c.addEventListener('click', go);
    c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
  var ERA_M = ['w', 'b', 'u', 'r'];
  all('.page').forEach(function (pg, i) {
    all('.sleeve', pg).forEach(function (s) {
      s.setAttribute('tabindex', '0'); s.title = 'Gira la funda: +1 de maná (una vez)';
      function go() {
        s.classList.remove('tapped'); void s.offsetWidth; s.classList.add('tapped'); sfx('tap');
        if (!s.dataset.used) { s.dataset.used = 1; addMana(s.classList.contains('mine') ? 'g' : ERA_M[i], s); tapped(); }
        if (s.classList.contains('mine')) say('Ice Age. Aquí empezó todo. Nieve, Necropotence y yo con catorce años sin saber leer en inglés.');
        if (s.classList.contains('last')) say('Tempest. Mi última era. Después vino la vida, que no tiene Shadow pero sí mantenimiento acumulativo.');
      }
      s.addEventListener('click', function (e) { if (!e.target.closest('a')) go(); });
      s.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
  });
  var ORB_SAY = {
    w: 'Blanco: orden y ejércitos. Eres de los que se leen el reglamento entero. Te respeto y te temo.',
    u: 'Azul: contrahechizo a todo. En Cánovas nadie quería jugar contra el azul. Ni yo.',
    b: 'Negro: poder a cualquier precio. Necropotence y a pagar vida. Mi color, para qué engañarnos.',
    r: 'Rojo: Lightning Bolt a la cara y a correr. Partidas de cuatro turnos y luego a jugar al Counter.',
    g: 'Verde: criaturas gordas. Llanowar Elves en el turno uno y a rezar.'
  };
  var orbsUsed = {};
  all('.orb').forEach(function (o) {
    var k = o.dataset.m, x = o.querySelector('canvas').getContext('2d'), p = PAL[k];
    // símbolo pixel 16×16: círculo escalonado con un dibujo por color
    x.fillStyle = '#2b211c'; [[5, 0, 6, 16], [2, 2, 12, 12], [0, 5, 16, 6], [1, 3, 14, 10], [3, 1, 10, 14]].forEach(function (r) { x.fillRect(r[0], r[1], r[2], r[3]); });
    x.fillStyle = p[0]; [[5, 1, 6, 14], [2, 3, 12, 10], [1, 5, 14, 6], [3, 2, 10, 12]].forEach(function (r) { x.fillRect(r[0], r[1], r[2], r[3]); });
    x.fillStyle = p[2];
    var SYM = {
      w: [[7, 4, 2, 8], [4, 7, 8, 2], [5, 5, 1, 1], [10, 5, 1, 1], [5, 10, 1, 1], [10, 10, 1, 1]],            // sol
      u: [[7, 3, 2, 2], [6, 5, 4, 2], [5, 7, 6, 4], [6, 11, 4, 1]],                                        // gota
      b: [[5, 4, 6, 5], [4, 5, 8, 3], [6, 9, 4, 3], [6, 6, 1, 1], [9, 6, 1, 1]],                            // calavera
      r: [[7, 3, 2, 2], [6, 5, 3, 2], [5, 7, 6, 3], [6, 10, 4, 2], [9, 4, 1, 2]],                           // llama
      g: [[5, 3, 6, 6], [4, 5, 8, 3], [7, 9, 2, 4]]                                                        // árbol
    };
    SYM[k].forEach(function (r) { x.fillRect(r[0], r[1], r[2], r[3]); });
    if (k === 'b') { x.fillStyle = p[0]; x.fillRect(6, 6, 1, 1); x.fillRect(9, 6, 1, 1); }
    o.addEventListener('click', function () {
      all('.orb').forEach(function (q) { q.classList.toggle('on', q === o); });
      say(ORB_SAY[k]);
      if (!orbsUsed[k]) { orbsUsed[k] = 1; addMana(k, o); }
      if (Object.keys(orbsUsed).length === 5) achieve('wubrg', 'WUBRG', 'Los cinco colores. Como mi mazo de 1996. Que no funcionaba nunca.');
    });
  });

  // Tierras: al llegar a cada hoja juegas una (una vez por visita)
  if (IO) {
    var lio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return; lio.unobserve(e.target);
        var h = e.target.querySelector('.s-head'); addMana(e.target.dataset.land, h);
      });
    }, { threshold: .25 });
    all('.sheet[data-land]').forEach(function (s) { lio.observe(s); });
  }

  // ── Contador de vida ─────────────────────────────────────────────────
  var life = 20, lifeEl = $('life'), lifeBox = document.querySelector('.life');
  $('life-b').addEventListener('click', function () {
    if (life <= 0) return;
    life--; lifeEl.textContent = life; sfx('life');
    if (life === 10) say('Diez de vida. Aquí es cuando yo bajaba la Necropotence y me la jugaba.');
    if (life === 0) {
      lifeBox.classList.add('dead'); say('Cero. Has perdido. Como yo contra el de los Slivers, todos los viernes de 1997.');
      achieve('dead', 'Derrota digna', 'Veinte vidas perdidas a mano. Ni el rojo más agresivo es tan eficaz.');
      setTimeout(function () { life = 20; lifeEl.textContent = life; lifeBox.classList.remove('dead'); }, 2500);
    }
  });

  // ════════════════════════════════════════════════════════════════════
  //  EL CIBER (240×120): Magic al fondo, Counter-Strike en LAN
  // ════════════════════════════════════════════════════════════════════
  var cc = $('ciber'), cx = cc.getContext('2d'), CW = 240, CH = 120, ct = 0, cOn = false, hs = $('hs'), shotT = 0, played = [];
  function ciber() {
    ct++;
    // pared y suelo
    cx.fillStyle = '#1d1a24'; cx.fillRect(0, 0, CW, CH);
    cx.fillStyle = '#262230'; for (var i = 0; i < CW; i += 16) cx.fillRect(i, 0, 1, 70);
    cx.fillStyle = '#2a2430'; cx.fillRect(0, 70, CW, 50);
    // póster en la pared y fluorescente
    cx.fillStyle = (ct % 40) < 2 ? '#3a3446' : '#9ec7d8'; cx.fillRect(70, 4, 40, 2);
    cx.fillStyle = '#5a4a5e'; cx.fillRect(16, 14, 18, 24); cx.fillStyle = '#c9a13c'; cx.fillRect(19, 18, 12, 2); cx.fillRect(22, 24, 6, 8);
    // ── las mesas del fondo: Magic ──
    cx.fillStyle = '#5a4030'; cx.fillRect(10, 74, 110, 6); cx.fillStyle = '#3a2a20'; cx.fillRect(14, 80, 4, 30); cx.fillRect(112, 80, 4, 30);
    cx.fillStyle = '#3e6b50'; cx.fillRect(12, 72, 106, 3);   // tapete
    // dos jugadores (de espaldas y de frente)
    cx.fillStyle = '#2b211c'; cx.fillRect(22, 52, 12, 10); cx.fillStyle = '#e0b48a'; cx.fillRect(24, 46, 8, 7); cx.fillStyle = '#14121a'; cx.fillRect(24, 45, 8, 3);
    cx.fillStyle = '#5b3c8f'; cx.fillRect(20, 58, 16, 14);
    cx.fillStyle = '#c8412f'; cx.fillRect(94, 58, 16, 14); cx.fillStyle = '#e0b48a'; cx.fillRect(98, 46, 8, 8); cx.fillStyle = '#5a4030'; cx.fillRect(98, 45, 8, 3);
    cx.fillStyle = '#14121a'; cx.fillRect(99, 49, 1, 1); cx.fillRect(103, 49, 1, 1);
    // cartas en la mesa (se van jugando)
    if (ct % 18 === 0) { played.push({ x: 44 + (played.length % 6) * 8, tap: Math.random() < .4, c: ['#f2e6c0', '#5f93c8', '#5a4a5e', '#d9542b', '#5a8f5e'][(Math.random() * 5) | 0] }); if (played.length > 6) played.shift(); }
    played.forEach(function (p, k) {
      var x = 44 + k * 8;
      cx.fillStyle = '#2b211c'; if (p.tap) cx.fillRect(x - 1, 68, 8, 5); else cx.fillRect(x, 66, 6, 8);
      cx.fillStyle = p.c; if (p.tap) cx.fillRect(x, 69, 6, 3); else cx.fillRect(x + 1, 67, 4, 6);
    });
    // mano en el aire (robando)
    var hy = 60 + ((ct >> 3) % 2); cx.fillStyle = '#e0b48a'; cx.fillRect(36, hy, 4, 3);
    // ── la LAN: dos CRT ──
    [[140, 36], [190, 36]].forEach(function (m, k) {
      var mx = m[0], my = m[1];
      cx.fillStyle = '#d9c98f'; cx.fillRect(mx, my, 40, 32); cx.fillStyle = '#8a7a4a'; cx.fillRect(mx + 14, my + 32, 12, 4); cx.fillRect(mx + 8, my + 36, 24, 2);
      cx.fillStyle = '#1d2a1d'; cx.fillRect(mx + 3, my + 3, 34, 24);
      // pasillo de dust en verde
      cx.fillStyle = '#3e6b50'; cx.fillRect(mx + 3, my + 18, 34, 9); cx.fillStyle = '#5a8f5e'; cx.fillRect(mx + 14, my + 8, 12, 10);
      cx.fillStyle = '#c9a13c'; cx.fillRect(mx + 4, my + 4, 8, 13); cx.fillRect(mx + 28, my + 4, 8, 13);
      var ex = mx + 17 + Math.round(Math.sin((ct + k * 20) / 9) * 4);
      cx.fillStyle = '#14121a'; cx.fillRect(ex, my + 11, 3, 6); cx.fillRect(ex, my + 10, 3, 1);   // el enemigo
      cx.fillStyle = '#9ec7d8'; cx.fillRect(mx + 19, my + 11, 1, 5); cx.fillRect(mx + 17, my + 13, 5, 1);   // la mira
      if (shotT > 0 && k === 0) { cx.fillStyle = '#f2c14e'; cx.fillRect(mx + 26, my + 20, 4, 3); cx.fillStyle = '#d9542b'; cx.fillRect(ex, my + 10, 3, 2); }
      if ((ct + k * 7) % 30 < 1) { cx.fillStyle = '#fff8e6'; cx.fillRect(mx + 3, my + 3, 34, 1); }
      // jugador de espaldas con cascos
      cx.fillStyle = k ? '#3c5a8f' : '#2b211c'; cx.fillRect(mx + 12, my + 46, 16, 20);
      cx.fillStyle = '#14121a'; cx.fillRect(mx + 15, my + 38, 10, 9); cx.fillStyle = '#c8412f'; cx.fillRect(mx + 13, my + 40, 2, 4); cx.fillRect(mx + 25, my + 40, 2, 4);
    });
    cx.fillStyle = '#5a4030'; cx.fillRect(132, 74, 104, 6);
    // teclado y ratón
    cx.fillStyle = '#d9c98f'; cx.fillRect(148, 72, 22, 2); cx.fillRect(198, 72, 22, 2); cx.fillRect(176, 72, 3, 2);
    if (shotT > 0) shotT--;
    if (ct % 70 === 35 && !reduced) {
      shotT = 4; sfx('shot');
      hs.style.left = '58%'; hs.style.top = '14%'; hs.classList.remove('on'); void hs.offsetWidth; hs.classList.add('on');
    }
  }
  ciber();
  setInterval(function () { if (cOn && !document.hidden) ciber(); }, 100);
  if (IO) new IntersectionObserver(function (es) { cOn = es[0].isIntersecting; }).observe(cc); else cOn = true;
  var ciberSaid = false;
  cc.addEventListener('click', function () {
    shotT = 4; sfx('shot'); hs.classList.remove('on'); void hs.offsetWidth; hs.style.left = '58%'; hs.style.top = '14%'; hs.classList.add('on');
    if (!ciberSaid) { ciberSaid = true; say('Así eran los viernes: una partida de Magic, un headshot, otra partida. Y el del ciber diciendo que cerraba hace media hora.'); }
  });

  // ── Línea del tiempo y pestañas ──────────────────────────────────────
  var yearsLi = all('.years li'), sleeves = all('.sleeve'), tabs = all('.tabs a'), sheets = tabs.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  yearsLi.forEach(function (l) { if (l.textContent === '1995') l.classList.add('mine'); });
  var tick = false;
  function onScroll() {
    var mid = innerHeight * .5, y = null;
    sleeves.forEach(function (s) { var r = s.getBoundingClientRect(); if (r.top < mid && r.bottom > 0) y = s.dataset.y; });
    yearsLi.forEach(function (l) { l.classList.toggle('on', l.textContent === y); });
    var cur = -1; sheets.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < mid) cur = i; });
    tabs.forEach(function (a, i) { a.classList.toggle('on', i === cur); });
  }
  addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(function () { tick = false; onScroll(); }); } }, { passive: true });
  onScroll();

  // ── Konami: el próximo sobre es gratis y trae la Black Lotus (foil) ──
  var KON = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'], kp = 0;
  document.addEventListener('keydown', function (e) {
    var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    kp = k === KON[kp] ? kp + 1 : (k === KON[0] ? 1 : 0);
    if (kp === KON.length) {
      kp = 0; forceLotus = true; save.mana.b += 3; persist(); paintMana('b');
      say('↑↑↓↓←→←→BA… He trucado el próximo sobre. No se lo digas a nadie de Cánovas.');
      packBtn.hidden = false; pull.innerHTML = ''; again.hidden = true; flipAll.hidden = true;
      $('booster').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    }
  });

  // ── Pestaña, sonido y flexo ──────────────────────────────────────────
  var TITLE = document.title;
  document.addEventListener('visibilitychange', function () { document.title = document.hidden ? '🃏 Barajando… — Freakonia' : TITLE; });
  var sndBtn = $('snd');
  function paintSnd() { var on = window.FK && FK.sound && FK.sound.on(); sndBtn.textContent = on ? '🔊 Sí' : '🔈 No'; sndBtn.setAttribute('aria-pressed', on ? 'true' : 'false'); }
  if (window.FK && FK.sound) sndBtn.addEventListener('click', function () { FK.sound.set(!FK.sound.on()); paintSnd(); setTimeout(function () { sfx('mana', 'u'); }, 60); });
  else sndBtn.hidden = true;
  paintSnd();
  var lamp = $('lamp');
  function paintLamp() { var d = window.FK ? FK.time() === 'day' : true; lamp.textContent = d ? '☀' : '☾'; lamp.setAttribute('aria-label', d ? 'Es de día: apagar la luz' : 'Es de noche: encender la luz'); }
  if (window.FK) { lamp.addEventListener('click', function () { FK.toggleTime(); sfx('blip'); }); FK.onTime(paintLamp); }
  paintLamp();
})();
