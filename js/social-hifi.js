/* Freakonia 2.0 · Social = «la minicadena» (social.html)
   · La minicadena de tres pisos: ⏻ «Darle al play», dial de FM con ruido entre emisoras, Seek, volumen hasta el 11.
   · Cinco emisoras oficiales (X, YouTube, itch.io, Twitch en pruebas y el correo) y ocho piratas que no salen
     en la guía: cada una emite desde otro rincón del cuarto y, al encontrarla, se queda enlazada.
   · La doble pletina: Rec en la A (Twitch), copia a alta velocidad a la B (YouTube); si se come la cinta, boli.
   · El cargador de tres CD: los dos juegos de itch.io y el CD rayado «Grandes éxitos» (salta a la pista 3 hasta que le das un golpe).
   · Dedicatorias en antena (y por correo, con mailto: nada sale de aquí solo), el contestador y el vecino que golpea la pared.
   Guardado en localStorage 'fk_social'. Sonido: FK.sound (apagado por defecto), todo sintetizado y original. */
(function () {
  'use strict';
  document.documentElement.classList.add('js');
  var $ = function (id) { return document.getElementById(id); };
  var reduced = window.FK ? FK.reduced : false, IO = 'IntersectionObserver' in window;
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function fmt(f) { return (f / 10).toFixed(1); }

  var save = {};
  try { save = JSON.parse(localStorage.getItem('fk_social') || '{}'); } catch (e) {}
  save.ach = save.ach || []; save.fans = save.fans || 0; save.pir = save.pir || []; save.heard = save.heard || []; save.seen = save.seen || [];
  if (save.vol == null) save.vol = 4; if (save.f == null) save.f = 875;
  function persist() { try { localStorage.setItem('fk_social', JSON.stringify(save)); } catch (e) {} }

  // ── Sonido (efectos) ─────────────────────────────────────────────────
  var GAIN = 1.9;
  function ac() { var c = window.FK && FK.sound ? FK.sound.ctx() : null; return c && c.state === 'running' ? c : null; }
  function tone(type, f0, f1, vol, dur, at, dest) {
    var c = ac(); if (!c) return; var t = c.currentTime + (at || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol * GAIN, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(dest || c.destination); o.start(t); o.stop(t + dur + .02);
  }
  var nbuf = null;
  function noiseBuf(c) { if (!nbuf) { nbuf = c.createBuffer(1, c.sampleRate, c.sampleRate); var d = nbuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return nbuf; }
  function noise(dur, vol, freq, at, type, dest) {
    var c = ac(); if (!c) return; var t = c.currentTime + (at || 0);
    var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = noiseBuf(c); f.type = type || 'lowpass'; f.frequency.value = freq || 4000;
    g.gain.setValueAtTime(vol * GAIN, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f); f.connect(g); g.connect(dest || c.destination); s.start(t); s.stop(t + dur + .02);
  }
  function notes(seq, type, vol, step) { seq.forEach(function (f, i) { if (f) tone(type || 'square', f, f, vol || .05, (step || .09) * .95, i * (step || .09)); }); }
  var SFX = {
    blip: function () { tone('square', 880, 880, .04, .05); },
    key: function () { noise(.03, .08, 2500, 0, 'bandpass'); tone('square', 300, 200, .03, .03); },
    power: function () { tone('sine', 60, 40, .12, .25); noise(.05, .06, 800); notes([0, 523, 659, 784], 'square', .04, .07); },
    off: function () { tone('sine', 400, 60, .06, .3); },
    thump: function () { tone('sine', 70, 40, .2, .18); tone('sine', 70, 40, .2, .18, .25); tone('sine', 70, 40, .2, .18, .5); },
    hit: function () { noise(.12, .2, 600); tone('sine', 90, 40, .2, .25); notes([0, 0, 0, 784, 988, 1319], 'square', .04, .06); },
    skip: function () { for (var i = 0; i < 4; i++) { noise(.03, .08, 3000, i * .07, 'highpass'); tone('square', 660, 660, .03, .03, i * .07); } },
    eject: function () { tone('sawtooth', 200, 120, .04, .25); noise(.1, .05, 1200, .2); },
    rec: function () { tone('square', 1200, 1200, .03, .06); tone('square', 900, 900, .03, .06, .08); },
    chew: function () { tone('sawtooth', 300, 60, .06, .7); noise(.6, .06, 900, .05); },
    pen: function () { noise(.04, .08, 1500, 0, 'bandpass'); tone('triangle', 500 + Math.random() * 200, 300, .03, .05); },
    rew: function () { tone('sawtooth', 200, 1200, .03, .6); noise(.6, .03, 3000, 0, 'bandpass'); },
    dub: function () { for (var i = 0; i < 16; i++) tone('square', 1200 + (i % 4) * 200, 1200 + (i % 4) * 200, .02, .04, i * .08); },
    jingle: function () { notes([523, 659, 784, 1047, 0, 784, 1047], 'square', .05, .09); noise(1.2, .05, 2500, .7, 'bandpass'); noise(.9, .04, 3500, .9, 'highpass'); },
    beep: function () { tone('sine', 1000, 1000, .06, .6); },
    pip: function () { tone('square', 1400, 1400, .03, .05); },
    level: function () { notes([523, 784, 1047, 1568], 'square', .05, .07); },
    trophy: function () { notes([784, 988, 1175, 1568], 'square', .04, .06); },
    plug: function () { tone('sine', 140, 60, .12, .12); noise(.05, .1, 1800, .02, 'bandpass'); tone('square', 1568, 1568, .02, .05, .12); },
    coin: function () { tone('square', 988, 988, .04, .07); tone('square', 1319, 1319, .04, .35, .07); },
    howl: function () { tone('sine', 500, 900, .05, .5); tone('sine', 900, 700, .05, .7, .5); }
  };
  function sfx(n) { try { SFX[n](); } catch (e) {} }

  // ── Karlete, logros, oyentes ─────────────────────────────────────────
  var sayEl = $('say'), sayT;
  function say(t) { $('say-text').textContent = t; sayEl.hidden = false; clearTimeout(sayT); sayT = setTimeout(function () { sayEl.hidden = true; }, 4000 + t.length * 35); }
  sayEl.addEventListener('click', function () { sayEl.hidden = true; });
  var toast = $('toast'), toastT;
  function achieve(k, title, text) {
    if (save.ach.indexOf(k) >= 0) return; save.ach.push(k); persist();
    toast.innerHTML = ''; toast.appendChild(el('b', null, '🏆 Logro: ' + title)); toast.appendChild(document.createTextNode(text));
    toast.hidden = false; sfx('trophy'); clearTimeout(toastT); toastT = setTimeout(function () { toast.hidden = true; }, 4500);
    fans(25);
  }
  function fans(n, at) {
    save.fans += n; persist(); $('h-fans').textContent = save.fans;
    if (at && !reduced) { var r = at.getBoundingClientRect(), p = el('span', 'pt', '+' + n); p.style.left = (r.left + r.width / 2 - 12) + 'px'; p.style.top = (r.top - 8) + 'px'; $('pts').appendChild(p); setTimeout(function () { p.remove(); }, 1000); }
  }
  function once(k, n, at) { if (save.seen.indexOf(k) >= 0) return false; save.seen.push(k); fans(n, at); return true; }
  $('h-fans').textContent = save.fans;

  // ════════════════════════════════════════════════════════════════════
  //  FOTOS PIXELADAS (portadas de los CD)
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
  //  LAS EMISORAS
  // ════════════════════════════════════════════════════════════════════
  // Melodías: generadas (originales) con una semilla por emisora sobre una escala pentatónica.
  var MAJ = [0, 2, 4, 7, 9, 12, 14, 16], MIN = [0, 3, 5, 7, 10, 12, 15, 17];
  var MUSIC = {
    x: { root: 220, scale: MIN, wave: 'square', bpm: 128, seed: 7 },
    yt: { root: 262, scale: MAJ, wave: 'square', bpm: 140, seed: 3 },
    itch: { root: 196, scale: MIN, wave: 'triangle', bpm: 118, seed: 11 },
    tw: { kind: 'tone' },
    mail: { kind: 'ring', bpm: 120 },
    gaming: { root: 247, scale: MAJ, wave: 'square', bpm: 150, seed: 21 },
    warhammer: { root: 147, scale: MIN, wave: 'sawtooth', bpm: 96, seed: 5 },
    got: { root: 147, scale: MIN, wave: 'triangle', bpm: 84, seed: 17 },
    kinder: { kind: 'bark', bpm: 110 },
    rol: { root: 175, scale: MIN, wave: 'square', bpm: 104, seed: 29 },
    esports: { root: 220, scale: MIN, wave: 'sawtooth', bpm: 160, seed: 13 },
    nba: { root: 196, scale: MAJ, wave: 'square', bpm: 124, seed: 31 },
    magic: { root: 294, scale: MAJ, wave: 'triangle', bpm: 100, seed: 9 },
    k40: { kind: 'voice', root: 220, scale: MAJ, wave: 'square', bpm: 104, seed: 40 }
  };
  function seeded(s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function compose(m) {
    if (m.kind && m.kind !== 'voice') return; m.kind = m.kind || 'music';
    var r = seeded(m.seed * 7919 + 1), mel = [], bass = [];
    for (var i = 0; i < 32; i++) mel.push(r() < .22 ? null : m.scale[Math.floor(r() * m.scale.length)] + (i % 16 >= 12 && r() < .5 ? 12 : 0));
    for (var j = 0; j < 8; j++) bass.push([0, 0, 5, 7, 0, 3, 7, 5][Math.floor(r() * 8)] - 12);
    m.mel = mel; m.bass = bass;
  }
  Object.keys(MUSIC).forEach(function (k) { compose(MUSIC[k]); });

  var STATIONS = all('.station').map(function (a) {
    var link = a.querySelector('.go');
    return { f: Math.round(parseFloat(a.dataset.f) * 10), id: a.dataset.id, card: a, official: true,
      name: a.querySelector('h3').textContent, slogan: a.querySelector('.st-slogan').textContent,
      text: a.querySelector('.st-slogan ~ p').textContent, href: link ? link.getAttribute('href') : '', label: link ? link.querySelector('b').textContent + (link.target ? ' ↗' : '') : '' };
  });
  var PIRATES = [
    { f: 888, id: 'gaming', name: 'Freakotext FM', href: 'gaming.html', label: 'Ir a la tele ►', text: 'La página 888 del teletexto, hecha radio: subtítulos de lo que no se oye. [RUIDO] [MÁS RUIDO] [ALGUIEN SOPLA UN CARTUCHO].' },
    { f: 900, id: 'warhammer', name: 'Radio Bretonia', href: 'warhammer.html', label: 'Ir a la mesa de pintar ►', text: 'Solo ponen himnos a la Dama. Entre canción y canción, la lista de pinturas que me faltan. Es larguísima.' },
    { f: 930, id: 'got', name: 'Onda Cuervo', href: 'got.html', label: 'Ir a la estantería ►', text: 'Boletín de cada hora: «Seguimos sin Vientos de Invierno». Llevan dando la misma noticia desde 2011.' },
    { f: 966, id: 'kinder', name: 'Radio Kinder', href: './', label: 'Volver al cuarto (Kinder te espera) ►', back: true, text: 'Guau. Guau guau. GUAU. (Traducción: «sácame a pasear»). Es la única emisora con más audiencia que las mías.' },
    { f: 999, id: 'rol', name: 'Onda Máster', href: 'rol.html', label: 'Ir a la mesa de rol ►', text: 'Un señor detrás de una pantalla tira dados en antena y no dice qué ha salido. «Tirad iniciativa», y corta.' },
    { f: 1027, id: 'esports', name: 'Grieta FM', href: 'esports.html', label: 'Ir a la partida ►', text: 'Retransmiten mis partidas de LoL. Por eso emiten de madrugada: para que no las oiga nadie.' },
    { f: 1064, id: 'nba', name: 'Radio Parqué', href: 'nba.html', label: 'Ir a la pista ►', text: 'Carrusel de la NBA desde las dos de la mañana. Babylon siempre va uno por delante. Siempre.' },
    { f: 1079, id: 'magic', name: 'Maná FM', href: 'magic.html', label: 'Ir a la carpeta ►', text: 'Sortean un Black Lotus cada hora. Nunca toca. Como en los sobres de verdad.' }
  ];
  // La radiofórmula: no sale en la guía, pero el Seek sí se para en ella
  var K40 = { f: 977, id: 'k40', name: 'Los 40 Frikis', special: true, href: '#oro', label: 'Ver el disco de oro (los socios que suenan aquí) ►',
    kicker: '🎤 Radiofórmula · ', sub: ' · Karlete canta (fatal)', mq: 'KARLETE CANTA EN DIRECTO', col: 'var(--ttx-m)',
    text: 'La radiofórmula del cuarto: canto yo, con mi voz. En directo, sin autotune y sin vergüenza. Sube el volumen. O no.' };

  // Los socios del disco de oro (js/pixels-data.js): cada uno tiene SU emisora en el dial,
  // con frecuencia fija sacada de su nick, su sintonía y, cuando la grabe, su canción dedicada.
  var DONORS = (typeof PIXEL_DONORS !== 'undefined' ? PIXEL_DONORS : []).map(function (d) { return { name: d.name, date: d.date, ded: d.dedicatoria || '' }; });
  function hashOf(s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 1000003; return h; }
  var taken = STATIONS.concat(PIRATES, [K40]).map(function (s) { return s.f; }), SOCIOS = [];
  DONORS.forEach(function (d, i) {
    var h = hashOf(d.name), f = 878 + h % 200, tries = 0;
    while (tries++ < 200 && taken.some(function (t) { return Math.abs(t - f) < 7; })) f = 878 + ((f - 878 + 7) % 200);
    if (tries > 200) return;   // el dial está lleno: sale en los créditos, pero sin emisora
    taken.push(f);
    var id = 'socio' + i;
    MUSIC[id] = d.ded ? { kind: 'voice', root: 196 + h % 5 * 22, scale: MAJ, wave: 'square', bpm: 100 + h % 30, seed: h % 97 + 1 }
      : { root: 196 + h % 5 * 22, scale: h % 2 ? MAJ : MIN, wave: ['square', 'triangle'][h % 2], bpm: 100 + h % 40, seed: h % 97 + 1 };
    compose(MUSIC[id]);
    d.st = { f: f, id: id, socio: d, special: true, name: 'Radio ' + d.name, href: '#oro', label: 'Ver el disco de oro ►',
      kicker: '💿 Emisora de socio · ', sub: ' · Disco de oro', col: 'var(--ttx-y)', mq: d.ded ? 'SOCIO DEL DISCO DE ORO · SU CANCIÓN' : 'SOCIO DEL DISCO DE ORO · CANCIÓN EN EL ESTUDIO',
      text: d.ded ? 'La emisora de ' + d.name + ', en el disco de oro desde el ' + d.date + '. Aquí suena su canción, cantada por mí. Lo siento, ' + d.name + '.'
        : 'La emisora de ' + d.name + ', en el disco de oro desde el ' + d.date + '. Su canción dedicada, cantada por mí, está en el estudio de grabación. Cuando salga, sonará aquí.' };
    SOCIOS.push(d.st);
  });
  var ALL = STATIONS.concat(PIRATES, [K40], SOCIOS).sort(function (a, b) { return a.f - b.f; });

  // ════════════════════════════════════════════════════════════════════
  //  LOS 40 FRIKIS (97.7): UN PROGRAMA DE RADIO DE VERDAD
  //  · Yo (Karlete) soy el locutor y el cantante: mis grabaciones (assets/audio/k40/*.m4a,
  //    se bajan solo al sintonizar) suenan por un filtro de transistor CON la música de
  //    fondo (el «colchón»), que baja un poco mientras hablo.
  //  · La continuidad (cuñas de publicidad, la hora, el contestador, los nicks) la hace
  //    «el robot»: la voz del sistema, solo voces LOCALES (el texto no sale del ordenador),
  //    o un robot de formantes si no hay ninguna.
  //  · Cortinillas cantadas por el robot, señales horarias, timbre del teléfono, chisporroteo
  //    de emisión y los mensajes del contestador (FM_MENSAJES, js/fm-data.js) por filtro de teléfono.
  //  · Sin sonido, sale solo el texto en pantalla, como en un karaoke.
  // ════════════════════════════════════════════════════════════════════
  var SONGS = [
    { t: 'Sígueme en la X (reguetón de habitación)', k: 'x', l: ['Sígueme en la equis, sígueme en la equis', 'Que yo no te sigo, pero tú sígueme', 'Doscientos ochenta caracteres de amor', 'Y tres son faltas de ortografía, baby'] },
    { t: 'Balada del CD rayado', k: 'cd', l: ['Pista tres, pista tres, siempre la pista tres', 'Le di un golpe a la cadena y me dolió la mano', 'Mi madre grita desde la cocina: baja eso', 'Y yo lo subo hasta el once, uoooo'] },
    { t: 'Jorge, ¿dónde está mi libro? (power ballad)', k: 'got', l: ['Jorge, Jorge, dónde está mi libro', 'Desde dos mil once esperando en el sofá', 'Los cuervos vuelven sin noticias', 'Se acerca el invierno, el libro no'] },
    { t: 'Suscríbete (heavy metal de cuarto)', k: 'yt', l: ['Suscríbete, suscríbete, dale a la campanita', 'Mi canal está dormido pero sueña contigo', 'Cuando empiece el directo tú vas a estar allí', 'Bueno, eso espero. Por favor. Gracias'] }
  ];
  var DJ_HELLO = { dj: 'Estáis escuchando Los cuarenta frikis, en el noventa y siete punto siete. Soy Karlete y canto fatal. Empezamos.', clip: 'dj-hola' };
  var DJ = [
    { dj: 'Eso ha sido un temazo. Lo digo yo, que lo he compuesto en cinco minutos.', clip: 'dj-1' },
    { dj: 'Si tienes quejas, déjalas en el contestador. No lo escucha nadie.', clip: 'dj-2' },
    { dj: 'Kinder me pide que deje de cantar. Kinder, esto es arte.', clip: 'dj-3' },
    { dj: 'Próximamente, en este dial: alguien que cante bien. De momento, yo.', clip: 'dj-4' },
    { dj: 'Récord de audiencia: tres oyentes. Hola, mamá.', clip: 'dj-5' }];
  // Cuñas: productos inventados del cuarto, leídas por el robot a toda prisa
  var ADS = [
    { b: 'Bolis Rebobinator', t: '¿Se le ha comido la cinta el radiocasete? Bolis Rebobinator. Seis vueltas y como nuevo. Porque la tecnología falla. El boli, no.' },
    { b: 'Academia Bretonia', t: 'Academia de pintura Bretonia. Aprenda a pintar caballeros sin salirse. Bueno, saliéndose un poco. Imprimación no incluida.' },
    { b: 'Sobres Cánovas', t: 'Sobres de Magic Cánovas. En cada sobre, un Loto Negro. Es mentira. Pero el olor a sobre nuevo es de verdad.' },
    { b: 'Cuervos Exprés', t: 'Cuervos Exprés, mensajería a Poniente. Lo entregamos todo. Menos Vientos de Invierno.' },
    { b: 'Seguros Kinder', t: 'Seguros Kinder. Si su perro se come el cable de la minicadena, no le pagamos nada. Pero le rascamos detrás de la oreja.' },
    { b: 'Golpe Fix', t: '¿Su CD salta a la pista tres? Golpe Fix: la palma de la mano de toda la vida. Ahora con fe incluida.' },
    { b: 'El disco de oro', t: 'Hágase socio del disco de oro de Freakonia FM. Por cinco euros: emisora propia, canción dedicada y su mensaje en antena. No llame. Grábelo.' }
  ];
  var DONORS_ON_AIR = function () { return DONORS.map(function (d) { return d.name; }).join(', '); };
  function sponsorBlock() {
    if (!DONORS.length) return [{ dj: 'Este programa no tiene socios todavía. El disco de oro está vacío. Hay hueco para tu nombre.', clip: 'dj-socios-0' }];
    return [{ dj: 'Este programa llega gracias a los socios del disco de oro:', clip: 'dj-socios-in' }, { names: DONORS_ON_AIR() },
      { dj: 'Gracias, de verdad. Os quiero. Un poco.', clip: 'dj-socios-out' }];
  }
  var MSGS = (typeof FM_MENSAJES !== 'undefined' ? FM_MENSAJES : []).filter(function (m) { return m && m.file; }), msgI = 0;
  function callsBlock() {
    if (!MSGS.length) return [{ ring: 1 }, { bot: 'Ha llamado usted al contestador de Freakonia FM. Todavía no hay mensajes en antena. Grabe el suyo en la minicadena: hasta un minuto, de lo que quiera. Los de los socios del disco de oro salen seguro.' }];
    var m = MSGS[msgI++ % MSGS.length];
    return [{ ring: 1 }, { bot: 'Mensaje de ' + m.from + (m.title ? '. ' + m.title : '') + '.' }, { msg: m, url: m.file }];
  }
  var PLAN = ['song', 'dj', 'ads', 'song', 'sponsors', 'time', 'song', 'calls', 'dj', 'ads', 'song', 'calls'];
  var SING = { run: false, gen: 0, mode: '', queue: [], st: null, talk: false }, prog = 0, songI = Math.floor(Math.random() * SONGS.length), djI = Math.floor(Math.random() * DJ.length), adI = Math.floor(Math.random() * ADS.length), spons = false, callsNow = false;
  function nextBlock() {
    var st = SING.st;
    if (st.socio) return [{ title: 'Dedicatoria para ' + st.socio.name }, { line: '♪ (canción dedicada a ' + st.socio.name + ')', url: st.socio.ded }, { end: st }, { pause: 3000 }];
    if (spons) { spons = false; return sponsorBlock(); }
    if (callsNow) { callsNow = false; return callsBlock(); }
    var n = prog++;
    if (n === 0) return [{ ident: 1 }, DJ_HELLO];
    var kind = PLAN[(n - 1) % PLAN.length];
    if (kind === 'dj') return [DJ[djI++ % DJ.length]];
    if (kind === 'ads') return [{ cue: 'Publicidad' }, { ad: ADS[adI++ % ADS.length] }, { ad: ADS[adI++ % ADS.length] }, { cue: 'Seguimos' }];
    if (kind === 'sponsors') return sponsorBlock();
    if (kind === 'time') return [{ time: 1 }];
    if (kind === 'calls') return callsBlock();
    var s = SONGS[songI++ % SONGS.length], b = [{ ident: 1 }, { title: s.t }];
    s.l.forEach(function (line, i) { b.push({ line: line, clip: s.k + '-' + (i + 1) }); });
    b.push({ end: s }); return b;
  }

  // Las grabaciones: se bajan y decodifican al pedirlas; fuera el silencio de los bordes y todas al mismo volumen
  var CLIPS = {};
  function clipUrl(c) { return c.url || (c.clip ? 'assets/audio/k40/' + c.clip + '.m4a' : null); }
  function decodeTrim(ab) {
    var c = ac(); if (!c) return Promise.resolve(null);
    return new Promise(function (ok, ko) { c.decodeAudioData(ab, ok, ko); }).then(function (buf) {
      var d = buf.getChannelData(0), a = 0, z = d.length - 1, th = .025;
      while (a < z && Math.abs(d[a]) < th) a++; while (z > a && Math.abs(d[z]) < th) z--;
      var pk = .05; for (var q = a; q < z; q += 16) pk = Math.max(pk, Math.abs(d[q]));
      var pad = buf.sampleRate * .06; return { buf: buf, g: Math.min(2.5, .8 / pk), from: Math.max(0, a - pad) / buf.sampleRate, len: Math.min(d.length, z - a + pad * 2) / buf.sampleRate };
    });
  }
  function loadClip(url) {
    if (!url) return null; if (CLIPS[url]) return CLIPS[url]; if (!ac()) return null;
    CLIPS[url] = fetch(url).then(function (r) { if (!r.ok) throw r.status; return r.arrayBuffer(); }).then(decodeTrim).catch(function () { delete CLIPS[url]; return null; });
    return CLIPS[url];
  }
  function playClip(k, dest) { var e = engine(); if (!e || !k) return 0; var s = e.c.createBufferSource(), n = e.c.createGain(); s.buffer = k.buf; n.gain.value = k.g; s.connect(n); n.connect(dest || e.radIn); s.start(e.c.currentTime + .02, k.from, k.len); return k.len * 1000 + 40; }

  // El robot: voz local del sistema (o formantes si no hay)
  var synth = window.speechSynthesis || null, voice = null;
  function pickVoice() {
    if (!synth) return; var vs = synth.getVoices().filter(function (v) { return v.localService; });
    var es = vs.filter(function (v) { return /^es/i.test(v.lang); });
    voice = es.filter(function (v) { return /pablo|jorge|diego|[aá]lvaro|carlos|enrique|juan|ra[uú]l/i.test(v.name); })[0] || es[0] || vs[0] || null;
  }
  if (synth) { pickVoice(); if (synth.addEventListener) synth.addEventListener('voiceschanged', pickVoice); }
  function spoken(t) { return t.replace(/_/g, ' ').replace(/\b([A-ZÁÉÍÓÚÑ])([A-ZÁÉÍÓÚÑ]+)\b/g, function (m, a, b) { return a + b.toLowerCase(); }); }
  var FORM = { a: [800, 1200], e: [450, 1900], i: [300, 2300], o: [500, 900], u: [330, 800] };
  function formant(v, f, dur, at, dest) {
    var c = ac(); if (!c) return; var t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(), lfo = c.createOscillator(), lg = c.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); lfo.frequency.value = 7; lg.gain.value = f * .035; lfo.connect(lg); lg.connect(o.frequency);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + .02); g.gain.setValueAtTime(1, t + dur * .7); g.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(g);
    FORM[v].forEach(function (ff, k) { var bp = c.createBiquadFilter(), bg = c.createGain(); bp.type = 'bandpass'; bp.frequency.value = ff; bp.Q.value = 6; bg.gain.value = k ? 1.6 : 2.6; g.connect(bp); bp.connect(bg); bg.connect(dest); });
    o.start(t); o.stop(t + dur + .05); lfo.start(t); lfo.stop(t + dur + .05);
  }
  function robot(txt) {
    var vs = (txt.toLowerCase().normalize('NFD').replace(/[^aeiou]/g, '') || 'a').slice(0, 60), e = engine();
    if (e) for (var i = 0; i < vs.length; i++) formant(vs[i], 120 + (i % 3) * 14, .1, i * .11, e.vox);
    return vs.length * 110;
  }
  function botSay(txt, pitch, rate, fin) {
    if (voice) {
      var u = new SpeechSynthesisUtterance(spoken(txt)); u.voice = voice; u.lang = voice.lang; u.pitch = pitch; u.rate = rate;
      u.volume = Math.min(1, Math.pow(save.vol / 11, 1.3) * 1.3); u.onend = fin; u.onerror = fin; synth.speak(u);
      return 2500 + txt.length * 140;   // red de seguridad por si el navegador no avisa al acabar
    }
    var ms = robot(txt) + 60; setTimeout(fin, ms); return ms + 400;
  }
  // La cortinilla: el robot canta «LOS CUA-REN-TA FRI-KIS» sobre un acorde, y un barrido
  function ident() {
    var e = engine(); if (!e) return 1800;
    var syl = ['o', 'a', 'e', 'a', 'i', 'i'], NOTE = [0, 4, 7, 12, 7, 16];
    syl.forEach(function (v, i) { formant(v, 220 * Math.pow(2, NOTE[i] / 12), i === 5 ? .5 : .16, .1 + i * .17, e.vox); });
    [0, 4, 7].forEach(function (s) { tone('triangle', 220 * Math.pow(2, s / 12), 220 * Math.pow(2, s / 12), .03, 1.4, 1.0, e.mus); });
    tone('sawtooth', 200, 2400, .015, .7, 1.5, e.mus); noise(.7, .05, 3000, 1.5, 'bandpass', e.mus);
    return 2400;
  }
  function pips() { for (var i = 0; i < 5; i++) tone('sine', 1000, 1000, .06, .1, i * .5); tone('sine', 1000, 1000, .06, .5, 2.5); return 3200; }
  function ring() { for (var r = 0; r < 2; r++) for (var i = 0; i < 10; i++) { tone('sine', 440, 440, .035, .045, r * 1.2 + i * .05); tone('sine', 480, 480, .035, .045, r * 1.2 + i * .05); } return 2500; }
  function cue() { notes([784, 1047, 1319, 0, 1568], 'square', .045, .08); return 1100; }

  function lyric(c) {
    var st = SING.st; if (!cur || cur !== st) return; var p = $('oa-p'), t = $('oa-t'); p.className = 'oa-p karaoke';
    function put(txt, markTxt, after) { p.textContent = txt; if (markTxt) p.appendChild(el('mark', null, markTxt)); if (after) p.appendChild(document.createTextNode(after)); }
    if (c.ident) { t.textContent = T(st.name) + ' · ' + T('Cortinilla'); put('', '♪ LOS 40 FRIKIS ♪', ' (la canta el robot, que entona mejor que yo)'); }
    else if (c.title) { t.textContent = st.name + ' · ♪ ' + T(c.title); marquee(T('♪ AHORA SUENA:') + ' ' + T(c.title).toUpperCase() + ' · ' + st.name.toUpperCase() + ' ' + fmt(st.f), true); put('♪ (intro de sintetizador que me he hecho yo)'); }
    else if (c.dj) { t.textContent = T(st.name) + ' · ' + T('Habla el locutor'); put('🎙 «' + T(c.dj) + '»'); }
    else if (c.names) { put('🎙 «… ', c.names, ' …»'); }
    else if (c.line) { put('', '♪ ' + T(c.line)); }
    else if (c.cue) { t.textContent = T(st.name) + ' · ' + T(c.cue); put('📢 ', T(c.cue).toUpperCase()); marquee('· · · ' + T(c.cue).toUpperCase() + ' · · ·', true); }
    else if (c.ad) { t.textContent = T(st.name) + ' · ' + T('Publicidad') + ' · ' + c.ad.b; put('📢 ', c.ad.b, ' · «' + T(c.ad.t) + '»'); }
    else if (c.time) { t.textContent = T(st.name) + ' · ' + T('Señal horaria'); put('🕐 Pip, pip, pip, pip, pip, piiii… ', 'Son las ' + c.hm, '. Una hora menos en Canarias.'); }
    else if (c.ring) { t.textContent = T(st.name) + ' · ' + T('El contestador'); put('📞 Ring, ring… ', 'Llamada al contestador de Freakonia FM'); marquee(T('📞 LLAMADAS DE LOS OYENTES') + ' · ' + st.name.toUpperCase(), true); }
    else if (c.bot) { put('🤖 «' + T(c.bot) + '»'); }
    else if (c.msg) { t.textContent = T(st.name) + ' · ' + T('Mensaje de') + ' ' + c.msg.from; put('📞 ', 'Mensaje de ' + c.msg.from, c.msg.title ? ' · «' + c.msg.title + '»' : ''); }
  }
  function singStop() { SING.run = false; SING.talk = false; SING.song = false; SING.gen++; if (synth) synth.cancel(); }
  function singStart(mode) {
    singStop(); SING.run = true; SING.mode = mode; SING.queue = []; SING.st = cur; prog = 0; var g = SING.gen;
    (function step() {
      if (g !== SING.gen) return;
      if (!SING.queue.length) SING.queue = nextBlock();
      var c = SING.queue.shift(), done = false, safe = 0, voiceOn = mode === 'voice';
      function fin() { if (done || g !== SING.gen) return; done = true; SING.talk = false; SING.song = false; clearTimeout(safe); setTimeout(step, c.line ? 350 : 450); }
      function after(ms) { safe = setTimeout(fin, ms); }
      if (voiceOn) { loadClip(clipUrl(c)); if (SING.queue[0]) loadClip(clipUrl(SING.queue[0])); }
      if (c.time) { var d = new Date(); c.hm = d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0'); c.say = 'Son las ' + d.getHours() + ' y ' + d.getMinutes() + '. Una hora menos en Canarias.'; }
      SING.last = c; SING.song = !!c.line; lyric(c);
      var txt = c.dj || c.line || c.names || c.bot || (c.ad && c.ad.t) || '';
      if (c.pause) return after(c.pause);
      if (c.end) {
        if (voiceOn) { if (c.end.socio) achieve('socio', 'Dedicatoria de oro', 'Has escuchado la canción de un socio del disco de oro. Esto es lo que se lleva por 5 €. Y la gloria.'); else achieve('k40', 'Superviviente', 'Has aguantado una canción entera de Los 40 Frikis cantada por mí. Hay gente que no pasa del estribillo.'); }
        return after(0);
      }
      if (!voiceOn) return after(c.ident ? 1800 : c.title ? 1300 : c.cue ? 1100 : c.ring ? 2200 : c.time ? 4500 : 900 + txt.length * 60);
      if (c.ident) return after(ident());
      if (c.title) { sfx('jingle'); return after(2600); }   // dos compases de intro: que se oiga la canción antes de que entre yo
      if (c.cue) return after(cue());
      if (c.ring) return after(ring());
      if (c.time) { var pm = pips(); setTimeout(function () { if (g === SING.gen) safe = setTimeout(fin, botSay(c.say, .8, 1, fin)); }, pm); return; }
      if (c.ad) { notes([523, 659, 784, 659], 'square', .03, .1); SING.talk = true; mix(); return after(botSay(c.ad.t, 1.5, 1.35, fin)); }
      if (c.names || c.bot) { SING.talk = true; mix(); return after(botSay(txt, c.names ? .4 : .7, c.names ? .95 : 1.05, fin)); }
      if (c.clip || c.url) {
        SING.talk = true; mix(); var e = engine();
        Promise.resolve(loadClip(clipUrl(c))).then(function (k) {
          if (g !== SING.gen) return;
          var ms = playClip(k, c.msg ? e.telIn : e.radIn);
          clearTimeout(safe); if (ms) safe = setTimeout(fin, ms); else { SING.talk = false; safe = setTimeout(fin, 600 + txt.length * 60); }
        });
        return after(c.msg ? 75000 : 20000);
      }
      after(500);
    })();
  }
  // Suena si estás bien sintonizado en el 97.7 (o en una emisora de socio con su canción)
  setInterval(function () {
    var want = power && cur && (cur.id === 'k40' || (cur.socio && cur.socio.ded)) && lock >= .85 && !document.hidden;
    var mode = window.FK && FK.sound && FK.sound.on() && ac() ? 'voice' : 'mute';
    if (want && (!SING.run || SING.mode !== mode || SING.st !== cur)) singStart(mode);
    else if (!want && SING.run) singStop();
  }, 250);
  addEventListener('pagehide', singStop);

  // Lista de piratas (huecos)
  var pirList = $('pir-list');
  function renderPirates(newId) {
    pirList.innerHTML = '';
    PIRATES.forEach(function (p) {
      var found = save.pir.indexOf(p.id) >= 0, li = el('li', 'pir' + (found ? ' found' : '') + (p.id === newId ? ' new' : ''));
      if (found) {
        li.appendChild(el('b', null, fmt(p.f) + ' · ' + p.name)); li.appendChild(document.createTextNode(' '));
        var a = el('a', null, p.label); a.href = p.href; if (p.back) a.setAttribute('data-back', ''); li.appendChild(a);
      } else li.appendChild(el('b', null, '??.? · Emisora desconocida'));
      pirList.appendChild(li);
    });
    $('pir-n').textContent = save.pir.length; $('h-pir').textContent = save.pir.length + '/8';
  }
  renderPirates();

  // ════════════════════════════════════════════════════════════════════
  //  LA RADIO: encendido, dial, señal y motor de audio
  // ════════════════════════════════════════════════════════════════════
  var hifi = $('hifi'), fmIn = $('fm'), volIn = $('vol'), power = false, freq = save.f, cur = null, lock = 0;
  fmIn.value = freq; volIn.value = save.vol;
  function nearest(f) { var best = null, bd = 99; ALL.forEach(function (s) { var d = Math.abs(s.f - f); if (d < bd) { bd = d; best = s; } }); return { s: best, d: bd }; }
  function lockOf(d) { return d === 0 ? 1 : d === 1 ? .85 : d === 2 ? .5 : d === 3 ? .25 : 0; }

  var eng = null;
  function engine() {
    var c = ac(); if (!c) return null; if (eng && eng.c === c) return eng;
    var master = c.createGain(); master.gain.value = 0;
    var an = c.createAnalyser(); an.fftSize = 64; master.connect(an); an.connect(c.destination);
    var ns = c.createBufferSource(); ns.buffer = noiseBuf(c); ns.loop = true;
    var nf = c.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 2600; nf.Q.value = .5;
    var ng = c.createGain(); ng.gain.value = 0; ns.connect(nf); nf.connect(ng); ng.connect(master); ns.start();
    var mus = c.createGain(); mus.gain.value = 0; mus.connect(master);
    var vox = c.createGain(), ws = c.createWaveShaper(), cv = new Float32Array(256); vox.gain.value = .5;
    for (var q = 0; q < 256; q++) { var xq = q / 128 - 1; cv[q] = Math.round(Math.tanh(xq * 4) * 6) / 6; }   // saturado y a escalones: voz de lata
    ws.curve = cv; vox.connect(ws); ws.connect(mus);
    // la radio de transistor para mis grabaciones: corta graves y agudos y satura un pelín
    var radIn = c.createBiquadFilter(), rlp = c.createBiquadFilter(), rws = c.createWaveShaper(), rcv = new Float32Array(256), rad = c.createGain();
    radIn.type = 'highpass'; radIn.frequency.value = 280; rlp.type = 'lowpass'; rlp.frequency.value = 3600;
    for (var q2 = 0; q2 < 256; q2++) rcv[q2] = Math.tanh((q2 / 128 - 1) * 1.8);
    rws.curve = rcv; rad.gain.value = 0; radIn.connect(rlp); rlp.connect(rws); rws.connect(rad); rad.connect(master);
    // y el teléfono para los mensajes del contestador: banda estrecha y un pelín roto
    var telIn = c.createBiquadFilter(), tlp = c.createBiquadFilter(); telIn.type = 'highpass'; telIn.frequency.value = 500; tlp.type = 'lowpass'; tlp.frequency.value = 2800; telIn.connect(tlp); tlp.connect(rws);
    var to = c.createOscillator(); to.type = 'sine'; to.frequency.value = 1000; var tg = c.createGain(); tg.gain.value = 0; to.connect(tg); tg.connect(master); to.start();
    eng = { c: c, master: master, an: an, ng: ng, mus: mus, vox: vox, radIn: radIn, telIn: telIn, rad: rad, tg: tg, next: c.currentTime, step: 0, bins: new Uint8Array(32) };
    return eng;
  }
  function mix() {
    var e = engine(); if (!e) return; var t = e.c.currentTime, on = power ? 1 : 0, m = MUSIC[cur && cur.id] || {};
    e.master.gain.setTargetAtTime(on * Math.pow(save.vol / 11, 1.3) * .9, t, .05);
    var hiss = (1 - lock) * .16 + (cur && cur.id === 'x' && lock > 0 ? .05 : 0) + (cur && cur.id === 'k40' ? .012 : 0);
    e.ng.gain.setTargetAtTime(hiss, t, .03);
    e.mus.gain.setTargetAtTime(m.kind === 'tone' ? 0 : lock * (m.kind === 'voice' ? (SING.talk && !SING.song ? .7 : 1) : .55), t, .03);
    e.rad.gain.setTargetAtTime(lock * .9, t, .03);   // mi voz, por encima de la música pero sin taparla
    e.tg.gain.setTargetAtTime(m.kind === 'tone' ? lock * .08 : 0, t, .03);
  }
  // Secuenciador: corre mientras la cadena está encendida y hay sonido
  var beat = 0;
  setInterval(function () {
    if (!power) return; var e = engine(); if (!e) return; mix();
    var m = MUSIC[cur && cur.id]; if (!m || lock === 0) { e.next = e.c.currentTime; return; }
    var dt = 60 / (m.bpm || 120) / 2;
    if (e.next < e.c.currentTime) e.next = e.c.currentTime + .02;
    while (e.next < e.c.currentTime + .25) {
      var i = e.step % 32, t = e.next - e.c.currentTime;
      if (m.kind === 'voice') {
        // el colchón de la radio: acordes I–V–vi–IV en arpegio, bajo, bombo, charles y chisporroteo de emisión
        var CH = [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]], ch = CH[((e.step / 16) | 0) % 4], fq = m.root * 2 * Math.pow(2, ch[(i / 2 | 0) % 3] / 12);
        if (i % 2 === 0) tone(m.wave, fq, fq, .045, dt * 1.6, t, e.mus);
        if (i % 16 === 0) ch.forEach(function (n) { var fp = m.root * Math.pow(2, n / 12); tone('triangle', fp, fp, .03, dt * 15, t, e.mus); });
        if (i % 8 === 4) noise(.09, .07, 1800, t, 'bandpass', e.mus);
        if (i % 8 === 0) { var fb = m.root / 2 * Math.pow(2, ch[0] / 12); tone('triangle', fb, fb, .11, dt * 7, t, e.mus); tone('sine', 110, 45, .1, .12, t, e.mus); }
        if (i % 4 === 2) noise(.03, .03, 7000, t, 'highpass', e.mus);
        if (Math.random() < .15) noise(.008, .05, 4000, t + Math.random() * dt, 'highpass', e.mus);
      } else if (m.kind === 'music') {
        var n = m.mel[i]; if (n != null) tone(m.wave, m.root * 2 * Math.pow(2, n / 12), m.root * 2 * Math.pow(2, n / 12), .05, dt * .9, t, e.mus);
        if (i % 4 === 0) tone('triangle', m.root * Math.pow(2, m.bass[(i / 4) | 0] / 12), m.root * Math.pow(2, m.bass[(i / 4) | 0] / 12), .09, dt * 3.5, t, e.mus);
        if (i % 4 === 2) noise(.04, .05, 6000, t, 'highpass', e.mus);
        if (i % 8 === 0) tone('sine', 120, 45, .14, .12, t, e.mus);
      } else if (m.kind === 'ring') {
        if (i % 16 < 4) { tone('sine', 440, 440, .05, dt, t, e.mus); tone('sine', 480, 480, .05, dt, t, e.mus); }
      } else if (m.kind === 'bark') {
        if (i % 16 === 0 || i % 16 === 2 || i % 16 === 9) { noise(.12, .12, 900, t, 'bandpass', e.mus); tone('square', 520, 280, .05, .12, t, e.mus); }
      }
      e.step++; e.next += dt;
    }
  }, 60);

  // El inglés (js/fk2/i18n.js): lo que se compone a trozos se traduce trozo a trozo al pintarlo
  function T(t) { return window.FK && FK.t ? FK.t(t) : t; }
  function TK(t) { return T(t.replace(/ · $/, '').replace(/^ · /, '')); }
  var NOISE = ['Ruido. Sigue girando el dial.', 'Shhhhhhh. (Es ruido, no te estoy mandando callar.)', 'Aquí antes había una radiofórmula. Mejor así.', 'Nada. Prueba a mover la antena. Es una percha: muévela con cariño.', 'Ruido blanco. Del de verdad, no del de X.'];
  var noiseLine = NOISE[0];
  function render() {
    var nr = nearest(freq); cur = nr.d <= 3 ? nr.s : null; lock = cur ? lockOf(nr.d) : 0;
    fmIn.setAttribute('aria-valuetext', fmt(freq) + ' MHz' + (cur && lock >= .5 ? ', ' + cur.name : ''));
    $('vfd-f').textContent = power ? fmt(freq) : '--.-';
    $('h-fm').textContent = power ? fmt(freq) : '--.-';
    $('vfd-st').classList.toggle('lit', power && lock === 1);
    $('vfd-tune').classList.toggle('lit', power && lock >= .85);
    STATIONS.forEach(function (s) { s.card.classList.toggle('on', power && s === cur && lock >= .5); });
    var oa = $('onair'), k = $('oa-k'), t = $('oa-t'), p = $('oa-p'), l = $('oa-l');
    l.innerHTML = ''; p.className = 'oa-p';
    if (!power) {
      marquee('— APAGADA —'); oa.style.removeProperty('--c');
      k.textContent = '📻 En antena'; t.textContent = 'La cadena está apagada.'; p.textContent = 'Dale al botón de encendido. O pulsa «Sintonizar» en cualquier emisora de la guía.';
    } else if (cur && lock >= .5) {
      var pir = !cur.official && !cur.special;
      oa.style.setProperty('--c', cur.special ? cur.col : pir ? 'var(--st-pirate)' : 'var(--st-' + cur.id + ')');
      k.textContent = TK(cur.special ? cur.kicker : pir ? '🏴 Emisora pirata' : '📻 En antena') + ' · ' + fmt(cur.f) + ' FM';
      t.textContent = T(cur.name) + (cur.official ? ' · ' + T(cur.slogan) : cur.special ? ' · ' + TK(cur.sub) : '');
      p.textContent = T(cur.text);
      if (cur.href) { var a = el('a', null, cur.official ? T(cur.label.replace(/ ↗$/, '')) + (/ ↗$/.test(cur.label) ? ' ↗' : '') : T(cur.label)); a.href = cur.href; if (cur.official && cur.href.indexOf('http') === 0) { a.target = '_blank'; a.rel = 'noopener noreferrer'; } if (cur.back) a.setAttribute('data-back', ''); l.appendChild(a); }
      marquee(T(cur.name) + ' · ' + T(cur.official ? cur.slogan : cur.special ? cur.mq : 'EMISORA PIRATA') + ' · ' + fmt(cur.f) + ' FM');
      heard(cur);
      if (SING.run && SING.st === cur && SING.last) lyric(SING.last);   // al afinar el dial no se pierde la letra
    } else if (cur) {
      oa.style.setProperty('--c', 'var(--vfd-dim)');
      k.textContent = '📻 ' + fmt(freq) + ' FM'; t.textContent = 'Se oye algo…'; p.textContent = 'Hay una emisora muy cerca. Afina un poco más el dial.';
      marquee('· · · SE OYE ALGO · · ·');
    } else {
      oa.style.setProperty('--c', 'var(--vfd-dim)');
      k.textContent = '📻 ' + fmt(freq) + ' FM'; t.textContent = 'Ruido'; p.textContent = noiseLine;
      marquee('· · · BUSCANDO · · ·');
    }
    mix();
  }
  var mqText = '';
  function marquee(txt, force) {
    if (txt === mqText && !force) return; mqText = txt; var s = $('vfd-m'); s.textContent = txt;
    s.classList.toggle('run', !reduced && txt.length > 26); s.parentNode.style.setProperty('--mq', Math.max(6, txt.length * .25) + 's');
  }
  function heard(s) {
    if (s.socio) {
      if (once('socio-' + s.socio.name, 10, $('vfd'))) {
        say('Radio ' + s.socio.name + ': la emisora de un socio del disco de oro. ' + (s.socio.ded ? 'Suena su canción. Cantada por mí. Perdón.' : 'Su canción, cantada por mí, está en el estudio. Aviso: canto fatal.'));
        if (SOCIOS.every(function (o) { return save.seen.indexOf('socio-' + o.socio.name) >= 0; })) achieve('socios', 'Oyente de oro', 'Has sintonizado las emisoras de todos los socios del disco de oro. Ellos lo agradecen. Yo también.');
      }
      return;
    }
    if (s.special) { if (once('k40', 10, $('vfd'))) say(window.FK && FK.sound && FK.sound.on() ? 'Los 40 Frikis. Aquí canto yo. Lo siento por tus oídos.' : 'Aquí canto yo. Activa el sonido (🔈, arriba) para sufrirlo. Si no, al menos tienes la letra.'); return; }
    if (s.official) {
      if (save.heard.indexOf(s.id) < 0) {
        save.heard.push(s.id); fans(15, $('vfd'));
        if (save.heard.length === STATIONS.length) achieve('dial', 'Toda la parrilla', 'Las cinco emisoras oficiales sintonizadas. Ya me sigues hasta en la sopa (por favor, sígueme en la sopa).');
        if (s.id === 'tw') say('Twitch: solo se oye la carta de ajuste. Aún no he hecho ningún directo. Cuando empiece, aquí sonará algo mejor que «piiiii».');
      }
    } else if (save.pir.indexOf(s.id) < 0) {
      save.pir.push(s.id); persist(); fans(25, $('vfd')); renderPirates(s.id); sfx('level');
      say('¡Emisora pirata! ' + s.name + ' en el ' + fmt(s.f) + '. Ya la tienes apuntada en la guía, con su rincón del cuarto.');
      if (save.pir.length === PIRATES.length) achieve('pirate', 'Radioaficionado', 'Las ocho piratas. Has recorrido el cuarto entero sin moverte del dial.');
    }
  }
  function setFreq(f, quiet) {
    f = Math.max(875, Math.min(1080, Math.round(f))); if (f === freq && !quiet) return;
    var was = nearest(freq).d; freq = f; fmIn.value = f; save.f = f; persist();
    if (nearest(f).d > 3 && was <= 3) noiseLine = pick(NOISE);
    render();
  }
  fmIn.addEventListener('input', function () { if (!power) setPower(true); setFreq(+fmIn.value); });

  function setPower(on) {
    power = on; hifi.classList.toggle('on', on); $('power').setAttribute('aria-pressed', on ? 'true' : 'false');
    $('power').textContent = on ? '■ Apagar' : '▶ Darle al play';
    sfx(on ? 'power' : 'off'); engine(); render();
    if (on) {
      marquee('HELLO · FREAKSONIC FK-3000', true); setTimeout(function () { mqText = ''; render(); }, 900);
      if (once('power', 10, $('power'))) {
        achieve('on', 'Darle al play', 'La minicadena está encendida. Mi madre ya está gritando desde la cocina.');
        if (!(window.FK && FK.sound && FK.sound.on())) setTimeout(function () { say('Está encendida, pero sin sonido. Si quieres oírla, dale a 🔈 en el marcador. Los vecinos no te lo agradecerán.'); }, 1200);
      }
    }
  }
  $('power').addEventListener('click', function () { setPower(!power); });

  // Barrido del dial hasta una frecuencia (con ruido por el camino)
  var sweepT = null;
  function sweep(to, done) {
    clearInterval(sweepT); if (!power) setPower(true);
    if (reduced) { setFreq(to); if (done) done(); return; }
    sweepT = setInterval(function () {
      var d = to - freq; if (!d) { clearInterval(sweepT); if (done) done(); return; }
      setFreq(freq + Math.sign(d) * Math.min(Math.abs(d), Math.max(1, Math.round(Math.abs(d) / 6))));
    }, 40);
  }
  function seek(dir) {
    var list = STATIONS.concat([K40], SOCIOS).map(function (s) { return s.f; }), t = null;
    if (dir > 0) { list.forEach(function (f) { if (f > freq && (t == null || f < t)) t = f; }); if (t == null) t = list[0]; }
    else { list.forEach(function (f) { if (f < freq && (t == null || f > t)) t = f; }); if (t == null) t = list[list.length - 1]; }
    sfx('key'); sweep(t);
  }
  $('seek-u').addEventListener('click', function () { seek(1); });
  $('seek-d').addEventListener('click', function () { seek(-1); });
  all('.tune-b[data-f]').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = Math.round(parseFloat(b.dataset.f) * 10); sfx('key');
      $('cadena').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      setTimeout(function () { sweep(f); }, reduced ? 0 : 450);
    });
  });

  // ── El volumen y el vecino ───────────────────────────────────────────
  var bang = $('bang'), bangT;
  function neighbour(v) {
    if (!power || v < 9) return;
    var night = window.FK && FK.time() === 'night';
    var t = v === 9 ? pick(night ? ['¡¡QUE SON LAS 3 DE LA MAÑANA!!', '🧹 Toc, toc, toc. El vecino, con la escoba en el techo.'] : ['¡¡BAJA ESO!!', '🧹 Toc, toc, toc. El vecino, con la escoba en el techo.', '¡Que estoy viendo la tele!'])
      : v === 10 ? '🐕 Kinder aúlla. Le gusta esta canción.' : '🔊 ONCE. El vecino ha dejado de golpear: lo oigo bailar a través de la pared.';
    bang.textContent = t; bang.hidden = false; bang.classList.remove('pop'); void bang.offsetWidth; bang.classList.add('pop');
    clearTimeout(bangT); bangT = setTimeout(function () { bang.hidden = true; }, 3200);
    if (v === 9) sfx('thump'); else if (v === 10) sfx('howl');
    if (v === 11) { hifi.classList.remove('hit'); void hifi.offsetWidth; hifi.classList.add('hit'); achieve('eleven', 'Hasta el 11', 'Volumen al 11. Porque el 10 se queda corto. El cuarto entero vibra.'); }
  }
  function setVol(v) {
    v = Math.max(0, Math.min(11, v)); var up = v > save.vol; save.vol = v; persist(); volIn.value = v;
    $('vol-n').textContent = v; $('h-vol').textContent = v; $('h-vbar').style.setProperty('--v', v);
    paintVbar(); mix(); if (up) neighbour(v);
  }
  function paintVbar() { var b = $('h-vbar'); b.textContent = '▮'.repeat(Math.ceil(save.vol / 2)) + '▯'.repeat(6 - Math.ceil(save.vol / 2)); }
  volIn.addEventListener('input', function () { setVol(+volIn.value); });
  setVol(save.vol);
  $('eleven').addEventListener('click', function () {
    if (!power) setPower(true); if (!cur) setFreq(STATIONS[1].f, true);
    var t = setInterval(function () { if (save.vol >= 11) { clearInterval(t); return; } setVol(save.vol + 1); }, reduced ? 0 : 160);
  });

  // ════════════════════════════════════════════════════════════════════
  //  PIXEL ART: altavoces, ecualizador, discos y cintas
  // ════════════════════════════════════════════════════════════════════
  var P = { body: '#1e1d23', hi: '#3a3942', lo: '#0e0d11', silver: '#b8bcc4', silverLo: '#7d8590', vfd: '#7fe8d2', vfdDim: '#1d3532', amber: '#f0a04b', red: '#c8412f', label: '#fff3d6', shell: '#2b2630', tape: '#5a3a24', win: '#14121a', cd: '#c9ccd4', cdHi: '#eef0f4' };
  function ell(x, cx, cy, rx, ry, col) { x.fillStyle = col; for (var y = -ry; y <= ry; y++) { var w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry)))); x.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2 + 1, 1); } }
  function circ(x, cx, cy, r, col) { ell(x, cx, cy, r, r, col); }

  // Iconos en pixel art (12×12): el dial lateral, los botones de seguir y las salidas de atrás
  var ICONS = {
    radio: { c: { a: P.silverLo, s: P.silver, d: P.lo, v: P.vfd, r: P.red }, px: ['........a...', '.......a....', '......a.....', 'ssssssssssss', 'sddddssvvvvs', 'sdssdsssssss', 'sdssdssrsrss', 'sddddsssssss', 'ssssssssssss', '.d........d.', '', ''] },
    guide: { c: { p: P.label, r: P.red, i: '#2b211c' }, px: ['', '.pppppppppp.', '.prrrrrrrrp.', '.pppppppppp.', '.piiiipiiip.', '.pppppppppp.', '.piiiipiiip.', '.pppppppppp.', '.piiiipiiip.', '.pppppppppp.', '', ''] },
    tape: { c: { k: P.silverLo, l: P.label, r: P.red, d: P.lo }, px: ['', '', 'kkkkkkkkkkkk', 'kllllllllllk', 'krrrrrrrrrrk', 'kllddllddllk', 'kllddllddllk', 'kllllllllllk', 'kkkkkkkkkkkk', '..kkkkkkkk..', '', ''] },
    cd: { c: { s: P.cd, c: P.vfd, r: P.red }, px: ['....ssss....', '..sscsssss..', '.scssssssss.', '.csssrrssss.', 'sssrr..rrsss', 'sssr....rsss', 'sssr....rsss', 'sssrr..rrsss', '.ssssrrssss.', '.sssssssscs.', '..sssssscs..', '....ssss....'] },
    mail: { c: { p: P.label, i: P.red }, px: ['', '', 'pppppppppppp', 'pippppppppip', 'ppippppppipp', 'pppippppippp', 'ppppiiiipppp', 'pppppppppppp', 'pppppppppppp', 'pppppppppppp', '', ''] },
    plug: { c: { s: P.silver, d: P.silverLo, r: P.red, c: P.amber }, px: ['...s..s.....', '...s..s.....', '..dddddd....', '..drrrrd....', '..dddddd....', '...dddd.....', '....cc......', '....c.......', '.....c......', '.....cc.....', '.......c....', '........cccc'] },
    gold: { c: { s: '#f2c14e', c: P.label, r: P.red }, px: ['....ssss....', '..sscsssss..', '.scssssssss.', '.csssrrssss.', 'sssrr..rrsss', 'sssr....rsss', 'sssr....rsss', 'sssrr..rrsss', '.ssssrrssss.', '.sssssssscs.', '..sssssscs..', '....ssss....'] },
    x: { bg: '#eadfc8', c: { i: '#14121a' }, px: ['', '.ii......ii.', '..ii....ii..', '...ii..ii...', '....iiii....', '.....ii.....', '....iiii....', '...ii..ii...', '..ii....ii..', '.ii......ii.', '', ''] },
    yt: { bg: P.red, c: { w: P.label }, px: ['', '', '....w.......', '....ww......', '....www.....', '....wwww....', '....wwww....', '....www.....', '....ww......', '....w.......', '', ''] },
    itch: { bg: '#e0604c', c: { w: P.label, i: '#14121a' }, px: ['', '', '', '..wwwwwwww..', '.wwiwwwwwiw.', '.wiiiwwwiwi.', '.wwiwwwwwiw.', '.wwwwwwwwww.', '.ww......ww.', '', '', ''] },
    tw: { bg: '#8a6cc9', c: { w: P.label, i: '#14121a' }, px: ['', '.wwwwwwwwww.', '.wwwwwwwwww.', '.wwwiwwiwww.', '.wwwiwwiwww.', '.wwwiwwiwww.', '.wwwwwwwwww.', '.wwwwwwwwww.', '.www........', '.ww.........', '.w..........', ''] },
    mailc: { bg: '#f2c14e', c: { p: P.label, i: '#14121a' }, px: ['', '', 'pppppppppppp', 'pippppppppip', 'ppippppppipp', 'pppippppippp', 'ppppiiiipppp', 'pppppppppppp', 'pppppppppppp', 'pppppppppppp', '', ''] },
    coin: { bg: '#14121a', c: { o: '#745d25', g: '#f2c14e', i: '#745d25' }, px: ['', '...oooooo...', '..oggggggo..', '.oggiiiiggo.', '.oggigggggo.', '.oggiiiiggo.', '.ogggggiggo.', '.oggiiiiggo.', '..oggggggo..', '...oooooo...', '', ''] }
  };
  function drawIcon(cv) {
    var s = ICONS[cv.dataset.ico]; if (!s) return; var x = cv.getContext('2d'); x.clearRect(0, 0, 12, 12);
    if (s.bg) { x.fillStyle = s.bg; x.fillRect(0, 0, 12, 12); }
    s.px.forEach(function (row, y) { for (var i = 0; i < row.length; i++) { var col = s.c[row[i]]; if (col) { x.fillStyle = col; x.fillRect(i, y, 1, 1); } } });
  }
  all('canvas[data-ico]').forEach(drawIcon);

  // El disco de oro enmarcado (96×120): marco, paspartú, disco con surcos y brillo que gira, placa
  var GOLD = { g: '#f2c14e', d: '#d98c3a', lo: '#745d25', hi: P.label };
  var gxx = $('gold').getContext('2d'), sparkle = null;
  function paintGold() {
    var x = gxx; x.fillStyle = P.lo; x.fillRect(0, 0, 96, 120);
    x.fillStyle = P.shell; x.fillRect(2, 2, 92, 116); x.fillStyle = P.silverLo; x.fillRect(6, 6, 84, 108); x.fillStyle = P.label; x.fillRect(8, 8, 80, 104);
    var cx = 48, cy = 48, R = 34;
    for (var y = -R; y <= R; y++) for (var xx = -R; xx <= R; xx++) {
      var r = Math.sqrt(xx * xx + y * y); if (r > R) continue; var n = r / R, col;
      if (n < .07) continue;
      else if (n < .3) col = P.red;
      else if (n < .34) col = GOLD.lo;
      else {
        col = Math.round(r) % 3 === 0 ? GOLD.d : GOLD.g; var a = Math.atan2(y, xx) - spinA * .4, c = Math.cos(2 * a);
        if (c > .93) col = GOLD.hi; else if (c > .8 && Math.round(r) % 2) col = GOLD.hi;
      }
      if (n > .96) col = GOLD.lo;
      x.fillStyle = col; x.fillRect(cx + xx, cy + y, 1, 1);
    }
    x.fillStyle = P.label; x.fillRect(cx - 5, cy - 6, 10, 1); x.fillRect(cx - 4, cy + 5, 8, 1);
    // la placa: «FREAKONIA FM · DISCO DE ORO» (en rayitas, que a 1 px no se lee nada)
    x.fillStyle = GOLD.lo; x.fillRect(18, 88, 60, 18); x.fillStyle = GOLD.g; x.fillRect(19, 89, 58, 16);
    x.fillStyle = '#2b211c'; x.fillRect(24, 92, 48, 2); x.fillRect(30, 97, 36, 1); x.fillRect(34, 101, 28, 1);
    // un destello de vez en cuando
    if (!reduced && frame % 15 === 0) { var aa = Math.random() * Math.PI * 2, rr = 16 + Math.random() * 16; sparkle = [Math.round(cx + Math.cos(aa) * rr), Math.round(cy + Math.sin(aa) * rr), 3]; }
    if (sparkle && sparkle[2]-- > 0) { x.fillStyle = '#fff8e6'; x.fillRect(sparkle[0] - 2, sparkle[1], 5, 1); x.fillRect(sparkle[0], sparkle[1] - 2, 1, 5); }
  }

  // Altavoces (40×72): tweeter, woofer que bombea y la bass reflex
  var spk = [$('spk-l').getContext('2d'), $('spk-r').getContext('2d')], pump = 0;
  function paintSpk() {
    spk.forEach(function (x) {
      x.fillStyle = P.body; x.fillRect(0, 0, 40, 72);
      circ(x, 20, 13, 7, P.lo); circ(x, 20, 13, 5, P.hi); circ(x, 20, 13, 2, P.silver);
      var r = 15 + (pump ? 1 : 0); circ(x, 20, 42, 17, P.lo); circ(x, 20, 42, r, P.hi); circ(x, 20, 42, r - 3, '#2a2930'); circ(x, 20, 42, r - 6, P.hi); circ(x, 20, 42, 4 + (pump ? 1 : 0), P.silverLo);
      x.fillStyle = P.lo; x.fillRect(13, 64, 14, 4);
      x.fillStyle = P.silverLo; x.fillRect(3, 3, 2, 2); x.fillRect(35, 3, 2, 2); x.fillRect(3, 67, 2, 2); x.fillRect(35, 67, 2, 2);
    });
  }
  // Ecualizador (64×16): 16 barras; con sonido, del analizador; sin él, de mentira pero con ritmo
  var eqx = $('eq').getContext('2d'), bars = new Array(16).fill(0);
  function paintEq() {
    var e = eng && eng.c.state === 'running' && power && window.FK && FK.sound.on() ? eng : null;
    if (e) { e.an.getByteFrequencyData(e.bins); for (var i = 0; i < 16; i++) bars[i] = Math.min(1, (e.bins[i + 1] / 255) * 1.3); }
    else for (var j = 0; j < 16; j++) {
      var target = !power ? 0 : lock > 0 ? lock * (.25 + .75 * Math.random() * (beat % 2 ? .6 : 1) * (1 - j / 24)) : .08 + Math.random() * .18;
      if (disco) target = .6 + Math.random() * .4;
      bars[j] = Math.max(target, bars[j] - .2);
    }
    eqx.fillStyle = '#0b0a10'; eqx.fillRect(0, 0, 64, 16);
    for (var b = 0; b < 16; b++) {
      var h = Math.round(bars[b] * 7);
      for (var s = 0; s < 7; s++) { eqx.fillStyle = s < h ? (s >= 6 ? P.red : s >= 4 ? P.amber : P.vfd) : P.vfdDim; eqx.fillRect(b * 4, 14 - s * 2, 3, 1); }
    }
  }

  // Discos: un CD visto en perspectiva, con su brillo de arcoíris que gira
  var DISCS = [{ ring: '#c8412f', name: 'SAMURAI KITCHEN' }, { ring: '#34507a', name: 'STARS LANDER' }, { ring: '#f2c14e', name: 'GRANDES ÉXITOS', cdr: true }];
  var RAIN = ['#d070c0', '#6fc3c9', '#f2c14e', '#7fd07f'];
  function cd(x, cx, cy, rx, ry, d, spin, shake) {
    cx = Math.round(cx + (shake ? (Math.random() * 2 - 1) : 0));
    for (var y = -ry; y <= ry; y++) for (var xx = -rx; xx <= rx; xx++) {
      var nx = xx / rx, ny = y / ry, r = Math.sqrt(nx * nx + ny * ny); if (r > 1) continue;
      var col;
      if (r < .18) continue;
      else if (r < .3) col = P.silverLo;
      else if (r < .45) col = d.cdr ? '#7fd07f' : d.ring;
      else {
        col = d.cdr ? '#b8a878' : P.cd; var a = Math.atan2(ny, nx) - spin, c = Math.cos(2 * a);
        if (c > .82) col = RAIN[Math.min(3, Math.floor((r - .45) / .14))]; else if (c > .6) col = P.cdHi;
        if (d.cdr && Math.abs(ny - nx * .4 - .2) < .05 && r > .5) col = P.lo;
      }
      if (r > .94) col = P.silverLo;
      x.fillStyle = col; x.fillRect(cx + xx, cy + y, 1, 1);
    }
  }
  var cx1 = $('carousel').getContext('2d'), cxm = $('carousel-mini').getContext('2d');
  var sel = 0, trayA = Math.PI / 2, trayT = Math.PI / 2, spinA = 0, skipping = 0;
  function paintCarousel() {
    var x = cx1; x.fillStyle = P.lo; x.fillRect(0, 0, 128, 72);
    ell(x, 64, 38, 60, 31, P.hi); ell(x, 64, 38, 57, 29, P.body);
    var order = [0, 1, 2].map(function (i) { var a = trayA + i * 2 * Math.PI / 3; return { i: i, a: a, y: Math.sin(a) }; }).sort(function (a, b) { return a.y - b.y; });
    order.forEach(function (o) {
      var px = 64 + Math.cos(o.a) * 30, py = 38 + Math.sin(o.a) * 13;
      ell(x, px, py + 1, 22, 11, P.lo);
      cd(x, px, py, 21, 10, DISCS[o.i], o.i === sel ? spinA : 0, o.i === sel && skipping > 0);
    });
    x.fillStyle = P.amber; x.fillRect(62, 68, 4, 2);
    // Ventana pequeña de la cadena (72×20)
    x = cxm; x.fillStyle = '#0b0a10'; x.fillRect(0, 0, 72, 20);
    for (var i = 0; i < 3; i++) { cd(x, 12 + i * 24, 10, 10, 6, DISCS[i], i === sel ? spinA : 0, false); if (i === sel) { x.fillStyle = P.vfd; x.fillRect(8 + i * 24, 18, 9, 2); } }
  }
  // Cintas: casete con etiqueta, ventana, bobinas que giran y cinta marrón
  var tA = { label: '', amt: .85, ang: 0 }, tB = { label: 'YOUTUBE', amt: .5, ang: 0 };
  function reel(x, cx, cy, r, ang, tapeR) {
    circ(x, cx, cy, tapeR, P.tape); circ(x, cx, cy, r, P.label); circ(x, cx, cy, r - 2, P.win);
    x.fillStyle = P.label; for (var k = 0; k < 6; k++) { var a = ang + k * Math.PI / 3; x.fillRect(Math.round(cx + Math.cos(a) * (r - 2)), Math.round(cy + Math.sin(a) * (r - 2)), 1, 1); }
  }
  function cassette(x, ox, oy, w, t, scale) {
    var s = scale, h = Math.round(w * .62);
    x.fillStyle = P.shell; x.fillRect(ox, oy, w, h);
    x.fillStyle = P.label; x.fillRect(ox + 3 * s, oy + 3 * s, w - 6 * s, h - 12 * s);
    x.fillStyle = P.red; x.fillRect(ox + 3 * s, oy + 3 * s, w - 6 * s, s);
    if (s > 1) { x.fillStyle = '#7d8590'; for (var l = 0; l < 2; l++) x.fillRect(ox + 6 * s, oy + (7 + l * 4) * s, w - 12 * s, 1); if (t.label) { x.fillStyle = '#2b211c'; for (var q = 0; q < t.label.length; q++) if (t.label[q] !== ' ') x.fillRect(ox + 8 * s + q * 4, oy + 6 * s, 3, 2); } }
    var wy = oy + Math.round(h * .45), ww = Math.round(w * .56), wx = ox + Math.round((w - ww) / 2), wh = Math.round(h * .3);
    x.fillStyle = P.win; x.fillRect(wx, wy, ww, wh);
    var r = Math.max(2, Math.round(wh * .32)), cyy = wy + Math.round(wh / 2), max = Math.round(wh * .5);
    reel(x, wx + Math.round(ww * .22), cyy, r, t.ang, Math.round(r + (max - r) * t.amt));
    reel(x, wx + Math.round(ww * .78), cyy, r, -t.ang, Math.round(r + (max - r) * (1 - t.amt)));
    x.fillStyle = P.lo; x.fillRect(ox + Math.round(w * .3), oy + h - 3 * s, Math.round(w * .4), 3 * s);
  }
  var dk = $('decks').getContext('2d'), ma = $('mini-a').getContext('2d'), mb = $('mini-b').getContext('2d'), tangle = 0, penAng = 0;
  function paintDecks() {
    var x = dk; x.fillStyle = P.lo; x.fillRect(0, 0, 192, 88);
    [[4, tA, 'A'], [100, tB, 'B']].forEach(function (d) {
      x.fillStyle = P.body; x.fillRect(d[0], 2, 88, 84); x.fillStyle = P.hi; x.fillRect(d[0], 2, 88, 2);
      cassette(x, d[0] + 6, 14, 76, d[1], 2);
      x.fillStyle = d[2] === 'A' && tmode === 'rec' && beat % 2 ? P.red : P.vfdDim; x.fillRect(d[0] + 4, 6, 4, 4);
      x.fillStyle = d[2] === 'B' && (tmode === 'play' || tmode === 'dub') ? P.vfd : P.vfdDim; x.fillRect(d[0] + 10, 6, 4, 4);
    });
    if (tangle > 0) {
      x.fillStyle = P.tape;
      for (var i = 0; i < 60 * tangle; i++) { var px = 20 + i * .9, py = 62 + Math.round(Math.sin(i * .5 + beat * .3) * 6 + Math.sin(i * .13) * 8 + i * .25); if (py < 88) x.fillRect(Math.round(px), py, 2, 1); }
      var cx = 36, cy = 42;
      x.fillStyle = '#f2c14e';
      for (var k = 0; k < 18; k++) x.fillRect(Math.round(cx + Math.cos(penAng) * k), Math.round(cy + Math.sin(penAng) * k) - 1, 2, 2);
      x.fillStyle = '#2b211c'; x.fillRect(Math.round(cx + Math.cos(penAng) * 18), Math.round(cy + Math.sin(penAng) * 18) - 1, 2, 2);
    }
    ma.fillStyle = P.lo; ma.fillRect(0, 0, 48, 24); cassette(ma, 2, 2, 44, tA, 1);
    mb.fillStyle = P.lo; mb.fillRect(0, 0, 48, 24); cassette(mb, 2, 2, 44, tB, 1);
  }

  // Bucle de dibujo a 10 fps (a pasos, como todo el cuarto)
  var vis = { hero: true, decks: false, cds: false, gold: false };
  if (IO) {
    var vio = new IntersectionObserver(function (es) { es.forEach(function (e) { vis[e.target.dataset.v] = e.isIntersecting; }); });
    [[$('hifi'), 'hero'], [$('decks'), 'decks'], [$('carousel'), 'cds'], [$('gold'), 'gold']].forEach(function (p) { p[0].dataset.v = p[1]; vio.observe(p[0]); });
  } else vis.decks = vis.cds = vis.gold = true;
  var tmode = 'stop', disco = false, frame = 0;
  function tick() {
    frame++;
    var m = MUSIC[cur && cur.id], bpm = (m && m.bpm) || 120;
    beat = Math.floor(frame * bpm / 300);
    pump = power && lock > 0 && !reduced && (frame % Math.max(2, Math.round(300 / bpm * 2)) === 0) ? 1 : 0;
    if (disco) pump = frame % 2;
    var sp = { stop: 0, rec: .5, play: .5, rew: -2, dub: 2 }[tmode] || 0;
    if (power && tmode === 'stop') sp = .15;
    tA.ang += sp; tB.ang += sp * (tmode === 'rec' ? 0 : 1);
    if (tmode !== 'stop' || power) spinA += reduced ? 0 : .5;
    if (Math.abs(trayT - trayA) > .01) trayA += (trayT - trayA) * (reduced ? 1 : .35); else trayA = trayT;
    if (skipping > 0) skipping--;
    if (vis.hero) { paintSpk(); paintEq(); }
    if (vis.hero || vis.cds) paintCarousel();
    paintDecks();
    if (vis.gold) paintGold();
    if (tadPaint) tadPaint();
  }
  tick(); setInterval(tick, 100);

  // ════════════════════════════════════════════════════════════════════
  //  LA DOBLE PLETINA
  // ════════════════════════════════════════════════════════════════════
  var out = $('tp-out'), counter = 0, tTimer = null, aRec = !!save.aRec, plays = 0, turns = 0;
  if (aRec) tA.label = 'CARTA AJUSTE';
  if (save.copies) tB.label = 'COPIA ' + save.copies;
  function setCounter(n) { counter = ((n % 1000) + 1000) % 1000; $('counter').textContent = String(Math.floor(counter)).padStart(3, '0'); }
  function run(mode, secs, rate, done) {
    clearInterval(tTimer); tmode = mode; var left = secs * 10;
    tTimer = setInterval(function () { setCounter(counter + rate); if (mode === 'rew') { tA.amt = Math.min(.85, tA.amt + .02); } else if (mode !== 'rec') { tB.amt = Math.max(.15, tB.amt - .01); } if (--left <= 0) { clearInterval(tTimer); tmode = 'stop'; if (done) done(); } }, 100);
  }
  function busy() { if (tangle > 0) { out.textContent = 'Primero desenreda la cinta. Con el boli. No hay otra manera.'; sfx('chew'); return true; } return false; }
  $('t-rec').addEventListener('click', function () {
    if (busy()) return; sfx('rec'); out.textContent = '● Grabando en la cinta A… Como aún no hay directo, grabo la carta de ajuste: «piiiiii». Algo es algo.';
    tone('sine', 1000, 1000, .03, 2.8);
    run('rec', 3, 4, function () {
      aRec = save.aRec = true; tA.label = 'CARTA AJUSTE'; persist();
      out.textContent = 'Cinta A grabada: 3 segundos de carta de ajuste. Mi primer directo ya existe, técnicamente. Ahora cópialo a la B.';
      once('rec', 5, $('t-rec'));
    });
  });
  $('t-play').addEventListener('click', function () {
    if (busy()) return; sfx('key'); plays++;
    out.textContent = '▶ Sonando la cinta B: ' + (save.copies ? 'la copia ' + save.copies + ' del directo. Suena a ' + pick(['lata', 'cueva', 'domingo por la tarde', 'cinta de gasolinera']) + '.' : 'el canal de YouTube, que de momento suena a silencio con esperanza.');
    notes([392, 0, 440, 0, 392, 330, 0, 294], 'triangle', .05, .14);
    run('play', 2.4, 1, function () {
      if (plays === 2 || Math.random() < .25) {
        tangle = 1; turns = 0; $('tp-pen').hidden = false; $('decks').parentNode.classList.add('tangled'); sfx('chew');
        out.textContent = '¡Se ha comido la cinta! Saca el boli: hay que rebobinar a mano. Seis vueltas (o gira con el dedo sobre la cinta).';
        $('pen-n').textContent = 'Vueltas: 0/6';
      } else out.textContent = '■ Fin de la cara. Dale la vuelta. Bueno, no hace falta: es de mentira.';
    });
  });
  $('t-rew').addEventListener('click', function () { if (busy()) return; sfx('rew'); out.textContent = '◄◄ Rebobinando… ese ruidito era lo mejor de los 90.'; run('rew', 1.2, -40, function () { setCounter(0); out.textContent = 'Rebobinada. Contador a 000.'; }); });
  $('t-stop').addEventListener('click', function () { clearInterval(tTimer); tmode = 'stop'; sfx('eject'); out.textContent = '■ Stop. La pletina descansa.'; });
  $('t-dub').addEventListener('click', function () {
    if (busy()) return; sfx('key');
    if (!aRec) { out.textContent = 'Copiar una cinta virgen es copiar silencio. Graba algo primero en la A (● Rec).'; return; }
    out.textContent = '⏩ Copia a alta velocidad: de la A (Twitch) a la B (YouTube). Escucha cómo hablan las ardillas.'; sfx('dub');
    run('dub', 2.5, 37, function () {
      save.copies = (save.copies || 0) + 1; tB.label = 'COPIA ' + save.copies; persist();
      out.textContent = 'Copiado. Directo de Twitch → vídeo de YouTube: así pienso hacerlo, pero con ordenador y sin ardillas.';
      achieve('dub', 'Copia de seguridad', 'Has pasado un directo de la pletina A a la B. Como las cintas de los amigos, pero legal.');
    });
  });
  function penTurn() {
    if (!tangle) return; turns++; penAng += Math.PI * 2 / 3; sfx('pen'); tA.ang -= 1; tangle = Math.max(.05, 1 - turns / 6);
    $('pen-n').textContent = 'Vueltas: ' + Math.min(6, turns) + '/6';
    if (turns >= 6) {
      tangle = 0; $('tp-pen').hidden = true; $('decks').parentNode.classList.remove('tangled');
      out.textContent = 'Cinta rebobinada con el boli. Funciona. Siempre funciona.';
      achieve('pen', 'Generación boli', 'Has rebobinado una cinta con un boli. Si sabes por qué funciona, tienes más de 35 años.');
    }
  }
  $('pen').addEventListener('click', penTurn);
  // Girar con el dedo/ratón sobre la pletina: cada vuelta completa cuenta
  (function () {
    var cv = $('decks'), last = null, acc = 0;
    function ang(e) { var r = cv.getBoundingClientRect(); return Math.atan2(e.clientY - (r.top + r.height * .477), e.clientX - (r.left + r.width * .1875)); }
    cv.addEventListener('pointerdown', function (e) { if (!tangle) return; last = ang(e); cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', function (e) {
      if (last == null || !tangle) return; var a = ang(e), d = a - last; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
      acc += Math.abs(d); last = a; penAng = a; if (acc > Math.PI * 2) { acc = 0; penTurn(); }
    });
    cv.addEventListener('pointerup', function () { last = null; });
  })();
  $('deck-a').addEventListener('click', function () { sfx('key'); $('pletina').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); });
  $('deck-b').addEventListener('click', function () { sfx('key'); $('pletina').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); });

  // ════════════════════════════════════════════════════════════════════
  //  EL CARGADOR DE TRES CD
  // ════════════════════════════════════════════════════════════════════
  var discBtns = all('.disc-b'), books = all('.booklet'), playT = 0, secs = 0;
  function trayLine() { $('tray-d').textContent = 'DISC ' + (sel + 1) + ' · ' + DISCS[sel].name + ' · ▶ ' + (sel === 2 ? 'TRACK 03 · ' : '') + String(Math.floor(secs / 60)).padStart(2, '0') + ':' + String(secs % 60).padStart(2, '0'); }
  function selectDisc(i, quiet) {
    sel = i; trayT = Math.PI / 2 - i * 2 * Math.PI / 3;
    while (trayT - trayA > Math.PI) trayT -= 2 * Math.PI; while (trayA - trayT > Math.PI) trayT += 2 * Math.PI;
    discBtns.forEach(function (b, k) { b.setAttribute('aria-selected', k === i ? 'true' : 'false'); b.tabIndex = k === i ? 0 : -1; });
    books.forEach(function (b, k) { b.hidden = k !== i; });
    all('.disc-k').forEach(function (b, k) { b.classList.toggle('lit', k === i); });
    secs = 0; trayLine(); if (!quiet) { sfx('eject'); once('disc' + i, 5, discBtns[i]); }
  }
  discBtns.forEach(function (b, i) {
    b.addEventListener('click', function () { selectDisc(i); });
    b.addEventListener('keydown', function (e) { var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); var n = (i + d + 3) % 3; selectDisc(n); discBtns[n].focus(); } });
  });
  all('.disc-k').forEach(function (b) { b.addEventListener('click', function () { selectDisc(+b.dataset.disc); $('cds').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); }); });
  $('cd-win').addEventListener('click', function () { sfx('key'); $('cds').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); });
  selectDisc(0, true);
  setInterval(function () { if (vis.cds) { secs++; trayLine(); } }, 1000);

  // El CD rayado: elijas la pista que elijas, salta a la 3. Hasta que le das un golpe.
  var tracksEl = $('tracks'), skips = 0;
  var SKIP = ['Tk-tk-tk… pista 3. Siempre la pista 3.', 'Otra vez la 3. Está rayado justo en el sitio que no es.', 'Pista 3. Mi minicadena tiene un favorito y no es negociable.', 'Pista 3. Prueba con un golpe seco. En los 90 todo se arreglaba así.'];
  tracksEl.addEventListener('click', function (e) {
    var a = e.target.closest('a'); if (!a) return;
    var n = +a.dataset.n;
    if (n === 3) { e.preventDefault(); say('Ya estás aquí: esta es la pista 3. La minicadena. Por eso siempre suena.'); return; }
    if (save.fixed) return;
    e.preventDefault(); skips++; sfx('skip'); skipping = 6;
    var li = a.parentNode; li.classList.remove('skip'); void li.offsetWidth; li.classList.add('skip');
    $('tray-d').textContent = 'DISC 3 · TRACK ' + String(n).padStart(2, '0') + ' → SKIP → TRACK 03';
    say(SKIP[Math.min(skips - 1, SKIP.length - 1)]);
    if (skips >= 3) $('hit-wrap').hidden = false;
  });
  $('hit').addEventListener('click', function () {
    sfx('hit'); [hifi, $('cds').querySelector('.tray')].forEach(function (n) { n.classList.remove('shake'); void n.offsetWidth; n.classList.add('shake'); });
    save.fixed = true; persist(); $('hit-wrap').hidden = true; tracksEl.classList.add('fixed');
    $('tray-d').textContent = 'DISC 3 · OK · ELIGE PISTA';
    say('¡Arreglado! Con la palma de la mano y fe, como en los 90. Ahora cada pista te lleva a su rincón del cuarto.');
    achieve('golpe', 'Técnico de los 90', 'Has arreglado el CD rayado con un golpe. Ningún técnico titulado lo habría hecho mejor.');
  });

  // ════════════════════════════════════════════════════════════════════
  //  DEDICATORIAS Y CONTESTADOR
  // ════════════════════════════════════════════════════════════════════
  var dFrom = $('d-from'), dTo = $('d-to'), dSong = $('d-song'), dMsg = $('d-msg'), dMail = $('d-mail');
  function dedText() {
    var from = dFrom.value.trim() || 'un oyente anónimo', to = dTo.value.trim() || 'Karlete', msg = dMsg.value.trim();
    return { from: from, to: to, msg: msg, song: dSong.value };
  }
  function mailHref() {
    var d = dedText();
    var bodyTxt = 'Dedicatoria para la minicadena de Freakonia\n\nDe parte de: ' + d.from + '\nPara: ' + d.to + '\nQue suene: ' + d.song + '\n\n' + (d.msg || '(Sin mensaje. Que hable la música.)');
    dMail.href = 'mailto:sanprietogamer@gmail.com?subject=' + encodeURIComponent('Dedicatoria para la minicadena') + '&body=' + encodeURIComponent(bodyTxt);
  }
  [dFrom, dTo, dSong, dMsg].forEach(function (i) { i.addEventListener('input', mailHref); });
  mailHref();
  $('ded-form').addEventListener('submit', function (e) {
    e.preventDefault(); var d = dedText();
    var from = dFrom.value.trim() ? d.from : T(d.from), song = dSong.selectedIndex >= 0 ? dSong.options[dSong.selectedIndex].text : d.song;
    var txt = T('DEDICATORIA DE') + ' ' + from.toUpperCase() + ' ' + T('PARA') + ' ' + d.to.toUpperCase() + (d.msg ? ': «' + d.msg + '»' : '') + ' · ' + T('Y AHORA SUENA:') + ' ' + song.toUpperCase() + ' · FREAKONIA FM 104.6';
    var s = $('d-vfd'); s.textContent = txt; s.classList.toggle('run', !reduced); s.parentNode.style.setProperty('--mq', Math.max(8, txt.length * .22) + 's');
    sfx('jingle'); if (power) marquee(txt, true);
    say(pick(['Dedicatoria leída en antena. Aplausos enlatados incluidos.', 'Qué bonito. Se me ha caído una lágrima en el ecualizador.', 'Leída. Si quieres que me llegue de verdad, dale a «Mandármela de verdad».']));
    achieve('ded', 'Con dedicatoria', 'Tu dedicatoria ha sonado en Freakonia FM. Tu madre estaría orgullosa.');
  });

  var amPlaying = false;
  $('am-play').addEventListener('click', function () {
    if (amPlaying) return; amPlaying = true; var o = $('am-out'), led = $('am-led'); led.classList.remove('blink');
    var d = new Date(Date.now() - 7 * 60000), hh = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    var LINES = [
      ['pip', 'Pip. Mensaje 1. Recibido hoy a las ' + hh + '.'],
      ['', '«Hola, has llamado a Karlete. Ahora no puedo ponerme: estaré pintando un caballero, abriendo un sobre de Magic o esperando a que salga Vientos de Invierno.»'],
      ['', '«Si llamas por Fallen Valkyrie: va bien. Si llamas para venderme algo: la señal sonará dentro de cuarenta minutos.»'],
      ['beep', '«Deja tu mensaje después de la señal.» PIIIIIIIIII.'],
      ['pip', 'Fin de los mensajes. Para dejarme uno de verdad, el correo de aquí al lado.']
    ];
    var i = 0;
    (function next() {
      if (i >= LINES.length) { amPlaying = false; led.textContent = '0'; achieve('phone', 'Mensaje escuchado', 'Has escuchado mi contestador. Era un mensaje mío para mí mismo. Así de solo estoy.'); return; }
      var l = LINES[i++]; if (l[0]) sfx(l[0]); o.textContent = l[1];
      setTimeout(next, reduced ? 2600 : 1400 + l[1].length * 40);
    })();
  });
  if (save.ach.indexOf('phone') < 0) $('am-led').classList.add('blink'); else { $('am-led').textContent = '0'; $('am-out').textContent = 'No hay mensajes nuevos. Bueno, está el de siempre.'; }

  // ════════════════════════════════════════════════════════════════════
  //  EL CONTESTADOR DE FREAKONIA FM: graba hasta 1 minuto EN EL NAVEGADOR
  //  (MediaRecorder). Nada se sube: «Mandármelo» abre el menú de compartir del
  //  móvil con el archivo o, en el ordenador, lo descarga y abre el correo.
  //  Lo que llega y tiene permiso lo emito yo a mano (js/fm-data.js).
  // ════════════════════════════════════════════════════════════════════
  var tadPaint = null;
  (function () {
    var recB = $('tad-rec'), stopB = $('tad-stop'), hearB = $('tad-hear'), delB = $('tad-del'), sendB = $('tad-send'), ok = $('tad-ok'), nickI = $('tad-nick'), out = $('tad-out'), how = $('tad-how'), tT = $('tad-t');
    var MAX = 60, mr = null, chunks = [], blob = null, stream = null, t0 = 0, timer = 0, mctx = null, an = null, abuf = null, rec = false, playing = false, dur = 0;
    var tape = { label: '', amt: .85, ang: 0 }, tx = $('tad-tape').getContext('2d'), vx = $('tad-vu').getContext('2d'), lvl = 0;
    var canRec = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
    function mime() { var c = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/webm']; for (var i = 0; i < c.length; i++) if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(c[i])) return c[i]; return ''; }
    function ext(t) { return /mp4|aac|m4a/.test(t) ? 'm4a' : /ogg/.test(t) ? 'ogg' : 'webm'; }
    function fmtT(s) { s = Math.floor(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
    // El nick va en el nombre del archivo y en el asunto: así lo busco en PayPal de un vistazo
    function nick() { return nickI.value.trim().replace(/\s+/g, ' ').slice(0, 24); }
    function nickFile() { return nick().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9_-]+/g, '_').replace(/^_+|_+$/g, '').toUpperCase() || 'ANONIMO'; }
    function file() { return blob ? new File([blob], 'freakonia-fm-' + nickFile() + '.' + ext(blob.type), { type: blob.type }) : null; }
    function canShare() { try { return !!(navigator.canShare && blob && navigator.canShare({ files: [file()] })); } catch (e) { return false; } }
    function paint() {
      var has = !!blob; recB.disabled = rec || !canRec; stopB.disabled = !rec; hearB.disabled = !has || rec; delB.disabled = !has || rec; sendB.disabled = !has || !nick() || !ok.checked || rec;
      sendB.textContent = canShare() ? '📮 Mandármelo (elige app)' : '📮 Descargar y mandármelo por correo';
      how.textContent = !has ? 'Primero graba algo.' : !nick() ? 'Pon tu nick, que si no no sé de quién es.' : !ok.checked ? 'Marca la casilla del permiso y listo.'
        : canShare() ? 'Elige el correo (o la app que uses) y mándalo a sanprietogamer@gmail.com.' : 'Se descarga el archivo y se abre tu correo: adjúntalo y envía.';
    }
    if (!canRec) out.textContent = 'Tu navegador no deja grabar desde aquí. Puedes mandarme una nota de voz por correo igualmente: sanprietogamer@gmail.com.';
    paint(); ok.addEventListener('change', paint); nickI.addEventListener('input', paint);

    function stop() { if (mr && mr.state !== 'inactive') { mr.stop(); sfx('eject'); } }
    recB.addEventListener('click', function () {
      if (!canRec) return;
      navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).then(function (s) {
        stream = s; chunks = []; blob = null; abuf = null; var mt = mime();
        try { mr = mt ? new MediaRecorder(s, { mimeType: mt, audioBitsPerSecond: 64000 }) : new MediaRecorder(s); } catch (e) { mr = new MediaRecorder(s); }
        mr.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
        mr.onstop = function () {
          dur = (Date.now() - t0) / 1000; blob = new Blob(chunks, { type: mr.mimeType || mt || 'audio/webm' });
          stream.getTracks().forEach(function (tr) { tr.stop(); }); if (mctx) { mctx.close(); mctx = null; an = null; }
          rec = false; tape.label = 'MENSAJE'; paint();
          out.textContent = 'Grabado: ' + fmtT(dur) + '. Dale a «Oírlo en la radio» para escucharte con filtro de teléfono. Suena raro. Todos sonamos raros en la radio.';
          achieve('tad', 'En antena (casi)', 'Has grabado un mensaje para el contestador de Freakonia FM. Ahora solo falta mandármelo.');
        };
        try { mctx = new (window.AudioContext || window.webkitAudioContext)(); an = mctx.createAnalyser(); an.fftSize = 256; mctx.createMediaStreamSource(s).connect(an); } catch (e) { an = null; }
        sfx('beep'); out.textContent = '«Deja tu mensaje después de la señal.» PIIIII…';
        setTimeout(function () {
          mr.start(250); rec = true; t0 = Date.now(); tape.amt = .85; paint(); out.textContent = '● Grabando… Habla ahora. Tienes un minuto. (Sin datos personales, que esto sale en la radio.)';
          clearInterval(timer); timer = setInterval(function () { if (!rec) { clearInterval(timer); return; } var sec = (Date.now() - t0) / 1000; tT.textContent = fmtT(sec); tape.amt = Math.max(.15, .85 - sec / MAX * .7); if (sec >= MAX) stop(); }, 200);
        }, reduced ? 0 : 700);
      }).catch(function () { out.textContent = 'No me has dejado usar el micrófono. Normal: yo tampoco me fío de mí. Si cambias de idea, permítelo en el candado de la barra de direcciones.'; });
    });
    stopB.addEventListener('click', stop);
    delB.addEventListener('click', function () { blob = null; abuf = null; tape.label = ''; tape.amt = .85; tT.textContent = '0:00'; ok.checked = false; sfx('rew'); out.textContent = 'Borrado. Cinta rebobinada. A la segunda sale mejor.'; paint(); });
    // Oírlo «en la radio»: el timbre, el filtro de teléfono y el chisporroteo
    hearB.addEventListener('click', function () {
      if (!blob || playing) return;
      if (window.FK && FK.sound && !FK.sound.on()) { FK.sound.set(true); paintSnd(); }
      setTimeout(function () {
        var c = ac(); if (!c) { out.textContent = 'Sin sonido no hay radio. Activa el sonido (🔈, arriba).'; return; }
        (abuf ? Promise.resolve(abuf) : blob.arrayBuffer().then(decodeTrim)).then(function (k) {
          if (!k) { out.textContent = 'Uy, esta cinta no hay quien la lea. Prueba a grabar otra vez.'; return; }
          abuf = k; playing = true; var r = ring();
          out.textContent = '📞 Ring, ring… En antena, Freakonia FM. Adelante, te escuchamos:';
          setTimeout(function () {
            var s = c.createBufferSource(), g = c.createGain(), hp = c.createBiquadFilter(), lp = c.createBiquadFilter();
            s.buffer = k.buf; g.gain.value = k.g * Math.max(.35, Math.pow(save.vol / 11, 1.3)) * 1.4; hp.type = 'highpass'; hp.frequency.value = 500; lp.type = 'lowpass'; lp.frequency.value = 2800;
            s.connect(g); g.connect(hp); hp.connect(lp); lp.connect(c.destination); s.start(c.currentTime + .02, k.from, k.len);
            noise(k.len, .012, 5000, 0, 'highpass');
            s.onended = function () { playing = false; tape.amt = .85; out.textContent = '«Gracias por tu llamada.» Si te gusta cómo suena, márcame la casilla y mándamelo.'; };
          }, r);
        });
      }, 80);
    });
    function sent() { out.textContent = '📮 ¡Mensaje en camino! Lo escucho seguro. Si sale en antena, lo oirás en el 97.7.'; sfx('level'); once('tad-send', 20, sendB); }
    sendB.addEventListener('click', function () {
      var f = file(); if (!f || !nick() || !ok.checked) return;
      var subject = 'Mensaje para Freakonia FM — ' + nick(), body = 'Te mando mi mensaje para Freakonia FM. Te doy permiso para emitirlo en la web.\n\nMi nick: ' + nick() + '\nDe qué va: \n';
      if (canShare()) { navigator.share({ files: [f], title: subject, text: body + '\nPara: sanprietogamer@gmail.com' }).then(sent).catch(function () {}); return; }
      var url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = f.name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
      setTimeout(function () { location.href = 'mailto:sanprietogamer@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body + '\n(Adjunto el archivo ' + f.name + ', que se me acaba de descargar.)'); }, 700);
      sent();
    });
    $('tad-k40').addEventListener('click', function (e) { e.preventDefault(); goStation(K40.f); });

    // La microcasete y el vúmetro (en el bucle de 10 fps)
    tadPaint = function () {
      if (rec || playing) tape.ang += .5;
      tx.fillStyle = P.lo; tx.fillRect(0, 0, 96, 48); cassette(tx, 12, 2, 72, tape, 1);
      if (rec && beat % 2) { tx.fillStyle = P.red; tx.fillRect(86, 4, 4, 4); }
      if (an) { var d = new Uint8Array(an.fftSize); an.getByteTimeDomainData(d); var m = 0; for (var i = 0; i < d.length; i++) m = Math.max(m, Math.abs(d[i] - 128)); lvl = Math.max(m / 64, lvl * .7); } else lvl *= .6;
      vx.fillStyle = '#0b0a10'; vx.fillRect(0, 0, 64, 6);
      for (var b = 0; b < 16; b++) { vx.fillStyle = b < Math.round(Math.min(1, lvl) * 16) ? (b >= 13 ? P.red : b >= 10 ? P.amber : P.vfd) : P.vfdDim; vx.fillRect(b * 4, 1, 3, 4); }
    };
  })();

  // ════════════════════════════════════════════════════════════════════
  //  EL DIAL LATERAL: bajar por la página es girar el dial
  //  La aguja va de capítulo en capítulo con el scroll; la frecuencia y las
  //  rayitas de señal se mueven con ella. Entre capítulo y capítulo, ruido.
  // ════════════════════════════════════════════════════════════════════
  var railLinks = all('.sdial ol a'), rail = $('rail'), needle = $('sd-needle'), sigs = all('.sd-sig i'), railOn = -1, railRaf = 0;
  var chapters = railLinks.map(function (a) { return $(a.getAttribute('href').slice(1)); });
  function topOf(n) { return n.getBoundingClientRect().top + scrollY; }
  function railPaint() {
    railRaf = 0; rail.classList.toggle('away', scrollY > innerHeight * .8);
    if (!needle.offsetParent) return;
    var mid = scrollY + innerHeight * .45, last = chapters.length - 1, i = 0, t = 0, k;
    for (k = 0; k <= last; k++) if (topOf(chapters[k]) <= mid) i = k;
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) { i = last; t = 0; }
    else if (i < last) { var a0 = topOf(chapters[i]), a1 = topOf(chapters[i + 1]); t = Math.max(0, Math.min(1, (mid - a0) / Math.max(1, a1 - a0))); }
    var A = railLinks[i], B = railLinks[Math.min(i + 1, last)], ol = A.closest('ol');
    var y0 = ol.offsetTop + A.offsetTop + A.offsetHeight / 2, y1 = ol.offsetTop + B.offsetTop + B.offsetHeight / 2;
    needle.style.transform = 'translateY(' + (Math.round((y0 + (y1 - y0) * t) / 2) * 2 - 2) + 'px)';
    var f0 = parseFloat(A.dataset.f), f1 = parseFloat(B.dataset.f);
    $('sd-f').textContent = (f0 + (f1 - f0) * t).toFixed(1);
    var near = Math.min(t, 1 - t), lvl = Math.max(0, Math.round(4 - near * 9));
    sigs.forEach(function (s, n) { s.classList.toggle('lit', n < lvl); });
    var on = t < .5 ? i : Math.min(i + 1, last);
    if (on !== railOn) { if (railOn >= 0) noise(.08, .03, 3000, 0, 'bandpass'); railOn = on; railLinks.forEach(function (l, n) { l.classList.toggle('on', n === on); }); }
  }
  function railAsk() { if (!railRaf) railRaf = requestAnimationFrame(railPaint); }
  addEventListener('scroll', railAsk, { passive: true }); addEventListener('resize', railAsk); railAsk();
  all('.sdial a').forEach(function (a) { a.addEventListener('click', function () { sfx('pip'); rail.classList.add('ir'); setTimeout(function () { rail.classList.remove('ir'); }, 300); }); });
  if (IO) {
    var sio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) once('sec-' + e.target.id, 3); }); }, { rootMargin: '-40% 0px -55% 0px' });
    all('main > section').forEach(function (s) { sio.observe(s); });
  }

  // ════════════════════════════════════════════════════════════════════
  //  SEGUIR, ENCHUFAR Y EL DISCO DE ORO
  // ════════════════════════════════════════════════════════════════════
  var GO_SAY = {
    x: 'Gracias por pasarte por X. No sé si me has seguido de verdad, pero te creo.',
    yt: 'Si te has suscrito, ya puedes decir que estabas antes de que fuera famoso. Si no, también puedes decirlo: no lo voy a comprobar.',
    itch: 'Si juegas a Samurai Kitchen, no quemes el arroz. Es lo único que te pido.',
    tw: 'Cuando haga el primer directo te saludaré. A ti. Personalmente. Bueno, al chat.',
    mail: 'Se abre tu correo. Escribe lo que quieras: lo leo todo, hasta los «hola, qué tal».',
    oro: 'Gracias. De verdad. Te doy emisora en el dial y te compongo tu canción. Cantada fatal, pero con todo el cariño.'
  };
  all('.go').forEach(function (a) {
    a.addEventListener('click', function () { var id = a.dataset.go; sfx('level'); if (once('go-' + id, 20, a) && GO_SAY[id]) setTimeout(function () { say(GO_SAY[id]); }, 300); });
  });
  save.out = save.out || [];
  var jacks = all('.jack');
  function paintJacks() { jacks.forEach(function (j) { j.classList.toggle('plugged', save.out.indexOf(j.querySelector('a').dataset.out) >= 0); }); $('outs-n').textContent = save.out.length; }
  jacks.forEach(function (j) {
    var a = j.querySelector('a');
    a.addEventListener('click', function () {
      var id = a.dataset.out; sfx('plug'); j.classList.remove('zap'); void j.offsetWidth; j.classList.add('zap');
      if (save.out.indexOf(id) < 0) { save.out.push(id); persist(); fans(10, a); paintJacks(); }
      if (save.out.length === jacks.length) achieve('plug', 'Todo enchufado', 'Las cinco salidas conectadas. La cadena ya suena en todas mis redes (y la factura de la luz, también).');
    });
  });
  paintJacks();

  // Los créditos: los socios del disco de oro (js/pixels-data.js, el de toda la vida)
  (function () {
    var ol = $('oro-list'), roll = ol.parentNode;
    $('oro-n').textContent = DONORS.length;
    if (!DONORS.length) { ol.appendChild(el('li', null, 'Tu nombre aquí')); return; }
    var list = DONORS.concat(DONORS.length < 6 ? DONORS : []);
    list.forEach(function (d) {
      var li = el('li', null, d.name); li.appendChild(el('small', null, 'Socio desde el ' + d.date));
      if (d.st) { var b = el('button', 'cr-tune', '📻 Radio ' + d.name + ' · ' + fmt(d.st.f)); b.type = 'button'; b.addEventListener('click', function () { goStation(d.st.f); }); li.appendChild(b); }
      ol.appendChild(li);
    });
    if (!reduced) { roll.classList.add('run'); roll.style.setProperty('--roll', Math.max(10, list.length * 2.4) + 's'); } else roll.style.overflow = 'auto';
  })();
  var GOLD_SAY = ['Es de oro de verdad. Bueno, de pintura dorada de Warhammer.', 'No lo toques, que se le quedan las huellas.', 'Cada nombre grabado aquí suena en el 97.7. Sí, cantado. Lo siento.', 'Me lo dio la discográfica. La discográfica soy yo.'], goldN = 0;
  $('gold-b').addEventListener('click', function () { sfx('coin'); say(GOLD_SAY[goldN++ % GOLD_SAY.length]); once('gold', 5, $('gold-b')); });
  function goStation(f, withSponsors) {
    sfx('key'); if (withSponsors) { spons = true; SING.queue = []; }
    $('cadena').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    setTimeout(function () { sweep(f); }, reduced ? 0 : 450);
    if (!(window.FK && FK.sound && FK.sound.on())) setTimeout(function () { say('Sin sonido solo verás la letra. Dale a 🔈 en el marcador para oírme cantar. Bajo tu responsabilidad.'); }, 900);
  }
  $('k40-b').addEventListener('click', function () { goStation(K40.f); });
  $('oro-hear').addEventListener('click', function () { goStation(K40.f, true); });

  // ── Konami: modo discoteca ───────────────────────────────────────────
  var KON = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'], kp = 0;
  document.addEventListener('keydown', function (e) {
    if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    kp = (e.key === KON[kp] || e.key.toLowerCase() === KON[kp]) ? kp + 1 : (e.key === KON[0] ? 1 : 0);
    if (kp === KON.length) { kp = 0; discoMode(); }
  });
  function discoMode() {
    if (!power) setPower(true); disco = true; var box = $('disco');
    if (!reduced) ['--st-tw', '--st-yt', '--vfd', '--st-mail', '--st-pirate', '--ttx-m', '--st-tw', '--vfd'].forEach(function (c, i) {
      var s = el('i'); s.style.setProperty('--c', 'var(' + c + ')'); s.style.left = (8 + i * 11) + '%'; s.style.top = (10 + (i * 37) % 70) + '%'; s.style.animationDelay = (i * .15) + 's'; box.appendChild(s);
    });
    notes([523, 523, 659, 784, 659, 784, 1047, 0, 1047, 988, 784, 659, 523], 'square', .05, .11);
    say('🪩 ¡Modo discoteca! La minicadena ha sacado las luces de la boda de mi prima.');
    achieve('disco', 'Fiebre del sábado (por la mañana)', 'Arriba, arriba, abajo, abajo… y la minicadena se ha venido arriba.');
    setTimeout(function () { disco = false; box.innerHTML = ''; }, 8000);
  }

  // ── Pestaña del navegador, sonido y flexo ────────────────────────────
  var TITLE = document.title;
  document.addEventListener('visibilitychange', function () { document.title = document.hidden ? '📻 ¡No cambies de emisora! — Freakonia' : TITLE; });
  var sndBtn = $('snd');
  function paintSnd() { var on = window.FK && FK.sound && FK.sound.on(); sndBtn.textContent = on ? '🔊 Sí' : '🔈 No'; sndBtn.setAttribute('aria-pressed', on ? 'true' : 'false'); }
  if (window.FK && FK.sound) sndBtn.addEventListener('click', function () {
    FK.sound.set(!FK.sound.on()); paintSnd();
    setTimeout(function () { sfx('blip'); if (!FK.sound.on() && eng) eng.master.gain.setTargetAtTime(0, eng.c.currentTime, .03); else mix(); }, 60);
  });
  else sndBtn.hidden = true;
  paintSnd();
  var lamp = $('lamp');
  function paintLamp() { var d = window.FK ? FK.time() === 'day' : true; lamp.textContent = d ? '☀' : '☾'; lamp.setAttribute('aria-label', d ? 'Es de día: apagar la luz' : 'Es de noche: encender la luz'); }
  if (window.FK) { lamp.addEventListener('click', function () { FK.toggleTime(); sfx('blip'); }); FK.onTime(paintLamp); }
  paintLamp();

  render();
})();
