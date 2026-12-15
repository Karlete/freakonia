/* Freakonia 2.0 · GAMEDEV = «FREAKONIA OS» — el PC del cuarto por dentro.
   Requiere js/fk2/page.js (FK.time, FK.toggleTime, toggleGameEmbed).
   Todo el contenido es HTML normal: sin JS se lee igual (ventanas abiertas, una debajo de otra). */
(function () {
  'use strict';
  function T(t) { return t && window.FK && FK.t ? FK.t(t) : t; }
  var body = document.body, reduced = FK.reduced;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // ── Iconos en píxel (12×12, ×4 en el escritorio). Arte: colores de la paleta del cuarto ──
  var PAL = { k: '#2b211c', y: '#f2c14e', Y: '#c9a13c', w: '#fff8e6', g: '#a8a090', b: '#3c5a8f', s: '#c0c8d0', S: '#7d8a96', r: '#c8412f', n: '#8a5a3b', G: '#3e6b50' };
  var ICONS = {
    folder: ['............', '.kkkk.......', 'kyyyyk......', 'kyyyyykkkkk.', 'kyyyyyyyyyyk', 'kYYYYYYYYYYk', 'kyyyyyyyyyyk', 'kyyyyyyyyyyk', 'kyyyyyyyyyyk', 'kyyyyyyyyyyk', 'kkkkkkkkkkkk', '............'],
    save: ['kkkkkkkkkkk.', 'kbbsssssbbk.', 'kbbssSssbbk.', 'kbbsssssbbbk', 'kbbbbbbbbbbk', 'kbbwwwwwwbbk', 'kbbwkkkkwbbk', 'kbbwwwwwwbbk', 'kbbwkkkwwbbk', 'kbbwwwwwwbbk', 'kkkkkkkkkkkk', '............'],
    txt: ['.kkkkkkkkk..', '.kwwwwwwwk..', '.kwgggggwk..', '.kwwwwwwwk..', '.kwggggwwk..', '.kwwwwwwwk..', '.kwgggggwk..', '.kwwwwwwwk..', '.kwgggwwwk..', '.kwwwwwwwk..', '.kkkkkkkkk..', '............'],
    exe: ['.........kkk', '........kssk', '.......kssk.', '......kssk..', '.....kssk...', '..k.kssk....', '..kkssk.....', '...kkk......', '..knk.k.....', '.knk........', 'kyk.........', 'kk..........'],
    bin: ['....kkkk....', 'kkkkkkkkkkkk', 'kssssssssssk', 'kkkkkkkkkkkk', '.kssSssSssk.', '.ksSssSssSk.', '.kssSssSssk.', '.ksSssSssSk.', '.kssSssSssk.', '.ksSssSssSk.', '.kkkkkkkkkk.', '............'],
    cart: ['.kkkkkkkkkk.', '.kggggggggk.', '.kgkkkkkkgk.', '.kgkrrrrkgk.', '.kgkrwwrkgk.', '.kgkrrrrkgk.', '.kgkkkkkkgk.', '.kggggggggk.', '.kgSgSgSggk.', '.kggggggggk.', '..kkkkkkkk..', '............'],
    globe: ['....kkkk....', '..kkbbbbkk..', '.kbbGbbbbbk.', '.kbGGGbbbbk.', 'kbbGGGGbbbbk', 'kbbbGGbbGGbk', 'kbbbbbbGGGbk', 'kbbbbbbGGbbk', '.kbbbbbbbbk.', '.kbbbbbGbbk.', '..kkbbbbkk..', '....kkkk....'],
    home: ['.....kk.....', '....krrk....', '...krrrrk...', '..krrrrrrk..', '.krrrrrrrrk.', 'kkkkkkkkkkkk', '.kwwwwwwwwk.', '.kwbbwwnnwk.', '.kwbbwwnnwk.', '.kwwwwwnnwk.', '.kkkkkkkkkk.', '............']
  };
  $$('canvas.ico').forEach(function (c) {
    var rows = ICONS[c.dataset.icon]; if (!rows) return;
    var x = c.getContext('2d'); x.clearRect(0, 0, 12, 12);
    rows.forEach(function (row, y) { for (var i = 0; i < 12; i++) { var p = PAL[row[i]]; if (p) { x.fillStyle = p; x.fillRect(i, y, 1, 1); } } });
  });

  // ── KARLETE.EXE: mensajes del sistema que rompen la cuarta pared ──
  var box = $('#msgbox'), msgText = $('#msg-text'), queue = [], typing = null, current = null, extra = null, autoT = null, hover = false;
  // se cierra solo al rato (salvo con el ratón encima o con un botón extra que pulsar)
  box.addEventListener('mouseenter', function () { hover = true; }); box.addEventListener('mouseleave', function () { hover = false; });
  function autoClose(ms) { clearTimeout(autoT); autoT = setTimeout(function () { if (hover || extra) autoClose(3000); else dismiss(); }, ms); }
  function say(text, act) { queue.push({ t: text, a: act }); if (!current) next(); }
  function next() {
    var item = queue.shift(); current = item ? T(item.t) : null;
    if (extra) { extra.remove(); extra = null; }
    if (!item) { box.hidden = true; return; }
    if (item.a) {   // botón extra (p. ej. «Restaurar» en la papelera)
      extra = document.createElement('a'); extra.className = 'fk-btn fk-btn--ghost'; extra.href = item.a.href; extra.textContent = T(item.a.label);
      $('.msg-actions', box).insertBefore(extra, $('#msg-ok'));
    }
    box.hidden = false; clearInterval(typing); autoClose(7000 + current.length * 30);
    if (reduced) { msgText.textContent = current; return; }
    var i = 0; msgText.textContent = '';
    typing = setInterval(function () { i += 2; msgText.textContent = current.slice(0, i); if (i >= current.length) clearInterval(typing); }, 22);
  }
  function dismiss() { clearInterval(typing); clearTimeout(autoT); current = null; next(); }
  $('#msg-ok').addEventListener('click', dismiss); $('#msg-x').addEventListener('click', dismiss);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) { e.preventDefault(); dismiss(); } });

  // ── Ventanas ──
  var wins = $$('.win'), tasks = $('#tasks');
  var NAMES = { 'fallen-valkyrie': ['exe', 'Fallen Valkyrie'], devlog: ['save', 'Devlog'], published: ['cart', 'Juegos'], origin: ['txt', 'Mi historia'] };
  function activate(w) { wins.forEach(function (o) { o.classList.toggle('active', o === w); }); $$('button', tasks).forEach(function (b) { b.classList.toggle('on', b.dataset.win === w.id); }); }
  function open(id, focusIt) {
    var w = document.getElementById(id); if (!w) return;
    w.hidden = false; activate(w);
    w.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    if (!reduced) { w.classList.remove('flash'); void w.offsetWidth; w.classList.add('flash'); }
    if (focusIt) { var t = w.querySelector('.win-title'); if (t) { t.tabIndex = -1; t.focus({ preventScroll: true }); } }
  }
  var closeLines = [
    '¿Cerrar esto? Ni de broma. Te lo minimizo y hacemos como que no ha pasado nada.',
    'Otra vez la X… La tengo puesta de adorno. Minimizado. Está abajo, en la barra de tareas.',
    'Vale, vale. Minimizado. Pero que sepas que esta ventana te echa de menos.'
  ], closes = 0;
  wins.forEach(function (w) {
    var n = NAMES[w.id] || ['txt', w.id];
    var b = document.createElement('button'); b.type = 'button'; b.dataset.win = w.id;
    b.innerHTML = '<canvas class="ico" data-icon="' + n[0] + '" width="12" height="12" aria-hidden="true"></canvas><span></span>';
    b.querySelector('span').textContent = n[1]; b.title = n[1];
    b.addEventListener('click', function () {
      if (w.hidden || !w.classList.contains('active')) open(w.id); else { w.hidden = true; b.classList.remove('on'); }
    });
    tasks.appendChild(b);
    w.addEventListener('mousedown', function () { activate(w); });
    w.addEventListener('focusin', function () { activate(w); });
    $$('.win-btns button', w).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var act = btn.dataset.act;
        if (act === 'min') { w.hidden = true; b.classList.remove('on'); }
        else if (act === 'max') { w.classList.toggle('max'); }
        else if (act === 'close') { say(closeLines[Math.min(closes++, closeLines.length - 1)]); w.hidden = true; b.classList.remove('on'); }
      });
    });
  });
  // pintar los iconos de la barra (se acaban de crear)
  $$('#tasks canvas.ico').forEach(function (c) {
    var rows = ICONS[c.dataset.icon], x = c.getContext('2d');
    rows.forEach(function (row, y) { for (var i = 0; i < 12; i++) { var p = PAL[row[i]]; if (p) { x.fillStyle = p; x.fillRect(i, y, 1, 1); } } });
  });

  // Menús de las ventanas (Archivo, Editar, Ver, Ayuda): no hacen nada útil, como manda la tradición
  var MENU = {
    archivo: ['Archivo › Guardar. Ya está guardado: aquí todo es un save point.', 'Archivo › Abrir. Ya lo tienes abierto. Estás dentro de mi PC, literalmente.'],
    editar: ['Editar está desactivado. Si tocas algo de aquí, Kirsa se queda sin salto.', 'Ctrl+Z no funciona en la vida real. Créeme, lo he intentado.'],
    ver: ['Ver › Zoom. Si te acercas más a la pantalla, verás los píxeles. Es la idea.', 'Ver › Pantalla completa. Ya estás dentro del monitor, más completa no se puede.'],
    ayuda: ['Ayuda no disponible. Llevo desde 2018 aprendiendo Unity a base de tutoriales: tú también puedes.', 'Ayuda › Acerca de… Freakonia OS v2.0. Hecho por una persona, un perro y demasiadas bebidas energéticas.']
  }, menuN = {};
  $$('.win-menu button').forEach(function (m) {
    m.addEventListener('click', function () { var k = m.dataset.menu, l = MENU[k]; menuN[k] = (menuN[k] || 0) + 1; say(l[(menuN[k] - 1) % l.length]); });
  });

  // ── Escritorio: iconos ──
  $$('.icon[data-open]').forEach(function (ic) {
    ic.addEventListener('click', function (e) {
      e.preventDefault();
      $$('.icon').forEach(function (o) { o.classList.toggle('sel', o === ic); });
      var target = ic.getAttribute('href').slice(1), w = document.getElementById(ic.dataset.open);
      if (w) { w.hidden = false; activate(w); }
      var el = document.getElementById(target) || w;
      el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      if (w && !reduced) { w.classList.remove('flash'); void w.offsetWidth; w.classList.add('flash'); }
      history.replaceState(null, '', '#' + target);
    });
  });
  $$('a[data-open]:not(.icon)').forEach(function (a) { a.addEventListener('click', function () { var w = document.getElementById(a.dataset.open); if (w) { w.hidden = false; activate(w); } }); });
  var folderN = 0, FOLDER = [
    'Esta carpeta está vacía. Como las otras 399.',
    'Sigue vacía. No sé por qué las creo. Es un don.',
    'Nueva carpeta (401). Ups, acabo de crear otra.'
  ];
  var BIN = 'En la papelera hay: «ideas_del_jefe_que_no_funcionaban.txt», «salto_v1_flotaba_demasiado.anim» y «web_antigua.html». Esa última la guardo por nostalgia: ';
  $$('.icon[data-say]').forEach(function (ic) {
    ic.addEventListener('click', function () {
      $$('.icon').forEach(function (o) { o.classList.toggle('sel', o === ic); });
      if (ic.dataset.say === 'folder') say(FOLDER[Math.min(folderN++, FOLDER.length - 1)]);
      else say(BIN + '¿la restauro?', { label: 'Restaurar web_antigua.html', href: 'clasico.html' });
    });
  });

  // ── Menú INICIO ──
  var start = $('#start'), menu = $('#start-menu');
  function menuOpen(v) { menu.hidden = !v; start.setAttribute('aria-expanded', v ? 'true' : 'false'); if (v) { var f = menu.querySelector('a,button'); if (f) f.focus(); } }
  start.addEventListener('click', function (e) { e.stopPropagation(); menuOpen(menu.hidden); });
  document.addEventListener('click', function (e) { if (!menu.hidden && !menu.contains(e.target)) menuOpen(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { e.preventDefault(); menuOpen(false); start.focus(); } });

  // ── Apagar el equipo → pantallazo azul → de vuelta al cuarto ──
  var bsod = $('#bsod');
  function goRoom() { try { sessionStorage.setItem('fk_from', body.dataset.spot); } catch (e) {} location.href = './'; }
  $('#shutdown').addEventListener('click', function () { menuOpen(false); bsod.hidden = false; setTimeout(function () { document.addEventListener('keydown', bsodKey); bsod.addEventListener('click', goRoom); }, 300); });
  function bsodKey(e) { document.removeEventListener('keydown', bsodKey); if (e.key === 'Escape') { e.preventDefault(); bsod.hidden = true; say('Uf, qué susto. Pensaba que te ibas de verdad.'); } else goRoom(); }

  // ── Bandeja: día / noche y reloj ──
  var tb = $('#os-time');
  function paintTime() { tb.textContent = FK.time() === 'day' ? '☀' : '☾'; tb.setAttribute('aria-label', T(FK.time() === 'day' ? 'Es de día. Cambiar a noche' : 'Es de noche. Cambiar a día')); }
  document.addEventListener('fk:i18n', paintTime);
  tb.addEventListener('click', function () { FK.toggleTime(); paintTime(); say(FK.time() === 'night' ? 'Modo madrugada. Las mejores sesiones de devlog salen a esta hora. Y los peores bugs.' : 'Buenos días. He apagado el flexo para ahorrar.'); });
  FK.onTime(paintTime); paintTime();
  function clock() { var d = new Date(); $('#os-clock').textContent = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  clock(); setInterval(clock, 15000);

  // ── Devlog: nombre de fichero de cada partida, contador y «cargar partidas anteriores» ──
  var saves = $$('#savelog .save');
  saves.forEach(function (s) {
    var n = s.id.replace('save-', ''), head = s.querySelector('.save-head');
    if (head) { var f = document.createElement('span'); f.className = 'save-file'; f.textContent = 'SAVE_' + ('0' + n).slice(-2) + '.SAV'; head.insertBefore(f, head.querySelector('.save-date')); }
  });
  var cnt = $('#devlog-count'); if (cnt) cnt.textContent = saves.length + ' partidas guardadas';
  (function () {
    var VISIBLE = 4, btn = $('#savelog-more');
    if (!btn || saves.length <= VISIBLE) return;
    var hidden = saves.slice(VISIBLE);
    function showAll() { hidden.forEach(function (s) { s.hidden = false; }); btn.hidden = true; }
    var target = location.hash && document.getElementById(location.hash.slice(1));
    if (target && hidden.indexOf(target) !== -1) return;
    hidden.forEach(function (s) { s.hidden = true; });
    btn.textContent = '▼ CARGAR PARTIDAS ANTERIORES (' + hidden.length + ')'; btn.hidden = false;
    btn.addEventListener('click', showAll);
    addEventListener('hashchange', function () { var t = document.getElementById(location.hash.slice(1)); if (t && t.hidden) { showAll(); t.scrollIntoView(); } });
  })();

  // ── Hitos = asistente de instalación: barra por segmentos + «Paso X de N» ──
  var track = $('.quest-track');
  if (track) {
    var qs = $$('.quest', track), done = qs.filter(function (q) { return q.classList.contains('done'); }).length;
    var cur = qs.filter(function (q) { return q.classList.contains('current'); })[0];
    var bar = document.createElement('div'); bar.className = 'inst-bar'; bar.setAttribute('aria-hidden', 'true');
    qs.forEach(function (q) { var i = document.createElement('i'); if (q.classList.contains('done')) i.className = 'done'; else if (q === cur) i.className = 'cur'; bar.appendChild(i); });
    var step = document.createElement('p'); step.className = 'inst-step';
    step.setAttribute('data-noi18n', '');
    var paintStep = function () {
      step.textContent = T('Paso') + ' ' + (done + 1) + ' ' + T('de') + ' ' + qs.length + (cur ? ' · ' + T(cur.querySelector('.quest-name').textContent) + ': ' + T(cur.querySelector('.quest-note').textContent).toLowerCase() + '…' : '');
    };
    paintStep(); document.addEventListener('fk:i18n', paintStep);
    track.parentNode.insertBefore(bar, track); track.parentNode.insertBefore(step, track);
  }

  // ── Ventana activa según lo que estás leyendo + comentario de Karlete la primera vez ──
  var LINES = {
    'fallen-valkyrie': 'Esta es mi partida en curso. Si ves algo raro en la captura, no es un bug: es una feature.',
    devlog: 'Mi cuaderno de desarrollo. Cada sesión es un save point. Las de madrugada se notan en la redacción.',
    published: 'Mis dos primeros juegos terminados. Sé amable: los hice cuando aún no sabía que se podía hacer Ctrl+S.',
    origin: 'La parte sentimental. Ponte cómodo, que esto va de cómo empezó todo.'
  }, said = {}, booted = false;
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        activate(e.target);
        if (booted && !said[e.target.id] && LINES[e.target.id]) { said[e.target.id] = 1; say(LINES[e.target.id]); }
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    wins.forEach(function (w) { io.observe(w); });
  }
  activate(wins[0]);

  // ── Arranque (POST de la BIOS), una vez por sesión ──
  var POST = [
    'FREAKTRON BIOS v2.0  ·  (C) Freakonia Systems',
    '',
    'CPU: cerebro de Karlete @ 3 latas/hora ......... OK',
    'Memoria: 640K ........................ OK (con eso debería bastar)',
    'Teclado ............................... OK (con migas)',
    'Mando ................................. OK',
    'Detectando visitante .................. 1 encontrado 👀',
    'Llave del desván, 6ª letra ............ R',
    'Cargando Unity 2D ..................... OK',
    'Cargando FALLEN_VALKYRIE.EXE .......... OK',
    '',
    'Iniciando Freakonia OS...'
  ];
  var bootEl = $('#boot'), force = new URLSearchParams(location.search).get('boot') === '1';
  var seen = false; try { seen = sessionStorage.getItem('fk_boot') === '1'; } catch (e) {}
  function welcome() {
    booted = true;
    var w = location.hash && document.getElementById(location.hash.slice(1));
    say(w && w.closest('.win') && w.closest('.win').id !== 'fallen-valkyrie'
      ? 'Has entrado directo a una ventana. Así me gusta, sin rodeos. (Estás dentro del monitor de mi PC, por cierto.)'
      : 'Bienvenido a mi PC. Sí, el del cuarto: ahora estás DENTRO del monitor. Toca lo que quieras, que para eso está.');
  }
  if (bootEl && (force || !seen) && !reduced && !location.hash) {
    try { sessionStorage.setItem('fk_boot', '1'); } catch (e) {}
    bootEl.hidden = false;
    var pre = $('#boot-text'), li = 0, ended = false;
    var endBoot = function () {
      if (ended) return; ended = true; bootEl.hidden = true;
      document.removeEventListener('keydown', endBoot); bootEl.removeEventListener('click', endBoot);
      setTimeout(welcome, 250);
    };
    document.addEventListener('keydown', endBoot); bootEl.addEventListener('click', endBoot);
    (function line() {
      if (ended) return;
      if (li >= POST.length) { setTimeout(endBoot, 700); return; }
      pre.textContent += T(POST[li++]) + '\n';
      setTimeout(line, li === 1 ? 300 : 170);
    })();
  } else setTimeout(welcome, 400);

  // ── Salvapantallas: si no tocas nada en 70 s, rebota el logo (y cambia de color al chocar) ──
  var saver = $('#saver'), logo = $('#saver-logo'), idleT = null, raf = null;
  var COLORS = ['gaming', 'warhammer', 'esports', 'gamedev', 'magic', 'nba', 'got', 'rol'], ci = 0;
  function saverOff() { if (!saver.hidden) { saver.hidden = true; cancelAnimationFrame(raf); } clearTimeout(idleT); idleT = setTimeout(saverOn, 70000); }
  function saverOn() {
    if (reduced || document.hidden || !bsod.hidden) return;
    saver.hidden = false;
    var x = 40, y = 40, vx = 2, vy = 1.6;
    (function step() {
      var W = innerWidth - logo.offsetWidth, H = innerHeight - logo.offsetHeight, hit = false;
      x += vx; y += vy;
      if (x <= 0 || x >= W) { vx = -vx; hit = true; x = Math.max(0, Math.min(W, x)); }
      if (y <= 0 || y >= H) { vy = -vy; hit = true; y = Math.max(0, Math.min(H, y)); }
      if (hit) { ci = (ci + 1) % COLORS.length; logo.style.background = 'var(--t-' + COLORS[ci] + ')'; logo.style.color = 'var(--t-' + COLORS[ci] + '-on)'; }
      logo.style.transform = 'translate(' + Math.round(x / 4) * 4 + 'px,' + Math.round(y / 4) * 4 + 'px)';
      raf = requestAnimationFrame(step);
    })();
  }
  ['mousemove', 'keydown', 'scroll', 'touchstart', 'click'].forEach(function (ev) { addEventListener(ev, saverOff, { passive: true }); });
  saverOff();

  // ── La pestaña también habla ──
  var baseTitle = document.title;
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) document.title = T('¡No apagues el PC! 💾');
    else { document.title = T('Guardando partida…'); setTimeout(function () { document.title = baseTitle; }, 1800); }
  });
})();
