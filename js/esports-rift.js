/* Freakonia 2.0 · ESPORTS = «la partida» (esports.html)
   · Pantalla de carga 5 contra 5 (retratos pixel dibujados aquí) con barras de carga.
   · El Tribunal de reportes, jugable (los Teemos no se perdonan).
   · El chat: mis mensajes van llegando al bajar; mesa de casters animada.
   · La Grieta: cada temporada es una torre; al llegar a ella cae (anunciador, oro, minimapa).
     La 16 es el nexo: ¡VICTORIA!
   Cada visita es una partida nueva; los logros se guardan en localStorage 'fk_esports'. Sonido: FK.sound. */
(function () {
  'use strict';
  function T(t) { return window.FK && FK.t ? FK.t(t) : t; }
  document.documentElement.classList.add('js');
  var $ = function (id) { return document.getElementById(id); };
  var body = document.body, reduced = window.FK ? FK.reduced : false;
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function pad(n, l) { n = String(Math.max(0, Math.floor(n))); while (n.length < l) n = '0' + n; return n; }
  function css(name) { return getComputedStyle(body).getPropertyValue(name).trim(); }
  function hexRgb(h) { h = h.replace('#', ''); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }
  function all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  var IO = 'IntersectionObserver' in window;

  var save = {};
  try { save = JSON.parse(localStorage.getItem('fk_esports') || '{}'); } catch (e) {}
  save.ach = save.ach || [];
  function persist() { try { localStorage.setItem('fk_esports', JSON.stringify(save)); } catch (e) {} }

  // ── Sonido (sintetizado) ─────────────────────────────────────────────
  function ac() { var c = window.FK && FK.sound ? FK.sound.ctx() : null; return c && c.state === 'running' ? c : null; }
  function tone(type, f0, f1, vol, dur, at) {
    var c = ac(); if (!c) return; var t = c.currentTime + (at || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + .02);
  }
  var nbuf = null;
  function noise(dur, vol, freq, at) {
    var c = ac(); if (!c) return; var t = c.currentTime + (at || 0);
    if (!nbuf) { nbuf = c.createBuffer(1, c.sampleRate * .6, c.sampleRate); var d = nbuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = nbuf; f.type = 'lowpass'; f.frequency.value = freq || 4000;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f); f.connect(g); g.connect(c.destination); s.start(t); s.stop(t + dur + .02);
  }
  function notes(seq, type, vol, step) { seq.forEach(function (f, i) { if (f) tone(type || 'square', f, f, vol || .05, (step || .09) * .95, i * (step || .09)); }); }
  var SFX = {
    blip: function () { tone('square', 880, 880, .04, .05); },
    load: function () { tone('square', 1320, 1320, .025, .04); },
    gold: function () { tone('square', 1568, 1568, .04, .06); tone('square', 2093, 2093, .04, .12, .06); },
    boom: function () { noise(.6, .2, 900); tone('square', 160, 40, .08, .5); noise(.3, .06, 3000, .15); },
    blood: function () { notes([220, 0, 220, 330], 'sawtooth', .04, .1); },
    welcome: function () { notes([392, 523, 659, 784], 'triangle', .07, .14); },
    gavel: function () { noise(.06, .2, 1500); tone('square', 180, 90, .08, .12); },
    pardon: function () { notes([659, 880], 'square', .04, .08); },
    msg: function () { tone('sine', 1760, 1760, .02, .04); },
    victory: function () { notes([523, 523, 523, 659, 0, 587, 659, 0, 784, 1047], 'square', .05, .12); },
    trophy: function () { notes([784, 988, 1175, 1568], 'square', .04, .06); }
  };
  function sfx(n) { try { SFX[n](); } catch (e) {} }

  // ── Karlete, logros, oro ─────────────────────────────────────────────
  var sayEl = $('say'), sayT;
  function say(t) { $('say-text').textContent = t; sayEl.hidden = false; clearTimeout(sayT); sayT = setTimeout(function () { sayEl.hidden = true; }, 4000 + t.length * 35); }
  sayEl.addEventListener('click', function () { sayEl.hidden = true; });
  var toast = $('toast'), toastT;
  function achieve(k, title, text) {
    if (save.ach.indexOf(k) >= 0) return; save.ach.push(k); persist();
    toast.innerHTML = ''; toast.appendChild(el('b', null, '🏆 Logro: ' + title)); toast.appendChild(document.createTextNode(text));
    toast.hidden = false; sfx('trophy'); clearTimeout(toastT); toastT = setTimeout(function () { toast.hidden = true; }, 4500);
  }
  var gold = 500, goldEl = $('gold');
  function addGold(n, x, y) {
    gold += n; goldEl.textContent = gold; goldEl.classList.remove('roll'); void goldEl.offsetWidth; goldEl.classList.add('roll');
    if (x != null) { var p = el('span', 'pt', '+' + n + ' 🪙'); p.style.left = Math.round(x) + 'px'; p.style.top = Math.round(y) + 'px'; $('pts').appendChild(p); setTimeout(function () { p.remove(); }, 1000); }
  }
  var ann = $('announcer'), annT;
  function announce(t, sub, team) {
    ann.className = 'announcer'; ann.innerHTML = ''; ann.appendChild(document.createTextNode(t));
    if (sub) ann.appendChild(el('small', null, sub));
    void ann.offsetWidth; ann.className = 'announcer show' + (team ? ' ' + team : '');
    clearTimeout(annT); annT = setTimeout(function () { ann.className = 'announcer'; }, 1900);
  }

  // ── Fotos pixeladas (img.px → canvas con tramado) ────────────────────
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

  // ── Sprites (arte: colores fijos, como el del cuarto) ────────────────
  var COL = { k: '#2b211c', s: '#e0b48a', h: '#5a3a22', r: '#c8412f', b: '#3c5a8f', g: '#5a8f5e', y: '#f2c14e', w: '#fff8e6', p: '#4a4a6e', c: '#6fc3c9', o: '#d98c3a', l: '#8f8a80', d: '#5a5550', m: '#a8a090' };
  var SPR = {
    karlete: ['..hhhhhh..', '.hhhhhhhh.', 'bhsssssshb', 'bsskssksb.', '.ssssssss.', '.sssrrsss.', '..ssssss..', '...bbbb...', '.bbbbbbbb.', 'bbbbbbbbbb'],
    jungle: ['...gg.....', '..gggg.gg.', '.gggggggg.', 'gggygggygg', 'gggggggggg', '.gggggggg.', '..gggggg..', '...h..h...', '...h..h...', '..........'],
    seta: ['...rrrr...', '.rrwrrrrr.', 'rrrrrrwrrr', 'rwrrrrrrrr', 'rrrrrwrrrr', '...wwww...', '...wkwk...', '...wwww...', '...wwww...', '..wwwwww..'],
    ping: ['........rr', '........rr', '......pprr', '......pppp', '....pppppp', '....pppppp', '..yypppppp', '..yypppppp', 'yyyypppppp', 'yyyypppppp'],
    kinder: ['.k......k.', '.kk....kk.', '.kkkkkkkk.', 'kkwkkkkwkk', 'kkkkkkkkkk', '.kkkkkkkk.', '..kkllkk..', '...kkkk...', '..rrrrrr..', '....yy....'],
    tilt: ['..yyyyyy..', '.yyyyyyyy.', 'yykykyykyy', 'yyykyyykyy', 'yykykyykyy', 'yyyyyyyyyy', 'yyykkyyyyy', 'yykyykkkyy', '.yyyyyyyy.', '..yyyyyy..'],
    rage: ['....r.....', '...rr..r..', '...rro.rr.', '..rroorrr.', '.rrooyorr.', '.rooywyor.', 'rroywwyorr', 'rroywwyorr', '.rrooyorr.', '..rrrrrr..'],
    toxic: ['....ww....', '....gg....', '...gggg...', '..gggggg..', '.ggwggwgg.', '.gggwwggg.', '.ggwgwgwg.', '.gggggggg.', '..gggggg..', '..........'],
    gavel: ['.oooo.....', '.oooo.....', '.oooom....', '.oooo.m...', '.......m..', '........m.', '.........m', '.mmmmmm...', 'mmmmmmmm..', '..........'],
    hands: ['...s.s....', '..ss.ss.s.', '..ss.ss.ss', 's.ss.ss.ss', 'ssssssssss', 'ssssssssss', '.sssssssss', '..ssssssss', '...sssss..', '...sssss..']
  };
  function drawSpr(ctx, rows, ox, oy) {
    for (var j = 0; j < rows.length; j++) for (var i = 0; i < rows[j].length; i++) { var ch = rows[j][i]; if (ch === '.' || !COL[ch]) continue; ctx.fillStyle = COL[ch]; ctx.fillRect(ox + i, oy + j, 1, 1); }
  }

  // ════════════════════════════════════════════════════════════════════
  //  PANTALLA DE CARGA
  // ════════════════════════════════════════════════════════════════════
  var players = all('.pl'), loadDone = false;
  var PL_LINES = {
    karlete: ['Ese soy yo. Mid. Porque en mid no hay que poner wards. (Sí hay.)', 'Aliento de vagabundo III. No lo busques en la web de rangos: es un rango del alma.'],
    jungle: ['El jungla. No ha gankeado en 20 minutos y aun así tiene la culpa. Así funciona.', 'Jungla diff. Siempre. Aunque ganemos.'],
    seta: ['Un Teemo en mi equipo. Ya está reportado. Por si acaso.', 'Las setas del río no son decoración. Lo aprendí 40 veces.'],
    ping: ['Viene del Dota contra LATAM. 300 ms. Clica hoy, se mueve mañana.', 'Su flash llega con retraso. Su disculpa también.'],
    kinder: ['Kinder de support. No pone wards: los mea. Visión de mapa: olfativa.', 'Guau. (Traducción: «ping de peligro en bot».)'],
    tilt: ['El tilt. 99 %. Juega mejor que yo, eso sí.', 'Si pierdes la primera, el tilt gana la segunda.'],
    rage: ['La rage: 1200 %. Se sale de la barra. Literalmente: mírala arriba.', 'Mecha corta, teclado largo.'],
    toxic: ['La toxicidad. Me conoce de 2011. Demasiado bien.', 'Pozo de bilis. Su palabra favorita empieza por «re» y acaba en «port».'],
    gavel: ['El Tribunal. 20 casos al día. Más abajo puedes ejercer de juez.', 'Voté negativo a todos los Teemos. No me arrepiento.'],
    hands: ['Mis manos. Nivel 0 %. Ni el último golpe a un súbdito.', 'Cuando vienen a por mí, se van de vacaciones.']
  };
  var plCount = {};
  players.forEach(function (b) {
    var cv = b.querySelector('.pl-ico'), x = cv.getContext('2d'); x.fillStyle = '#14121a'; x.fillRect(0, 0, 10, 10); drawSpr(x, SPR[b.dataset.p] || SPR.karlete, 0, 0);
    b.addEventListener('click', function () {
      var k = b.dataset.p, L = PL_LINES[k] || ['…'], n = plCount[k] = (plCount[k] || 0) + 1;
      say(L[(n - 1) % L.length]); sfx('blip'); b.classList.remove('picked'); void b.offsetWidth; b.classList.add('picked');
      if (Object.keys(plCount).length === players.length) achieve('scout', 'Has mirado a todos', 'Conoces a mi equipo y a mis demonios. No sé cuál es peor.');
    });
  });
  var TIPS = ['Los arbustos no te protegen del tilt.', 'Poner un ward cuesta poco. No ponerlo cuesta la partida. Lo sé por experiencia.', 'Si el jungla no viene, no es culpa del jungla. (Sí lo es.)', 'Silenciar el chat de todos mejora tu Elo un 0 %. Pero tu salud, un 100 %.', 'Este juego es un pozo de bilis. Bienvenido.'];
  var tipI = 0;
  function nextTip() { var t = $('ld-tip'); t.innerHTML = '<b>Consejo:</b> '; t.appendChild(document.createTextNode(TIPS[tipI++ % TIPS.length])); }
  var tipT = setInterval(nextTip, 6000);
  function finishLoad() {
    loadDone = true; $('ld-go').hidden = false;
    var r = document.querySelector('.loading').getBoundingClientRect();
    if (r.bottom > 0 && r.top < innerHeight) { announce('¡Bienvenido a la partida!', 'Modo espectador activado', 'blue'); sfx('welcome'); }
  }
  if (reduced) { players.forEach(function (b) { b.querySelector('.pl-load i').style.width = '100%'; b.classList.add('ready'); }); finishLoad(); }
  else {
    var prog = players.map(function () { return 0; });
    var lt = setInterval(function () {
      var done = 0;
      players.forEach(function (b, i) {
        if (prog[i] < 100) { prog[i] = Math.min(100, prog[i] + (Math.random() < .3 ? 0 : Math.ceil(Math.random() * (b.dataset.p === 'ping' ? 3 : 12)))); b.querySelector('.pl-load i').style.width = prog[i] + '%'; if (prog[i] === 100) { b.classList.add('ready'); sfx('load'); } }
        if (prog[i] === 100) done++;
      });
      if (done === players.length) { clearInterval(lt); finishLoad(); }
    }, 140);
  }

  // ════════════════════════════════════════════════════════════════════
  //  EL TRIBUNAL
  // ════════════════════════════════════════════════════════════════════
  var CASES = [
    { name: 'Teemo', why: 'Motivo: existir', teemo: 1, log: [['all', 'Teemo', 'jajaja seta'], ['', 'Karlete', 'uninstall please'], ['sys', '', 'Karlete ha muerto (seta).']] },
    { name: 'Yasuo 0/10', why: 'Alimentar intencionadamente', log: [['', 'Yasuo', 'jungler diff'], ['', 'Jungla', 'you are 0/10'], ['', 'Yasuo', 'end fast this nightmare please']] },
    { name: 'El jungla', why: 'No gankear en 20 minutos', log: [['', 'Top', 'can you gank someday?'], ['', 'Mid', 'jungler diff'], ['', 'Jungla', 'top diff']] },
    { name: 'Teemo', why: 'Setas en el arbusto del río', teemo: 1, log: [['', 'ADC', 'who put this here?'], ['all', 'Teemo', 'me :)'], ['', 'ADC', 'uninstall please']] },
    { name: 'Uno de LATAM', why: 'Ping de 300 ms', log: [['', 'ADC', 'sorry lag'], ['', 'ADC', 'sorry lag'], ['', 'ADC', 'sorry l']] },
    { name: 'Karlete', why: 'Lenguaje ofensivo', me: 1, log: [['all', 'Karlete', 'stop top autism'], ['all', 'Karlete', '[censurado por el Tribunal]'], ['all', 'Karlete', 'gg wp (esto sí lo dije)']] },
    { name: 'Support', why: 'No pone wards', log: [['', 'Mid', 'ward river pls'], ['', 'Support', 'what is a ward'], ['sys', '', 'El enemigo ha matado al dragón.']] },
    { name: 'Teemo', why: 'Ser Teemo', teemo: 1, log: [['all', 'Teemo', 'captain Teemo on duty'], ['', 'Karlete', 'end fast this nightmare please'], ['sys', '', 'El Tribunal ya sabe lo que va a votar.']] }
  ];
  var caseI = 0, punished = 0, pardoned = 0, teemoTried = 0, caseBox = $('case'), bP = $('pardon'), bX = $('punish'), voting = false;
  function renderCase() {
    caseBox.innerHTML = ''; caseBox.classList.remove('in'); void caseBox.offsetWidth; caseBox.classList.add('in');
    if (caseI >= CASES.length) {
      var end = el('div', 'trib-end');
      end.appendChild(el('p', 'c-k', 'Sesión del Tribunal cerrada'));
      end.appendChild(el('p', 'c-name', punished + ' castigos · ' + pardoned + ' perdones'));
      end.appendChild(el('p', null, 'Los otros ' + (20 - CASES.length) + ' casos de hoy eran Teemos. Ya los he castigado yo, para que no te canses.'));
      end.appendChild(el('p', null, pardoned === 0 ? 'Mano dura. El Tribunal de 2011 estaría orgulloso de ti.' : 'Has perdonado a alguien. Eres mejor persona que yo. No es difícil.'));
      caseBox.appendChild(end); bP.disabled = bX.disabled = true; $('trib-n').textContent = 'Casos de hoy: 20 de 20';
      achieve('tribunal', 'Juez del Tribunal', 'Has dictado sentencia en todos los casos. Ningún Teemo salió indemne.');
      return;
    }
    var c = CASES[caseI];
    $('trib-n').textContent = 'Caso ' + (caseI + 1) + ' de 20';
    caseBox.appendChild(el('p', 'c-k', 'Caso nº ' + (1001 + caseI) + ' · Acusado'));
    caseBox.appendChild(el('p', 'c-name', T(c.name)));
    caseBox.appendChild(el('p', 'c-why', T(c.why)));
    var ul = el('ul', 'c-log');
    c.log.forEach(function (l) { var li = el('li', l[0]); if (l[1]) { li.appendChild(el('b', null, '[' + T(l[0] === 'all' ? 'Todos' : 'Equipo') + '] ' + T(l[1]) + ': ')); } li.appendChild(document.createTextNode(T(l[2]))); ul.appendChild(li); });
    caseBox.appendChild(ul);
    bP.disabled = bX.disabled = false; voting = false;
  }
  function vote(pun) {
    if (voting || caseI >= CASES.length) return; voting = true; bP.disabled = bX.disabled = true;
    var c = CASES[caseI], line = null;
    if (!pun && c.teemo) { pun = true; teemoTried++; line = teemoTried > 1 ? 'Insisto: en este Tribunal los Teemos no se perdonan. Las normas las escribí yo.' : 'Voto anulado. Los Teemos no se perdonan. Lo pone en las normas (las escribí yo).'; }
    else if (c.me) line = pun ? '¿Me castigas a mí? Respeto. Baneado 14 días, como en 2011.' : 'Corrupción en el Tribunal. Me gusta. Te debo una.';
    if (pun) punished++; else pardoned++;
    $('kda').textContent = punished + '/' + pardoned;
    var st = el('p', 'stamp ' + (pun ? 'punish' : 'pardon'), pun ? 'Castigado' : 'Perdonado'); caseBox.appendChild(st);
    sfx(pun ? 'gavel' : 'pardon');
    var r = caseBox.getBoundingClientRect(); addGold(50, r.right - 120, r.top + 20);
    if (line) say(line);
    caseI++; setTimeout(renderCase, reduced ? 300 : 1100);
  }
  bP.addEventListener('click', function () { vote(false); });
  bX.addEventListener('click', function () { vote(true); });
  renderCase();
  document.addEventListener('fk:i18n', function () { if (!voting) renderCase(); });

  // ════════════════════════════════════════════════════════════════════
  //  EL CHAT y la mesa de casters
  // ════════════════════════════════════════════════════════════════════
  var msgs = all('#chat .msg');
  if (IO && !reduced) {
    var queue = [], qT = null;
    var mio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { mio.unobserve(e.target); queue.push(e.target); } });
      if (!qT) qT = setInterval(function () { var m = queue.shift(); if (!m) { clearInterval(qT); qT = null; return; } m.classList.add('in'); if (m.classList.contains('me')) sfx('msg'); }, 180);
    }, { rootMargin: '0px 0px -10% 0px' });
    msgs.forEach(function (m) { mio.observe(m); });
  } else msgs.forEach(function (m) { m.classList.add('in'); });

  var cc = $('caster'), cx = cc.getContext('2d'), castRaf = 0, castT = 0, castOn = false;
  function drawCaster() {
    castT++;
    cx.fillStyle = '#151d4f'; cx.fillRect(0, 0, 64, 36);
    cx.fillStyle = '#24317a'; for (var i = 0; i < 64; i += 8) cx.fillRect(i, 0, 4, 18);   // fondo del plató
    cx.fillStyle = '#f2c14e'; cx.fillRect(24, 3, 16, 6); cx.fillStyle = '#14121a'; cx.fillRect(26, 5, 12, 2);    // marcador
    [12, 32, 52].forEach(function (x, k) {
      var talk = Math.floor(castT / 6 + k * 3) % 7 < 3 && Math.floor(castT / 40) % 3 === k;
      cx.fillStyle = ['#3c5a8f', '#c8412f', '#3e6b50'][k]; cx.fillRect(x - 5, 21, 10, 8);      // cuerpo
      cx.fillStyle = '#e0b48a'; cx.fillRect(x - 3, 13, 6, 7);                                   // cara
      cx.fillStyle = ['#5a3a22', '#2b211c', '#c9a13c'][k]; cx.fillRect(x - 3, 12, 6, 2);       // pelo
      cx.fillStyle = '#2b211c'; cx.fillRect(x - 4, 14, 1, 3); cx.fillRect(x + 3, 14, 1, 3); cx.fillRect(x - 4, 13, 8, 1);   // cascos
      cx.fillStyle = '#2b211c'; cx.fillRect(x - 2, 15, 1, 1); cx.fillRect(x + 1, 15, 1, 1);     // ojos
      cx.fillRect(x - 1, 18, 2, talk ? 2 : 1);                                                   // boca
      if (talk && castT % 30 < 20) { cx.fillStyle = '#fff8e6'; cx.fillRect(x - 2, 6 + (k % 2) * 2, 5, 3); cx.fillStyle = '#14121a'; cx.fillRect(x - 1, 7 + (k % 2) * 2, 3, 1); }
    });
    cx.fillStyle = '#6b4528'; cx.fillRect(0, 27, 64, 9); cx.fillStyle = '#8a5a3b'; cx.fillRect(0, 27, 64, 2);   // mesa
    cx.fillStyle = '#c8412f'; cx.fillRect(2, 30, 10, 3); cx.fillStyle = '#fff8e6'; cx.fillRect(3, 31, 2, 1);      // pegatina LIVE
    if (castOn && !reduced && !document.hidden) castRaf = setTimeout(drawCaster, 100); else castRaf = 0;
  }
  drawCaster();
  if (IO) new IntersectionObserver(function (es) { castOn = es[0].isIntersecting; if (castOn && !castRaf) drawCaster(); }).observe(cc);

  // ════════════════════════════════════════════════════════════════════
  //  LA GRIETA: torres, anunciador, minimapa
  // ════════════════════════════════════════════════════════════════════
  var TOWER = ['......rr......', '.....rwrr.....', '.....rrrr.....', '......rr......', '...l......l...', '..llll..llll..', '..llllllllll..', '...lldddddl...', '...llllllll...', '....lldlll....', '....llllll....', '....ldllld....', '....llllll....', '....lldlll....', '....llllll....', '...llllllll...', '...lldlldll...', '..llllllllll..', '..lldllllld...', '.llllllllllll.', '.lldlllldllll.', 'llllllllllllll'];
  var RUBBLE = ['', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '..............', '.....r........', '...l..l.d.....', '..lld.lll.r...', '.lllldlllll...', 'llldllllldlll.'];
  var seasons = all('.season'), down = {}, downN = 0, towersEl = $('towers');
  function drawTower(s, state, f) {
    var c = s.querySelector('.tower'), x = c.getContext('2d'); x.clearRect(0, 0, 14, 22);
    if (state === 'up') drawSpr(x, TOWER, 0, 0);
    else if (state === 'shake') { drawSpr(x, TOWER, f % 2 ? 1 : -1, f); x.fillStyle = COL.y; for (var k = 0; k < 6; k++) x.fillRect(Math.random() * 14 | 0, Math.random() * 22 | 0, 1, 1); }
    else drawSpr(x, RUBBLE, 0, 0);
  }
  seasons.forEach(function (s) { drawTower(s, 'up'); });
  var ANN = { 1: '¡Primera sangre!', 3: '¡Torre exterior caída!', 5: '¡Doble asesinato!', 7: '¡Torre interior caída!', 9: '¡Racha asesina!', 11: '¡Dragón conseguido!', 13: '¡Inhibidor destruido!', 15: '¡Imparable!', 16: '¡Nexo destruido!' };
  var eraLinks = all('.era-nav a'), mmLinks = all('.mm-list a');
  function destroy(s) {
    var n = +s.dataset.s; if (down[n]) return; down[n] = 1; downN++;
    towersEl.textContent = downN + '/' + seasons.length;
    var f = 0;
    if (reduced) { drawTower(s, 'down'); }
    else { var id = setInterval(function () { if (f < 6) drawTower(s, 'shake', f++); else { clearInterval(id); drawTower(s, 'down'); } }, 80); }
    s.classList.add('down'); eraLinks[n - 1].classList.add('down'); mmLinks[n - 1].classList.add('down');
    var win = s.querySelector('.pl-win').textContent.replace('🥇', '').trim();
    announce(ANN[n] || '¡Torre destruida!', 'S' + n + ' · ' + win, n === 1 ? 'red' : null);
    sfx(n === 1 ? 'blood' : 'boom'); if (n === 1) setTimeout(function () { sfx('boom'); }, 350);
    var r = s.querySelector('.tower').getBoundingClientRect(); addGold(300, r.left - 10, r.top);
    if (n === 1) achieve('blood', 'Primera sangre', 'Has derribado la primera torre: Fnatic, 2011.');
    if (n === seasons.length) setTimeout(victory, reduced ? 0 : 1300);
    mmDraw();
  }
  function victory() {
    var v = $('legado'); v.classList.add('won'); sfx('victory');
    announce('¡Victoria!', 'En ' + $('clock').textContent + ' de partida', 'blue');
    achieve('nexus', '¡Victoria!', 'Has empujado la línea central de S1 a S16. Ahora sí: GG WP.');
    setTimeout(function () { say('GG WP. Dieciséis temporadas y ni un ward puesto. Sigo siendo Aliento de vagabundo III, pero con estilo.'); }, 1600);
  }
  // Al bajar, cae toda torre que ya ha pasado la mitad de la pantalla, en orden y de una en una
  // (si saltas a la S9 desde el minimapa, las de antes caen en cadena: has empujado la línea).
  var current = 1, tq = [], qBusy = false, paused = false;
  function pump() {
    if (qBusy) return; var s = tq.shift(); if (!s) return;
    qBusy = true; destroy(s); setTimeout(function () { qBusy = false; pump(); }, reduced ? 0 : (tq.length > 3 ? 260 : 700));
  }
  function towersCheck() {
    if (paused) { if ($('rift').getBoundingClientRect().top > innerHeight * .6) paused = false; else return; }
    var mid = innerHeight * .55, cur = 0;
    seasons.forEach(function (s, i) {
      if (s.getBoundingClientRect().top < mid) { cur = i + 1; if (!down[i + 1] && tq.indexOf(s) < 0 && !s.dataset.q) { s.dataset.q = 1; tq.push(s); } }
    });
    if (cur && cur !== current) { current = cur; mmLinks.forEach(function (a, i) { a.classList.toggle('here', i === current - 1); }); if (mm.classList.contains('on') && !mmRaf) mmRaf = requestAnimationFrame(mmLoop); }
    pump();
  }
  $('again').addEventListener('click', function (e) {
    e.preventDefault(); down = {}; downN = 0; towersEl.textContent = '0/' + seasons.length; gold = 500; goldEl.textContent = gold;
    tq = []; paused = true; seasons.forEach(function (s) { s.classList.remove('down'); delete s.dataset.q; drawTower(s, 'up'); });
    eraLinks.concat(mmLinks).forEach(function (a) { a.classList.remove('down'); });
    $('legado').classList.remove('won'); sfx('welcome');
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    say('Otra partida. «Solo una más.» Eso dije en 2011.'); mmDraw();
  });

  // Minimapa: bases en las esquinas, río en diagonal y una torre por temporada en la línea central
  var mm = $('minimap'), mc = $('mm-c'), mx = mc.getContext('2d'), mk = { x: 0, y: 0 }, mmRaf = 0;
  function towerPos(n) { var t = .14 + (n - 1) / (seasons.length - 1) * .72; return { x: Math.round(8 + t * 48), y: Math.round(56 - t * 48) }; }
  function mmDraw() {
    if (!mm.classList.contains('on')) return;
    var G = css('--rift-grass'), GL = css('--rift-grass-lo'), L = css('--rift-lane'), R = css('--rift-river'), B = css('--team-blue'), RD = css('--team-red'), ST = css('--rift-stone-lo');
    mx.fillStyle = G; mx.fillRect(0, 0, 64, 64);
    mx.fillStyle = GL; for (var y = 0; y < 64; y += 4) for (var x = (y / 4) % 2 * 2; x < 64; x += 4) mx.fillRect(x, y, 1, 1);
    mx.fillStyle = R; for (var d = 0; d < 64; d++) mx.fillRect(d - 2, d - 2, 5, 3);
    mx.fillStyle = L;
    mx.fillRect(5, 6, 4, 52); mx.fillRect(5, 5, 53, 4);            // línea de arriba
    mx.fillRect(6, 55, 53, 4); mx.fillRect(55, 6, 4, 53);          // línea de abajo
    for (var t = 0; t < 46; t++) mx.fillRect(9 + t, 53 - t, 3, 3);   // línea central
    mx.fillStyle = B; mx.fillRect(1, 51, 12, 12); mx.fillStyle = RD; mx.fillRect(51, 1, 12, 12);
    for (var n = 1; n <= seasons.length; n++) { var p = towerPos(n); mx.fillStyle = '#14121a'; mx.fillRect(p.x - 2, p.y - 2, 4, 4); mx.fillStyle = down[n] ? ST : RD; mx.fillRect(p.x - 1, p.y - 1, 2, 2); }
    mx.fillStyle = '#14121a'; mx.fillRect(Math.round(mk.x) - 3, Math.round(mk.y) - 3, 6, 6); mx.fillStyle = B; mx.fillRect(Math.round(mk.x) - 2, Math.round(mk.y) - 2, 4, 4);
  }
  function mmLoop() {
    mmRaf = 0; var p = towerPos(current), dx = p.x + 3 - mk.x, dy = p.y + 3 - mk.y;
    mk.x += reduced ? dx : dx * .15; mk.y += reduced ? dy : dy * .15; mmDraw();
    if (Math.abs(dx) + Math.abs(dy) > .4) mmRaf = requestAnimationFrame(mmLoop);
  }
  mk.x = 8; mk.y = 56;
  function mmCheck() {
    var rift = $('rift').getBoundingClientRect(), gutter = (innerWidth - document.querySelector('main').getBoundingClientRect().width) / 2;
    var on = gutter >= 236 && innerHeight >= 520 && rift.top < innerHeight * .5 && rift.bottom > innerHeight * .5;
    if (on !== mm.classList.contains('on')) { mm.classList.toggle('on', on); mm.style.right = Math.max(12, Math.round((gutter - 216) / 2)) + 'px'; }
    if (on && !mmRaf) mmRaf = requestAnimationFrame(mmLoop);
  }
  mc.addEventListener('click', function (e) {
    var r = mc.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 64, y = (e.clientY - r.top) / r.height * 64, best = 1, bd = 1e9;
    for (var n = 1; n <= seasons.length; n++) { var p = towerPos(n), d = (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y); if (d < bd) { bd = d; best = n; } }
    sfx('blip'); $('s' + best).scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
  });
  mmLinks.concat(eraLinks).forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); sfx('blip'); $(a.getAttribute('href').slice(1)).scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' }); }); });

  // ── Reloj de la partida (va con lo que bajas: el nexo cae hacia el 45:00) ──
  var clockEl = $('clock'), tick = false;
  function onScroll() {
    tick = false;
    var max = document.documentElement.scrollHeight - innerHeight, p = max > 0 ? Math.min(1, scrollY / max) : 0, s = Math.round(p * 45 * 60);
    clockEl.textContent = pad(s / 60, 2) + ':' + pad(s % 60, 2);
    mmCheck(); towersCheck();
  }
  addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll); onScroll();
  if (window.FK) FK.onTime(mmDraw);

  // ── Konami: todas las runas ──────────────────────────────────────────
  var KON = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'], kp = 0;
  document.addEventListener('keydown', function (e) {
    var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    kp = k === KON[kp] ? kp + 1 : (k === KON[0] ? 1 : 0);
    if (kp === KON.length) { kp = 0; addGold(6300, innerWidth / 2, 90); sfx('gold'); achieve('konami', 'Todas las runas', 'Has desbloqueado todas las runas de 2011. Sin gastar ni un punto de influencia.'); say('↑↑↓↓←→←→BA. Tienes todas las runas. Ahora solo te faltan manos. Como a mí.'); }
  });

  // ── Pestaña oculta, sonido y flexo ───────────────────────────────────
  var TITLE = document.title;
  document.addEventListener('visibilitychange', function () { document.title = document.hidden ? '⚠ ¡Te están haciendo dive! — Freakonia' : TITLE; if (!document.hidden && castOn && !castRaf) drawCaster(); });
  var sndBtn = $('snd');
  function paintSnd() { var on = window.FK && FK.sound && FK.sound.on(); sndBtn.textContent = on ? '🔊 Sí' : '🔈 No'; sndBtn.setAttribute('aria-pressed', on ? 'true' : 'false'); }
  if (window.FK && FK.sound) sndBtn.addEventListener('click', function () { FK.sound.set(!FK.sound.on()); paintSnd(); setTimeout(function () { sfx('gold'); }, 60); });
  else sndBtn.hidden = true;
  paintSnd();
  var lamp = $('lamp');
  function paintLamp() { var d = window.FK ? FK.time() === 'day' : true; lamp.textContent = d ? '☀' : '☾'; lamp.setAttribute('aria-label', d ? 'Es de día: apagar la luz' : 'Es de noche: encender la luz'); }
  if (window.FK) { lamp.addEventListener('click', function () { FK.toggleTime(); sfx('blip'); }); FK.onTime(paintLamp); }
  paintLamp();
})();
