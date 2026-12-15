/* Freakonia 2.0 · Java = «el tocho» (java.html)
   La Biblia de Java (JavaDev Bible) como un libraco de programación de los 90:
   · Portada con taza de café (un sorbo = un café; demasiados, y tiemblas) y la tapa que se abre.
   · Índice de los temas reales (js/javabible-data.js, generado con _gen_javabible.js): buscador, filtros,
     nota al margen y esquina doblada en los que ya has abierto. «Abrir por cualquier página».
   · Los diez mandamientos (cada uno lleva a su tema) y el confesionario.
   · La entrevista: preguntas junior/senior de verdad (js/javabible-qa.js, se carga al usarla).
   · El CD-ROM (el servidor MCP), la fe de erratas (verify.sh) y Génesis con «la Vulgata».
   Guardado en localStorage 'fk_java' (cafés, temas abiertos, logros). Sonido: FK.sound, apagado por defecto. */
(function () {
  'use strict';
  function T(t) { return t && window.FK && FK.t ? FK.t(t) : t; }
  document.documentElement.classList.add('js');
  var $ = function (id) { return document.getElementById(id); };
  var reduced = window.FK ? FK.reduced : false;
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function norm(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  var ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV'];

  var D = window.JDB || { base: 'https://karlete.github.io/javadevbible/javabible/', cats: [], topics: [], n: 106, reviewed: 25, es: 14 };
  var BASE = D.base;
  function urlOf(t) { return BASE + (t.es ? 'es/' : '') + t.u; }
  var byU = {}; D.topics.forEach(function (t, i) { t.i = i; byU[t.u] = t; });

  var save = {};
  try { save = JSON.parse(localStorage.getItem('fk_java') || '{}'); } catch (e) {}
  save.ach = save.ach || []; save.cof = save.cof || 0; save.read = save.read || []; save.seen = save.seen || [];
  function persist() { try { localStorage.setItem('fk_java', JSON.stringify(save)); } catch (e) {} }

  // ── Paleta (de los tokens: los canvas también usan solo var(--…)) ──────
  var P = {};
  function palette() {
    var cs = getComputedStyle(document.body);
    ['jb-cover', 'jb-cover-hi', 'jb-cover-lo', 'jb-cover-ink', 'jb-orange', 'jb-orange-lo', 'jb-page', 'jb-page-lo', 'jb-page-edge', 'jb-coffee', 'jb-coffee-lo',
      'jb-marker', 'jb-red', 'jb-k-num', 'jb-k-str', 'jb-k-com', 'jb-desk', 'jb-desk-lo', 'clip-ink', 'hifi-silver', 'hifi-silver-lo', 'screen', 'ttx-y']
      .forEach(function (k) { P[k.replace(/-/g, '_')] = cs.getPropertyValue('--' + k).trim() || '#888'; });
  }
  palette(); if (window.FK) FK.onTime(function () { palette(); });

  // ── Sonido ────────────────────────────────────────────────────────────
  var GAIN = 1.6;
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
    page: function () { noise(.18, .09, 2400, 0, 'bandpass'); noise(.1, .05, 5000, .08, 'highpass'); },
    slurp: function () { noise(.35, .06, 700, 0, 'bandpass'); tone('sine', 300, 180, .04, .3); },
    coin: function () { tone('square', 988, 988, .04, .07); tone('square', 1319, 1319, .04, .25, .07); },
    thud: function () { tone('sine', 120, 50, .2, .18); noise(.08, .12, 900); },
    key: function () { noise(.02, .05, 3000, 0, 'bandpass'); },
    ok: function () { notes([659, 988], 'square', .04, .08); },
    ko: function () { notes([330, 247], 'square', .04, .12); },
    win: function () { notes([523, 659, 784, 1047, 0, 784, 1047], 'square', .05, .09); },
    cd: function () { for (var i = 0; i < 6; i++) tone('triangle', 200 + i * 60, 200 + i * 60, .02, .08, i * .09); noise(1, .02, 6000, 0, 'highpass'); },
    trophy: function () { notes([784, 988, 1175, 1568], 'square', .04, .06); }
  };
  function sfx(n) { try { SFX[n](); } catch (e) {} }

  // ── Karlete, logros, cafés y rango ───────────────────────────────────
  var sayEl = $('say'), sayT;
  function say(t) { t = T(t); $('say-text').textContent = t; sayEl.hidden = false; clearTimeout(sayT); sayT = setTimeout(function () { sayEl.hidden = true; }, 4000 + t.length * 35); }
  sayEl.addEventListener('click', function () { sayEl.hidden = true; });
  var toast = $('toast'), toastT;
  function achieve(k, title, text) {
    if (save.ach.indexOf(k) >= 0) return; save.ach.push(k); persist();
    toast.innerHTML = ''; toast.appendChild(el('b', null, '🏆 Logro: ' + title)); toast.appendChild(document.createTextNode(text));
    toast.hidden = false; sfx('trophy'); clearTimeout(toastT); toastT = setTimeout(function () { toast.hidden = true; }, 4500);
    cafes(10);
  }
  var RANKS = [[0, 'Becario'], [10, 'Junior'], [30, 'Mid'], [60, 'Senior'], [100, 'Tech lead'], [160, 'Arquitecto'], [250, 'Gosling']];
  function rank(n) { var r = RANKS[0][1]; RANKS.forEach(function (x) { if (n >= x[0]) r = x[1]; }); return r; }
  function cafes(n, at) {
    var before = rank(save.cof); save.cof += n; persist(); paintHud();
    var hv = $('h-cof'); hv.classList.remove('roll'); void hv.offsetWidth; hv.classList.add('roll');
    if (at && !reduced) { var r = at.getBoundingClientRect(), p = el('span', 'pt', '+' + n + ' ☕'); p.style.left = (r.left + r.width / 2 - 16) + 'px'; p.style.top = (r.top - 8) + 'px'; $('pts').appendChild(p); setTimeout(function () { p.remove(); }, 1000); }
    var now = rank(save.cof);
    if (now !== before) { say(T('¡Ascenso! Ahora eres') + ' ' + T(now) + '. ' + T(now === 'Gosling' ? 'Más arriba no se puede. Bueno, sí: escribir tu propio lenguaje.' : 'Mismo sueldo, eso sí.')); if (now === 'Senior') achieve('senior', 'Senior', 'Has llegado a senior a base de cafés. Como en la vida real.'); }
  }
  function once(k, n, at) { if (save.seen.indexOf(k) >= 0) return false; save.seen.push(k); cafes(n, at); return true; }
  function paintHud() {
    $('h-cof').textContent = save.cof; $('h-rank').textContent = rank(save.cof);
    $('h-read').textContent = save.read.filter(function (u) { return byU[u]; }).length + '/' + D.n;
  }

  // Cifras de verdad (del generador)
  function setTxt(sel, v) { all(sel).forEach(function (e) { e.textContent = v; }); }
  setTxt('#cv-n, #f-n, .js-n', D.n); setTxt('#cv-c, #f-c', D.cats.length || 14); setTxt('#f-r, .js-r', D.reviewed); setTxt('#f-es', D.es);
  paintHud();

  // Abrir un tema: se apunta como leído
  function markRead(u, at) {
    if (!u || !byU[u]) return;
    if (save.read.indexOf(u) < 0) {
      save.read.push(u); persist(); cafes(2, at); paintHud();
      all('.tp[data-u="' + u + '"]').forEach(function (a) { a.classList.add('read'); });
      var n = save.read.length;
      if (n === 1) achieve('lector', 'Primer capítulo', 'Has abierto tu primer tema de la biblia. El primero de ' + D.n + '. Ánimo.');
      if (n === 10) achieve('lector10', 'Ratón de biblioteca', 'Diez temas abiertos. Ya sabes más que el que copia de Stack Overflow.');
      if (n === D.n) achieve('lector-all', 'Me la he leído entera', 'Has abierto los ' + D.n + ' temas. Ni yo. Bueno, yo sí, que la escribí.');
    }
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-u]'); if (a) markRead(a.dataset.u, a);
    var x = e.target.closest && e.target.closest('a[data-ext]');
    if (x && once('ext-' + x.dataset.ext, 5, x)) achieve('abierta', 'Al otro lado', 'Has abierto la Biblia de Java de verdad. Vuelve cuando quieras: el café sigue aquí.');
  });
  document.addEventListener('auxclick', function (e) { var a = e.target.closest && e.target.closest('a[data-u]'); if (a && e.button === 1) markRead(a.dataset.u, a); });
  function topicLink(t, cls, txt) {
    var a = el('a', cls, txt == null ? t.t : txt); a.href = urlOf(t); a.target = '_blank'; a.rel = 'noopener'; a.dataset.u = t.u; return a;
  }

  // ════════════════════════════════════════════════════════════════════
  //  LA PORTADA: la taza (un sorbo = un café) y la tapa que se abre
  // ════════════════════════════════════════════════════════════════════
  var mug = $('cv-mug').getContext('2d'), frame = 0, sips = [], level = 1;
  function drawMug() {
    var x = mug; x.clearRect(0, 0, 40, 40);
    // vapor: tres hilos que suben a pasos
    x.fillStyle = P.jb_cover_ink;
    if (level > 0) for (var s = 0; s < 3; s++) for (var k = 0; k < 4; k++) {
      var yy = 12 - ((k * 3 + frame + s * 2) % 12), xx = 13 + s * 5 + ((k + frame + s) % 2);
      if (yy >= 1) x.fillRect(xx, yy, 1, 2);
    }
    x.fillStyle = P.jb_cover_lo; x.fillRect(7, 36, 26, 2);                        // sombra
    x.fillStyle = P.jb_page; x.fillRect(9, 15, 20, 21); x.fillRect(8, 16, 22, 19); // taza
    x.fillStyle = P.jb_page_edge; x.fillRect(26, 16, 3, 19);
    x.fillStyle = P.jb_page; x.fillRect(29, 19, 5, 2); x.fillRect(32, 19, 2, 10); x.fillRect(29, 27, 5, 2); // asa
    x.fillStyle = P.jb_orange; x.fillRect(8, 24, 22, 4);                           // banda naranja
    x.fillStyle = P.jb_coffee_lo; x.fillRect(10, 16, 18, level > 0 ? 2 : 1);       // café
    if (level > 0) { x.fillStyle = P.jb_coffee; x.fillRect(11, 16, 6, 1); }
    x.fillStyle = P.jb_cover; x.fillRect(16, 29, 6, 1); x.fillRect(17, 30, 4, 2);  // la tacita del logo, en pequeñito
  }
  $('cv-mug').addEventListener('click', function (e) {
    var now = Date.now(); sips = sips.filter(function (t) { return now - t < 6000; }); sips.push(now);
    sfx('slurp'); cafes(1, e.currentTarget); save.sips = (save.sips || 0) + 1; persist();
    if (save.sips === 5) achieve('cafe', 'Cafetero', 'Cinco sorbos al café de la portada. Así se escribe una biblia.');
    if (sips.length >= 7) {
      sips = []; document.body.classList.remove('jitter'); void document.body.offsetWidth; if (!reduced) document.body.classList.add('jitter');
      say(pick(['Para, para, que te tiembla el pulso. Así no hay quien haga un merge.', 'Siete cafés en seis segundos. Tu ritmo cardiaco ya compila en tiempo real.', 'Con tanto café ya ves los hilos virtuales a simple vista.']));
      achieve('cafeinado', 'Cafeinado', 'Te has bebido el café de la portada como si fuera la última release antes de vacaciones.');
      level = 0; drawMug(); setTimeout(function () { level = 1; }, 4000);
    }
  });
  $('open-book').addEventListener('click', function () {
    var c = $('cover'); sfx('page'); c.classList.add('open');
    achieve('tocho', 'Abrir el tocho', 'Has abierto la biblia. Huele a libro nuevo (y a café).');
    setTimeout(function () { $('prologo').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); }, reduced ? 0 : 500);
    setTimeout(function () { c.classList.remove('open'); }, 2200);
  });

  // ════════════════════════════════════════════════════════════════════
  //  EL ÍNDICE
  // ════════════════════════════════════════════════════════════════════
  var toc = $('toc'), mnote = $('mnote'), flt = { es: false, r: false, new: false }, q = '';
  function renderToc() {
    toc.innerHTML = '';
    D.cats.forEach(function (name, ci) {
      var ts = D.topics.filter(function (t) { return t.c === ci; }); if (!ts.length) return;
      var box = el('div', 'chap'), h = el('h3'); box.dataset.c = ci;
      h.appendChild(el('em', null, T('Cap.') + ' ' + ROMAN[ci])); h.appendChild(document.createTextNode(' ' + T(name))); h.appendChild(el('small', null, ts.length + ' ' + T('temas')));
      box.appendChild(h);
      var ol = el('ol');
      ts.forEach(function (t) {
        var li = el('li'), a = topicLink(t, 'tp' + (save.read.indexOf(t.u) >= 0 ? ' read' : ''), '');
        a.appendChild(el('span', 'tt', t.t));
        if (t.es) { a.appendChild(document.createTextNode(' ')); a.appendChild(el('span', 'es-flag', 'ES')); }
        if (t.r) { a.appendChild(document.createTextNode(' ')); a.appendChild(el('span', 'st-flag', '✔')); }
        a.appendChild(el('span', 'ld')); a.appendChild(el('span', 'no', '§' + (t.i + 1)));
        a.setAttribute('aria-label', t.t + ' ' + T(t.es ? '(en español)' : '(en inglés)') + (t.r ? ', ' + T('revisado') : '') + '. ' + T('Se abre en otra pestaña'));
        li.appendChild(a); li.dataset.i = t.i; ol.appendChild(li);
      });
      box.appendChild(ol); toc.appendChild(box);
    });
    filter();
  }
  function note(t) {
    mnote.innerHTML = ''; mnote.appendChild(document.createTextNode('✎ '));
    mnote.appendChild(el('b', null, t.t)); mnote.appendChild(document.createTextNode(' · ' + T('Cap.') + ' ' + ROMAN[t.c] + ' · ' + t.d + (t.es ? '' : ' ' + T('(el tema está en inglés)'))));
  }
  toc.addEventListener('mouseover', function (e) { var a = e.target.closest('.tp'); if (a) note(D.topics[+a.parentNode.dataset.i]); });
  toc.addEventListener('focusin', function (e) { var a = e.target.closest('.tp'); if (a) note(D.topics[+a.parentNode.dataset.i]); });
  function filter() {
    var words = norm(q).split(/\s+/).filter(Boolean), shown = 0;
    all('.chap', toc).forEach(function (box) {
      var vis = 0;
      all('li', box).forEach(function (li) {
        var t = D.topics[+li.dataset.i], hay = norm(t.t + ' ' + t.d + ' ' + D.cats[t.c] + ' ' + t.u);
        var ok = words.every(function (w) { return hay.indexOf(w) >= 0; }) && (!flt.es || t.es) && (!flt.r || t.r) && (!flt.new || save.read.indexOf(t.u) < 0);
        li.hidden = !ok; if (ok) vis++;
      });
      box.hidden = !vis; shown += vis;
    });
    $('idx-none').hidden = shown > 0;
  }
  var qT = 0;
  $('q').addEventListener('input', function () {
    q = this.value; clearTimeout(qT); qT = setTimeout(filter, 80);
    if (norm(q).indexOf('nullpointer') >= 0) say('NullPointerException… Mira en «Optional Class». Y en tu conciencia.');
    if (q.length >= 3 && once('search', 3, this)) achieve('lupa', 'Con lupa', 'Has buscado en el índice. Lo que no sale aquí no existe (todavía).');
  });
  all('[data-flt]').forEach(function (b) {
    b.addEventListener('click', function () { var k = b.dataset.flt; flt[k] = !flt[k]; b.setAttribute('aria-pressed', flt[k]); sfx('blip'); filter(); });
  });
  if (D.topics.length) renderToc(); else toc.textContent = 'El índice no ha cargado. La biblia sigue estando aquí: karlete.github.io/javadevbible';
  document.addEventListener('fk:i18n', function () { if (D.topics.length) renderToc(); });

  // Las preguntas de entrevista: se cargan la primera vez que hacen falta
  var qaWait = null;
  function needQA(cb) {
    if (window.JDB_QA) return cb();
    if (!qaWait) {
      qaWait = [];
      var s = document.createElement('script'); s.src = 'js/javabible-qa.js';
      s.onload = function () { var w = qaWait; qaWait = null; w.forEach(function (f) { f(); }); };
      s.onerror = function () { qaWait = null; say('Las preguntas se han quedado en la imprenta. Recarga la página y lo vuelvo a intentar.'); };
      document.head.appendChild(s);
    }
    if (qaWait) qaWait.push(cb);
  }
  function rich(parent, txt) {
    String(txt).split('`').forEach(function (part, i) { if (!part) return; parent.appendChild(i % 2 ? el('code', null, part) : document.createTextNode(part)); });
    return parent;
  }

  // «Abrir por cualquier página»
  var randN = 0;
  $('rand').addEventListener('click', function () {
    var pool = all('li', toc).filter(function (li) { return !li.hidden; }).map(function (li) { return D.topics[+li.dataset.i]; });
    if (!pool.length) pool = D.topics; if (!pool.length) return;
    var t = pick(pool), box = $('torn'); sfx('page');
    box.innerHTML = ''; box.hidden = false; box.classList.remove('flip'); void box.offsetWidth; box.classList.add('flip');
    box.appendChild(el('p', 'pg-k', T('Capítulo') + ' ' + ROMAN[t.c] + ' · ' + T(D.cats[t.c]) + ' · §' + (t.i + 1)));
    box.appendChild(el('h3', null, t.t));
    box.appendChild(el('p', null, t.d + (t.es ? '' : ' ' + T('(en inglés)'))));
    var qp = el('p', 'q', 'Buscando una pregunta de examen en el margen…'); box.appendChild(qp);
    var go = el('p'); go.appendChild(topicLink(t, 'fk-btn', 'Leer este tema ▸')); box.appendChild(go);
    needQA(function () {
      var qa = JDB_QA[t.i] || [], one = qa[0] && qa[1] ? pick(qa) : qa[0] || qa[1];
      qp.innerHTML = ''; if (!one) { qp.textContent = 'Este tema no trae pregunta de examen. Suerte la tuya.'; return; }
      qp.appendChild(el('b', null, T('Te la pueden preguntar en una entrevista:') + ' ')); rich(qp, one[0]);
    });
    randN++; cafes(1, this);
    if (randN === 3) achieve('azar', 'Bibliomancia', 'Has abierto la biblia al azar tres veces. Como hacían los antiguos. Los antiguos programadores, digo.');
    var all3 = D.topics.filter(function (x) { return x.c === t.c; });
    if (all3.length && randN === 1) say(T('Esa página está en el capítulo') + ' ' + ROMAN[t.c] + '. ' + T('Tiene') + ' ' + all3.length + ' ' + T('temas más como este.'));
  });

  // ════════════════════════════════════════════════════════════════════
  //  LOS DIEZ MANDAMIENTOS Y EL CONFESIONARIO
  // ════════════════════════════════════════════════════════════════════
  var CMD = [
    ['No inyectarás con `@Autowired` en el campo: usarás el constructor.', 'topics/spring/core.html'],
    ['No capturarás `Exception` para luego tragártela en un `catch` vacío.', 'topics/fundamentals/exceptions.html'],
    ['Honrarás a `equals()` y a `hashCode()`, y no sobrescribirás el uno sin el otro.', 'topics/fundamentals/collections.html'],
    ['No devolverás `null` donde quepa un `Optional`. Ni pondrás `Optional` en un campo.', 'topics/fundamentals/optional.html'],
    ['No guardarás contraseñas en claro: las pasarás por BCrypt o Argon2.', 'topics/security/password-hashing.html'],
    ['No despertarás al N+1: mirarás qué consultas lanza tu JPA.', 'topics/spring/data-jpa.html'],
    ['No concatenarás SQL con lo que escriba el usuario: usarás `PreparedStatement`.', 'topics/databases/jdbc.html'],
    ['No crearás hilos a mano: usarás un `ExecutorService` (o hilos virtuales).', 'topics/advanced/thread-pools.html'],
    ['No escribirás contraseñas ni datos personales en el log.', 'topics/tools/logging.html'],
    ['Escribirás tests, aunque nadie te mire. Sobre todo si nadie te mira.', 'topics/tools/testing.html']
  ];
  CMD.forEach(function (c, i) {
    var t = byU[c[1]], li = el('li'), cm = rich(el('span', 'cm'), c[0]); li.appendChild(cm);
    if (t) { var a = topicLink(t, null, '→ ' + T('Cap.') + ' ' + ROMAN[t.c] + ', «' + t.t + '»'); li.appendChild(a); a.addEventListener('click', function () { li.classList.remove('hit'); void li.offsetWidth; li.classList.add('hit'); sfx('thud'); }); }
    $(i < 5 ? 'tab-a' : 'tab-b').appendChild(li);
  });
  var SINS = [
    ['He escrito `catch (Exception e) {}` y me fui a casa.', 1],
    ['He comparado Strings con `==`. Y funcionó. Hasta que no.', 2],
    ['He puesto `@Autowired` en un campo privado (y le cogí cariño).', 0],
    ['He hecho `.get()` a un `Optional` sin mirar si había algo.', 3],
    ['He subido una contraseña a GitHub. Solo un rato.', 4],
    ['He dejado que JPA lance 500 consultas para pintar una tabla.', 5],
    ['He hecho `System.out.println("AQUI")` en producción.', 8],
    ['He dicho «en mi máquina funciona» con toda la seriedad del mundo.', 9],
    ['He creado un `new Thread()` dentro de un bucle.', 7],
    ['He concatenado SQL «porque era un momento».', 6]
  ];
  SINS.forEach(function (s, i) {
    var li = el('li'), lb = el('label'), cb = el('input'); cb.type = 'checkbox'; cb.value = i;
    lb.appendChild(cb); rich(lb.appendChild(el('span')), s[0]); li.appendChild(lb); $('sins').appendChild(li);
  });
  $('confess-b').addEventListener('click', function () {
    var picked = all('#sins input:checked').map(function (c) { return SINS[+c.value]; }), box = $('penance'); box.innerHTML = ''; box.hidden = false; sfx('page');
    var n = picked.length;
    var verdict = n === 0 ? 'Cero pecados. O eres un ángel o me estás mintiendo, y mentir también es pecado. Penitencia: escribir un test que falle a propósito, para que veas lo que se siente.'
      : n <= 2 ? 'Pecados veniales. Penitencia: tres avemarías y leerte esto:'
      : n <= 5 ? 'Esto ya es serio. Penitencia: un code review sin quejarte y leerte esto:'
      : n <= 8 ? 'Hijo mío, esto es un monolito de pecados. Penitencia: refactorizar un viernes por la tarde y leerte esto:'
      : 'Los has marcado todos. Eres un senior de verdad. Penitencia: ninguna. Ya has sufrido bastante en producción.';
    box.appendChild(el('p', null, verdict));
    if (n && n <= 8) {
      var ul = el('ul'), seen = {};
      picked.forEach(function (s) { var u = CMD[s[1]][1], t = byU[u]; if (!t || seen[u]) return; seen[u] = 1; var li = el('li'); li.appendChild(topicLink(t)); ul.appendChild(li); });
      box.appendChild(ul);
    }
    if (once('confess', 5, this)) achieve('confesion', 'Confesado', 'Has confesado tus pecados de Java. Sales del confesionario con el alma limpia y el código igual.');
  });

  // ════════════════════════════════════════════════════════════════════
  //  LA ENTREVISTA
  // ════════════════════════════════════════════════════════════════════
  var IV = { lvl: 'j', deck: [], n: 0, ok: 0, streak: 0, cur: null, mood: 0 }, ivQ = $('iv-q'), ivA = $('iv-a');
  function ivBtns(show) { ['iv-start', 'iv-show', 'iv-yes', 'iv-no'].forEach(function (id) { $(id).hidden = show.indexOf(id) < 0; }); }
  function ivScore() { $('iv-ok').textContent = IV.ok; $('iv-n').textContent = IV.n; $('iv-streak').textContent = IV.streak; if (reduced) drawIntv(); }
  all('[data-lvl]').forEach(function (b) {
    b.addEventListener('click', function () {
      IV.lvl = b.dataset.lvl; all('[data-lvl]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); sfx('blip');
      if (IV.cur || IV.n) { IV.deck = []; ivQ.textContent = 'Cambio de nivel. Bien. Empezamos otra ronda cuando quieras.'; ivA.hidden = true; IV.cur = null; IV.n = IV.ok = IV.streak = 0; ivScore(); ivBtns(['iv-start']); $('iv-start').textContent = '▶ Empezar'; }
    });
  });
  function deck() {
    var d = [];
    JDB_QA.forEach(function (qa, i) { if (!D.topics[i]) return; if ((IV.lvl === 'j' || IV.lvl === 'x') && qa[0]) d.push([i, 0]); if ((IV.lvl === 's' || IV.lvl === 'x') && qa[1]) d.push([i, 1]); });
    return shuffle(d);
  }
  function ask() {
    if (!IV.deck.length) IV.deck = deck();
    IV.cur = IV.deck.pop(); var t = D.topics[IV.cur[0]], qa = JDB_QA[IV.cur[0]][IV.cur[1]];
    ivQ.innerHTML = ''; ivQ.appendChild(el('span', 'meta', T('Pregunta') + ' ' + (IV.n + 1) + ' ' + T('de') + ' 5 · ' + (IV.cur[1] ? '🔥 Senior' : '🎓 Junior') + ' · ' + T('Cap.') + ' ' + ROMAN[t.c] + ' · ' + t.t)); rich(ivQ, qa[0]);
    ivA.hidden = true; ivBtns(['iv-show']); IV.mood = 0; sfx('page');
  }
  $('iv-start').addEventListener('click', function () {
    var b = this; b.disabled = true; b.textContent = 'Sacando las preguntas…';
    needQA(function () { b.disabled = false; b.textContent = '▶ Empezar'; if (IV.n >= 5) { IV.n = IV.ok = IV.streak = 0; ivScore(); } ask(); });
  });
  $('iv-show').addEventListener('click', function () {
    var t = D.topics[IV.cur[0]], qa = JDB_QA[IV.cur[0]][IV.cur[1]];
    ivA.innerHTML = ''; ivA.appendChild(el('p', 'pg-k', t.es ? 'La respuesta, según la biblia' : 'La respuesta, según la biblia (en inglés, de momento)'));
    rich(ivA.appendChild(el('p')), qa[1]);
    var src = el('p', 'src'); src.appendChild(topicLink(t, null, T('Léete el tema entero:') + ' «' + t.t + '» ▸')); ivA.appendChild(src);
    ivA.hidden = false; ivBtns(['iv-yes', 'iv-no']); sfx('blip');
  });
  function answer(ok, btn) {
    IV.n++; if (ok) { IV.ok++; IV.streak++; IV.mood = 1; sfx('ok'); cafes(IV.cur[1] ? 3 : 2, btn); } else { IV.streak = 0; IV.mood = -1; sfx('ko'); IV.fail = (IV.fail || []).concat([IV.cur[0]]); }
    ivScore();
    if (IV.streak === 5) achieve('racha', 'Cinco de cinco', 'Cinco respuestas seguidas. El entrevistador ha dejado la taza en la mesa. Eso es buena señal.');
    if (IV.n < 5) return ask();
    // Veredicto
    var v = IV.ok === 5 ? ['¡Contratado!', 'Empiezas el lunes. Trae taza propia, que las de la oficina tienen historia.']
      : IV.ok >= 3 ? ['Te llamaremos', 'Y esta vez es verdad. Repásate lo que has fallado y vuelve.']
      : IV.ok >= 1 ? ['Te llamaremos', '(No te llamarán.) Pero para eso está la biblia: léete esto y vuelve.']
      : ['Gracias por venir', 'La salida está a la izquierda, junto a la máquina de café. Llévate esta lista de lectura.'];
    ivQ.innerHTML = ''; ivQ.appendChild(el('span', 'iv-verdict', v[0] + ' · ' + IV.ok + '/5')); ivQ.appendChild(el('br')); ivQ.appendChild(document.createTextNode(v[1]));
    ivA.innerHTML = ''; ivA.hidden = !(IV.fail && IV.fail.length);
    if (IV.fail && IV.fail.length) {
      ivA.appendChild(el('p', 'pg-k', 'Lista de lectura para la próxima'));
      var ul = el('ul'), seen = {}; IV.fail.forEach(function (i) { if (seen[i]) return; seen[i] = 1; var li = el('li'); li.appendChild(topicLink(D.topics[i])); ul.appendChild(li); }); ivA.appendChild(ul);
    }
    IV.fail = []; IV.mood = IV.ok >= 3 ? 1 : -1; IV.cur = null;
    ivBtns(['iv-start']); $('iv-start').textContent = '↻ Otra entrevista';
    if (IV.ok === 5) { sfx('win'); achieve('contratado', 'Contratado', 'Cinco de cinco en la entrevista. Si es en una entrevista de verdad, invítame a algo.'); }
    once('iv-done', 5, $('iv-start'));
  }
  $('iv-yes').addEventListener('click', function () { answer(true, this); });
  $('iv-no').addEventListener('click', function () { answer(false, this); });

  // El entrevistador (pixel art: una mesa, un senior con gafas y su taza)
  var ix = $('intv-art').getContext('2d');
  function drawIntv() {
    var x = ix, blink = frame % 40 === 0 || frame % 40 === 1, bob = IV.mood === 1 && frame % 6 < 3 ? -1 : 0, shake = IV.mood === -1 && frame % 4 < 2 ? 1 : 0;
    x.fillStyle = P.jb_cover_lo; x.fillRect(0, 0, 64, 48);
    x.fillStyle = P.jb_cover; for (var i = 0; i < 64; i += 8) x.fillRect(i, 0, 4, 30);              // pared a rayas
    x.fillStyle = P.jb_page_edge; x.fillRect(44, 4, 14, 10); x.fillStyle = P.jb_k_num; x.fillRect(45, 5, 12, 8); // cuadro (pantalla)
    var hx = 22 + shake, hy = 8 + bob;
    x.fillStyle = P.jb_page_lo; x.fillRect(hx, hy, 14, 14);                                         // cara
    x.fillStyle = P.clip_ink; x.fillRect(hx - 1, hy - 2, 16, 4); x.fillRect(hx - 1, hy, 2, 6);       // pelo
    x.fillRect(hx + 2, hy + 6, 4, 3); x.fillRect(hx + 8, hy + 6, 4, 3); x.fillRect(hx + 6, hy + 7, 2, 1); // gafas
    x.fillStyle = P.jb_page_lo; if (!blink) { x.fillRect(hx + 3, hy + 7, 2, 1); x.fillRect(hx + 9, hy + 7, 2, 1); }
    x.fillStyle = P.clip_ink;
    if (IV.mood === 1) { x.fillRect(hx + 4, hy + 11, 6, 1); x.fillRect(hx + 3, hy + 10, 1, 1); x.fillRect(hx + 10, hy + 10, 1, 1); }
    else if (IV.mood === -1) { x.fillRect(hx + 4, hy + 11, 6, 1); x.fillRect(hx + 3, hy + 12, 1, 1); x.fillRect(hx + 10, hy + 12, 1, 1); }
    else x.fillRect(hx + 4, hy + 11, 6, 1);
    x.fillStyle = P.jb_cover_hi; x.fillRect(16, 22 + bob, 26, 10);                                  // camisa
    x.fillStyle = P.jb_page; x.fillRect(27, 22 + bob, 4, 3);                                        // cuello
    x.fillStyle = P.jb_coffee; x.fillRect(0, 32, 64, 16); x.fillStyle = P.jb_coffee_lo; x.fillRect(0, 32, 64, 2); // mesa
    x.fillStyle = P.jb_page; x.fillRect(12, 36, 14, 9); x.fillStyle = P.jb_page_edge; for (var l = 0; l < 4; l++) x.fillRect(14, 38 + l * 2, 10, 1); // tu CV
    x.fillStyle = P.jb_page; x.fillRect(42, 34, 8, 9); x.fillRect(50, 36, 2, 4); x.fillStyle = P.jb_orange; x.fillRect(42, 38, 8, 2); // la taza
    if (frame % 10 < 5) { x.fillStyle = P.jb_cover_ink; x.fillRect(45, 31 - (frame % 3), 1, 2); x.fillRect(47, 30 - ((frame + 1) % 3), 1, 2); }
  }

  // ════════════════════════════════════════════════════════════════════
  //  EL CD-ROM
  // ════════════════════════════════════════════════════════════════════
  var cdx = $('cd').getContext('2d');
  (function drawCD() {
    var x = cdx; x.clearRect(0, 0, 48, 48);
    for (var y = 0; y < 48; y++) for (var xx = 0; xx < 48; xx++) {
      var dx = xx - 23.5, dy = y - 23.5, r = Math.sqrt(dx * dx + dy * dy), a = Math.atan2(dy, dx);
      if (r > 23) continue;
      var c = r < 3 ? null : r < 7 ? P.jb_cover_lo : r < 9 ? P.hifi_silver_lo : P.hifi_silver;
      if (r >= 9 && r < 22 && a > -2.2 && a < -1.2) c = P.jb_k_num;           // brillo arcoíris (para que se vea girar)
      if (r >= 9 && r < 22 && a > 0.9 && a < 1.5) c = P.jb_marker;
      if (r >= 14 && r < 20 && a > 2.2) c = P.jb_orange;                     // la etiqueta
      if (r >= 22) c = P.hifi_silver_lo;
      if (c) { x.fillStyle = c; x.fillRect(xx, y, 1, 1); }
    }
  })();
  var installed = false;
  $('cd-go').addEventListener('click', function () {
    var b = this, body = $('in-body'), fill = $('in-fill'), cd = $('cd');
    if (installed) { $('cd-steps').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); return; }
    b.disabled = true; cd.classList.add('spin'); sfx('cd'); body.innerHTML = '';
    var STEPS = ['Leyendo el CD-ROM… (rrrrr-tic-tic)', 'Comprobando que tienes Java 17 o superior…', T('Descomprimiendo') + ' ' + D.n + ' ' + T('temas y') + ' ' + (D.cats.length || 14) + ' ' + T('capítulos…'), 'Buscando el disquete 2 de 7… No hace falta: estamos en 2026.', 'Enseñándole la biblia a Claude…', 'Listo. Instalación completada al 100 %. Ahora de verdad: estos son los pasos.'];
    var i = 0;
    (function next() {
      if (i > 0) body.lastChild.textContent = '✔ ' + T(STEPS[i - 1]);
      if (i < STEPS.length) { body.appendChild(el('p', i === STEPS.length - 1 ? 'ok' : null, T(STEPS[i]))); fill.style.width = Math.round((i + 1) / STEPS.length * 100) + '%'; sfx('key'); i++; setTimeout(next, reduced ? 0 : 650); return; }
      cd.classList.remove('spin'); b.disabled = false; b.textContent = '💿 Ver los pasos'; installed = true;
      $('cd-steps').hidden = false; sfx('win');
      achieve('cdrom', 'Instalado desde CD', 'Has instalado el CD-ROM de la biblia. Bueno, has visto cómo se instala. Algo es algo.');
    })();
  });
  // Botón de copiar en los bloques de código
  all('pre[data-copy]').forEach(function (pre) {
    var b = el('button', 'copy', 'Copiar'); b.type = 'button'; pre.appendChild(b);
    b.addEventListener('click', function () {
      var t = pre.querySelector('code').textContent;
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = '¡Copiado!'; sfx('blip'); once('copy', 2, b); }, function () { b.textContent = 'Selecciónalo a mano'; });
      setTimeout(function () { b.textContent = 'Copiar'; }, 1800);
    });
  });

  // ════════════════════════════════════════════════════════════════════
  //  FE DE ERRATAS: verify.sh
  // ════════════════════════════════════════════════════════════════════
  var CHECKS = [
    ['Internal links', 'todos los enlaces internos llevan a algún sitio'],
    ['Search index', T('el índice y el disco coinciden') + ' (' + D.n + ' ' + T('temas') + ')'],
    ['UTF-8 BOM', 'ningún HTML con BOM (Windows, te estoy mirando)'],
    ['Debug leftovers', 'ni un console.log olvidado en js/'],
    ['Dead CSS class', 'ninguna clase que ya no pinta nada'],
    ['Meta description', 'todas entre 70 y 160 caracteres'],
    ['Hand-written counts', 'las cifras escritas a mano cuadran con el disco'],
    ['Code blocks', 'todos los <pre> equilibrados y escapados'],
    ['Undefined CSS classes', 'cada clase que se usa está definida'],
    ['Forbidden markup', 'sin estilos en línea ni diagramas que se rompen en el móvil'],
    ['Index cards', 'cada tema enlazado desde su capítulo'],
    ['SEO head', 'canonical, Open Graph, títulos y JSON-LD en su sitio'],
    ['Sitemap', 'ni una página de más ni de menos'],
    ['Field injection', 'ni un @Autowired en un campo (mandamiento I)'],
    ['Interview questions', 'preguntas junior y senior en cada tema'],
    ['Review stamp', D.reviewed + ' ' + T('temas sellados, todos los sellos bien formados')],
    ['Asset versions', 'cada CSS y JS con su checksum al día'],
    ['Spanish mirror', D.es + ' ' + T('temas en español, cada uno con su pareja en inglés')]
  ];
  var verifying = false;
  $('verify').addEventListener('click', function () {
    if (verifying) return; verifying = true; var out = $('tm-out'), b = this; b.disabled = true; out.innerHTML = '';
    function line(txt, cls) { var s = el('span', cls, T(txt)); out.appendChild(s); out.appendChild(document.createTextNode('\n')); out.scrollTop = out.scrollHeight; }
    line('$ bash tools/verify.sh'); line(''); line('JavaDev Bible — integrity check', 'c');
    var i = 0;
    (function next() {
      if (i < CHECKS.length) { var c = CHECKS[i]; line((i + 1) + '. ' + c[0], 'y'); line('  ✓ ' + T(c[1]), 'g'); sfx('key'); i++; setTimeout(next, reduced ? 0 : 160); return; }
      line(''); line('✓ ' + CHECKS.length + '/' + CHECKS.length + ' checks passed.', 'g');
      var st = $('stamp'); st.classList.remove('thud'); void st.offsetWidth; st.classList.add('thud'); sfx('thud');
      b.disabled = false; verifying = false; b.textContent = '↻ Otra vez, que me gusta verlo';
      achieve('verify', 'Cero erratas', 'Has pasado el corrector: 18 de 18. Las erratas de contenido las sigo buscando yo a mano.');
    })();
  });

  // ════════════════════════════════════════════════════════════════════
  //  GÉNESIS Y LA VULGATA
  // ════════════════════════════════════════════════════════════════════
  var VERSES = [
    ['Génesis 1:1 · 1991', 'En el principio era el Proyecto Green. Y James Gosling, en Sun Microsystems, creó un lenguaje para aparatos electrónicos y lo llamó Oak, por el roble que veía desde la ventana. Y vio que era bueno. Para tostadoras.'],
    ['Génesis 1:2 · 1995', 'Y el nombre Oak ya estaba registrado, y lo llamaron Java, como el café. Y Sun lo presentó al mundo con una promesa: «Write once, run anywhere».'],
    ['Éxodo 1:2 · 1998', 'Y llegó Java 1.2 con el Collections Framework, y el pueblo dejó de escribir sus propias listas enlazadas. Casi todo el pueblo.'],
    ['Levítico 5:0 · 2004', 'Y Java 5 dictó la ley: genéricos, enums, anotaciones, autoboxing y el for-each. Y los casts a mano desaparecieron de la faz de la tierra. Casi todos.'],
    ['Números 6:0 · 2006', 'Y Sun liberó el código de Java bajo la GPL, y de ahí nació OpenJDK.'],
    ['Reyes 2:010 · 2010', 'Y Oracle compró Sun, y Java con ella. Y hubo abogados. Muchos abogados.'],
    ['Evangelio según Java 8 · 2014', 'Y llegaron las lambdas, los streams, Optional y java.time, y el código Java dejó de parecer un formulario de Hacienda.'],
    ['Hechos 9:0 · 2017', 'Y Java 9 trajo los módulos. Y desde Java 10 sale una versión cada seis meses, con una LTS de vez en cuando para los que trabajan en un banco.'],
    ['Apocalipsis 14:358 · 2020', 'Y el NullPointerException, por fin, dijo qué era lo que estaba a null (JEP 358, Java 14). Y hubo llanto, y crujir de dientes, pero menos.'],
    ['Proverbios 17 · 2021', 'Java 17 LTS: records y sealed classes. «El que escribe getters a mano, de getters a mano morirá».'],
    ['Cantar de los cantares 21 · 2023', 'Java 21 LTS: los hilos virtuales. Un millón de hilos y el servidor ni se despeina.'],
    ['Revelación 25 · 2025', 'Java 25 LTS: un «Hola, mundo» sin public static void main(String[] args). Solo void main(). Los profesores de primero lloraron de alegría.']
  ];
  VERSES.forEach(function (v) { var li = el('li'); li.appendChild(el('span', 'ref', v[0])); li.appendChild(el('span', 'vt', v[1])); $('verses').appendChild(li); });

  var VG = [
    ['1998', 'Java 1.2', 'List nombres = Arrays.asList(new String[] {"Kinder", "Gosling", "Duke", "Karlete"});\nList cortos = new ArrayList();\nfor (Iterator it = nombres.iterator(); it.hasNext(); ) {\n    String n = (String) it.next();   // cast a mano, y reza\n    if (n.length() <= 6) {\n        cortos.add(n.toUpperCase());\n    }\n}\nSystem.out.println(cortos);',
      'Sin genéricos: la lista guarda Object y te toca hacer el cast a mano. Y todo esto, dentro de una clase con su public static void main, que aquí no cabe.'],
    ['2004', 'Java 5', 'List<String> nombres = Arrays.asList("Kinder", "Gosling", "Duke", "Karlete");\nList<String> cortos = new ArrayList<String>();\nfor (String n : nombres) {\n    if (n.length() <= 6) {\n        cortos.add(n.toUpperCase());\n    }\n}\nSystem.out.println(cortos);',
      'Genéricos y for-each: adiós al Iterator y al cast. El compilador ya sabe que ahí dentro hay Strings.'],
    ['2014', 'Java 8', 'List<String> nombres = Arrays.asList("Kinder", "Gosling", "Duke", "Karlete");\nList<String> cortos = nombres.stream()\n        .filter(n -> n.length() <= 6)\n        .map(String::toUpperCase)\n        .collect(Collectors.toList());\nSystem.out.println(cortos);',
      'Streams y lambdas: dices qué quieres, no cómo recorrer la lista. Ya no hay bucle.'],
    ['2021', 'Java 17', 'var nombres = List.of("Kinder", "Gosling", "Duke", "Karlete");\nvar cortos = nombres.stream()\n        .filter(n -> n.length() <= 6)\n        .map(String::toUpperCase)\n        .toList();\nSystem.out.println(cortos);',
      'var (Java 10), List.of (Java 9) y .toList() (Java 16). Menos ruido, misma seguridad de tipos.'],
    ['2025', 'Java 25', 'void main() {\n    var nombres = List.of("Kinder", "Gosling", "Duke", "Karlete");\n    IO.println(nombres.stream()\n            .filter(n -> n.length() <= 6)\n            .map(String::toUpperCase)\n            .toList());\n}',
      'Y este es el fichero entero: sin clase, sin imports y sin public static void main. Lo ejecutas con «java Cortos.java» y sale [KINDER, DUKE].']
  ];
  var KW = /^(void|var|new|for|if|return|public|static|class|import|String|List|ArrayList|Iterator|Arrays|Collectors|System|IO)$/;
  function hl(code) {
    var frag = document.createDocumentFragment(), re = /(\/\/[^\n]*)|("(?:[^"\\]|\\.)*")|(\b\d+\b)|([A-Za-z_]\w*)|([\s\S])/g, m, buf = '';
    function flush() { if (buf) { frag.appendChild(document.createTextNode(buf)); buf = ''; } }
    while ((m = re.exec(code))) {
      if (m[1]) { flush(); frag.appendChild(el('span', 'c', m[1])); }
      else if (m[2]) { flush(); frag.appendChild(el('span', 's', m[2])); }
      else if (m[3]) { flush(); frag.appendChild(el('span', 'n', m[3])); }
      else if (m[4] && KW.test(m[4])) { flush(); frag.appendChild(el('span', 'k', m[4])); }
      else buf += m[0];
    }
    flush(); return frag;
  }
  var vgSeen = {};
  function showVG(i, silent) {
    var v = VG[i], code = $('vg-code').querySelector('code'); code.innerHTML = ''; code.appendChild(hl(v[2]));
    $('vg-code').setAttribute('aria-label', v[1] + ', ' + v[0]);
    $('vg-note').textContent = v[1] + ' (' + v[0] + ') · ' + v[2].split('\n').length + ' ' + T('líneas.') + ' ' + T(v[3]);
    all('#vg-tabs .chip-b').forEach(function (b, k) { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
    if (silent) return; sfx('page'); vgSeen[i] = 1;
    if (Object.keys(vgSeen).length === VG.length) achieve('vulgata', 'Arqueólogo', 'Has leído el mismo programa en las cinco épocas de Java. De 9 líneas con casts a un fichero sin clase.');
  }
  VG.forEach(function (v, i) {
    var b = el('button', 'chip-b', v[0] + ' · ' + v[1]); b.type = 'button'; b.setAttribute('role', 'tab');
    b.addEventListener('click', function () { showVG(i); });
    b.addEventListener('keydown', function (e) { var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; var k = (i + d + VG.length) % VG.length; showVG(k); $('vg-tabs').children[k].focus(); });
    $('vg-tabs').appendChild(b);
  });
  showVG(0, true);

  // ════════════════════════════════════════════════════════════════════
  //  COLOFÓN: pasársela a un junior
  // ════════════════════════════════════════════════════════════════════
  $('share').addEventListener('click', function () {
    var url = BASE + 'index.html', data = { title: 'JavaDev Bible', text: 'Una Biblia de Java gratis, de junior a senior. Me la ha pasado un amigo:', url: url };
    var done = function () { achieve('compartir', 'Buen compañero', 'Le has pasado la biblia a alguien. Así empezó el cristianismo. Y el open source.'); };
    if (navigator.share) { navigator.share(data).then(done).catch(function () {}); return; }
    (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () { say('Enlace copiado: pégaselo a ese junior que pregunta todo en el chat.'); done(); }, function () { say(T('Cópialo a mano:') + ' ' + url); });
  });

  // ════════════════════════════════════════════════════════════════════
  //  MARCAPÁGINAS (riel) + página en el marcador
  // ════════════════════════════════════════════════════════════════════
  var rail = $('rail'), railLinks = all('.ribbons ol a'), chapters = railLinks.map(function (a) { return $(a.getAttribute('href').slice(1)); }), rafOn = 0, lastCh = -1;
  function railPaint() {
    rafOn = 0; rail.classList.toggle('away', scrollY > innerHeight * .8);
    var i = 0, mid = innerHeight * .4; chapters.forEach(function (s, k) { if (s && s.getBoundingClientRect().top < mid) i = k; });
    if (i === lastCh) return; lastCh = i;
    railLinks.forEach(function (a, k) { a.classList.toggle('on', k === i); if (k === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    $('h-pg').textContent = railLinks[i].textContent.replace(/^La |^El |^Los /, '');
  }
  addEventListener('scroll', function () { if (!rafOn) rafOn = requestAnimationFrame(railPaint); }, { passive: true });
  railPaint();

  // ── Sonido y flexo (como en el resto de páginas) ────────────────────
  var sndBtn = $('snd');
  function paintSnd() { var on = window.FK && FK.sound && FK.sound.on(); sndBtn.textContent = on ? '🔊 Sí' : '🔈 No'; sndBtn.setAttribute('aria-pressed', on ? 'true' : 'false'); }
  if (window.FK && FK.sound) sndBtn.addEventListener('click', function () { FK.sound.set(!FK.sound.on()); paintSnd(); setTimeout(function () { sfx('coin'); }, 60); });
  else sndBtn.hidden = true;
  paintSnd();
  var lamp = $('lamp');
  function paintLamp() { var d = window.FK ? FK.time() === 'day' : true; lamp.textContent = d ? '☀' : '☾'; lamp.setAttribute('aria-label', d ? 'Es de día: apagar la luz' : 'Es de noche: encender la luz'); }
  if (window.FK) { lamp.addEventListener('click', function () { FK.toggleTime(); sfx('blip'); }); FK.onTime(paintLamp); }
  paintLamp();

  // ── El bucle de 10 fps (taza y entrevistador) ───────────────────────
  drawMug(); drawIntv();
  if (!reduced) setInterval(function () { if (document.hidden) return; frame++; drawMug(); drawIntv(); }, 100);
  if (window.FK) FK.onTime(function () { setTimeout(function () { drawMug(); drawIntv(); }, 0); });

  if (save.read.length) setTimeout(function () { say(T('Has vuelto. Llevas') + ' ' + save.read.filter(function (u) { return byU[u]; }).length + ' ' + T('de') + ' ' + D.n + ' ' + T('temas abiertos. Los de la esquina doblada ya los has visto.')); }, 1200);
})();
