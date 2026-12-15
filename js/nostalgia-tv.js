/* ════════════════════════════════════════════════════════════════════
   Freakonia 2.0 · NOSTALGIA TV = «LA TELE CULONA» (nostalgia.html)
   · Parrilla en directo según la hora real: lo que sale es lo mismo para todos (js/nostalgia-data.js).
     Canal 1 y 2 en bloques de 30 min; 3 y 4, pelis de 2 h; 4 solo de 22:00 a 3:00 (antes, tu madre cambia de canal).
     De 3:00 a 7:00, carta de ajuste. Cortes de publicidad (inventada) al final de cada bloque.
   · Pantalla de 160×120: el GIF de la serie (NT_GIFS) o su estampa en pixel art, y siempre pasado por la paleta
     de 16 colores de la tele con tramado Bayer. Nieve según la antena (que se mueve), y un golpe lo arregla.
   · Vídeo VHS: Rec graba lo que se emite (a veces se come la cinta), las cintas van a «mi videoteca», AV las pone.
   · Revista: parrilla de hoy, «yo la veía», «¿cuándo la echan?». Partida en localStorage 'fk_nostalgia'.
   ════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  function T(t) { return t && window.FK && FK.t ? FK.t(t) : t; }
  var $ = function (id) { return document.getElementById(id); };
  var body = document.body, reduced = window.FK ? FK.reduced : matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PROG = typeof NT_PROGRAMAS !== 'undefined' ? NT_PROGRAMAS : [], CHS = typeof NT_CANALES !== 'undefined' ? NT_CANALES : [];
  var ADS = typeof NT_ANUNCIOS !== 'undefined' ? NT_ANUNCIOS : [], GIFS = typeof NT_GIFS !== 'undefined' ? NT_GIFS : {};
  var BY = {}; PROG.forEach(function (p) { BY[p.id] = p; });
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function css(n) { return getComputedStyle(body).getPropertyValue(n).trim(); }

  // ── La partida ──
  var save = {}; try { save = JSON.parse(localStorage.getItem('fk_nostalgia') || '{}') || {}; } catch (e) {}
  save.ach = save.ach || []; save.seen = save.seen || {}; save.yo = save.yo || {}; save.tapes = save.tapes || []; save.zaps = save.zaps || 0; save.chs = save.chs || {};
  function persist() { try { localStorage.setItem('fk_nostalgia', JSON.stringify(save)); } catch (e) {} }

  // ── Sonido (solo si FK.sound está encendido) ──
  function ac() { var c = window.FK && FK.sound ? FK.sound.ctx() : null; return c && c.state === 'running' ? c : null; }
  function tone(type, f0, f1, vol, dur, at) {
    var c = ac(); if (!c) return; var t = c.currentTime + (at || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + .02);
  }
  function noise(dur, vol, freq) {
    var c = ac(); if (!c) return; var n = Math.floor(c.sampleRate * dur), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq || 3000;
    g.gain.setValueAtTime(vol, c.currentTime); g.gain.exponentialRampToValueAtTime(.0001, c.currentTime + dur); s.connect(f); f.connect(g); g.connect(c.destination); s.start();
  }
  var SFX = {
    zap: function () { noise(.25, .09, 5000); },
    thud: function () { tone('sine', 140, 40, .3, .25); noise(.12, .15, 400); },
    click: function () { tone('square', 1200, 1200, .03, .03); },
    rec: function () { tone('square', 880, 880, .04, .08); tone('square', 660, 660, .04, .08, .1); },
    chew: function () { for (var i = 0; i < 6; i++) tone('sawtooth', 200 - i * 20, 80, .05, .08, i * .09); },
    rew: function () { tone('sawtooth', 300, 1400, .03, .9); },
    carta: function () { tone('sine', 1000, 1000, .03, 1.2); },
    jingle: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone('square', f, f, .04, .1, i * .1); }); },
    trophy: function () { [784, 988, 1175, 1568].forEach(function (f, i) { tone('square', f, f, .04, .06, i * .06); }); }
  };
  function sfx(n) { try { SFX[n](); } catch (e) {} }

  // ── Karlete y los logros ──
  var sayEl = $('say'), sayT, toast = $('toast'), toastT;
  function say(t) { t = T(t); $('say-text').textContent = t; sayEl.hidden = false; clearTimeout(sayT); sayT = setTimeout(function () { sayEl.hidden = true; }, 4500 + t.length * 35); }
  sayEl.addEventListener('click', function () { sayEl.hidden = true; });
  function achieve(k, title, text) {
    if (save.ach.indexOf(k) >= 0) return; save.ach.push(k); persist();
    toast.innerHTML = ''; var b = document.createElement('b'); b.textContent = '🏆 Logro: ' + title; toast.appendChild(b); toast.appendChild(document.createTextNode(text));
    toast.hidden = false; sfx('trophy'); clearTimeout(toastT); toastT = setTimeout(function () { toast.hidden = true; }, 4500);
  }

  // ════════════════════════════════════════════════════════════════════
  //  LA PARRILLA (hora local real)
  // ════════════════════════════════════════════════════════════════════
  var LEN = [0, 30, 30, 120, 120];
  function listOf(ch) { return PROG.filter(function (p) { return p.ch === ch; }); }
  var LISTS = [null, listOf(1), listOf(2), listOf(3), listOf(4)];
  function localMin(d) { return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 60000); }
  function dayNo(d) { return Math.floor(localMin(d) / 1440); }
  function isDec(d) { return d.getMonth() === 11; }
  // Qué se emite en el canal ch en el instante d
  function programAt(ch, d) {
    var h = d.getHours(), m = localMin(d), L = LEN[ch], slot = Math.floor(m / L), into = m - slot * L;
    var start = new Date(d.getTime() - into * 60000 - d.getSeconds() * 1000), end = new Date(start.getTime() + L * 60000);
    if (h >= 3 && h < 7) { var cs = new Date(d); cs.setHours(3, 0, 0, 0); var ce = new Date(d); ce.setHours(7, 0, 0, 0); return { carta: true, start: cs, end: ce }; }
    var list = LISTS[ch], item;
    if (ch === 3 && isDec(d) && h >= 18 && h < 20) item = BY['pesadilla'];   // en diciembre, todas las tardes: la de Jack
    else item = list[((slot % list.length) + list.length) % list.length];
    var r = { item: item, start: start, end: end, slot: slot, into: into, len: L };
    r.ad = into >= L - 3 || (L === 120 && into >= 58 && into < 61);
    if (item.eps) r.ep = Math.floor(slot / list.length) % item.eps.length;
    r.locked = ch === 4 && h >= 7 && h < 22;
    return r;
  }
  function nextOf(ch, d) { var p = programAt(ch, d); return programAt(ch, new Date(p.end.getTime() + 60000)); }
  function hhmm(d) { return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  // Próxima vez que se emite un programa (busca 7 días)
  function whenIs(id) {
    var it = BY[id]; if (!it) return null; var d = new Date(), lim = d.getTime() + 7 * 864e5;
    while (d.getTime() < lim) {
      var p = programAt(it.ch, d);
      if (!p.carta && p.item.id === id && !p.locked) return { at: p.start.getTime() < Date.now() ? new Date() : p.start, now: p.start.getTime() <= Date.now(), ch: it.ch };
      d = new Date(p.end.getTime() + 60000);
    }
    return null;
  }
  function epLabel(it, ep) { if (!it.eps || ep == null) return ''; return (it.epsOrig ? T('Cap.') + ' ' + (ep + 1) + ' · «' + it.eps[ep] + '» ' + T('(título original)') : T('Cap.') + ' ' + (ep + 1) + ' · «' + it.eps[ep] + '»'); }

  // ════════════════════════════════════════════════════════════════════
  //  LA PANTALLA: 160×120 con la paleta de la tele
  // ════════════════════════════════════════════════════════════════════
  var W = 160, H = 120, scr = $('scr'), g = scr.getContext('2d', { willReadFrequently: true });
  var PAL = [], PALS = [];
  function readPal() { PAL = []; PALS = []; for (var i = 0; i < 16; i++) { var h = css('--nt-p' + i) || '#000000'; PAL.push(h); PALS[i] = [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; } LUT = new Int16Array(32768).fill(-1); }
  var LUT = new Int16Array(32768).fill(-1);
  readPal();
  function nearest(r, gg, b) {
    var k = (r >> 3) << 10 | (gg >> 3) << 5 | (b >> 3), v = LUT[k]; if (v >= 0) return v;
    var best = 0, bd = 1e9; for (var i = 0; i < 16; i++) { var p = PALS[i], dr = r - p[0], dg = gg - p[1], db = b - p[2], dd = dr * dr * 2 + dg * dg * 4 + db * db * 3; if (dd < bd) { bd = dd; best = i; } }
    LUT[k] = best; return best;
  }
  var B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // Pasa lo pintado a la paleta (amt = fuerza del tramado)
  function quantize(c, amt) {
    var im = c.getImageData(0, 0, W, H), d = im.data;
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var o = (y * W + x) * 4, t = (B4[(y & 3) * 4 + (x & 3)] / 16 - .5) * amt;
      var r = Math.max(0, Math.min(255, d[o] + t)), gg = Math.max(0, Math.min(255, d[o + 1] + t)), b = Math.max(0, Math.min(255, d[o + 2] + t));
      var p = PALS[nearest(r | 0, gg | 0, b | 0)]; d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    c.putImageData(im, 0, 0);
  }

  // ── Primitivas de dibujo (se pintan «a mano» y luego la paleta lo deja en píxel) ──
  var C;   // contexto actual
  function col(i) { return PAL[i]; }
  function R(x, y, w, h, c) { C.fillStyle = col(c); C.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function D(x, y, r, c) { C.fillStyle = col(c); C.beginPath(); C.arc(x, y, r, 0, Math.PI * 2); C.fill(); }
  function E(x, y, rx, ry, c) { C.fillStyle = col(c); C.beginPath(); C.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); C.fill(); }
  function Pg(pts, c) { C.fillStyle = col(c); C.beginPath(); C.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) C.lineTo(pts[i], pts[i + 1]); C.closePath(); C.fill(); }
  function Ln(x1, y1, x2, y2, c, w) { C.strokeStyle = col(c); C.lineWidth = w || 1; C.beginPath(); C.moveTo(x1, y1); C.lineTo(x2, y2); C.stroke(); }
  function Star(x, y, r, c, n) { n = n || 5; var pts = []; for (var i = 0; i < n * 2; i++) { var a = -Math.PI / 2 + i * Math.PI / n, rr = i % 2 ? r * .45 : r; pts.push(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } Pg(pts, c); }
  function P(x, y, c) { R(x, y, 1, 1, c); }
  function rnd(i) { var x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x); }

  // ── Las estampas: un objeto icónico por serie (x, y = centro) ──
  var SPR = {
    caja: function (x, y, t) { R(x - 24, y - 18, 48, 36, 8); R(x - 24, y - 18, 48, 5, 7); R(x - 24, y + 14, 48, 4, 7); R(x - 26, y - 20, 52, 3, 1); D(x, y, 10, 7); Star(x, y, 8, 4, 4); for (var i = 0; i < 4; i++) P(x - 20 + i * 13, y - 10, 4); },
    nube: function (x, y, t) { [[-18, 2, 12], [0, -4, 15], [18, 2, 12], [-8, 6, 10], [10, 6, 10]].forEach(function (c) { D(x + c[0], y + c[1], c[2], 8); }); D(x - 6, y - 8, 6, 4); Ln(x - 30, y - 14, x + 28, y - 26, 5, 3); },
    bola: function (x, y, t) { D(x, y, 22, 7); D(x + 4, y + 4, 18, 7); D(x - 8, y - 9, 6, 8); D(x - 9, y - 10, 3, 4); [[-6, 4], [6, -4], [6, 8], [-4, 14]].forEach(function (s) { Star(x + s[0], y + s[1] - 2, 5, 5); }); },
    balon: function (x, y, t) { D(x, y, 14, 4); Pg([x - 4, y - 6, x + 4, y - 6, x + 6, y + 1, x, y + 6, x - 6, y + 1], 0); D(x - 12, y - 4, 3, 0); D(x + 12, y - 4, 3, 0); D(x - 8, y + 11, 3, 0); D(x + 8, y + 11, 3, 0); for (var i = 0; i < 3; i++) Ln(x - 30 - i * 6, y - 6 + i * 6, x - 20 - i * 6, y - 6 + i * 6, 4, 2); },
    globulo: function (x, y, t) { E(x, y, 22, 14, 5); E(x, y, 12, 6, 6); E(x - 6, y - 7, 6, 2, 15); },
    tetera: function (x, y, t) { E(x, y + 6, 20, 16, 3); R(x - 18, y + 12, 36, 10, 3); Pg([x + 18, y + 2, x + 34, y - 8, x + 34, y - 4, x + 20, y + 10], 3); R(x - 6, y - 14, 12, 5, 2); D(x, y - 16, 3, 1); C.strokeStyle = col(1); C.lineWidth = 3; C.beginPath(); C.arc(x, y - 4, 18, Math.PI * 1.1, Math.PI * 1.9); C.stroke(); var s = t % 20; D(x + 36, y - 14 - s, 3 + s / 6, 4); D(x + 40, y - 24 - s, 2 + s / 8, 3); },
    canasta: function (x, y, t) { R(x + 6, y - 36, 44, 30, 4); R(x + 6, y - 36, 44, 30, 4); C.strokeStyle = col(5); C.lineWidth = 2; C.strokeRect(x + 20, y - 26, 16, 12); R(x + 16, y - 8, 24, 3, 5); for (var i = 0; i < 5; i++) Ln(x + 17 + i * 5, y - 5, x + 20 + i * 4, y + 10, 4, 1); R(x + 26, y - 6, 4, 70, 2); },
    pizza: function (x, y, t) { Pg([x - 26, y - 16, x + 26, y - 16, x, y + 30], 8); R(x - 28, y - 22, 56, 8, 7); [[-10, -6], [8, -4], [0, 8], [-2, -12], [12, -12]].forEach(function (p) { D(x + p[0], y + p[1], 4, 5); }); },
    telarana: function (x, y, t) { for (var i = 0; i <= 6; i++) { var a = i / 6 * Math.PI / 2; Ln(0, 0, Math.cos(a) * 140, Math.sin(a) * 140, 3, 1); } for (var r = 20; r < 140; r += 22) { C.strokeStyle = col(3); C.lineWidth = 1; C.beginPath(); C.arc(0, 0, r, 0, Math.PI / 2); C.stroke(); } var sy = 50 + Math.sin(t / 8) * 10; Ln(110, 0, 110, sy, 3, 1); E(110, sy + 6, 7, 8, 5); R(104, sy + 3, 12, 4, 11); D(107, sy + 4, 2, 4); D(113, sy + 4, 2, 4); },
    alcantarilla: function (x, y, t) { E(x, y + 18, 34, 10, 2); E(x, y + 17, 30, 8, 3); for (var i = -2; i <= 2; i++) Ln(x - 22, y + 17 + i * 3, x + 22, y + 17 + i * 3, 2, 1); },
    coche: function (x, y, t) { var b = (t % 4 < 2) ? 0 : 1; E(x, y - 2 + b, 30, 16, 8); R(x - 32, y - 2 + b, 64, 14, 8); E(x - 2, y - 10 + b, 16, 10, 13); R(x - 2, y - 18 + b, 2, 18, 8); D(x - 18, y + 14, 8, 0); D(x + 18, y + 14, 8, 0); D(x - 18, y + 14, 3, 3); D(x + 18, y + 14, 3, 3); D(x + 30, y + 2 + b, 3, 4); },
    luna: function (x, y, t) { D(x, y, 24, 8); D(x + 12, y - 6, 22, 14); D(x - 12, y + 14, 3, 4); },
    gargola: function (x, y, t) { R(x - 40, y + 20, 80, 30, 2); R(x - 40, y + 18, 80, 4, 3); Pg([x - 10, y + 18, x + 10, y + 18, x + 8, y - 6, x - 8, y - 6], 2); D(x, y - 10, 8, 2); Pg([x - 6, y - 16, x - 10, y - 26, x - 2, y - 17], 2); Pg([x + 6, y - 16, x + 10, y - 26, x + 2, y - 17], 2); Pg([x - 8, y - 4, x - 40, y - 24, x - 34, y + 2, x - 10, y + 8], 1); Pg([x + 8, y - 4, x + 40, y - 24, x + 34, y + 2, x + 10, y + 8], 1); var e = (t % 30) < 26 ? 5 : 2; P(x - 3, y - 11, e); P(x + 3, y - 11, e); },
    volcan: function (x, y, t) { Pg([x - 50, y + 30, x - 12, y - 24, x + 12, y - 24, x + 50, y + 30], 1); Pg([x - 12, y - 24, x + 12, y - 24, x + 6, y - 14, x - 2, y - 18, x - 8, y - 12], 7); [[-30, 28, 5], [-18, 30, 8], [24, 28, 10], [36, 30, 15]].forEach(function (f) { D(x + f[0], y + f[1], 5, f[2]); }); },
    donut: function (x, y, t) { D(x, y, 26, 7); D(x, y - 2, 23, 15); D(x, y, 8, 13); for (var i = 0; i < 14; i++) { var a = i * 2.3, rr = 12 + (i % 3) * 3; R(x + Math.cos(a) * rr, y - 2 + Math.sin(a) * rr, 3, 1, [5, 12, 8, 10][i % 4]); } },
    montana: function (x, y, t) { Pg([0, 90, 40, 40, 80, 90], 3); Pg([50, 90, 100, 30, 150, 90], 2); Pg([100, 30, 88, 46, 112, 46], 4); Pg([40, 40, 32, 50, 48, 50], 4); R(70, 70, 22, 18, 6); Pg([66, 70, 81, 58, 96, 70], 1); R(78, 78, 6, 10, 1); },
    libreta: function (x, y, t) { R(x - 22, y - 28, 44, 58, 0); R(x - 22, y - 28, 4, 58, 2); R(x - 14, y - 18, 30, 8, 4); for (var i = 0; i < 4; i++) R(x - 12, y - 4 + i * 6, 26 - (i % 2) * 6, 1, 2); },
    muralla: function (x, y, t) { R(0, 50, 160, 70, 3); for (var i = 0; i < 160; i += 16) R(i, 44, 10, 6, 3); for (var j = 0; j < 160; j += 20) for (var k = 56; k < 120; k += 12) R(j + ((k / 12) % 2) * 10, k, 1, 12, 2); for (var k2 = 62; k2 < 120; k2 += 12) R(0, k2, 160, 1, 2); },
    cristal: function (x, y, t) { var f = (t % 10) < 5; Pg([x, y - 30, x + 16, y, x, y + 30, x - 16, y], 12); Pg([x, y - 30, x + 16, y, x, y], 13); Pg([x, y - 18, x + 6, y, x, y + 18, x - 6, y], f ? 4 : 13); },
    paraguas: function (x, y, t) { R(x + 30, y - 30, 3, 70, 2); R(x + 22, y - 36, 20, 12, 8); C.fillStyle = col(1); C.beginPath(); C.arc(x - 8, y - 10, 26, Math.PI, 0); C.fill(); R(x - 9, y - 10, 2, 40, 1); E(x - 8, y + 22, 7, 12, 5); D(x - 8, y + 6, 6, 15); },
    planeador: function (x, y, t) { var dy = Math.sin(t / 6) * 3; Pg([x - 40, y + dy, x + 40, y + dy, x + 10, y + 6 + dy, x - 10, y + 6 + dy], 4); R(x - 4, y - 6 + dy, 8, 8, 11); R(x - 40, y - 1 + dy, 80, 2, 3); },
    mascara: function (x, y, t) { E(x, y, 20, 28, 4); E(x - 8, y - 6, 5, 3, 0); E(x + 8, y - 6, 5, 3, 0); R(x - 2, y - 22, 4, 12, 5); Pg([x - 14, y + 8, x - 4, y + 4, x - 12, y + 14], 5); Pg([x + 14, y + 8, x + 4, y + 4, x + 12, y + 14], 5); R(x - 8, y + 14, 16, 3, 5); },
    tren: function (x, y, t) { var dx = (t * .5) % 40 - 20; R(x - 40 + dx, y - 14, 80, 24, 5); R(x - 40 + dx, y - 18, 80, 5, 6); for (var i = 0; i < 6; i++) R(x - 34 + dx + i * 13, y - 8, 9, 8, 8); R(x - 40 + dx, y + 8, 80, 3, 1); },
    castillo: function (x, y, t) { var s = Math.sin(t / 4) * 2; E(x, y - 6 + s, 36, 26, 2); E(x - 10, y - 16 + s, 18, 14, 3); E(x + 14, y - 10 + s, 16, 12, 6); R(x - 26, y - 40 + s, 6, 18, 1); R(x + 18, y - 44 + s, 6, 22, 1); D(x - 6, y - 4 + s, 4, 8); var l = (t % 8) < 4 ? 4 : -4; Ln(x - 10, y + 16 + s, x - 14 + l, y + 40, 1, 3); Ln(x + 10, y + 16 + s, x + 14 - l, y + 40, 1, 3); },
    palmera: function (x, y, t) { Pg([x - 4, y + 40, x + 4, y + 40, x + 6, y - 20, x, y - 20], 1); var w = Math.sin(t / 5) * 2; [[-34, -10], [34, -10], [-26, -30], [26, -30], [0, -40]].forEach(function (l) { Pg([x + 2, y - 20, x + l[0] + w, y + l[1] - 4, x + l[0] + w, y + l[1] + 4], 9); }); },
    espada: function (x, y, t) { Pg([x - 36, y + 34, x - 26, y + 6, x + 24, y + 4, x + 38, y + 34], 2); Pg([x - 26, y + 6, x + 24, y + 4, x + 18, y - 2, x - 20, y], 3); R(x - 2, y - 34, 4, 38, 4); R(x - 12, y - 34, 24, 4, 8); R(x - 2, y - 46, 4, 12, 6); if (t % 16 < 4) Star(x + 6, y - 20, 5, 4, 4); },
    reloj: function (x, y, t) { D(x, y, 26, 8); D(x, y, 21, 4); R(x - 4, y - 34, 8, 8, 8); for (var i = 0; i < 12; i++) { var a = i / 12 * Math.PI * 2; P(x + Math.cos(a) * 17, y + Math.sin(a) * 17, 1); } var a2 = t / 10; Ln(x, y, x + Math.cos(a2) * 15, y + Math.sin(a2) * 15, 5, 2); Ln(x, y, x, y - 10, 1, 2); },
    concha: function (x, y, t) { Pg([x, y + 20, x - 30, y - 6, x - 16, y - 22, x, y - 26, x + 16, y - 22, x + 30, y - 6], 14); for (var i = -2; i <= 2; i++) Ln(x, y + 20, x + i * 12, y - 22, 15, 2); },
    rosa: function (x, y, t) { C.strokeStyle = col(13); C.lineWidth = 2; C.beginPath(); C.arc(x, y - 4, 26, Math.PI, 0); C.stroke(); Ln(x - 26, y - 4, x - 26, y + 30, 13, 2); Ln(x + 26, y - 4, x + 26, y + 30, 13, 2); R(x - 30, y + 30, 60, 6, 7); R(x - 1, y - 2, 2, 32, 9); Pg([x, y + 12, x + 10, y + 6, x + 2, y + 16], 9); D(x, y - 8, 8, 5); D(x - 3, y - 10, 4, 6); D(x + 3, y - 6, 3, 6); },
    lampara: function (x, y, t) { E(x, y + 8, 26, 10, 8); Pg([x + 22, y + 6, x + 42, y - 4, x + 44, y, x + 26, y + 14], 8); E(x, y - 4, 10, 6, 8); R(x - 2, y - 14, 4, 6, 7); C.strokeStyle = col(7); C.lineWidth = 3; C.beginPath(); C.arc(x - 26, y + 6, 8, Math.PI * .5, Math.PI * 1.5); C.stroke(); var s = t % 24; D(x + 44 + s / 2, y - 8 - s, 3 + s / 5, 14); },
    roca: function (x, y, t) { Pg([0, 120, 0, 60, 40, 50, 100, 44, 110, 50, 60, 64, 70, 120], 1); Pg([100, 44, 110, 50, 104, 54, 96, 48], 2); },
    placa: function (x, y, t) { Star(x, y, 28, 8, 6); Star(x, y, 20, 7, 6); [0, 1, 2, 3, 4, 5].forEach(function (i) { var a = -Math.PI / 2 + i * Math.PI / 3; D(x + Math.cos(a) * 28, y + Math.sin(a) * 28, 4, 8); }); D(x, y, 8, 8); if (t % 20 < 4) Star(x - 12, y - 14, 4, 4, 4); },
    calabaza: function (x, y, t) { E(x, y + 6, 30, 22, 7); E(x, y + 6, 14, 22, 7); R(x - 2, y - 20, 5, 8, 9); var f = (t % 6) < 3 ? 8 : 7; Pg([x - 16, y - 2, x - 6, y - 2, x - 11, y - 10], f); Pg([x + 16, y - 2, x + 6, y - 2, x + 11, y - 10], f); Pg([x - 16, y + 12, x + 16, y + 12, x + 10, y + 20, x - 10, y + 20], f); },
    bota: function (x, y, t) { Pg([x - 20, y - 16, x - 2, y - 16, x - 2, y + 10, x + 22, y + 14, x + 22, y + 24, x - 20, y + 24], 1); R(x - 22, y + 22, 46, 4, 0); R(x - 12, y - 30, 2, 16, 9); var g2 = Math.sin(t / 6) * 2; E(x - 18 + g2, y - 30, 7, 4, 10); E(x - 4 - g2, y - 34, 7, 4, 10); },
    calavera: function (x, y, t) { D(x, y - 4, 24, 4); R(x - 12, y + 12, 24, 14, 4); D(x - 9, y - 4, 7, 0); D(x + 9, y - 4, 7, 0); var f = (t % 10) < 5; D(x - 9, y - 4, 3, f ? 7 : 12); D(x + 9, y - 4, 3, f ? 12 : 7); Pg([x, y + 4, x - 3, y + 9, x + 3, y + 9], 0); for (var i = -2; i <= 2; i++) R(x + i * 5 - 1, y + 16, 2, 8, 0); [[-14, -20, 5], [0, -24, 8], [14, -20, 12]].forEach(function (p) { D(x + p[0], y + p[1], 3, p[2]); }); },
    moto: function (x, y, t) { E(x, y, 40, 14, 5); Pg([x - 40, y, x - 20, y - 16, x + 30, y - 14, x + 44, y + 2], 5); E(x + 8, y - 12, 14, 6, 6); D(x - 26, y + 14, 11, 0); D(x + 28, y + 14, 11, 0); D(x - 26, y + 14, 5, 2); D(x + 28, y + 14, 5, 2); R(x + 40, y - 6, 6, 4, 8); },
    chip: function (x, y, t) { R(x - 22, y - 22, 44, 44, 1); R(x - 16, y - 16, 32, 32, 9); for (var i = 0; i < 6; i++) { R(x - 30, y - 18 + i * 7, 8, 2, 3); R(x + 22, y - 18 + i * 7, 8, 2, 3); R(x - 18 + i * 7, y - 30, 2, 8, 3); R(x - 18 + i * 7, y + 22, 2, 8, 3); } R(x - 8, y - 4, 16, 8, (t % 10) < 5 ? 10 : 12); },
    caca: function (x, y, t) { R(x + 14, y - 4, 2, 34, 1); E(x, y + 14, 20, 8, 15); E(x, y + 5, 15, 7, 15); E(x, y - 3, 10, 6, 15); Pg([x - 5, y - 6, x + 5, y - 6, x + 4, y - 16], 15); R(x - 16, y + 16, 32, 2, 6); var bl = (t % 24) < 2; R(x - 7, y + 3, 4, bl ? 1 : 4, 0); R(x + 3, y + 3, 4, bl ? 1 : 4, 0); R(x - 4, y + 11, 8, 2, 0); },
    senal: function (x, y, t) { Pg([x - 3, H, x + 3, H, x + 26, y - 8, x - 26, y - 8], 2); E(x, y - 24, 30, 18, 8); var w = (t % 20) < 10 ? 0 : 1; Pg([x - 24, y - 26 - w, x - 14, y - 30, x - 6, y - 26, x - 3, y - 32, x - 1, y - 28, x + 1, y - 28, x + 3, y - 32, x + 6, y - 26, x + 14, y - 30, x + 24, y - 26 - w, x + 14, y - 22, x + 8, y - 18, x + 2, y - 22, x, y - 16, x - 2, y - 22, x - 8, y - 18, x - 14, y - 22], 0); },
    columna: function (x, y, t) { R(x - 40, y - 30, 80, 6, 4); Pg([x - 44, y - 30, x, y - 46, x + 44, y - 30], 4); for (var i = 0; i < 4; i++) { R(x - 34 + i * 22, y - 24, 10, 52, 3); for (var k = 0; k < 3; k++) R(x - 32 + i * 22 + k * 3, y - 22, 1, 48, 2); } R(x - 42, y + 28, 84, 6, 3); if (t % 30 < 4) Ln(x + 30, y - 60, x + 20, y - 48, 8, 2); },
    shuriken: function (x, y, t) { C.save(); C.translate(x, y); C.rotate(reduced ? 0 : t / 3); Star(0, 0, 24, 3, 4); D(0, 0, 4, 1); C.restore(); },
    // anuncios
    robot: function (x, y, t) { R(x - 18, y - 20, 36, 26, 3); R(x - 12, y - 14, 8, 6, 12); R(x + 4, y - 14, 8, 6, 12); R(x - 20, y + 6, 40, 20, 2); R(x - 2, y - 30, 4, 10, 3); D(x, y - 32, 4, (t % 6) < 3 ? 5 : 8); R(x - 26, y + 8, 6, 14, 3); R(x + 20, y + 8, 6, 14, 3); },
    sobre: function (x, y, t) { R(x - 20, y - 28, 40, 56, 11); R(x - 20, y - 28, 40, 8, 8); Star(x, y + 2, 14, 8); R(x - 20, y + 20, 40, 8, 5); },
    batido: function (x, y, t) { Pg([x - 16, y - 24, x + 16, y - 24, x + 10, y + 28, x - 10, y + 28], 15); R(x - 16, y - 28, 32, 6, 4); R(x + 4, y - 44, 3, 18, 5); D(x - 4, y - 30, 6, 4); },
    piedra: function (x, y, t) { E(x, y + 6, 26, 20, 2); E(x - 6, y, 18, 12, 3); D(x - 8, y + 2, 2, 0); D(x + 6, y + 2, 2, 0); Ln(x - 4, y + 12, x + 4, y + 12, 0, 1); },
    consola: function (x, y, t) { R(x - 22, y - 32, 44, 64, 3); R(x - 16, y - 26, 32, 26, 11); R(x - 12, y - 22, 24, 18, (t % 8) < 4 ? 10 : 9); R(x - 14, y + 8, 12, 4, 1); R(x - 10, y + 4, 4, 12, 1); D(x + 10, y + 8, 4, 5); D(x + 16, y + 2, 4, 5); },
    zapa: function (x, y, t) { var b = Math.abs(Math.sin(t / 3)) * 10; Pg([x - 30, y + 10 - b, x - 24, y - 10 - b, x, y - 8 - b, x + 30, y + 4 - b, x + 30, y + 14 - b, x - 30, y + 14 - b], 5); R(x - 30, y + 12 - b, 60, 4, 4); }
  };
  // ── Los efectos (detrás o delante del objeto) ──
  var FX = {
    cosmos: function (t, front) { if (front) return; for (var i = 0; i < 30; i++) if ((t + i * 3) % 17 > 2) P(rnd(i) * W, rnd(i + 40) * H, i % 4 ? 4 : 8); var pts = [[20, 20], [38, 30], [50, 18], [64, 34], [40, 46]]; for (var k = 0; k < pts.length - 1; k++) Ln(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], 14, 1); pts.forEach(function (p) { D(p[0], p[1], 2, 8); }); },
    nubes: function (t, front) { if (front) return; for (var i = 0; i < 3; i++) { var x = ((i * 70 + t * (.3 + i * .1)) % (W + 60)) - 30, y = 12 + i * 14; [[-10, 0, 7], [0, -4, 9], [10, 0, 7]].forEach(function (c) { D(x + c[0], y + c[1], c[2], 4); }); } },
    aura: function (t, front) { if (front) return; for (var i = 0; i < 12; i++) { var a = i / 12 * Math.PI * 2, f = (t + i) % 4, r = 30 + f * 3; Pg([80 + Math.cos(a) * 18, 64 + Math.sin(a) * 18, 80 + Math.cos(a + .2) * r, 64 + Math.sin(a + .2) * r, 80 + Math.cos(a + .4) * 18, 64 + Math.sin(a + .4) * 18], f % 2 ? 8 : 4); } },
    porteria: function (t, front) { if (front) return; R(118, 40, 3, 52, 4); R(118, 40, 40, 3, 4); for (var i = 0; i < 8; i++) Ln(121 + i * 5, 43, 121 + i * 5, 92, 3, 1); for (var j = 0; j < 8; j++) Ln(121, 46 + j * 6, 160, 46 + j * 6, 3, 1); },
    flujo: function (t, front) { if (!front) for (var i = 0; i < 8; i++) { var x = ((i * 40 + t * 2) % (W + 40)) - 20, y = 14 + rnd(i) * 92; E(x, y, 9, 5, 5); E(x, y, 4, 2, 6); } else { var x2 = ((t * 1.5) % (W + 40)) - 20; D(x2, 100, 8, 4); D(x2 - 3, 98, 2, 0); D(x2 + 3, 98, 2, 0); } },
    lluvia: function (t, front) { if (!front) return; for (var i = 0; i < 40; i++) { var x = (rnd(i) * W + t * 3) % W, y = (rnd(i + 9) * H + t * 6) % H; Ln(x, y, x - 2, y + 5, 13, 1); } },
    bote: function (t, front) { if (!front) return; var p = (t % 20) / 20, y = 100 - Math.abs(Math.sin(p * Math.PI)) * 50; D(60, y, 7, 7); Ln(53, y, 67, y, 1, 1); Ln(60, y - 7, 60, y + 7, 1, 1); },
    estrellas: function (t, front) { if (front) return; for (var i = 0; i < 34; i++) if ((t + i * 5) % 23 > 3) P(rnd(i) * W, rnd(i + 70) * 80, i % 5 ? 4 : 8); },
    ciudad: function (t, front) { if (front) return; for (var i = 0; i < 10; i++) { var w = 12 + rnd(i) * 10, h = 30 + rnd(i + 3) * 50, x = i * 17; R(x, H - h, w, h, 1); for (var y = H - h + 4; y < H - 4; y += 6) for (var xx = x + 3; xx < x + w - 2; xx += 5) if (rnd(xx * 7 + y) > .5) R(xx, y, 2, 2, 8); } },
    ojos: function (t, front) { if (!front) return; [[30, 40], [120, 52], [60, 30], [100, 34]].forEach(function (e, i) { if ((t + i * 9) % 40 > 3) { R(e[0], e[1], 8, 2, 10); R(e[0] - 6, e[1] - 1, 4, 3, 9); R(e[0] + 10, e[1] - 1, 4, 3, 9); P(e[0] + 1, e[1], 4); P(e[0] + 6, e[1], 4); } }); },
    carretera: function (t, front) { if (front) return; for (var i = 0; i < 6; i++) R(((i * 32 - t * 4) % (W + 32) + W + 32) % (W + 32) - 16, 108, 16, 3, 8); },
    brillos: function (t, front) { if (!front) return; for (var i = 0; i < 8; i++) { var k = (t + i * 7) % 24; if (k < 8) Star(rnd(i) * W, rnd(i + 5) * 100 + 10, 2 + k / 2, i % 2 ? 4 : 8, 4); } },
    luna: function (t, front) { if (front) return; D(128, 24, 14, 4); D(124, 20, 3, 3); D(132, 28, 2, 3); },
    humo: function (t, front) { if (!front) return; for (var i = 0; i < 4; i++) { var k = (t + i * 8) % 32; D(80 + Math.sin(k / 4) * 4, 38 - k, 3 + k / 5, k < 16 ? 3 : 2); } if (t % 30 < 6) Pg([78, 40, 80, 30, 82, 40], 7); },
    nieve: function (t, front) { if (!front) return; for (var i = 0; i < 40; i++) { var x = (rnd(i) * W + Math.sin((t + i) / 6) * 3), y = (rnd(i + 9) * H + t * (1 + i % 3 * .5)) % H; R(x, y, i % 3 ? 1 : 2, i % 3 ? 1 : 2, 4); } },
    manzana: function (t, front) { if (!front) return; var y = 60 + Math.sin(t / 5) * 2; D(126, y, 10, 5); D(122, y - 3, 3, 15); R(125, y - 14, 2, 5, 1); E(130, y - 13, 4, 2, 9); },
    titan: function (t, front) { if (front) return; var k = (t % 120), up = k < 60 ? Math.min(20, k) : Math.max(0, 80 - k); var x = 120, top = 50 - up; E(x, top + 8, 18, 22, 15); R(x - 10, top + 2, 6, 3, 0); R(x + 4, top + 2, 6, 3, 0); R(x - 8, top + 12, 16, 2, 6); },
    kodamas: function (t, front) { if (!front) return; [[24, 98], [44, 104], [118, 100], [138, 96]].forEach(function (k, i) { var tilt = ((t + i * 5) % 20) < 3; E(k[0], k[1], 5, 6, 4); D(k[0], k[1] - 8, 5, 4); P(k[0] - 2 + (tilt ? 1 : 0), k[1] - 9, 0); P(k[0] + 2 + (tilt ? 1 : 0), k[1] - 9, 0); }); },
    agua: function (t, front) { if (front) { for (var i = 0; i < 12; i++) R(((i * 23 + t) % W), 82 + (i % 4) * 9, 10, 1, 4); return; } R(0, 76, W, 44, 12); },
    cometa: function (t, front) { if (front) return; for (var i = 0; i < 26; i++) if ((t + i * 5) % 23 > 2) P(rnd(i) * W, rnd(i + 70) * 70, 4); var k = (t % 80) / 80, cx = 20 + k * 120, cy = 14 + k * 40; for (var s = 0; s < 18; s++) { P(cx - s * 2, cy - s, s < 6 ? 4 : 12); if (k > .5) P(cx - s * 2 + 6, cy - s + 4, 8); } D(cx, cy, 2, 4); R(0, 100, W, 20, 1); for (var b = 0; b < 8; b++) R(b * 20 + 4, 92 + rnd(b) * 6, 12, 30, 0); },
    hojas: function (t, front) { if (!front) return; for (var i = 0; i < 10; i++) { var x = (rnd(i) * W + Math.sin((t + i * 4) / 5) * 6), y = (rnd(i + 3) * H + t * (1 + i % 2)) % H; R(x, y, 3, 2, i % 3 ? 9 : 10); } },
    espiral: function (t, front) { if (front) return; C.strokeStyle = col(4); C.lineWidth = 2; C.beginPath(); for (var a = 0; a < 18; a += .2) { var r = a * 2.4, x = 80 + Math.cos(a + t / 10) * r, y = 66 + Math.sin(a + t / 10) * r * .6; if (a === 0) C.moveTo(x, y); else C.lineTo(x, y); } C.stroke(); D(126, 22, 12, 4); },
    burbujas: function (t, front) { if (!front) return; for (var i = 0; i < 12; i++) { var x = rnd(i) * W + Math.sin((t + i) / 4) * 2, y = H - ((rnd(i + 2) * H + t * 1.5) % H); C.strokeStyle = col(4); C.lineWidth = 1; C.beginPath(); C.arc(x, y, 2 + i % 3, 0, Math.PI * 2); C.stroke(); } },
    petalos: function (t, front) { if (!front) return; for (var i = 0; i < 12; i++) { var x = (rnd(i) * W + Math.sin((t + i * 4) / 5) * 6), y = (rnd(i + 3) * H + t * (1 + i % 2)) % H; R(x, y, 3, 2, i % 2 ? 7 : 5); } },
    sol: function (t, front) { if (front) return; var r = 26 + (t % 10 < 5 ? 0 : 1); D(116, 70, r, 8); D(116, 70, r - 6, 4); for (var i = 0; i < 3; i++) R(0, 96 + i * 6, W, 2, 7); },
    polvo: function (t, front) { if (front) { for (var i = 0; i < 16; i++) P((rnd(i) * W + t * (.5 + i % 3 * .3)) % W, rnd(i + 4) * H, 3); return; } for (var j = 0; j < 6; j++) R(j * 30, 70 - rnd(j) * 30, 22, 60, 2); },
    luces: function (t, front) { if (front) { for (var i = 0; i < 6; i++) { var x = ((i * 50 - t * 10) % (W + 60) + W + 60) % (W + 60) - 30; R(x, 70 + i % 3 * 4, 30, 1, i % 2 ? 5 : 12); } return; } for (var j = 0; j < 9; j++) { var h = 30 + rnd(j) * 40; R(j * 18, 90 - h, 14, h, 1); for (var y = 94 - h; y < 86; y += 5) if (rnd(j * 50 + y) > .4) R(j * 18 + 3 + (y % 3) * 3, y, 2, 2, [12, 14, 5][j % 3]); } },
    codigo: function (t, front) { if (!front) return; for (var i = 0; i < 26; i++) { var x = i * 6 + 2, sp = 1 + rnd(i) * 3, y0 = (rnd(i + 1) * H + t * sp * 2) % (H + 40) - 40; for (var k = 0; k < 10; k++) R(x, y0 + k * 5, 3, 3, k === 9 ? 4 : (k > 5 ? 10 : 9)); } },
    osa: function (t, front) { if (front) return; var S = [[30, 30], [52, 36], [70, 40], [86, 50], [92, 72], [118, 76], [122, 54]]; for (var i = 0; i < S.length - 1; i++) Ln(S[i][0], S[i][1], S[i + 1][0], S[i + 1][1], 6, 1); Ln(122, 54, 86, 50, 6, 1); S.forEach(function (s, i) { var on = (t + i * 4) % 30 > 4; Star(s[0], s[1], on ? 5 : 3, on ? 8 : 4, 4); }); }
  };

  // Pinta la estampa de un programa en el contexto c (160×120)
  function drawEst(c, it, t) {
    C = c; var e = it.est || { bg: [0, 11] };
    var gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, col(e.bg[0])); gr.addColorStop(1, col(e.bg[1])); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    if (e.gr != null) { R(0, 96, W, 24, e.gr); R(0, 96, W, 2, e.gr === 1 ? 2 : 1); }
    var fx = FX[e.fx]; if (fx) fx(t, false);
    var s = SPR[e.s], bob = reduced ? 0 : Math.round(Math.sin(t / 7) * 1.5);
    if (s) s(80, 62 + bob, t);
    if (fx) fx(t, true);
  }

  // Carta de ajuste
  function drawCarta(c, t) {
    C = c; var bars = [4, 8, 12, 10, 14, 5, 11, 0], bw = W / bars.length;
    bars.forEach(function (b, i) { R(i * bw, 0, bw + 1, 80, b); });
    for (var i = 0; i < 8; i++) R(i * 20, 80, 20, 14, i % 2 ? 0 : 4);
    R(0, 94, W, 26, 2); for (var g2 = 0; g2 < W; g2 += 16) R(g2, 94, 1, 26, 3);
    C.strokeStyle = col(4); C.lineWidth = 2; C.beginPath(); C.arc(80, 58, 40, 0, Math.PI * 2); C.stroke();
    R(40, 54, 80, 10, 0);
  }

  // ── El GIF (si lo hay) se dibuja recortado a 4:3. Con varios por serie, cambia de escena cada 20 s ──
  var gifImg = $('gif'), gifFor = null, gifOk = false, gifPlayer = null;
  function gifList(id) { var g = id && GIFS[id]; return !g ? [] : typeof g === 'string' ? [g] : g; }
  function setGif(id) {
    var list = gifList(id), src = list.length ? list[Math.floor(Date.now() / 20000) % list.length] : null;
    if (gifFor === src) return; gifFor = src; gifOk = !!src;
    gifPlayer = src && window.NTGif ? NTGif.get(src) : null;
    if (!gifPlayer && src) { gifImg.src = src; }   // sin NTGif (no debería pasar), el <img> de siempre; con NTGif no hace falta descargarlo dos veces
  }
  function drawGif(c) {
    var fr = gifPlayer ? gifPlayer.frame() : null; if (!fr) return false;
    var iw = fr.naturalWidth || fr.width, ih = fr.naturalHeight || fr.height; if (!iw) return false;
    var s = Math.max(W / iw, H / ih), w = iw * s, h = ih * s;
    c.imageSmoothingEnabled = true; c.drawImage(fr, (W - w) / 2, (H - h) / 2, w, h); return true;
  }

  // ════════════════════════════════════════════════════════════════════
  //  ESTADO DE LA TELE
  // ════════════════════════════════════════════════════════════════════
  var ch = +(save.lastCh || 1); if (!(ch >= 1 && ch <= 4)) ch = 1;
  var av = false, tapeIn = null, tapeT0 = 0, tapeEnd = false;
  var ant = save.ant != null ? save.ant : -12, IDEAL = [0, -10, 5, 15, -5], drift = 0, golpeUntil = 0, perfectShown = false, antMoved = false;
  var convinced = false, cur = null, curKey = '', watchT0 = 0, cardUntil = 0, frame = 0, zapUntil = 0;
  document.addEventListener('fk:i18n', function () { curKey = ''; });
  try { convinced = sessionStorage.getItem('fk_nt_mama') === '1'; } catch (e) {}

  function signal() {
    if (Date.now() < golpeUntil) return 1;
    if (av) return 1;
    // Zona buena amplia (±20): imagen limpia. Fuera, empeora poco a poco y nunca se pierde del todo
    var d = Math.abs(ant - (IDEAL[ch] + drift));
    return d <= 20 ? 1 : Math.max(.2, 1 - (d - 20) / 70);
  }
  // De vez en cuando pasa un camión y la antena se descoloca un poco
  setInterval(function () { drift = Math.round((Math.random() - .5) * 12); }, 45000);

  // ── Lo que hay que enseñar ahora ──
  function state() {
    var now = new Date();
    if (av) return { kind: tapeIn ? 'tape' : 'blue', item: tapeIn ? BY[tapeIn.id] : null };
    var p = programAt(ch, now);
    if (p.carta) return { kind: 'carta', p: p };
    if (p.locked && !convinced) return { kind: 'mama', p: p, item: p.item };
    if (p.ad) return { kind: 'ad', p: p, ad: ADS[(p.slot + Math.floor(now.getSeconds() / 15) + Math.floor(p.into)) % ADS.length] };
    return { kind: 'show', p: p, item: p.item };
  }

  var msgEl = $('msg'), cardEl = $('card'), lowerEl = $('lower'), bugEl = $('bug'), rombosEl = $('rombos'), vcrEl = $('vcr');
  function setMsg(html, see) { if (html == null) { msgEl.hidden = true; msgEl.innerHTML = ''; msgEl.dataset.k = ''; return; } msgEl.hidden = false; msgEl.classList.toggle('see-through', !!see); if (msgEl.dataset.k !== html) { msgEl.innerHTML = html; msgEl.dataset.k = html; } }

  // Repinta los textos de la tele y el panel «Ahora» cuando cambia lo que se emite
  function onChange(s) {
    var key = s.kind + ':' + (s.item ? s.item.id : '') + ':' + (s.ad ? s.ad.t : '') + ':' + (s.p ? s.p.slot : '') + ':' + ch + ':' + av;
    if (key === curKey) return; curKey = key; cur = s; watchT0 = Date.now();
    bugEl.textContent = av ? 'AV' : ch + ' · ' + T(CHS[ch].name);
    rombosEl.hidden = !(ch === 4 && !av && (s.kind === 'show' || s.kind === 'ad'));
    lowerEl.hidden = true; cardEl.hidden = true; setMsg(null);
    if (s.kind === 'show' || s.kind === 'tape') {
      var it = s.item, ep = s.p ? s.p.ep : (tapeIn && tapeIn.ep);
      cardEl.innerHTML = esc(it.t) + '<small>' + (it.kind === 'peli' ? T('La película de hoy') : T('Hoy:') + ' ' + esc(epLabel(it, ep) || T('un capítulo'))) + '</small>';
      cardEl.hidden = false; cardUntil = Date.now() + 4000;
      if (s.kind === 'show') achieveSeen(it);
    }
    if (s.kind === 'ad') { setMsg('<b>' + esc(s.ad.t) + '</b><span>' + esc(s.ad.l) + '</span>', true); if (save.ach.indexOf('anuncio') < 0) { sfx('jingle'); achieve('anuncio', 'Volvemos tras la publicidad', 'Has visto un anuncio entero. Como cuando no había botón de saltar.'); } }
    if (s.kind === 'carta') { setMsg('<b>Fin de la emisión</b><span>Nostalgia TV vuelve a las 7:00. Vete a la cama.</span>', true); sfx('carta'); achieve('carta', 'Insomne', 'Has visto la carta de ajuste. Son más de las tres, ¿eh?'); }
    if (s.kind === 'mama') {
      setMsg('<b>◆◆ Dos rombos</b><span>Tu madre ha cambiado de canal: «Eso no es para estas horas». Vuelve a partir de las 22:00… o convéncela.</span><div class="opts">' +
        ['He hecho los deberes', 'Es de dibujos', 'Mañana no hay cole'].map(function (o, i) { return '<button type="button" data-mama="' + i + '">' + o + '</button>'; }).join('') + '</div>');
      mamaArgs = {};
    }
    if (s.kind === 'blue') setMsg('<b>AV</b><span>No hay ninguna cinta en el vídeo. Elige una de tu videoteca o graba algo con ● Rec.</span><div class="opts"><button type="button" data-goto="videoteca">Ir a la videoteca</button></div>');
    paintNow(s); paintVcr();
  }
  var mamaArgs = {};
  msgEl.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; sfx('click');
    if (b.dataset.goto) { $(b.dataset.goto).scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); return; }
    if (b.dataset.mama != null) {
      mamaArgs[b.dataset.mama] = 1; b.disabled = true;
      var n = Object.keys(mamaArgs).length;
      if (n < 3) say(['«¿Los deberes? Enséñamelos.» Uno menos.', '«¿De dibujos? Ya, ya…» Insiste.', '«Bueno…»'][n - 1] || 'Insiste.');
      else { convinced = true; try { sessionStorage.setItem('fk_nt_mama', '1'); } catch (er) {} curKey = ''; say('«Vale, pero bajito y a la cama cuando acabe.» Has convencido a tu madre.'); achieve('mama', 'Hecho los deberes', 'Has convencido a tu madre para ver la de dos rombos.'); }
    }
  });

  // Karlete comenta cuando llevas un rato viendo algo (la primera vez)
  var LINES = {
    1: ['Esto lo echaban a la hora de la merienda. Pan con chocolate y a mirar.', 'Con esta llegaba corriendo del cole. Las mochilas volaban.', 'Si te sabes la sintonía, no hace falta que la cantes. Ya la estás cantando.'],
    2: ['Esta ya la veía sin que me mandaran a la cama.', 'Aquí ya no era un crío. Bueno, un poco sí.'],
    3: ['Sábado por la tarde, manta y siesta asegurada a mitad de peli.', 'Esta la vi tantas veces que me sé los diálogos. No te los digo, tranquilo.'],
    4: ['Esto a escondidas, con el volumen al 2.', 'Si oyes pasos en el pasillo, cambia al 1.']
  };
  var SPECIAL = {
    simpson: 'Aquí Homer tiene la voz de Carlos Revilla. Por eso esta tele solo echa hasta la temporada 11.',
    pesadilla: 'Esta es de mis favoritas. Todos los diciembres, sin excepción.',
    hokuto: 'Es demasiado hardcore, lo sé. Pero yo qué sé: la recuerdo.',
    'chicho-terremoto': 'En Antena 3 salía dentro de «La merienda». Por eso el canal 1 se llama así.',
    fruittis: 'Hecha en España, ojo. Y la sintonía se te mete en la cabeza y no sale.'
  };
  function achieveSeen(it) { /* se marca como visto a los 15 s (ver tick) */ }
  function markSeen(it) {
    if (save.seen[it.id]) return; save.seen[it.id] = 1; save.chs[it.ch] = 1; persist(); paintHud();
    say(SPECIAL[it.id] || LINES[it.ch][Math.floor(Math.random() * LINES[it.ch].length)]);
    if (it.id === 'simpson') achieve('revilla', 'In memoriam', 'Has visto Los Simpson con la voz de Carlos Revilla (1990–2000).');
    if (it.id === 'pesadilla' && new Date().getMonth() === 11) achieve('jack', 'Esto es Halloween… en diciembre', 'Has visto Pesadilla antes de Navidad en diciembre, como manda la tradición.');
    if (Object.keys(save.chs).length >= 4) achieve('cuatro', 'Mando en mano', 'Has visto algo en los cuatro canales.');
    if (Object.keys(save.seen).length >= 10) achieve('diez', 'Teleadicto', 'Has visto diez programas distintos. Tu madre dice que se te van a poner los ojos cuadrados.');
  }

  function paintNow(s) {
    var chN = av ? 'AV' : String(ch), name = T(av ? 'Vídeo' : CHS[ch].name);
    $('now-ch').textContent = chN; $('now-chname').textContent = name;
    var t = '', ep = '', next = '—', fich = '#revista';
    if (s.kind === 'show' || s.kind === 'mama') { t = s.item.t; ep = s.item.kind === 'peli' ? s.item.y + ' · ' + s.item.o : epLabel(s.item, s.p.ep); fich = '#f-' + s.item.id; if (s.kind === 'mama') ep = T('◆◆ Para mayores. Se emite a partir de las 22:00.'); }
    else if (s.kind === 'ad') { t = T('Publicidad'); ep = T('Ahora volvemos con') + ' ' + s.p.item.t + '.'; fich = '#f-' + s.p.item.id; }
    else if (s.kind === 'carta') { t = T('Carta de ajuste'); ep = T('Cierre de emisión hasta las 7:00.'); }
    else if (s.kind === 'tape') { t = s.item.t; ep = T('Tu cinta, grabada el') + ' ' + tapeIn.d + '.'; fich = '#f-' + s.item.id; }
    else if (s.kind === 'blue') { t = T('Sin cinta'); ep = T('Mete una cinta de tu videoteca.'); }
    if (!av && s.p) { var nx = nextOf(ch, new Date()); next = nx.carta ? hhmm(nx.start) + ' · ' + T('Carta de ajuste') : hhmm(nx.start) + ' · ' + nx.item.t; }
    $('now-t').textContent = t; $('now-ep').textContent = ep; $('now-next').textContent = next; $('now-ficha').setAttribute('href', fich);
  }
  function paintProgress() {
    var b = $('now-bar'); if (!cur || !cur.p || av) { b.style.width = '0'; return; }
    var p = cur.p, tot = p.end - p.start, done = Date.now() - p.start; b.style.width = Math.max(0, Math.min(100, done / tot * 100)) + '%';
  }

  // ── HUD ──
  function paintHud() {
    $('h-ch').textContent = av ? 'AV' : pad(ch);
    var n = Math.round(signal() * 4), bars = ''; for (var i = 0; i < 4; i++) bars += i < n ? '▮' : '▯'; $('h-sig').textContent = bars;
    $('h-seen').textContent = pad(Object.keys(save.seen).length) + '/' + PROG.length;
    $('h-tapes').textContent = pad(save.tapes.filter(function (x) { return !x.chewed; }).length);
    var d = new Date(); $('h-clock').textContent = hhmm(d);
  }

  // ════════════════════════════════════════════════════════════════════
  //  EL BUCLE: 10 fps (si no hay movimiento reducido)
  // ════════════════════════════════════════════════════════════════════
  var off = document.createElement('canvas'); off.width = W; off.height = H; var og = off.getContext('2d', { willReadFrequently: true });
  function render() {
    var s = state(); onChange(s); frame++;
    var t = reduced ? 12 : frame;
    og.setTransform(1, 0, 0, 1, 0, 0); og.globalAlpha = 1;
    var dith = 22;
    if (s.kind === 'carta') drawCarta(og, t);
    else if (s.kind === 'blue') { C = og; R(0, 0, W, H, 11); }
    else if (s.kind === 'mama') { C = og; R(0, 0, W, H, 0); for (var i = 0; i < 40; i++) P(rnd(i) * W, rnd(i + 3) * H, 2); }
    else if (s.kind === 'ad') { C = og; var gr = og.createLinearGradient(0, 0, W, H); gr.addColorStop(0, col(8)); gr.addColorStop(1, col(7)); og.fillStyle = gr; og.fillRect(0, 0, W, H); for (var k = 0; k < 6; k++) Star(rnd(k) * W, rnd(k + 2) * 50 + 6, 4, 4, 4); var sp = SPR[s.ad.s]; if (sp) sp(80, 50, t); }
    else { var it = s.item; setGif(it.id); if (!(gifOk && drawGif(og))) drawEst(og, it, t); else dith = 16; }
    if (s.kind !== 'show' && s.kind !== 'tape') setGif(null);
    quantize(og, dith);
    // nieve según la señal + líneas de tracking del VHS
    var sig = signal(), snow = Math.pow(1 - sig, 1.4);
    var im = og.getImageData(0, 0, W, H), d = im.data;
    if (snow > .02 || Date.now() < zapUntil) {
      var zap = Date.now() < zapUntil, amt = zap ? 1 : snow;
      for (var p2 = 0; p2 < W * H; p2++) if (Math.random() < amt * .45) { var v = PALS[[0, 2, 3, 4][(Math.random() * 4) | 0]], o = p2 * 4; d[o] = v[0]; d[o + 1] = v[1]; d[o + 2] = v[2]; }
      if (!zap && sig < .3 && !reduced) { var ty = (frame * 7) % H, sh = Math.round((Math.random() - .5) * 8); for (var y = ty; y < Math.min(H, ty + 6); y++) shiftRow(d, y, sh); }
    }
    if ((s.kind === 'tape') && !reduced) { var ly = H - 10 + (frame % 6); for (var x = 0; x < W; x++) { var o2 = (Math.min(H - 1, ly) * W + x) * 4, w2 = PALS[(x + frame) % 3 ? 4 : 3]; d[o2] = w2[0]; d[o2 + 1] = w2[1]; d[o2 + 2] = w2[2]; } }
    g.putImageData(im, 0, 0);
    if (Date.now() > cardUntil) cardEl.hidden = true;
    if (cardEl.hidden && (s.kind === 'show' || s.kind === 'tape') && msgEl.hidden) {
      var it2 = s.item; lowerEl.hidden = false;
      var lt = '<b>' + esc(it2.t) + '</b>' + (it2.eps ? ' · ' + esc(epLabel(it2, s.p ? s.p.ep : tapeIn && tapeIn.ep)) : ' · ' + esc(it2.y));
      if (lowerEl.dataset.k !== lt) { lowerEl.innerHTML = lt; lowerEl.dataset.k = lt; }
      if (!reduced && frame % 200 > 140) lowerEl.hidden = true;   // el rótulo sale y se va
    } else if (!(s.kind === 'show' || s.kind === 'tape')) lowerEl.hidden = true;
    // visto a los 15 s
    if (s.kind === 'show' && Date.now() - watchT0 > 15000) markSeen(s.item);
    if (antMoved && sig >= .95 && !perfectShown && !av && Date.now() > golpeUntil) { perfectShown = true; achieve('antena', 'Antenista', 'Señal perfecta moviendo la antena. Tu padre estaría orgulloso.'); }
  }
  function shiftRow(d, y, sh) { if (!sh) return; var row = d.slice(y * W * 4, (y + 1) * W * 4); for (var x = 0; x < W; x++) { var sx = Math.min(W - 1, Math.max(0, x - sh)); for (var k = 0; k < 4; k++) d[(y * W + x) * 4 + k] = row[sx * 4 + k]; } }

  var last = 0;
  function loop(ts) { if (!document.hidden && ts - last >= 100) { last = ts; render(); } requestAnimationFrame(loop); }
  setInterval(function () { paintHud(); paintProgress(); paintVcr(); if (reduced) render(); }, 1000);

  // ════════════════════════════════════════════════════════════════════
  //  CANALES, ANTENA, GOLPE
  // ════════════════════════════════════════════════════════════════════
  var chBtns = Array.prototype.slice.call(document.querySelectorAll('[data-ch]'));
  function setCh(n) {
    var isAv = n === 'AV';
    if (!isAv && (n < 1 || n > 4)) return;
    if (isAv === av && (isAv || n === ch)) return;
    av = isAv; if (!isAv) { ch = n; save.lastCh = n; }
    save.zaps++; persist(); sfx('zap'); zapUntil = reduced ? 0 : Date.now() + 300; curKey = ''; perfectShown = false;
    chBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.ch === String(isAv ? 'AV' : ch) ? 'true' : 'false'); });
    if (save.zaps >= 15) achieve('zapping', 'Zapping', 'Quince cambios de canal. Hay cosas que no cambian.');
    paintHud(); drawAnt();
  }
  chBtns.forEach(function (b) { b.addEventListener('click', function () { setCh(b.dataset.ch === 'AV' ? 'AV' : +b.dataset.ch); }); });
  Array.prototype.forEach.call(document.querySelectorAll('[data-zap]'), function (b) { b.addEventListener('click', function () { var n = av ? 1 : ((ch - 1 + +b.dataset.zap + 4) % 4) + 1; setCh(n); }); });
  document.querySelector('[data-guide]').addEventListener('click', function () { $('revista').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); });

  // La antena (dibujada con los tokens del cromado)
  var antC = $('ant-c'), ax = antC.getContext('2d');
  function drawAnt() {
    var w = 96, h = 40; ax.clearRect(0, 0, w, h);
    var chrome = css('--nt-chrome'), lo = css('--nt-chrome-lo'), ink = css('--tv-ink'), led = css('--nt-led');
    ax.fillStyle = ink; ax.fillRect(36, 32, 24, 8); ax.fillStyle = lo; ax.fillRect(38, 33, 20, 6);
    var a = ant * Math.PI / 180;
    [[-1, -.6], [1, .6]].forEach(function (side) {
      var ang = -Math.PI / 2 + side[1] + a * .8;
      for (var r = 0; r < 34; r++) { var x = Math.round(48 + side[0] * 2 + Math.cos(ang) * r), y = Math.round(33 + Math.sin(ang) * r); if (y < 0) break; ax.fillStyle = r % 6 === 0 ? lo : chrome; ax.fillRect(x, y, 2, 2); }
      var ex = Math.round(48 + side[0] * 2 + Math.cos(ang) * 33), ey = Math.round(33 + Math.sin(ang) * 33); ax.fillStyle = signal() > .9 ? led : ink; ax.fillRect(ex - 1, ey - 1, 3, 3);
    });
  }
  function moveAnt(dv) { antMoved = true; ant = Math.max(-60, Math.min(60, ant + dv)); save.ant = ant; persist(); drawAnt(); paintHud(); }
  Array.prototype.forEach.call(document.querySelectorAll('[data-ant]'), function (b) { b.addEventListener('click', function () { sfx('click'); moveAnt(+b.dataset.ant * 6); }); });
  var drag = null;
  antC.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, a: ant }; antC.setPointerCapture(e.pointerId); });
  antC.addEventListener('pointermove', function (e) { if (!drag) return; antMoved = true; ant = Math.max(-60, Math.min(60, drag.a + (e.clientX - drag.x) / 3)); drawAnt(); paintHud(); });
  antC.addEventListener('pointerup', function () { if (drag) { drag = null; save.ant = ant; persist(); } });

  var golpes = 0, golpeT = 0;
  function golpe() {
    var tv = $('tv'); tv.classList.remove('shake'); void tv.offsetWidth; tv.classList.add('shake'); sfx('thud');
    golpeUntil = Date.now() + 60000; drawAnt(); paintHud();
    golpes = Date.now() - golpeT < 4000 ? golpes + 1 : 1; golpeT = Date.now();
    achieve('golpe', 'Servicio técnico', 'Le has dado un golpe a la tele y se ha arreglado. Como toda la vida.');
    if (golpes === 3) say('Tranquilo, que la vas a romper. Kinder se ha escondido debajo del sofá.');
    else if (golpes === 1) say('¡Santo remedio! Un minuto de señal perfecta.');
  }
  $('punch').addEventListener('click', golpe);

  // ════════════════════════════════════════════════════════════════════
  //  EL VÍDEO VHS y LA VIDEOTECA
  // ════════════════════════════════════════════════════════════════════
  function today() { var d = new Date(); return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear(); }
  var recUntil = 0;
  function rec() {
    var s = cur; if (av || !s || s.kind !== 'show') { sfx('click'); say(av ? 'Para grabar, pon un canal: el vídeo graba lo que se emite.' : s && s.kind === 'ad' ? '¿Grabar los anuncios? Bueno, hay gente para todo. Mejor espera al programa.' : 'Ahora mismo no hay nada que grabar.'); return; }
    var it = s.item; sfx('rec'); body.classList.add('rec-on'); recUntil = Date.now() + 3000;
    setTimeout(function () {
      body.classList.remove('rec-on');
      var chewed = Math.random() < .1;
      save.tapes.push({ id: it.id, d: today(), ep: s.p.ep, chewed: chewed }); persist(); paintShelf(); paintHud();
      if (chewed) { sfx('chew'); say('¡Noooo! El vídeo se ha comido la cinta. Saca el boli y rebobínala a mano.'); achieve('comida', 'Cinta enganchada', 'El vídeo se ha comido una cinta. Un clásico.'); }
      else {
        say(T('Grabado:') + ' «' + it.t + '». ' + T('Ya está en tu videoteca, con su etiqueta a boli.'));
        achieve('rec', 'Grabando', 'Tu primera cinta. Ahora no la grabes encima.');
        if (save.tapes.filter(function (x) { return !x.chewed; }).length >= 10) achieve('videoteca', 'Videoclub en casa', 'Diez cintas grabadas. Ya puedes alquilarlas.');
      }
    }, reduced ? 0 : 3000);
  }
  $('rec').addEventListener('click', rec);
  function insert(i) {
    var tp = save.tapes[i]; if (!tp) return;
    if (tp.chewed) { say('Esa cinta se la comió el vídeo. Tiene cinta suelta por todas partes. Ni se te ocurra.'); return; }
    tapeIn = { id: tp.id, d: tp.d, ep: tp.ep, i: i }; tapeT0 = Date.now(); tapeEnd = false; sfx('click');
    $('vhs-slot').textContent = BY[tp.id] ? BY[tp.id].t : 'Cinta'; setCh('AV'); curKey = ''; paintShelf(); paintVcr();
    $('tv').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
  }
  $('play').addEventListener('click', function () { if (tapeIn) { setCh('AV'); sfx('click'); } else if (save.tapes.length) insert(save.tapes.length - 1); else say('No hay cintas. Graba algo con ● Rec mientras se emite.'); });
  $('eject').addEventListener('click', function () { if (!tapeIn) return; sfx('click'); if (tapeEnd) say('La has sacado sin rebobinar. En el videoclub te habrían cobrado 100 pesetas.'); tapeIn = null; $('vhs-slot').textContent = 'Sin cinta'; curKey = ''; paintShelf(); paintVcr(); });
  $('rew').addEventListener('click', function () { if (!tapeIn) return; sfx('rew'); tapeT0 = Date.now(); var was = tapeEnd; tapeEnd = false; curKey = ''; if (was) achieve('rebobina', 'Sé amable, rebobina', 'Has rebobinado la cinta antes de devolverla. Ciudadano ejemplar.'); });
  function paintVcr() {
    var lcd = $('vhs-lcd');
    if (Date.now() < recUntil) { lcd.textContent = '● REC'; return; }
    if (tapeIn) {
      var s = Math.floor((Date.now() - tapeT0) / 1000), it = BY[tapeIn.id], dur = it && it.kind === 'peli' ? 240 : 120;
      if (s >= dur && !tapeEnd) { tapeEnd = true; if (av) say('Se ha acabado la cinta. Dale a ◄◄ antes de sacarla, que luego pasa lo que pasa.'); }
      var shown = Math.min(s, dur); lcd.textContent = (tapeEnd ? '■ ' : '▶ ') + '0:' + pad(Math.floor(shown / 60)) + ':' + pad(shown % 60);
      vcrEl.hidden = !av; vcrEl.textContent = tapeEnd ? '■ Fin' : '▶ Play';
    } else { lcd.textContent = hhmm(new Date()); vcrEl.hidden = true; }
  }
  function paintShelf() {
    var ul = $('shelf'); ul.innerHTML = '';
    if (!save.tapes.length) { var li0 = document.createElement('li'); li0.className = 'shelf-empty'; li0.innerHTML = 'Aún no has grabado nada. Dale a <b>● Rec</b> mientras se emite algo.'; ul.appendChild(li0); return; }
    save.tapes.forEach(function (tp, i) {
      var it = BY[tp.id]; if (!it) return;
      var li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.className = 'cass' + (tp.chewed ? ' chewed' : '') + (tapeIn && tapeIn.i === i ? ' in' : '');
      b.setAttribute('aria-label', T('Cinta:') + ' ' + it.t + ', ' + T('grabada el') + ' ' + tp.d + (tp.chewed ? ' ' + T('(enganchada)') : ''));
      b.innerHTML = '<span class="lab">' + esc(it.t) + ' <small>' + esc(tp.d) + '</small></span>';
      b.addEventListener('click', function () { insert(i); });
      li.appendChild(b); ul.appendChild(li);
    });
  }

  // ════════════════════════════════════════════════════════════════════
  //  LA REVISTA: parrilla de hoy, miniaturas, «yo la veía», «¿cuándo?»
  // ════════════════════════════════════════════════════════════════════
  function paintGrid() {
    var tb = $('grid'), now = new Date(), h0 = new Date(now); h0.setMinutes(now.getMinutes() < 30 ? 0 : 30, 0, 0);
    var html = '<caption class="sr-only">La parrilla de hoy por canal</caption><thead><tr><th>Hora</th>' + [1, 2, 3, 4].map(function (c) { return '<th>' + c + ' · ' + esc(CHS[c].name) + '</th>'; }).join('') + '</tr></thead><tbody>';
    for (var r = 0; r < 12; r++) {
      var d = new Date(h0.getTime() + r * 30 * 60000); html += '<tr><td class="h">' + hhmm(d) + '</td>';
      for (var c = 1; c <= 4; c++) {
        var p = programAt(c, new Date(d.getTime() + 60000)), isNow = r === 0, txt, cls = isNow ? 'now' : '';
        if (p.carta) { txt = 'Carta de ajuste'; cls += ' off'; }
        else if (p.locked) { txt = '◆◆ (a partir de las 22:00)'; cls += ' off'; }
        else { var cont = c >= 3 && p.start.getTime() < d.getTime() - 60000 && r > 0; txt = cont ? '<span aria-hidden="true">↓</span> sigue «' + esc(p.item.t) + '»' : '<a href="#f-' + p.item.id + '">' + esc(p.item.t) + '</a>'; }
        html += '<td class="' + cls + '">' + txt + '</td>';
      }
      html += '</tr>';
    }
    tb.innerHTML = html + '</tbody>';
    var m = new Date(now); m.setDate(now.getDate() - ((now.getDay() + 6) % 7)); $('mag-week').textContent = pad(m.getDate()) + '/' + pad(m.getMonth() + 1);
  }
  // Miniaturas: un fotograma real de la serie (data-still, sacado de sus GIFs) o, si no hay, su estampa.
  // Se pintan al acercarse y pasan por la paleta de la tele, como en pantalla.
  var thumbs = Array.prototype.slice.call(document.querySelectorAll('canvas[data-est]'));
  function paintThumb(cv) {
    var it = BY[cv.dataset.est]; if (!it) return; var c = cv.getContext('2d', { willReadFrequently: true }); cv.dataset.done = '1';
    function est() { drawEst(c, it, 12); quantize(c, 34); }
    if (!cv.dataset.still) return est();
    var im = new Image(); im.onload = function () { c.drawImage(im, 0, 0, W, H); quantize(c, 16); }; im.onerror = est; im.src = cv.dataset.still;
  }
  if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting && !e.target.dataset.done) paintThumb(e.target); }); }, { rootMargin: '300px 0px' }); thumbs.forEach(function (t) { io.observe(t); }); }
  else thumbs.forEach(paintThumb);

  function paintYo() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-yo]'), function (b) { var on = !!save.yo[b.dataset.yo]; b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-yo],[data-when]'); if (!b) return;
    sfx('click');
    if (b.dataset.yo) {
      var id = b.dataset.yo; if (save.yo[id]) delete save.yo[id]; else save.yo[id] = 1; persist(); paintYo();
      var n = Object.keys(save.yo).length;
      if (save.yo[id]) say(n === 1 ? '¡Tú también! Apuntado.' : n === 5 ? 'Cinco ya. Tú y yo merendábamos lo mismo.' : n === 10 ? 'Diez. Tenemos que hablar de cuál era mejor.' : T('Apuntado:') + ' ' + BY[id].t + '.');
      if (n >= 10) achieve('yo10', 'Generación merienda', 'Has marcado diez series o pelis que veías. Somos de la misma quinta.');
      if (n >= PROG.length) achieve('todas', 'Lo has visto todo', 'Marcaste toda la parrilla. Respect.');
      return;
    }
    var w = whenIs(b.dataset.when), it = BY[b.dataset.when];
    if (!w) { say('Esta semana no la echan. Tendrás que tenerla grabada.'); return; }
    if (w.now) { say(T('¡La están echando ahora mismo en el') + ' ' + w.ch + '! ' + T('Te pongo el canal.')); setCh(w.ch); $('tv').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' }); return; }
    var dd = w.at, td = new Date(), dayTxt = T(dd.toDateString() === td.toDateString() ? 'hoy' : (new Date(td.getTime() + 864e5).toDateString() === dd.toDateString() ? 'mañana' : 'el ' + ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'][dd.getDay()]));
    say('«' + it.t + '»: ' + dayTxt + ' ' + T('a las') + ' ' + hhmm(dd) + ' ' + T('en el') + ' ' + w.ch + ' (' + T(CHS[w.ch].name) + '). ' + T('Ponte una alarma. O grábala.'));
  });

  // ── Teclado ──
  document.addEventListener('keydown', function (e) {
    if (/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^[1-4]$/.test(e.key)) setCh(+e.key);
    else if (e.key === 'g' || e.key === 'G') golpe();
    else if (e.key === 'r' || e.key === 'R') rec();
  });

  // ── Escala entera de la pantalla ──
  function fit() {
    var set = document.querySelector('.set'), avail = set.clientWidth - 112 - 18 - 44 - 20 - 8;
    if (innerWidth <= 640) { body.classList.add('tv-fluid'); return; }
    body.classList.remove('tv-fluid');
    var k = Math.max(2, Math.min(5, Math.floor(avail / 160))); body.style.setProperty('--k', k);
  }
  addEventListener('resize', fit);

  // ── Sonido y flexo (como en las demás páginas) ──
  var sndBtn = $('snd');
  function paintSnd() { var on = window.FK && FK.sound && FK.sound.on(); sndBtn.textContent = on ? '🔊 Sí' : '🔈 No'; sndBtn.setAttribute('aria-pressed', on ? 'true' : 'false'); }
  if (window.FK && FK.sound) sndBtn.addEventListener('click', function () { FK.sound.set(!FK.sound.on()); paintSnd(); setTimeout(function () { sfx('click'); }, 60); }); else sndBtn.hidden = true;
  var lamp = $('lamp');
  function paintLamp() { var d = window.FK ? FK.time() === 'day' : true; lamp.textContent = d ? '☀' : '☾'; lamp.setAttribute('aria-label', d ? 'Es de día: apagar la luz' : 'Es de noche: encender la luz'); }
  if (window.FK) { lamp.addEventListener('click', function () { FK.toggleTime(); sfx('click'); }); FK.onTime(function () { paintLamp(); drawAnt(); }); }

  // ── Arranque ──
  fit(); paintSnd(); paintLamp(); paintHud(); paintShelf(); paintYo(); paintGrid(); drawAnt();
  chBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.ch === String(ch) ? 'true' : 'false'); });
  setInterval(paintGrid, 60000);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  render(); if (!reduced) requestAnimationFrame(loop);
  // Primera visita: Karlete te sienta delante de la tele
  if (!save.visited) { save.visited = 1; persist(); setTimeout(function () { say('Siéntate, que empieza. Lo que sale es lo que echan ahora mismo. Si no se ve bien, mueve la antena. Y si no, ya sabes: un golpe.'); }, 1200); }
  if (location.hash && location.hash.indexOf('#f-') === 0) { var f = document.querySelector(location.hash); if (f) f.classList.add('hl'); }
})();
