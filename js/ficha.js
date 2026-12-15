/* Freakonia 2.0 · Quiz = «la ficha de friki» (quiz.html) — el póster de Godzilla (objeto 7 del cuarto)
   · Godzilla, el del póster (canvas), comenta lo que haces. Ya no hay test: la clase sale de tus stats.
   · Fotomatón: tu cara en pixel art de 32×32 (piel, pelo, color, cara, gafas, cabeza, ropa), al azar, foto con cuenta atrás.
   · Hoja de personaje: nick, el/la, 6 stats con 12 puntos libres → clase + apellido, hasta 3 sellos de fandom, plataforma, juego y lema.
   · Carnet (canvas 640×400 con los tokens --fi-*): se sella («APTO»), se descarga en PNG, se comparte (archivo o enlace #f=…).
   · Los enlaces viejos del test (quiz-*.html → ?resultado=…&gender=…) siguen funcionando: preparan la ficha de esa clase.
   Guardado en localStorage 'fk_ficha'. Nada se sube a ningún sitio. Sonido: FK.sound (apagado por defecto). */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── Datos ─────────────────────────────────────────────────────────────
  var STATS = [
    { k: 'ref', n: 'Reflejos', c: ['Arcade Purist', 'Arcade Purist'], adj: ['de dedos rápidos', 'de dedos rápidos'], col: 'fi-cloth-1',
      d: 'Una moneda, una vida. Sin guardar partida. El brillo de la recreativa y la presión del récord te hacen sentir vivo.' },
    { k: 'pri', n: 'Prisa', c: ['Speedrunner', 'Speedrunner'], adj: ['con el cronómetro puesto', 'con el cronómetro puesto'], col: 'fi-gold',
      d: 'Vives en el filo del milisegundo. Glitches, frames perfectos y la alegría de un récord personal. Los juegos no se terminan: se dominan.' },
    { k: 'lor', n: 'Lore', c: ['RPG Addict', 'RPG Addict'], adj: ['que se lee hasta los créditos', 'que se lee hasta los créditos'], col: 'fi-cloth-6',
      d: 'Ochenta horas sin darte cuenta. Grindeo, finales alternativos y personajes que acaban siendo de la familia. Tu backlog no cabe en una vida.' },
    { k: 'col', n: 'Colección', c: ['Coleccionista', 'Coleccionista'], adj: ['con las cajas precintadas', 'con las cajas precintadas'], col: 'fi-cloth-2',
      d: 'Tu estantería es un museo. Cajas perfectas, manuales y el olor a plástico de los 90. Los bits se borran; una caja bien cuidada, no.' },
    { k: 'tra', n: 'Trasteo', c: ['Trasteador', 'Trasteadora'], adj: ['con el soldador caliente', 'con el soldador caliente'], col: 'fi-cloth-3',
      d: 'No solo juegas los clásicos: los destripas. Mods, parches, traducciones y homebrew. Mitad arqueología, mitad gamedev.' },
    { k: 'nos', n: 'Nostalgia', c: ['Abuelo Cebolleta del píxel', 'Abuela Cebolleta del píxel'], adj: ['de los que todo era mejor antes', 'de las que todo era mejor antes'], col: 'fi-hair-2',
      d: 'Te sabes el precio de cada cartucho en pesetas y lo cuentas aunque nadie pregunte. Lo de antes era mejor. Siempre.' }
  ];
  var BASE = 3, MAX = 10, FREE = 12;
  var FANDOMS = [
    { k: 'gaming', n: 'Gaming', href: 'gaming.html' }, { k: 'esports', n: 'Esports', href: 'esports.html' }, { k: 'nba', n: 'NBA', href: 'nba.html' },
    { k: 'got', n: 'Tronos', href: 'got.html' }, { k: 'warhammer', n: 'Warhammer', href: 'warhammer.html' }, { k: 'magic', n: 'Magic', href: 'magic.html' },
    { k: 'rol', n: 'Rol', href: 'rol.html' }, { k: 'gamedev', n: 'GameDev', href: 'gamedev.html' }, { k: 'java', n: 'Java', href: 'java.html' }
  ];
  var FAN_SAY = {
    gaming: 'Gaming. Como todo el mundo. Pero tú lo dices con orgullo, y eso puntúa.',
    esports: '¿Esports? Muy bien. Grita «¡GG!» aunque pierdas, que es lo elegante.',
    nba: 'NBA. Te desvelas a las 3 de la mañana por un partido de pretemporada. Respeto.',
    got: 'Tronos. Ánimo: algún día saldrá Vientos de Invierno. Yo llevo esperando colgado en esta pared.',
    warhammer: 'Warhammer. ¿Cuántas minis tienes sin pintar? No contestes, que te pones triste.',
    magic: 'Magic. Tu carpeta vale más que todo Tokio después de una visita mía, y lo sabes.',
    rol: 'Rol. Tira 1d20 para ver si te dejo pasar. …Has sacado un 1. Pasa igual, hoy estoy de buenas.',
    gamedev: 'GameDev. Tienes 14 proyectos empezados y ninguno acabado. Como Karlete. Bienvenido al club.',
    java: 'Java. Seguro que alguna vez te ha saltado un NullPointerException en producción. Aquí no se juzga.'
  };
  var PLATS = ['Recreativa', 'ZX Spectrum', 'Amstrad CPC', 'MSX', 'NES', 'Master System', 'Mega Drive', 'Game Boy', 'Super Nintendo', 'PlayStation',
    'Nintendo 64', 'Dreamcast', 'PC (MS-DOS)', 'PC (Windows 95)', 'PlayStation 2', 'Lo que pille'];
  var LEMAS = ['Una partida más y me acuesto.', 'Sin guardar no hay gloria.', 'Yo lo tenía en cinta de cassette.', 'El lore no se lee: se estudia.',
    'Soplar el cartucho siempre funciona.', 'En mi época esto era difícil.', 'Pausa no, que es online.', 'Lo pinto el finde. (No lo pinto.)',
    'Si no tiene trucos, no es un juego.', 'Ya lo dejo cuando me pase este jefe.'];
  // las opciones de la cara
  var FACE = [
    { k: 'skin', n: 'Piel', sw: ['fi-skin-1', 'fi-skin-2', 'fi-skin-3', 'fi-skin-4', 'fi-skin-5'] },
    { k: 'hair', n: 'Pelo', o: ['Corto', 'Largo', 'Cresta', 'Rizos', 'Coleta', 'Calvo'] },
    { k: 'hcol', n: 'Color del pelo', sw: ['fi-hair-1', 'fi-hair-2', 'fi-hair-3', 'fi-hair-4', 'fi-hair-5', 'fi-hair-6', 'fi-hair-7'] },
    { k: 'face', n: 'Cara', o: ['Nada', 'Barba', 'Bigote', 'Mofletes'] },
    { k: 'eyes', n: 'Ojos', o: ['Tal cual', 'Gafas', 'De sol', 'Parche', 'Visor'] },
    { k: 'head', n: 'En la cabeza', o: ['Nada', 'Gorra', 'Vikingo', 'Corona', 'Cascos', 'Mago'] },
    { k: 'cloth', n: 'Ropa', sw: ['fi-cloth-1', 'fi-cloth-2', 'fi-cloth-3', 'fi-cloth-4', 'fi-cloth-5', 'fi-cloth-6'] }
  ];
  var FACE_SAY = {
    hair: ['Ese corte es muy de foto de carnet. Me gusta.', 'Melena al viento. Muy de portada de disco de los 80.', 'Una cresta. Punk y friki: combinación ganadora.', 'Rizos. Imposibles de peinar, imposibles de olvidar.', 'Coleta. Práctica para jugar sin que te tape la pantalla.', 'Calvo. Más aerodinámico para los speedruns.'],
    eyes: ['', 'Gafas. Las ganaste mirando la tele de tubo demasiado cerca.', 'Gafas de sol en un fotomatón. Valiente.', 'Un parche. ¿Pirata o has perdido un ojo con un dado de veinte?', 'Un visor. Muy de cyborg. O de soldador.'],
    head: ['', 'Una gorra. Hacia delante, que no estamos en 1999.', '¡Cuernos vikingos! Históricamente falsos. Me encantan.', 'Una corona. Rey o reina de algo. Del sofá, mínimo.', 'Cascos. ¿Qué escuchas? ¿Chiptune? Di que sí.', 'Sombrero de mago. +2 a Lore. Bueno, no, pero lo parece.']
  };

  // ── Estado ────────────────────────────────────────────────────────────
  function blank() {
    return { v: 1, nick: '', trat: 'm', face: { skin: 1, hair: 0, hcol: 1, face: 0, eyes: 0, head: 0, cloth: 1 }, st: { ref: BASE, pri: BASE, lor: BASE, col: BASE, tra: BASE, nos: BASE },
      fan: [], plat: -1, game: '', lema: -1, lemaOwn: '', photo: false, sealed: false, id: Math.floor(Math.random() * 1e8), date: '' };
  }
  var save = { ach: [], rnd: 0, shots: 0 }, S = blank(), viewing = false;
  try { var raw = JSON.parse(localStorage.getItem('fk_ficha') || 'null'); if (raw) { save = raw; save.ach = save.ach || []; if (raw.card) S = clean(raw.card); } } catch (e) {}
  function persist() { if (viewing) return; save.card = S; try { localStorage.setItem('fk_ficha', JSON.stringify(save)); } catch (e) {} }
  function int(v, lo, hi, d) { v = parseInt(v, 10); return isNaN(v) ? d : Math.max(lo, Math.min(hi, v)); }
  function str(v, n) { return String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, '').slice(0, n); }
  // limpia lo que venga de fuera (enlace #f= o un guardado viejo)
  function clean(o) {
    var b = blank(); if (!o || typeof o !== 'object') return b;
    b.nick = str(o.nick, 16); b.trat = o.trat === 'f' ? 'f' : 'm';
    FACE.forEach(function (f) { var n = (f.sw || f.o).length; b.face[f.k] = int(o.face && o.face[f.k], 0, n - 1, b.face[f.k]); });
    var tot = 0; STATS.forEach(function (s) { b.st[s.k] = int(o.st && o.st[s.k], 1, MAX, BASE); tot += b.st[s.k]; });
    if (tot > BASE * STATS.length + FREE) STATS.forEach(function (s) { b.st[s.k] = BASE; });
    b.fan = (Array.isArray(o.fan) ? o.fan : []).filter(function (k, i, a) { return FANDOMS.some(function (f) { return f.k === k; }) && a.indexOf(k) === i; }).slice(0, 3);
    b.plat = int(o.plat, -1, PLATS.length - 1, -1); b.game = str(o.game, 26); b.lema = int(o.lema, -1, LEMAS.length, -1); b.lemaOwn = str(o.lemaOwn, 40);
    b.photo = !!o.photo; b.sealed = !!o.sealed; b.id = int(o.id, 0, 1e8, b.id); b.date = str(o.date, 10);
    return b;
  }

  // ── Paleta (de los tokens) ────────────────────────────────────────────
  var P = {};
  function palette() {
    var cs = getComputedStyle(document.body), names = ['fi-backdrop', 'fi-backdrop-lo', 'fi-eye', 'fi-white', 'fi-lens', 'fi-gold', 'fi-gold-lo', 'fi-steel', 'fi-steel-hi', 'fi-steel-lo', 'fi-plume', 'fi-kaiju', 'fi-kaiju-hi', 'fi-kaiju-lo', 'fi-atomic', 'fi-atomic-hi', 'fi-city',
      'fi-card', 'fi-card-lo', 'fi-ink', 'fi-soft', 'fi-stamp', 'fi-stamp-ink', 'fi-poster', 'fi-poster-lo', 'fi-poster-ink', 'jb-orange', 'clip-ink'];
    FACE.forEach(function (f) { if (f.sw) names = names.concat(f.sw); });
    FANDOMS.forEach(function (f) { if (f.k !== 'java') { names.push('t-' + f.k); names.push('t-' + f.k + '-on'); } });
    names.forEach(function (k) { P[k] = cs.getPropertyValue('--' + k).trim() || '#888'; });
    P['t-java'] = P['jb-orange']; P['t-java-on'] = P['clip-ink'];
  }
  palette();

  // ── Sonido ────────────────────────────────────────────────────────────
  function ac() { var c = window.FK && FK.sound ? FK.sound.ctx() : null; return c && c.state === 'running' ? c : null; }
  function tone(type, f0, f1, vol, dur, at) {
    var c = ac(); if (!c) return; var t = c.currentTime + (at || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol * 1.6, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + .02);
  }
  var nbuf = null;
  function noise(dur, vol, freq, at) {
    var c = ac(); if (!c) return; var t = c.currentTime + (at || 0);
    if (!nbuf) { nbuf = c.createBuffer(1, c.sampleRate, c.sampleRate); var d = nbuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = nbuf; f.type = 'bandpass'; f.frequency.value = freq || 3000;
    g.gain.setValueAtTime(vol * 1.6, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f); f.connect(g); g.connect(c.destination); s.start(t); s.stop(t + dur + .02);
  }
  function notes(seq, vol, step) { seq.forEach(function (f, i) { if (f) tone('square', f, f, vol || .04, step * .95, i * step); }); }
  var SFX = {
    blip: function () { tone('square', 880, 880, .035, .05); },
    up: function () { tone('square', 660, 990, .035, .07); },
    down: function () { tone('square', 500, 330, .035, .07); },
    beep: function () { tone('square', 1200, 1200, .04, .12); },
    shot: function () { noise(.25, .12, 5000); tone('sine', 1800, 300, .05, .2); },
    stamp: function () { tone('sine', 140, 50, .25, .2); noise(.1, .15, 900); },
    dice: function () { for (var i = 0; i < 5; i++) noise(.03, .07, 2500 + i * 300, i * .05); },
    trophy: function () { notes([784, 988, 1175, 1568], .04, .06); },
    seal: function () { notes([523, 659, 784, 1047], .045, .09); }
  };
  function sfx(n) { try { SFX[n](); } catch (e) {} }

  // El inglés (js/fk2/i18n.js): lo que se pinta en el canvas no lo ve el traductor, así que pasa por FK.t.
  function T(t) { return window.FK && FK.t ? FK.t(t) : t; }

  // ── Godzilla habla · logros ───────────────────────────────────────
  var kSay = $('k-say'), lastSay = 0;
  function knight(t, force) { var now = Date.now(); if (!force && now - lastSay < 1600) return; lastSay = now; kSay.textContent = t; talkUntil = frame + 14; }
  var toast = $('toast'), toastT;
  function achieve(k, title, text) {
    if (viewing || save.ach.indexOf(k) >= 0) return; save.ach.push(k); persist();
    toast.innerHTML = ''; toast.appendChild(el('b', null, '🏆 Logro: ' + title)); toast.appendChild(document.createTextNode(text));
    toast.hidden = false; sfx('trophy'); clearTimeout(toastT); toastT = setTimeout(function () { toast.hidden = true; }, 4500);
  }

  // ── Pintar en pixel art ───────────────────────────────────────────────
  function R(x, c, X, Y, W, H) { x.fillStyle = c; x.fillRect(X, Y, W || 1, H || 1); }

  // Godzilla, el del póster (32×32): de perfil sobre la ciudad de noche, con las aletas dorsales que se iluminan.
  // Parpadea, y al «hablar» abre la mandíbula y se le ve el aliento atómico cargando.
  var kc = $('knight').getContext('2d'), frame = 0, talkUntil = 0;
  function drawKnight() {
    var x = kc, g = P['fi-kaiju'], hi = P['fi-kaiju-hi'], lo = P['fi-kaiju-lo'], bg = P['fi-poster-lo'];
    var talk = frame < talkUntil, blink = frame % 40 === 0 || frame % 40 === 1, pulse = talk || frame % 20 < 4;
    var glow = pulse ? P['fi-atomic-hi'] : P['fi-atomic'];
    R(x, bg, 0, 0, 32, 32);
    // la ciudad (con alguna ventana encendida)
    [[0, 23, 4], [5, 20, 3], [9, 25, 4], [14, 22, 3]].forEach(function (b) { R(x, P['fi-city'], b[0], b[1], b[2], 32 - b[1]); });
    R(x, P['fi-gold'], 1, 25, 1, 1); R(x, P['fi-gold'], 6, 23, 1, 1); R(x, P['fi-gold'], 10, 28, 1, 1); R(x, P['fi-gold'], 15, 26, 1, 1);
    // aletas dorsales (detrás de la cabeza, en sierra)
    [[22, 4], [24, 8], [25, 12], [26, 16], [27, 21]].forEach(function (a) {   // cada aleta: una punta en escalera
      R(x, glow, a[0] + 2, a[1], 1, 1); R(x, glow, a[0] + 1, a[1] + 1, 3, 1); R(x, glow, a[0], a[1] + 2, 5, 1); R(x, P['fi-atomic'], a[0], a[1] + 3, 5, 1);
    });
    // cuello y lomo
    R(x, g, 17, 15, 10, 17); R(x, lo, 24, 15, 3, 17); R(x, hi, 18, 20, 2, 12);
    // cráneo, ceja y hocico (mira a la izquierda)
    R(x, g, 9, 8, 15, 7); R(x, hi, 12, 7, 9, 1); R(x, lo, 12, 9, 8, 1);
    R(x, g, 4, 10, 6, 4); R(x, lo, 4, 10, 1, 1);
    // ojo (dorado; parpadea)
    if (blink) R(x, lo, 16, 10, 3, 1); else { R(x, P['fi-gold'], 16, 10, 3, 1); R(x, P['fi-eye'], 16, 10, 1, 1); }
    // mandíbula: cerrada o abierta con el aliento cargando
    var drop = talk && frame % 4 < 2 ? 2 : 0;
    R(x, g, 5, 14 + drop, 13, 3); R(x, lo, 5, 16 + drop, 13, 1);
    if (drop) {   // boca abierta: dientes arriba y abajo y el aliento en medio
      R(x, P['fi-atomic'], 5, 14, 12, 2);
      for (var t = 0; t < 4; t++) { R(x, P['fi-white'], 6 + t * 3, 14, 1, 1); R(x, P['fi-white'], 7 + t * 3, 15, 1, 1); }
    } else { R(x, lo, 5, 14, 12, 1); R(x, P['fi-white'], 6, 14, 1, 1); R(x, P['fi-white'], 9, 14, 1, 1); }   // boca cerrada: dos colmillos asoman
  }

  // Tu cara (32×32)
  function drawFace(x, f) {
    var skin = P[FACE[0].sw[f.skin]], hair = P[FACE[2].sw[f.hcol]], cloth = P[FACE[6].sw[f.cloth]], eye = P['fi-eye'];
    R(x, P['fi-backdrop'], 0, 0, 32, 32);
    for (var y = 0; y < 32; y += 4) R(x, P['fi-backdrop-lo'], 0, y, 32, 1);
    // pelo largo y coleta: por detrás de la cabeza
    if (f.hair === 1) { R(x, hair, 7, 8, 18, 16); }
    if (f.hair === 4) { R(x, hair, 22, 9, 4, 3); R(x, hair, 24, 11, 3, 10); R(x, hair, 23, 20, 3, 2); }
    // cuello y hombros
    R(x, skin, 13, 21, 6, 4); R(x, cloth, 5, 25, 22, 7); R(x, cloth, 7, 24, 18, 1);
    R(x, 'rgba(0,0,0,.18)', 5, 30, 22, 2); R(x, skin, 14, 25, 4, 2); // escote
    // cabeza
    R(x, skin, 10, 7, 12, 15); R(x, skin, 9, 9, 14, 11); R(x, 'rgba(0,0,0,.12)', 20, 9, 3, 11);
    R(x, skin, 8, 13, 1, 3); R(x, skin, 23, 13, 1, 3); // orejas
    // ojos y boca
    R(x, P['fi-white'], 12, 13, 3, 2); R(x, P['fi-white'], 17, 13, 3, 2); R(x, eye, 13, 13, 2, 2); R(x, eye, 18, 13, 2, 2);
    R(x, eye, 12, 11, 3, 1); R(x, eye, 17, 11, 3, 1); // cejas
    R(x, 'rgba(0,0,0,.25)', 15, 16, 2, 1); // nariz
    R(x, eye, 14, 18, 4, 1); R(x, eye, 13, 17, 1, 1); R(x, eye, 18, 17, 1, 1); // sonrisa
    // cara
    if (f.face === 1) { R(x, hair, 10, 17, 12, 4); R(x, hair, 9, 15, 2, 4); R(x, hair, 21, 15, 2, 4); R(x, hair, 12, 21, 8, 1); R(x, skin, 14, 18, 4, 1); R(x, eye, 14, 18, 4, 1); }
    if (f.face === 2) { R(x, hair, 12, 16, 8, 1); R(x, hair, 11, 17, 2, 1); R(x, hair, 19, 17, 2, 1); }
    if (f.face === 3) { R(x, P['fi-plume'], 10, 16, 2, 1); R(x, P['fi-plume'], 20, 16, 2, 1); }
    // pelo por encima
    if (f.hair === 0 || f.hair === 1 || f.hair === 4) { R(x, hair, 9, 5, 14, 4); R(x, hair, 8, 7, 2, 6); R(x, hair, 22, 7, 2, 6); R(x, hair, 11, 9, 5, 1); }
    if (f.hair === 2) { R(x, hair, 14, 1, 4, 7); R(x, hair, 13, 3, 6, 4); R(x, hair, 9, 7, 2, 3); R(x, hair, 21, 7, 2, 3); }
    if (f.hair === 3) { for (var i = 0; i < 5; i++) { R(x, hair, 8 + i * 3, 4 + (i % 2), 4, 4); } R(x, hair, 7, 8, 3, 5); R(x, hair, 22, 8, 3, 5); }
    if (f.hair === 5) { R(x, P['fi-white'], 18, 8, 2, 1); }
    // ojos: gafas, de sol, parche, visor
    if (f.eyes === 1) { R(x, eye, 11, 12, 5, 1); R(x, eye, 11, 15, 5, 1); R(x, eye, 11, 12, 1, 4); R(x, eye, 15, 12, 1, 4); R(x, eye, 16, 12, 5, 1); R(x, eye, 16, 15, 5, 1); R(x, eye, 20, 12, 1, 4); R(x, eye, 16, 13, 1, 1); }
    if (f.eyes === 2) { R(x, eye, 11, 12, 10, 4); R(x, P['fi-lens'], 12, 13, 2, 1); R(x, P['fi-lens'], 17, 13, 2, 1); }
    if (f.eyes === 3) { R(x, eye, 11, 12, 5, 4); R(x, eye, 9, 10, 14, 1); }
    if (f.eyes === 4) { R(x, P['fi-steel-lo'], 9, 12, 14, 4); R(x, P['fi-lens'], 10, 13, 12, 2); R(x, P['fi-white'], 11, 13, 3, 1); }
    // cabeza
    if (f.head === 1) { R(x, cloth, 9, 3, 14, 5); R(x, cloth, 8, 6, 16, 2); R(x, cloth, 20, 7, 7, 2); R(x, P['fi-white'], 15, 4, 2, 2); }
    if (f.head === 2) { R(x, P['fi-steel'], 9, 3, 14, 6); R(x, P['fi-steel-hi'], 10, 4, 4, 2); R(x, P['fi-steel-lo'], 8, 8, 16, 1);
      R(x, P['fi-white'], 6, 2, 2, 6); R(x, P['fi-white'], 5, 0, 2, 3); R(x, P['fi-white'], 24, 2, 2, 6); R(x, P['fi-white'], 25, 0, 2, 3); }
    if (f.head === 3) { R(x, P['fi-gold'], 10, 4, 12, 3); R(x, P['fi-gold'], 10, 1, 2, 3); R(x, P['fi-gold'], 15, 0, 2, 4); R(x, P['fi-gold'], 20, 1, 2, 3); R(x, P['fi-plume'], 15, 5, 2, 1); R(x, P['fi-gold-lo'], 10, 6, 12, 1); }
    if (f.head === 4) { R(x, P['fi-eye'], 9, 4, 14, 2); R(x, P['fi-eye'], 7, 6, 2, 4); R(x, P['fi-eye'], 23, 6, 2, 4); R(x, cloth, 6, 10, 3, 6); R(x, cloth, 23, 10, 3, 6); }
    if (f.head === 5) { R(x, cloth, 14, 0, 4, 2); R(x, cloth, 12, 2, 8, 2); R(x, cloth, 10, 4, 12, 3); R(x, cloth, 6, 7, 20, 2); R(x, P['fi-gold'], 15, 3, 1, 1); R(x, P['fi-gold'], 13, 5, 1, 1); R(x, P['fi-gold'], 18, 5, 1, 1); }
  }

  // ── La clase ──────────────────────────────────────────────────────────
  function spent() { var t = 0; STATS.forEach(function (s) { t += S.st[s.k] - BASE; }); return t; }
  function free() { return FREE - spent(); }
  function clsOf() {
    var f = S.trat === 'f' ? 1 : 0, art = window.FK && FK.lang === 'en' ? 'The ' : f ? 'La ' : 'El ';
    var sorted = STATS.slice().sort(function (a, b) { return S.st[b.k] - S.st[a.k]; });
    var top = S.st[sorted[0].k], second = S.st[sorted[1].k], third = S.st[sorted[2].k];
    if (spent() === 0) return { n: T('Friki sin estrenar'), d: T('Reparte los puntos y verás qué sale. Sin presión. (Con presión.)'), s: null };
    if (top === third) return { n: art + T('friki todoterreno'), d: T('Un poco de todo y mucho de nada. Como una navaja suiza: no corta bien, pero tiene sacacorchos.'), s: sorted[0] };
    var n = art + T(sorted[0].c[f]);
    if (second >= top - 2 && second > BASE) n += ' ' + T(sorted[1].adj[f]);
    return { n: n, d: T(sorted[0].d), s: sorted[0] };
  }
  function lemaText() { return S.lema === LEMAS.length ? S.lemaOwn : S.lema >= 0 ? T(LEMAS[S.lema]) : ''; }
  function level() {
    var l = 1; if (S.photo) l++; if (S.nick) l++; if (free() === 0) l++; if (S.fan.length === 3) l++; if (S.plat >= 0) l++; if (S.game) l++; if (lemaText()) l++; if (S.sealed) l++;
    return l;
  }
  function socio() { var h = S.id; for (var i = 0; i < S.nick.length; i++) h = (h * 31 + S.nick.charCodeAt(i)) % 100000000; h = ('0000000' + h).slice(-8); return 'FK-' + h.slice(0, 4) + '-' + h.slice(4); }

  // ── El carnet (640×400) ───────────────────────────────────────────────
  var card = $('card'), cx = card.getContext('2d'), faceBuf = document.createElement('canvas'); faceBuf.width = faceBuf.height = 32;
  function txt(t, X, Y, font, col, maxW) {
    cx.font = font; cx.fillStyle = col;
    if (maxW) while (t.length > 1 && cx.measureText(t).width > maxW) t = t.slice(0, -2) + '…';
    cx.fillText(t, X, Y); return cx.measureText(t).width;
  }
  function wrap(t, X, Y, font, col, maxW, lh, maxL) {
    cx.font = font; var words = t.split(' '), line = '', n = 0;
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + ' ' + words[i] : words[i];
      if (cx.measureText(test).width > maxW && line) { if (n === maxL - 1) { txt(line + '…', X, Y + n * lh, font, col, maxW); return n + 1; } txt(line, X, Y + n * lh, font, col); n++; line = words[i]; }
      else line = test;
    }
    if (line) { txt(line, X, Y + n * lh, font, col, maxW); n++; }
    return n;
  }
  var TF = "'Silkscreen', monospace", BF = "'Pixelify', monospace";
  function drawCard() {
    var x = cx, ink = P['fi-ink'], soft = P['fi-soft'], paper = P['fi-card'], c = clsOf();
    x.setTransform(card.width / 640, 0, 0, card.height / 400, 0, 0); x.imageSmoothingEnabled = false; x.textBaseline = 'alphabetic'; x.textAlign = 'left';
    R(x, ink, 0, 0, 640, 400); R(x, paper, 6, 6, 628, 388);
    // trama de seguridad (rombos de píxel)
    for (var yy = 70; yy < 330; yy += 12) for (var xx = 220 + ((yy / 12) % 2) * 6; xx < 630; xx += 12) R(x, P['fi-card-lo'], xx, yy, 2, 2);
    // banda de arriba
    var band = c.s ? P[c.s.col] : P['fi-poster'];
    R(x, P['fi-poster'], 6, 6, 628, 52); R(x, band, 6, 54, 628, 6);
    txt(T('CARNET DE FRIKI'), 22, 42, '24px ' + TF, P['fi-poster-ink']);
    cx.textAlign = 'right'; txt('FREAKONIA', 618, 30, '16px ' + TF, P['fi-gold']); txt('Nº ' + socio(), 618, 48, '11px ' + TF, P['fi-poster-ink']); cx.textAlign = 'left';
    // la foto
    R(x, ink, 22, 76, 176, 176);
    if (S.photo || viewing) { var fx = faceBuf.getContext('2d'); drawFace(fx, S.face); x.drawImage(faceBuf, 0, 0, 32, 32, 26, 80, 168, 168); }
    else { R(x, P['fi-card-lo'], 26, 80, 168, 168); x.textAlign = 'center'; txt(T('SIN FOTO'), 110, 160, '14px ' + TF, soft); txt(T('pasa por el'), 110, 182, '15px ' + BF, soft); txt(T('fotomatón'), 110, 200, '15px ' + BF, soft); x.textAlign = 'left'; }
    // datos
    txt('NICK', 220, 88, '11px ' + TF, soft);
    txt((S.nick || '¿?').toUpperCase(), 220, 116, '26px ' + TF, ink, 400);
    txt(T('CLASE'), 220, 140, '11px ' + TF, soft);
    var lines = wrap(c.n, 220, 160, '18px ' + BF, ink, 400, 19, 2);
    // stats: 3 columnas × 2 filas (nombre encima, barra debajo)
    var sy = 160 + lines * 19;
    STATS.forEach(function (s, i) {
      var col = i % 3, row = (i / 3) | 0, X = 220 + col * 136, Y = sy + row * 27;
      txt(T(s.n).toUpperCase(), X, Y + 8, '8px ' + TF, ink);
      for (var k = 0; k < MAX; k++) R(x, k < S.st[s.k] ? P[s.col] : P['fi-card-lo'], X + k * 12, Y + 12, 10, 9);
    });
    // abajo: plataforma, juego, lema
    var by = 278;
    R(x, ink, 22, by - 12, 596, 2);
    txt(T('PLATAFORMA'), 22, by + 8, '10px ' + TF, soft); txt(S.plat >= 0 ? T(PLATS[S.plat]) : '—', 22, by + 30, '18px ' + BF, ink, 180);
    txt(T('EL JUEGO DE MI VIDA'), 214, by + 8, '10px ' + TF, soft); txt(S.game || '—', 214, by + 30, '18px ' + BF, ink, 200);
    var lt = lemaText(); if (lt) wrap('«' + lt + '»', 22, by + 60, '17px ' + BF, P['fi-stamp-ink'], 380, 19, 2);
    // sellos de fandom
    S.fan.forEach(function (k, i) {
      var f = FANDOMS.filter(function (z) { return z.k === k; })[0], X = 420 + i * 66, Y = by - 2;
      x.save(); x.translate(X + 31, Y + 30); x.rotate((i - 1) * .12);
      R(x, P['t-' + k], -31, -24, 62, 48); R(x, P['t-' + k + '-on'], -28, -21, 56, 2); R(x, P['t-' + k + '-on'], -28, 19, 56, 2);
      x.textAlign = 'center'; txt(T(f.n).toUpperCase(), 0, 3, '8px ' + TF, P['t-' + k + '-on'], 58); x.textAlign = 'left';
      x.restore();
    });
    // pie: expedido, nivel, código de barras
    R(x, P['fi-card-lo'], 6, 356, 628, 38);
    txt(T('EXPEDIDO') + ' ' + (S.date || hoy()) + ' · ' + T('CADUCA: NUNCA') + ' · ' + T('NIVEL') + ' ' + level(), 22, 380, '11px ' + TF, ink);
    var h = S.id; for (var b = 0; b < 46; b++) { h = (h * 1103515245 + 12345) % 2147483648; var w = 1 + (h % 3); R(x, ink, 470 + b * 3.3, 364, w > 2 ? 2 : 1, 22); }
    // el sello de Godzilla
    if (S.sealed) {
      x.save(); x.translate(168, 236); x.rotate(-.22); x.globalAlpha = .88;
      x.strokeStyle = P['fi-stamp']; x.lineWidth = 5; x.strokeRect(-66, -26, 132, 52); x.lineWidth = 2; x.strokeRect(-59, -19, 118, 38);
      x.textAlign = 'center'; txt(T('APTO'), 0, 6, '26px ' + TF, P['fi-stamp-ink']); txt('GODZILLA', 0, 16, '8px ' + TF, P['fi-stamp-ink']);
      x.restore(); x.textAlign = 'left';
    }
  }
  function hoy() { var d = new Date(); return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + '/' + d.getFullYear(); }

  // ── Fotomatón: controles ──────────────────────────────────────────────
  var face = $('face').getContext('2d'), ctl = $('face-ctl'), faceBtns = {};
  FACE.forEach(function (f) {
    var fs = el('fieldset', 'opt'); fs.appendChild(el('legend', null, f.n)); var row = el('div', 'row'); faceBtns[f.k] = [];
    (f.sw || f.o).forEach(function (o, i) {
      var b = el('button', f.sw ? 'sw' : 'chip', f.sw ? null : o); b.type = 'button';
      if (f.sw) { b.style.setProperty('--sw', 'var(--' + o + ')'); b.setAttribute('aria-label', f.n + ' ' + (i + 1)); }
      b.addEventListener('click', function () {
        S.face[f.k] = i; changed(); sfx('blip');
        if (FACE_SAY[f.k] && FACE_SAY[f.k][i]) knight(FACE_SAY[f.k][i]);
      });
      row.appendChild(b); faceBtns[f.k].push(b);
    });
    fs.appendChild(row); ctl.appendChild(fs);
  });
  $('rnd').addEventListener('click', function () {
    FACE.forEach(function (f) { var n = (f.sw || f.o).length; S.face[f.k] = Math.floor(Math.random() * n); });
    if (Math.random() < .5) S.face.head = 0; if (Math.random() < .5) S.face.eyes = 0; if (Math.random() < .4) S.face.face = 0;
    save.rnd = (save.rnd || 0) + 1; changed(); sfx('dice');
    knight(pick(['Al azar. Como elegir clase en el primer RPG: sin leer nada.', '¿Esa eres tú? Mmm. Dale otra.', 'Me gusta. No, espera. Otra vez.', 'Así te ves los lunes por la mañana.']), true);
    if (save.rnd >= 10) achieve('crisis', 'Crisis de identidad', 'Has tirado diez veces el dado de la cara. Ninguna te convence.');
  });
  var shooting = false;
  $('shot').addEventListener('click', function () {
    if (shooting) return; shooting = true; var n = 3, cnt = $('count');
    knight('¡Quieto! Mira al pajarito. No, no hay pajarito. Mira igual.', true);
    var tick = function () {
      if (n > 0) { cnt.textContent = n; sfx('beep'); n--; setTimeout(tick, REDUCED ? 250 : 700); return; }
      cnt.textContent = ''; var fl = $('flash'); fl.classList.remove('go'); void fl.offsetWidth; fl.classList.add('go'); sfx('shot');
      S.photo = true; save.shots = (save.shots || 0) + 1; addStrip(); changed(); shooting = false;
      knight(pick(['Clic. Sales mejor que en el DNI, que tampoco es difícil.', 'Foto hecha. Ya tienes cara de carnet.', '¡Perfecta! Bueno, has parpadeado. Nadie se va a dar cuenta.']), true);
      achieve('foto', 'Sonría', 'Te has hecho la foto en el fotomatón de Godzilla.');
    };
    tick();
  });
  var strip = $('strip');
  function addStrip() {
    var c = document.createElement('canvas'); c.width = c.height = 32; drawFace(c.getContext('2d'), S.face); c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Foto ' + (strip.children.length + 1));
    strip.appendChild(c); while (strip.children.length > 4) strip.removeChild(strip.firstChild);
  }

  // ── Hoja: nick, tratamiento, stats, sellos, plataforma, juego, lema ───
  var nick = $('nick'), game = $('game'), plat = $('plat'), lema = $('lema'), lemaOwn = $('lema-own');
  nick.addEventListener('input', function () { S.nick = str(nick.value, 16); changed(); });
  nick.addEventListener('change', function () { if (S.nick) knight(pick(['«' + S.nick + '». Suena a jefe final.', '«' + S.nick + '». Lo apunto. Con letra bonita.', '«' + S.nick + '». Me lo quedo para mi próximo personaje.'])); });
  game.addEventListener('input', function () { S.game = str(game.value, 26); changed(); });
  game.addEventListener('change', function () { if (S.game) knight(pick(['¿«' + S.game + '»? Buena elección. Bueno, aceptable.', '«' + S.game + '». Ahora entiendo muchas cosas de ti.', '«' + S.game + '». Karlete diría Ghouls\'n Ghosts, pero tú mismo.'])); });
  [].forEach.call(document.querySelectorAll('[data-trat]'), function (b) {
    b.addEventListener('click', function () { S.trat = b.dataset.trat; changed(); sfx('blip'); });
  });
  var statEls = {};
  STATS.forEach(function (s) {
    var row = el('div', 'st'); row.appendChild(el('span', 'nm', s.n));
    var minus = el('button', null, '−'), plus = el('button', null, '+'), pips = el('span', 'pips'), v = el('span', 'v');
    minus.type = plus.type = 'button'; minus.setAttribute('aria-label', 'Quitar un punto de ' + s.n); plus.setAttribute('aria-label', 'Añadir un punto a ' + s.n);
    pips.setAttribute('aria-hidden', 'true'); pips.style.setProperty('--st', 'var(--' + s.col + ')');
    for (var i = 0; i < MAX; i++) pips.appendChild(el('i'));
    minus.addEventListener('click', function () { if (S.st[s.k] > 1) { S.st[s.k]--; changed(); sfx('down'); if (S.st[s.k] === 1) knight(s.n + ' a 1. Sincero, al menos.'); } });
    plus.addEventListener('click', function () {
      if (free() <= 0) { knight('No te quedan puntos. Si quieres subir algo, baja otra cosa. Así es la vida. Y los RPG.', true); sfx('down'); return; }
      if (S.st[s.k] < MAX) { S.st[s.k]++; changed(); sfx('up'); if (S.st[s.k] === MAX) { knight(s.n + ' al 10. Monotema detectado.'); achieve('mono', 'Monotema', 'Has puesto un stat al máximo. Sin término medio.'); } }
    });
    row.appendChild(minus); row.appendChild(pips); row.appendChild(plus); row.appendChild(v); $('stats').appendChild(row);
    statEls[s.k] = { minus: minus, plus: plus, pips: pips, v: v };
  });
  var fanEls = {};
  FANDOMS.forEach(function (f, i) {
    var b = el('button', 'fan', f.n); b.type = 'button'; b.style.setProperty('--r', ((i % 3) - 1) * 1.5 + 'deg');
    b.style.setProperty('--tc', f.k === 'java' ? 'var(--jb-orange)' : 'var(--t-' + f.k + ')'); b.style.setProperty('--ton', f.k === 'java' ? 'var(--clip-ink)' : 'var(--t-' + f.k + '-on)');
    b.addEventListener('click', function () {
      var at = S.fan.indexOf(f.k);
      if (at >= 0) S.fan.splice(at, 1); else if (S.fan.length < 3) { S.fan.push(f.k); knight(FAN_SAY[f.k], true); sfx('stamp'); }
      changed();
    });
    $('fandoms').appendChild(b); fanEls[f.k] = b;
  });
  plat.appendChild(new Option('— Elige —', '-1'));
  PLATS.forEach(function (p, i) { plat.appendChild(new Option(p, String(i))); });
  plat.addEventListener('change', function () {
    S.plat = int(plat.value, -1, PLATS.length - 1, -1); changed();
    var p = PLATS[S.plat] || '';
    if (/Master System|Mega Drive/.test(p)) knight('SEGA. Bien. Karlete empezó con una Master System II y Alex Kidd de serie.');
    else if (/Recreativa/.test(p)) knight('La recreativa. Cinco duros por partida y la mano pegajosa. Qué tiempos.');
    else if (/Spectrum|Amstrad|MSX/.test(p)) knight('¿Cargabas juegos de cinta? Diez minutos de pitidos para que fallara al 99 %. Eres de los duros.');
    else if (p === 'Lo que pille') knight('«Lo que pille». Respuesta de friki sin dinero. La más honesta.');
    else if (p) knight(p + '. Gran máquina. Si no, no la habrías elegido.');
  });
  lema.appendChild(new Option('— Elige —', '-1'));
  LEMAS.forEach(function (t, i) { lema.appendChild(new Option(t, String(i))); });
  lema.appendChild(new Option('Escribo el mío…', String(LEMAS.length)));
  lema.addEventListener('change', function () { S.lema = int(lema.value, -1, LEMAS.length, -1); $('lema-own-f').hidden = S.lema !== LEMAS.length; changed(); if (S.lema === LEMAS.length) lemaOwn.focus(); });
  lemaOwn.addEventListener('input', function () { S.lemaOwn = str(lemaOwn.value, 40); changed(); });

  // ── Pintar todo ───────────────────────────────────────────────────────
  var wasSealed = false;
  function changed(keepSeal) {
    if (!keepSeal && S.sealed && !viewing) { S.sealed = false; knight('Has tocado la ficha después de sellarla. Eso es falsificación. Vuelve a pasar por el sello.', true); }
    render(); persist();
  }
  function render() {
    drawFace(face, S.face);
    FACE.forEach(function (f) { faceBtns[f.k].forEach(function (b, i) { b.setAttribute('aria-pressed', S.face[f.k] === i ? 'true' : 'false'); }); });
    if (document.activeElement !== nick) nick.value = S.nick;
    if (document.activeElement !== game) game.value = S.game;
    if (document.activeElement !== lemaOwn) lemaOwn.value = S.lemaOwn;
    plat.value = String(S.plat); lema.value = String(S.lema); $('lema-own-f').hidden = S.lema !== LEMAS.length;
    [].forEach.call(document.querySelectorAll('[data-trat]'), function (b) { b.setAttribute('aria-checked', b.dataset.trat === S.trat ? 'true' : 'false'); });
    var fr = free();
    STATS.forEach(function (s) {
      var e = statEls[s.k]; e.v.textContent = S.st[s.k]; e.minus.disabled = S.st[s.k] <= 1; e.plus.disabled = S.st[s.k] >= MAX;
      [].forEach.call(e.pips.children, function (p, i) { p.className = i < S.st[s.k] ? 'on' : ''; });
    });
    FANDOMS.forEach(function (f) { var on = S.fan.indexOf(f.k) >= 0; fanEls[f.k].setAttribute('aria-pressed', on ? 'true' : 'false'); fanEls[f.k].disabled = !on && S.fan.length >= 3; });
    var c = clsOf(); $('cls').textContent = c.n; $('cls-d').textContent = c.d;
    $('free').textContent = fr; $('h-free').textContent = fr; $('h-seals').textContent = S.fan.length + '/3'; $('h-lvl').textContent = level();
    $('card-wrap').classList.toggle('sealed', S.sealed);
    $('card-hint').textContent = S.sealed ? 'Sellado y plastificado. Ya puedes presumir.' : 'Se actualiza solo según rellenas. Sin sellar, no vale ni para entrar al videoclub.';
    drawCard();
    if (!wasSealed && S.sealed) wasSealed = true; else if (!S.sealed) wasSealed = false;
  }

  // ── Sellar, descargar, compartir ──────────────────────────────────────
  function missing() {
    var m = [];
    if (!S.photo) m.push('la foto'); if (!S.nick) m.push('el nick'); if (free() > 0) m.push('repartir ' + free() + ' punto' + (free() === 1 ? '' : 's'));
    if (!S.fan.length) m.push('al menos un sello'); return m;
  }
  $('seal').addEventListener('click', function () {
    var m = missing();
    if (m.length) { knight('No te lo sello así. Te falta ' + m.join(', ').replace(/, ([^,]*)$/, ' y $1') + '. Las normas son las normas.', true); sfx('down'); return; }
    var fx = $('stamp-fx'), wrap = $('card-wrap');
    fx.classList.remove('go'); void fx.offsetWidth; fx.classList.add('go');
    setTimeout(function () {
      sfx('stamp'); wrap.classList.remove('thud'); void wrap.offsetWidth; wrap.classList.add('thud');
      S.sealed = true; if (!S.date) S.date = hoy(); render(); persist(); setTimeout(function () { sfx('seal'); }, 200);
      knight(pick(['¡APTO! Por la autoridad que me da estar colgado en esta pared, te declaro ' + clsOf().n.toLowerCase() + '.', 'Sellado. Llévalo siempre encima. No sirve para nada, pero mola.']), true);
      achieve('apto', 'Apto para el frikismo', 'Godzilla te ha sellado el carnet. Con la pata.');
      if (S.fan.length === 3 && S.plat >= 0 && S.game && lemaText()) achieve('full', 'Ficha completa', 'Foto, stats, tres sellos, plataforma, juego y lema. Ni en Hacienda.');
    }, REDUCED ? 0 : 260);
  });
  function fileName() { return 'carnet-friki-' + ((S.nick || 'anonimo').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9_-]+/g, '_') || 'anonimo') + '.png'; }
  function blob(cb) { if (card.toBlob) card.toBlob(cb, 'image/png'); else cb(null); }
  $('dl').addEventListener('click', function () {
    blob(function (b) {
      var a = document.createElement('a'); a.download = fileName(); a.href = b ? URL.createObjectURL(b) : card.toDataURL('image/png');
      document.body.appendChild(a); a.click(); a.remove(); if (b) setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
      knight(S.sealed ? 'Descargado. Póntelo de fondo de pantalla. O de foto de perfil, que es lo suyo.' : 'Descargado… sin sellar. Es como un DNI sin foto: técnicamente existe.', true);
    });
  });
  function enc(o) { return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function dec(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return JSON.parse(decodeURIComponent(escape(atob(s)))); }
  function shareUrl() {
    var o = { nick: S.nick, trat: S.trat, face: S.face, st: S.st, fan: S.fan, plat: S.plat, game: S.game, lema: S.lema, lemaOwn: S.lemaOwn, photo: S.photo, sealed: S.sealed, id: S.id, date: S.date };
    return location.origin + location.pathname + '#f=' + enc(o);
  }
  function copy(t, ok) {
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(ok, function () { window.prompt(T('Cópialo a mano:'), t); });
  }
  $('link').addEventListener('click', function () { copy(shareUrl(), function () { knight('Enlace copiado. Quien lo abra verá tu ficha tal cual. Y se morirá de envidia.', true); achieve('voz', 'Corre la voz', 'Has compartido tu ficha de friki.'); }); });
  $('share').addEventListener('click', function () {
    var text = T('Mi carnet de friki:') + ' ' + clsOf().n + '. ' + T('¿Y tú qué clase de friki eres?');
    blob(function (b) {
      var file = b && window.File ? new File([b], fileName(), { type: 'image/png' }) : null;
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], title: T('Mi carnet de friki'), text: text + ' ' + shareUrl() }).then(function () { achieve('voz', 'Corre la voz', 'Has compartido tu ficha de friki.'); }, function () {});
      } else if (navigator.share) {
        navigator.share({ title: T('Mi carnet de friki'), text: text, url: shareUrl() }).then(function () { achieve('voz', 'Corre la voz', 'Has compartido tu ficha de friki.'); }, function () {});
      } else copy(text + ' ' + shareUrl(), function () { knight('Tu navegador no sabe compartir, así que te he copiado el texto con el enlace. Pégalo donde quieras.', true); achieve('voz', 'Corre la voz', 'Has compartido tu ficha de friki.'); });
    });
  });

  // ── Ficha de otro (#f=…) o enlace viejo del test (?resultado=…) ───────
  var m = /#f=([A-Za-z0-9_-]+)/.exec(location.hash);
  if (m) {
    try {
      S = clean(dec(m[1])); viewing = true;
      $('visit').hidden = false; $('visit-t').textContent = 'Estás viendo la ficha de ' + (S.nick || 'alguien anónimo') + '. Si tocas algo, no se guarda.';
      setTimeout(function () { knight('Esta es la ficha de ' + (S.nick || 'alguien que no puso nick') + '. ' + clsOf().n + '. ¿Te atreves a hacer la tuya?', true); }, 400);
    } catch (e) { viewing = false; }
  }
  $('visit-mine').addEventListener('click', function () {
    viewing = false; history.replaceState(null, '', location.pathname); $('visit').hidden = true;
    S = save.card ? clean(save.card) : blank(); render(); knight('Venga, la tuya. Y que sea mejor que la de antes.', true);
    document.getElementById('fotomaton').scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' });
  });
  var q = /[?&]resultado=([a-z_]+)/.exec(location.search), OLD = { arcade_purist: 'ref', speedrunner: 'pri', rpg_addict: 'lor', coleccionista: 'col', trasteador: 'tra' };
  if (!viewing && q && OLD[q[1]] && !save.card) {
    STATS.forEach(function (s) { S.st[s.k] = BASE; }); S.st[OLD[q[1]]] = BASE + 6; S.st.nos = BASE + 4;
    var rest = FREE - 10, ks = STATS.map(function (s) { return s.k; }).filter(function (k) { return k !== OLD[q[1]] && k !== 'nos'; }); S.st[ks[0]] += rest;
    if (/gender=girl/.test(location.search)) S.trat = 'f';
    setTimeout(function () { knight('Vienes de un enlace del test de antes: «' + clsOf().n + '». Ya no hay test, pero te he dejado los stats preparados. Ahora hazte la foto.', true); }, 400);
  }

  // ── Sonido, flexo y animación ─────────────────────────────────────────
  var sndBtn = $('snd');
  function paintSnd() { var on = window.FK && FK.sound && FK.sound.on(); sndBtn.textContent = on ? '🔊 Sí' : '🔈 No'; sndBtn.setAttribute('aria-pressed', on ? 'true' : 'false'); }
  if (window.FK && FK.sound) sndBtn.addEventListener('click', function () { FK.sound.set(!FK.sound.on()); paintSnd(); setTimeout(function () { sfx('seal'); }, 60); });
  else sndBtn.hidden = true;
  paintSnd();
  var lamp = $('lamp');
  function paintLamp() { var d = window.FK ? FK.time() === 'day' : true; lamp.textContent = d ? '☀' : '☾'; lamp.setAttribute('aria-label', d ? 'Es de día: apagar la luz' : 'Es de noche: encender la luz'); }
  if (window.FK) { lamp.addEventListener('click', function () { FK.toggleTime(); sfx('blip'); }); FK.onTime(function () { paintLamp(); palette(); render(); drawKnight(); }); }
  paintLamp();

  render(); drawKnight();
  if (save.card && !viewing && !q) setTimeout(function () { knight(S.sealed ? 'Otra vez por aquí, ' + (S.nick || 'friki') + '. Tu carnet sigue sellado. ¿Lo renuevas? (No caduca, pero me aburro.)' : 'Has vuelto. Tu ficha está a medias, donde la dejaste. Yo tampoco me he movido.', true); }, 600);
  // el diccionario inglés llega después: repintar con él
  document.addEventListener('fk:i18n', render);
  // la fuente pixel tarda: repintar el carnet cuando llegue
  if (document.fonts && document.fonts.load) Promise.all([document.fonts.load("16px 'Silkscreen'"), document.fonts.load("16px 'Pixelify'")]).then(drawCard, drawCard);
  if (!REDUCED) setInterval(function () { frame++; drawKnight(); }, 100);
  document.body.classList.remove('boot');
})();
