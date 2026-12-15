/* Freakonia 2.0 · LA TABLA DE RÉCORDS de las recreativas (solo en tu navegador)
   · Al acabar una partida con puntuación de top 10, se meten TRES LETRAS como en los salones de los 90:
     ▲▼ en cada letra (o teclear), ENTER para grabar. Luego sale el TOP 10 con tu fila parpadeando.
   · Cada juego trae su tabla «de fábrica» (como las máquinas de verdad): Kinder, Karlete y compañía.
   · Se guarda en localStorage 'fk_hiscores' (nombrada en privacidad.html). No sale nada del navegador.
   · Uso desde una página:  FK.hiscore.enter('kinder-run', puntos, alCerrar)  →  true si ha entrado en el top 10
                            FK.hiscore.show('kinder-run')  ·  o cualquier botón con data-hiscore="kinder-run"
   La carga js/fk2/page.js. Idioma: el de la web (localStorage 'sp-lang'); el diálogo lleva data-noi18n. */
(function () {
  'use strict';
  window.FK = window.FK || {};
  var KEY = 'fk_hiscores', MAX = 10, ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.';
  var EN = false; try { EN = localStorage.getItem('sp-lang') === 'en'; } catch (e) {}
  function t(es, en) { return EN ? en : es; }
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Las tablas de fábrica: se pueden batir, pero no se borran
  var GAMES = {
    'kinder-run': { title: 'KINDER RUN', cpu: [['KIN', 900], ['KRL', 640], ['DOG', 420], ['PIX', 250], ['AAA', 120]] },
    'tiros-libres': { title: t('TIROS LIBRES · 24 S', 'FREE THROWS · 24 S'), cpu: [['BAB', 31], ['KRL', 30], ['MBA', 22], ['TOP', 15], ['AAA', 9]] },
    // El salón de la fama del desván (desvan.html): 1000 menos los segundos que tardas en abrir las seis cajas
    'desvan': { title: t('LA VIGA DEL DESVÁN', 'THE ATTIC BEAM'), cpu: [['KIN', 990], ['KRL', 800], ['???', 500], ['AAA', 150]] }
  };

  function load() { try { var s = JSON.parse(localStorage.getItem(KEY) || '{}'); return s && typeof s === 'object' ? s : {}; } catch (e) { return {}; } }
  function store(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function table(id, extra) {
    var g = GAMES[id], s = load(), mine = (s.t && s.t[id]) || [];
    var rows = g.cpu.map(function (c, i) { return { n: c[0], s: c[1], cpu: true, o: i }; })
      .concat(mine.map(function (m, i) { return { n: m.n, s: m.s, o: 100 + i }; }));
    if (extra) rows.push(extra);
    // a igual puntuación, gana el que llegó antes (como en las máquinas)
    return rows.sort(function (a, b) { return b.s - a.s || a.o - b.o; }).slice(0, MAX);
  }

  // ── Sonido (solo si FK.sound está encendido) ──
  var ac = null;
  function beep(f, d) {
    if (!(FK.sound && FK.sound.on && FK.sound.on())) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      var o = ac.createOscillator(), g = ac.createGain(); o.type = 'square'; o.frequency.value = f;
      g.gain.setValueAtTime(.05, ac.currentTime); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + (d || .06));
      o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + (d || .06));
    } catch (e) {}
  }

  // ── El diálogo ──
  var ov = null, box, state = null;
  function el(tag, cls, txt) { var n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }
  function pad(n) { n = String(n); while (n.length < 6) n = '0' + n; return n; }
  function ord(n) { return EN ? n + (['TH', 'ST', 'ND', 'RD'][(n % 100 > 10 && n % 100 < 14) ? 0 : (n % 10 < 4 ? n % 10 : 0)]) : n + 'º'; }

  function build() {
    ov = el('div', 'fk-hs'); ov.hidden = true; ov.setAttribute('data-noi18n', '');
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-labelledby', 'fk-hs-t');
    box = el('div', 'fk-hs__box'); ov.appendChild(box); document.body.appendChild(ov);
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
  }

  function render() {
    var g = GAMES[state.id], entry = state.mode === 'enter';
    box.innerHTML = '';
    box.appendChild(el('p', 'fk-hs__game', g.title));
    var h = el('h2', 'fk-hs__t', entry ? (state.rank === 1 ? t('¡Récord!', 'High score!') : t('¡Top 10!', 'Top 10!')) : t('Los mejores', 'Hall of fame'));
    h.id = 'fk-hs-t'; box.appendChild(h);
    if (entry) {
      box.appendChild(el('p', 'fk-hs__score', pad(state.score) + ' · ' + ord(state.rank)));
      box.appendChild(el('p', 'fk-hs__help', t('Mete tus iniciales', 'Enter your initials')));
      var ini = el('div', 'fk-hs__ini');
      state.letters.forEach(function (ch, i) {
        var col = el('div', 'fk-hs__col' + (i === state.pos ? ' is-on' : ''));
        var up = el('button', 'fk-hs__arr', '▲'), dn = el('button', 'fk-hs__arr', '▼'), lt = el('button', 'fk-hs__ch', ch);
        up.type = dn.type = lt.type = 'button'; up.tabIndex = dn.tabIndex = -1;
        up.setAttribute('aria-label', t('Letra anterior', 'Previous letter')); dn.setAttribute('aria-label', t('Letra siguiente', 'Next letter'));
        lt.setAttribute('aria-label', t('Letra ', 'Letter ') + (i + 1) + ': ' + ch);
        up.addEventListener('click', function () { state.pos = i; spin(-1); });
        dn.addEventListener('click', function () { state.pos = i; spin(1); });
        lt.addEventListener('click', function () { state.pos = i; spin(1); });
        lt.addEventListener('focus', function () { if (state.pos !== i) { state.pos = i; mark(); } });
        col.appendChild(up); col.appendChild(lt); col.appendChild(dn); ini.appendChild(col);
      });
      box.appendChild(ini);
      box.appendChild(el('p', 'fk-hs__keys', t('▲▼ o teclea · ENTER graba', '▲▼ or type · ENTER saves')));
      var ok = el('button', 'fk-btn', t('✔ Grabar', '✔ Save')); ok.type = 'button'; ok.addEventListener('click', save);
      var act = el('div', 'fk-hs__act'); act.appendChild(ok); box.appendChild(act);
      var c = box.querySelectorAll('.fk-hs__ch')[state.pos]; if (c) c.focus({ preventScroll: true });
      return;
    }
    var ol = el('ol', 'fk-hs__list');
    state.rows.forEach(function (r, i) {
      var li = el('li', (r.cpu ? 'is-cpu' : '') + (r.isNew ? ' is-new' : ''));
      li.appendChild(el('span', 'fk-hs__r', ord(i + 1))); li.appendChild(el('span', 'fk-hs__n', r.n)); li.appendChild(el('span', 'fk-hs__s', pad(r.s)));
      ol.appendChild(li);
    });
    box.appendChild(ol);
    box.appendChild(el('p', 'fk-hs__keys', state.fresh ? t('Grabado. Solo en este navegador: aquí no se sube nada.', 'Saved. Only in this browser: nothing gets uploaded.')
      : t('Los de fábrica son de Kinder, de Karlete y de los colegas. A por ellos.', 'The factory scores belong to Kinder, Karlete and friends. Go get them.')));
    var cl = el('button', 'fk-btn', t('Cerrar', 'Close')); cl.type = 'button'; cl.addEventListener('click', close);
    var act2 = el('div', 'fk-hs__act'); act2.appendChild(cl); box.appendChild(act2); cl.focus({ preventScroll: true });
  }
  function mark() {
    var cols = box.querySelectorAll('.fk-hs__col');
    for (var i = 0; i < cols.length; i++) cols[i].classList.toggle('is-on', i === state.pos);
  }
  function setLetter(ch) {
    state.letters[state.pos] = ch;
    var b = box.querySelectorAll('.fk-hs__ch')[state.pos]; b.textContent = ch; b.setAttribute('aria-label', t('Letra ', 'Letter ') + (state.pos + 1) + ': ' + ch);
  }
  function spin(d) { var k = ABC.indexOf(state.letters[state.pos]); setLetter(ABC[(k + d + ABC.length) % ABC.length]); mark(); focusPos(); beep(660 + 40 * d, .04); }
  function move(d) { state.pos = Math.max(0, Math.min(2, state.pos + d)); mark(); focusPos(); beep(520, .03); }
  function focusPos() { var c = box.querySelectorAll('.fk-hs__ch')[state.pos]; if (c && document.activeElement !== c) c.focus({ preventScroll: true }); }

  function save() {
    if (!state || state.mode !== 'enter') return;
    var n = state.letters.join(''), s = load(); s.t = s.t || {}; s.last = n;
    var mine = s.t[state.id] || []; mine.push({ n: n, s: state.score, d: new Date().toISOString().slice(0, 10) });
    s.t[state.id] = mine.sort(function (a, b) { return b.s - a.s; }).slice(0, MAX); store(s);
    var rows = table(state.id), hit = false;
    rows.forEach(function (r) { if (!hit && !r.cpu && r.n === n && r.s === state.score) { r.isNew = hit = true; } });
    state.mode = 'view'; state.rows = rows; state.fresh = true; render();
    [784, 988, 1319].forEach(function (f, i) { setTimeout(function () { beep(f, .09); }, i * 90); });
  }
  function close() {
    if (!state) return;
    if (state.mode === 'enter') { save(); return; }   // cerrar sin pulsar «grabar» también graba: el récord es tuyo
    var done = state.done; ov.hidden = true; state = null; document.body.classList.remove('fk-hs-open');
    if (state === null && lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
    if (typeof done === 'function') done();
  }

  var lastFocus = null;
  function open(st) {
    if (!ov) build();
    lastFocus = document.activeElement; state = st; ov.hidden = false; document.body.classList.add('fk-hs-open'); render();
  }

  // Mientras está abierto, el teclado es suyo (ni la pausa ni el juego de debajo se enteran)
  window.addEventListener('keydown', function (e) {
    if (!state) return;
    e.stopPropagation();
    var k = e.key;
    if (k === 'Tab') {   // el foco no se escapa del diálogo
      var f = box.querySelectorAll('button:not([tabindex="-1"])'); if (!f.length) return;
      var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      return;
    }
    if (k === 'Escape') { e.preventDefault(); close(); return; }
    if (state.mode !== 'enter') { if (k === 'Enter' || k === ' ') { e.preventDefault(); close(); } return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (k === 'ArrowUp') { e.preventDefault(); spin(-1); }
    else if (k === 'ArrowDown') { e.preventDefault(); spin(1); }
    else if (k === 'ArrowLeft' || k === 'Backspace') { e.preventDefault(); move(-1); }
    else if (k === 'ArrowRight') { e.preventDefault(); move(1); }
    else if (k === 'Enter') { e.preventDefault(); if (document.activeElement && document.activeElement.classList.contains('fk-btn')) save(); else if (state.pos < 2) move(1); else save(); }
    else if (k === ' ') { e.preventDefault(); }
    else if (k.length === 1 && ABC.indexOf(k.toUpperCase()) >= 0) {
      e.preventDefault(); setLetter(k.toUpperCase()); beep(880, .04);
      if (state.pos < 2) move(1); else { var ok = box.querySelector('.fk-hs__act .fk-btn'); if (ok) ok.focus(); }
    }
  }, true);

  FK.hiscore = {
    // ¿Entra en el top 10? Entonces pide las iniciales y devuelve true (done se llama al cerrar la tabla)
    enter: function (id, score, done) {
      if (!GAMES[id] || !(score > 0)) return false;
      var probe = { n: '', s: score, o: 1e9 }, rows = table(id, probe), rank = rows.indexOf(probe) + 1;
      if (!rank) return false;
      var last = (load().last || 'AAA').toUpperCase().slice(0, 3).split('');
      while (last.length < 3) last.push('A');
      setTimeout(function () { open({ id: id, mode: 'enter', score: score, rank: rank, letters: last, pos: 0, done: done }); }, reduced ? 0 : 700);
      return true;
    },
    show: function (id, done) { if (GAMES[id]) open({ id: id, mode: 'view', rows: table(id), done: done }); },
    top: function (id) { return GAMES[id] ? table(id) : []; }
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-hiscore]'); if (!b) return;
    e.preventDefault(); FK.hiscore.show(b.getAttribute('data-hiscore'));
  });
})();
