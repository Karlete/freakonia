/* Freakonia 2.0 · EL CUARTO — interacción, datos en vivo, sonido, logros, inventario.
   Requiere: js/articles-index.js, js/gaming-history.js, js/room-i18n.js, js/room-anim.js */
(function () {
  'use strict';
  var W = 448, H = 264, ROOT = '';   // la portada vive en la raíz
  var ART_V = 10;
  // Idioma: el mismo que el resto de la web (localStorage 'sp-lang'). El español es la base.
  var LANG = 'es'; try { LANG = localStorage.getItem('sp-lang') === 'en' ? 'en' : 'es'; } catch (e) {}
  var I18N = (LANG === 'en' && window.ROOM_I18N && ROOM_I18N.en) || null;
  function tr(es, vars) {
    var out = (I18N && I18N.str[es]) || es;
    if (vars) Object.keys(vars).forEach(function (k) { out = out.split('{' + k + '}').join(vars[k]); });
    return out;
  }
  document.documentElement.lang = LANG;                       // subir cada vez que se regenere el arte (caché del navegador)
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasHover = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (hasHover) document.body.classList.add('has-hover');

  // ── Datos reales: el cuarto es el dashboard ──────────────────────────
  var ARTS = (typeof ARTICLES_INDEX !== 'undefined') ? ARTICLES_INDEX : [];
  function parseDate(s) { var p = (s || '').split('/'); return p.length === 3 ? new Date(+p[2], +p[1] - 1, +p[0]) : null; }
  function latest(topic) { for (var i = 0; i < ARTS.length; i++) if (!topic || ARTS[i].topic === topic) return ARTS[i]; return null; }
  function cut(t, n) { return t.length > n ? t.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : t; }
  function ephemeris() {
    if (typeof GAMING_HISTORY === 'undefined') return '';
    for (var back = 0; back < 7; back++) {
      var d = new Date(Date.now() - back * 864e5), k = String(d.getDate()).padStart(2, '0') + '-' + String(d.getMonth() + 1).padStart(2, '0');
      var ev = GAMING_HISTORY[k];
      if (ev && ev.length) return (ev[0].emoji || '📅') + ' ' + (back === 0 ? 'Un día como hoy' : 'Hace ' + back + (back === 1 ? ' día' : ' días') + ', pero en') + ' ' + ev[0].year + ': ' + ev[0].text;
    }
    return '📅 Esta semana no hay efemérides apuntadas. Raro.';
  }
  function headline(topic, prefix) {
    var a = latest(topic); return a ? prefix + ' «' + cut(a.title, 95) + '»' : '';
  }

  // ── Zonas del cuarto (el número es el gris del mapa mask.png / 8) ───
  var SPOTS = {
    1: { name: 'la tele y la consola', key: 'Gaming', use: 'Encender la consola', href: 'gaming.html', live: function () { return headline('gaming', tr('📺 Ahora en la tele:')); },
         looks: ['Mi tele de tubo. Pesa como un enano de Khazad-dûm y sigue funcionando mejor que muchas teles planas.',
                 'El cartucho rojo lleva soplado más veces que velas de cumpleaños tiene mi abuela.',
                 'No, no te dejo el mando. Bueno… igual sí. Pero el mío es el rojo.'] },
    2: { name: 'la mesa de pintar', key: 'Warhammer', use: 'Sentarse a pintar', href: 'warhammer.html', live: function () { return headline('warhammer', tr('⚔️ Última del Viejo Mundo:')); },
         looks: ['Mi mesa de pintar. El regimiento de Bretonia lleva así desde 2019.',
                 'Ese de rojo es el Gran Maestre. No lo toques, la pintura está fresca.',
                 'He dicho que no.',
                 '…vale, sí, lleva fresca desde 2019 también.'] },
    3: { name: 'el tocho de Java', key: 'Java', use: 'Abrir el tocho', href: 'java.html',
         looks: ['La Biblia de Java. Mil páginas de tapa dura… bueno, en realidad es una web. Pero ocupa la mesa igual.',
                 'Está abierta por el capítulo de Optional. Tiene un cerco de café justo encima del NullPointerException. Es la página más consultada.',
                 'La escribí yo. Es gratis. Sí, de verdad: ni registro, ni anuncios.'] },
    4: { name: 'el flexo', key: 'Día / noche', use: 'Darle al interruptor', action: 'lamp',
         looks: ['Mi flexo. A las 3 de la mañana es la única luz del cuarto. Y del barrio.',
                 'Si le das, cambias la hora del cuarto. Sí, tengo ese poder.'] },
    5: { name: 'la estantería', key: 'Juego de Tronos', use: 'Coger un libro', href: 'got.html', live: function () { return headline('got', tr('🐉 Desde Poniente:')); },
         looks: ['Mi estantería. Faltan dos libros de Canción de Hielo y Fuego… y no son los que he prestado.',
                 'Winter is coming. El libro, no tanto.'] },
    6: { name: 'los dados', key: 'Rol', use: 'Tirar los dados', href: 'rol.html', action: 'dice', live: function () { return headline('rol', tr('🎲 En la mesa de rol:')); },
         looks: ['Mi tirada completa: d4, dos d6, d8 y el d20 rojo. El d20 está maldito: solo saca unos cuando juego yo.',
                 'El d4 lo dejo en el borde de la estantería a propósito. Si se cae, es una trampa para pies descalzos. La más letal del rol.',
                 'Tíralos y te llevan a la mesa de rol. Si sacas un crítico, con honores.'] },
    7: { name: 'el póster de Godzilla', key: 'Ficha friki', use: 'Aceptar su reto', href: 'quiz.html',
         looks: ['Godzilla. El rey de los monstruos. Lleva ahí colgado desde que vi la primera peli y no ha pagado ni un mes de alquiler.',
                 'Antes había un caballero en este póster. Godzilla se lo comió. Ahora es él quien te hace la ficha de friki, con foto y todo.',
                 '…¿ves cómo le brillan las aletas? Está cargando el aliento atómico. Acepta el reto antes de que dispare.'] },
    8: { name: 'el póster del balón', key: 'NBA', use: 'Tirar a canasta', href: 'nba.html', live: function () { return headline('nba', tr('🏀 Última de la NBA:')); },
         looks: ['Mi póster de baloncesto. Cada noche de playoffs le enciendo una vela.',
                 'Tranqui, la vela es de mentira. El sufrimiento, no.'] },
    9: { name: 'la minicadena', key: 'Social', use: 'Darle al play', href: 'social.html',
         looks: ['Mi minicadena de tres pisos. Doble pletina, ecualizador y un CD rayado que solo suena en la pista 3.',
                 'Si la enciendes, sale todo lo que comparto por ahí. A todo volumen.'] },
    10: { name: 'el calendario', key: 'Efemérides', use: 'Arrancar la hoja', action: 'ephemeris', live: function () { return YEAR_NEW ? tr('📅 He metido todo mi 2026 en el calendario. Arranca la hoja y entra.') : ephemeris(); },
         looks: ['El calendario. Hoy está marcado en rojo, como los días de lanzamiento.',
                 'Cada día tiene su historia friki. Literalmente: la tengo apuntada.'] },
    11: { name: 'los post-its', key: 'Devlog', use: 'Leer los post-its', href: 'gamedev.html#devlog',
         live: function () { var d = window.FK_STATE && FK_STATE.devlogDate; if (!d) return ''; var n = Math.floor((Date.now() - d.getTime()) / 864e5);
           return tr('💾 Último guardado de Fallen Valkyrie: {when}{fresh}.', { when: n <= 0 ? tr('hoy') : n === 1 ? tr('ayer') : tr('hace {n} días', { n: n }), fresh: n <= 10 ? tr(' (post-it azul recién pegado)') : '' }); },
         looks: ['Post-its con ideas para Fallen Valkyrie. Uno dice «arreglar el salto». Lleva ahí seis meses.',
                 'El rosa dice «NO TOCAR EL CÓDIGO A LAS 3 AM». Es de las 3 AM.'] },
    12: { name: 'la ventana', key: 'Asomarse', use: 'Asomarse', action: 'window',
         looks: ['Por la ventana se ve el mundo. Gráficos increíbles; la jugabilidad, regular.',
                 'De noche se ven las luces de la ciudad. O eso, o hay un dragón.'] },
    13: { name: 'la papelera', key: 'Papelera', use: 'Rebuscar', action: 'bin',
         looks: ['La papelera. Dos bolas de papel fuera: mi porcentaje de acierto en triples, más o menos.',
                 'Aquí van los diseños viejos de esta web. Lluvia de píxeles incluida.',
                 '¿Sigues rebuscando en la basura? Respeto.'] },
    14: { name: 'Kinder', key: 'Mascota', use: 'Acariciar', action: 'pet',
         looks: ['Es Kinder, mi perrete. Duerme 20 horas al día y las otras 4 vigila que nadie toque las miniaturas.',
                 'Es negro como el fondo de pantalla de los 90. De noche solo lo encuentras por los ronquidos.',
                 'Si le dices «paseo» se despierta. Si le dices «Warhammer», no.'] },
    15: { name: 'la silla', key: 'Sobre mí', use: 'Sentarse', href: '#sobre-mi',
         looks: ['Mi silla. Aquí paso las horas entre Unity, el pincel y la NBA.',
                 'Siéntate y te cuento quién soy. Es corto, lo prometo.'] },
    16: { name: 'la consola portátil', key: 'Esports', use: 'Echar una partida', href: 'esports.html', live: function () { return headline('esports', tr('🏆 Última de esports:')); },
         looks: ['Una portátil con las pilas a medias. El modo competitivo de los 90.',
                 'Con esto entrenaba para unos esports que aún no existían.'] },
    17: { name: 'las plantas', key: 'Regar', use: 'Regar', action: 'water',
         looks: ['Mis plantas. Jubilé la grande de la esquina para meter la tele culona y, por remordimiento, compré cuatro pequeñas.',
                 'Les hablo mientras pinto. Saben más de Warhammer que muchos foros.',
                 'La de la estantería está ahí para vigilar los libros. Lleva años esperando The Winds of Winter, como yo.'] },
    19: { name: 'Karlete', key: 'El dueño', use: 'Preguntarle qué hay de nuevo', action: 'talk',
         looks: ['¡Ey! Estoy dando la última capa al Gran Maestre. No me tiembles la mesa.',
                 'Si buscas algo, pregúntame. Si buscas el mando rojo, no está. (Está.)',
                 'Me pillas pintando, pero tengo la web abierta en la cabeza. Dime.'] },
    18: { name: 'el acuario', key: 'Mascotas', use: 'Dar de comer', action: 'feed',
         looks: ['Mi acuario. Se llaman Píxel, Byte y Bug. Bug siempre nada al revés.',
                 'Les pongo la minicadena por las noches. Bailan, te lo juro.',
                 'No, no son un salvapantallas. Bueno… un poco sí.'] },
    20: { name: 'el PC', key: 'GameDev', use: 'Abrir Unity', href: 'gamedev.html', live: function () { return headline('gamedev', tr('🎮 Último de gamedev:')); }, topic: 'gamedev',
         looks: ['Mi PC. Caja beige, monitor de tubo y un ventilador que suena como un dragón con asma.',
                 'Aquí nace Fallen Valkyrie. El LED verde significa «compila». Casi siempre.',
                 'No mires el escritorio. Tiene 400 carpetas llamadas «nueva carpeta».'] },
    21: { name: 'la carpeta de Magic', key: 'Magic', use: 'Abrir un sobre', href: 'magic.html', live: function () { return headline('magic', tr('✨ Del multiverso:')); }, topic: 'magic',
         looks: ['Mi carpeta de cartas. Ordenada por colores, como debe ser. Las raras, en fundas dobles.',
                 'Ese sobre está sin abrir. Lo guardo para un día especial. O para el viernes.'] },
    22: { name: 'el corcho', key: 'News', use: 'Leer los recortes', href: 'news.html', live: function () { return headline(null, tr('🗞️ Recorte más reciente:')); }, topic: '*',
         looks: ['Mi corcho de noticias. Si sale algo gordo en el mundo friki, acaba aquí con chincheta roja.',
                 'Las chinchetas rojas son lo nuevo. Las que no tienen chincheta son de cuando aún no había chinchetas.'] },
    23: { name: 'la tele culona', key: 'Nostalgia TV', use: 'Ver la tele', href: 'nostalgia.html', live: function () { return nostalgiaNow(); },
         looks: ['La tele del salón de mis padres. Culona, de madera y con antena de cuernos. Si no se ve, un golpe.',
                 'Ahí echan los dibujos de la merienda. En directo. Si llegas tarde, te lo has perdido.',
                 'El vídeo de abajo se come las cintas. Es parte de su encanto.'] },
    30: { name: 'el póster de Kawaii BI', key: 'Power BI', use: 'Ver cómo lo hace una profesional', href: 'https://kawaiibi.es/', ext: true, live: function () { return tr('🌸 kawaiibi.es · se abre en otra pestaña'); },
         looks: ['El póster de Kawaii BI, la web de mi compañera de vida y mi súper apoyo. Es MVP de Microsoft. Yo soy MVP de dejar miniaturas a medias.',
                 'Hace magia con Power BI. Le pedí un informe de mis horas de juego y ahora tengo que dar explicaciones.',
                 'El perrete del póster es Kinder. A mí me cobra en chuches; a ella le hace de modelo gratis.',
                 'Es lo único de este cuarto que está actualizado, documentado y funciona.'] }
  };
  // Lo que echan ahora en el canal 1 de Nostalgia TV (misma cuenta que programAt() de js/nostalgia-tv.js: bloques de 30 min)
  function nostalgiaNow() {
    if (typeof NT_PROGRAMAS === 'undefined') return '';
    var d = new Date(), h = d.getHours(); if (h >= 3 && h < 7) return tr('📺 Ahora: carta de ajuste. Vete a la cama.');
    var list = NT_PROGRAMAS.filter(function (p) { return p.ch === 1; }), m = Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 60000), slot = Math.floor(m / 30);
    return tr('📺 Ahora en el 1:') + ' ' + list[slot % list.length].t;
  }
  if (I18N) Object.keys(I18N.spots).forEach(function (k) { if (SPOTS[k]) Object.keys(I18N.spots[k]).forEach(function (f) { SPOTS[k][f] = I18N.spots[k][f]; }); });
  // Topic de cada objeto (para las marcas «!» de novedades). «ia» no tiene objeto: avisa en el corcho (22)
  var TOPIC_SPOT = { gaming: 1, warhammer: 2, rol: 6, got: 5, nba: 8, esports: 16, gamedev: 20, magic: 21 };

  // ── Elementos ────────────────────────────────────────────────────────
  var body = document.body, stage = document.getElementById('stage');
  var hl = document.getElementById('hl'), hctx = hl.getContext('2d');
  var dark = document.getElementById('dark'), dctx = dark.getContext('2d');
  var cursorEl = document.getElementById('cursor');
  var line = document.getElementById('action-line');
  var dlg = document.getElementById('dialog'), dlgWho = document.getElementById('dlg-who'),
      dlgText = document.getElementById('dlg-text'), dlgLive = document.getElementById('dlg-live'),
      dlgUse = document.getElementById('dlg-use'), dlgClose = document.getElementById('dlg-close'),
      dlgOpts = document.getElementById('dlg-opts');
  var toastEl = document.getElementById('toast');

  // ── Estado guardado (localStorage, sin cookies) ──────────────────────
  var save = {};
  try { save = JSON.parse(localStorage.getItem('fk_room') || '{}'); } catch (e) {}
  save.visits = (save.visits || 0) + 1; save.seen = save.seen || []; save.looks = save.looks || {}; save.ach = save.ach || [];
  var lastVisit = save.last ? new Date(save.last) : null; save.last = Date.now();
  // Días distintos en los que has venido (para las rachas), los últimos 30
  var todayKey = (function (d) { return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); })(new Date());
  save.days = (save.days || []).filter(function (k) { return k !== todayKey; }).concat(todayKey).slice(-30);
  save.q = save.q || {}; save.qr = save.qr || {}; save.qAsked = save.qAsked || {};
  function persist() { try { localStorage.setItem('fk_room', JSON.stringify(save)); } catch (e) {} }
  persist();

  // ── Temporadas: el cuarto cambia con el calendario real (?temporada=navidad|halloween|orgullo para probar) ──
  window.FK_SEASON = (function (d) {
    var q = new URLSearchParams(location.search).get('temporada'); if (q) return q === 'no' ? null : q;
    var m = d.getMonth() + 1, day = d.getDate();
    if (m === 12 || (m === 1 && day <= 6)) return 'navidad';
    if ((m === 10 && day >= 25) || (m === 11 && day === 1)) return 'halloween';
    if (m === 5 && day === 25) return 'orgullo';
    return null;
  })(new Date());

  // ── Día / noche según la hora real ───────────────────────────────────
  var forced = new URLSearchParams(location.search).get('t');
  function realTime() { var h = new Date().getHours(); return (h >= 8 && h < 20) ? 'day' : 'night'; }
  var ready = false;
  // Solo se descarga la imagen del cuarto de la hora actual; la otra, cuando haga falta
  function ensureRoomImg(t) {
    var im = document.querySelector('.room-' + t);
    if (im && !im.getAttribute('src')) im.src = 'assets/room/room_' + t + '_x1.webp?v=' + ART_V;
  }
  function setTime(t) {
    ensureRoomImg(t);
    body.dataset.time = t;
    if (!ready) return;
    drawCursor(currentSpot); highlight(currentSpot);
    if (t === 'night' && hasHover) drawDark(-999, -999);
    ambientMix(1.2);
    buildIcons();
  }
  setTime(forced === 'day' || forced === 'night' ? forced : (sessionStorage.getItem('fk_time') || realTime()));
  // La otra hora se descarga cuando la página ya ha cargado (respiración de Kinder y cambio con el flexo)
  addEventListener('load', function () { setTimeout(function () { ensureRoomImg('day'); ensureRoomImg('night'); }, 800); });

  // ── Idioma: textos fijos de la página + botón ES/EN ───────────────────
  if (I18N) Array.prototype.forEach.call(document.querySelectorAll('[data-i18n]'), function (el) {
    var v = I18N.html[el.getAttribute('data-i18n')]; if (v) el.innerHTML = v;
  });
  var btnLang = document.getElementById('btn-lang');
  if (btnLang) {
    btnLang.textContent = LANG === 'en' ? 'ES' : 'EN';
    btnLang.title = LANG === 'en' ? 'Cambiar a español' : 'Switch to English';
    btnLang.addEventListener('click', function () {
      try { localStorage.setItem('sp-lang', LANG === 'en' ? 'es' : 'en'); } catch (e) {}
      location.reload();
    });
  }

  // ── Últimos recortes: el corcho ──────────────────────────────────────
  // Cada recorte lleva su foto «pixelada» como el cuarto (canvas pequeño + tramado),
  // la banda y la chincheta del color de su sección, y al pasar por encima
  // se ilumina en el cuarto el objeto de esa sección.
  var clipsEl = document.getElementById('clips');
  var TOPIC_VAR = { gaming: 1, esports: 1, nba: 1, warhammer: 1, got: 1, magic: 1, rol: 1, gamedev: 1, ia: 1 };
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pixelPhoto(src, box, big) {
    var im = new Image();
    im.onload = function () {
      var w = big ? 128 : 80, h = big ? 72 : 45, c = document.createElement('canvas'); c.width = w; c.height = h;
      var x = c.getContext('2d');
      if (/\/news\/cuarto\//.test(src)) {   // dibujo del cuarto (_gen_news_art.py): ya es pixel art, va sin tramado
        c.width = 160; c.height = 90; x.imageSmoothingEnabled = false; x.drawImage(im, 0, 0, 160, 90); box.innerHTML = ''; box.appendChild(c); return;
      }
      var r = im.width / im.height, sw = im.width, sh = im.height, sx = 0, sy = 0;
      if (r > w / h) { sw = im.height * w / h; sx = (im.width - sw) / 2; } else { sh = im.width * h / w; sy = (im.height - sh) / 2; }
      x.drawImage(im, sx, sy, sw, sh, 0, 0, w, h);
      var d = x.getImageData(0, 0, w, h), p = d.data, lv = 6, step = 255 / (lv - 1);
      for (var i = 0; i < p.length; i += 4) {   // posterizado con tramado ordenado (Bayer 4×4)
        var px = (i / 4) % w, py = ((i / 4) / w) | 0, t = (BAYER[(py % 4) * 4 + px % 4] / 16 - 0.5) * step * 0.55;
        for (var k = 0; k < 3; k++) p[i + k] = Math.max(0, Math.min(255, Math.round((p[i + k] + t) / step) * step));
      }
      x.putImageData(d, 0, 0); box.innerHTML = ''; box.appendChild(c);
    };
    im.src = src;
  }
  function relDay(d) { var n = Math.floor(daysSince(d)); return n <= 0 ? tr('hoy') : n === 1 ? tr('ayer') : tr('hace {n} días', { n: n }); }
  function renderClips() { if (clipsEl) ARTS.slice(0, 6).forEach(function (a, idx) {
    var d = parseDate(a.date), topic = TOPIC_VAR[a.topic] ? a.topic : 'gaming';
    var li = document.createElement('li'), el = document.createElement('a');
    el.className = 'clip'; el.href = 'articles/' + a.id + '.html';
    el.style.setProperty('--tc', 'var(--t-' + topic + ')'); el.style.setProperty('--ton', 'var(--t-' + topic + '-on)');
    var th = document.createElement('span'); th.className = 'thumb';
    th.innerHTML = '<span class="emoji" aria-hidden="true"></span>'; th.firstChild.textContent = a.emoji || '🗞️';
    var cb = document.createElement('span'); cb.className = 'cb';
    var kick = document.createElement('span'); kick.className = 'kick';
    var band = document.createElement('span'); band.className = 'band'; band.textContent = tr(a.badgeLabel || a.topic);
    var when = document.createElement('time'); when.className = 'when'; when.textContent = d ? relDay(d) : (a.date || '');
    if (d) when.dateTime = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    kick.appendChild(band); kick.appendChild(when);
    var hl = document.createElement('span'); hl.className = 'hl'; hl.textContent = a.title;
    var sum = document.createElement('span'); sum.className = 'sum'; sum.textContent = a.summary || '';
    cb.appendChild(kick); cb.appendChild(hl); cb.appendChild(sum);
    el.appendChild(th); el.appendChild(cb);
    if (d && (d.getTime() > cutoff || daysSince(d) <= 3)) {
      var stp = document.createElement('span'); stp.className = 'stamp'; stp.textContent = tr('¡nuevo!'); el.appendChild(stp);
    }
    var spot = TOPIC_SPOT[a.topic] || 22;
    function on() { highlight(spot); line.innerHTML = '<span class="verb">' + tr('Leer') + '</span> '; line.appendChild(document.createTextNode('«' + cut(a.title, 70) + '»')); }
    function off() { highlight(0); line.innerHTML = '&nbsp;'; }
    el.addEventListener('mouseenter', on); el.addEventListener('focus', on);
    el.addEventListener('mouseleave', off); el.addEventListener('blur', off);
    li.appendChild(el); clipsEl.appendChild(li);
    if (a.img) pixelPhoto(a.img, th, idx === 0);
  }); }

  requestAnimationFrame(function () { requestAnimationFrame(function () { body.classList.remove('boot'); }); });

  function tickClock() {
    var d = new Date(), hh = String(d.getHours()).padStart(2, '0'), mm = String(d.getMinutes()).padStart(2, '0');
    document.getElementById('clock').textContent = (body.dataset.time === 'day' ? '☀ ' : '☾ ') + hh + ':' + mm;
  }
  setInterval(tickClock, 10000);

  // ── Presencia de Karlete: fecha de la última publicación ─────────────
  var newest = ARTS.length ? parseDate(ARTS[0].date) : null;
  var daysAway = newest ? Math.floor((Date.now() - newest.getTime()) / 864e5) : 99;
  var kParam = new URLSearchParams(location.search).get('k');
  var karlOnline = kParam === '1' ? true : kParam === '0' ? false : daysAway <= 2;
  var karlHome = false;   // el muñeco de Karlete NO sale en el cuarto (decisión 10/12/2026); solo el aviso de texto
  function paintPresence() { document.getElementById('presence').textContent = tr(karlOnline ? '● Karlete: conectado' : '○ Karlete: ha ido a por pizza'); }
  paintPresence();

  // ── Novedades: «!» sobre los objetos cuya sección tiene noticias nuevas ──
  var cutoff = lastVisit ? lastVisit.getTime() : Date.now() - 30 * 864e5;
  if (new URLSearchParams(location.search).get('nuevo') === 'todo') cutoff = 0;
  save.cleared = save.cleared || {};
  var NEWS_SPOTS = {};
  ARTS.forEach(function (a) {
    var d = parseDate(a.date), id = TOPIC_SPOT[a.topic]; if (!d) return;
    var t = d.getTime();
    if (t > cutoff) { if (id) NEWS_SPOTS[id] = Math.max(NEWS_SPOTS[id] || 0, t); NEWS_SPOTS[22] = Math.max(NEWS_SPOTS[22] || 0, t); }
  });
  // El calendario de 2026 (2026.html) se anuncia hasta el 15 de enero
  var YEAR_NEW = Date.now() < new Date(2027, 0, 16).getTime();
  if (YEAR_NEW) NEWS_SPOTS[10] = new Date(2026, 11, 31).getTime();
  Object.keys(NEWS_SPOTS).forEach(function (k) { if ((save.cleared[k] || 0) >= NEWS_SPOTS[k]) delete NEWS_SPOTS[k]; });
  window.FK_NEWS = NEWS_SPOTS;

  // ── Estados del cuarto según el contenido (el cuarto ES el dashboard) ──
  // ?estado=todo fuerza todos los estados para revisarlos.
  var forceAll = new URLSearchParams(location.search).get('estado') === 'todo';
  function daysSince(d) { return d ? (Date.now() - d.getTime()) / 864e5 : 999; }
  function lastOf(topic) { var a = latest(topic); return a ? parseDate(a.date) : null; }
  var week = ARTS.filter(function (a) { return daysSince(parseDate(a.date)) <= 7; }).length;
  window.FK_STATE = {
    pins: forceAll ? 5 : Math.min(5, week),                                  // chinchetas rojas = noticias de la última semana
    freshClip: forceAll || daysSince(ARTS[0] && parseDate(ARTS[0].date)) <= 3, // recorte recién clavado
    magic: forceAll || daysSince(lastOf('magic')) <= 7,                      // el sobre brilla
    tv: forceAll || daysSince(lastOf('gaming')) <= 3,                       // «¡NUEVO!» en la tele
    devlog: forceAll                                                         // post-it nuevo (se rellena al leer gamedev.html)
  };
  // presence.json (lo genera _gen_presence.js al cerrar cada sesión): último save point del devlog
  // y última publicación de cualquier tipo → aviso «conectado / ha ido a por pizza» y post-it azul.
  function isoDate(v) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(v || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  if (window.fetch) fetch(ROOT + 'presence.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (p) {
    if (!p) return;
    var dv = isoDate(p.lastDevlog), lp = isoDate(p.lastPublish);
    if (dv) { FK_STATE.devlogDate = dv; if (!forceAll) FK_STATE.devlog = daysSince(dv) <= 10; }
    if (lp && kParam !== '0' && kParam !== '1') {
      daysAway = Math.floor(daysSince(lp)); karlOnline = daysAway <= 2; paintPresence();
    }
  }).catch(function () {});

  // ── Escala entera del escenario: js/room-fit.js (se carga al abrir <body>) ──
  var touch = matchMedia('(hover: none)').matches, fit = window.fkFit || function () {};
  addEventListener('resize', function () { var was = body.classList.contains('land'); fit(); if (was !== body.classList.contains('land')) buildIcons(); }); fit();

  // ── Mapa de zonas ────────────────────────────────────────────────────
  // mask.png: gris = id × 8. Ids 1-23 y 30 = objetos clicables; 24-29 = regiones animadas
  // (pantalla de la tele, agua del acuario, cielo de la ventana, display de la minicadena),
  // que pertenecen a un objeto «padre» para el ratón.
  var PARENT = { 24: 1, 25: 18, 26: 12, 27: 9, 28: 20, 29: 23 };
  var mask = null, raw = null, bbox = {}, regionCanvas = {};
  var mimg = new Image();
  mimg.onload = function () {
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var x = c.getContext('2d'); x.drawImage(mimg, 0, 0);
    var d = x.getImageData(0, 0, W, H).data; mask = new Uint8Array(W * H); raw = new Uint8Array(W * H);
    for (var i = 0; i < W * H; i++) {
      var id = d[i * 4 + 3] > 128 ? Math.round(d[i * 4] / 8) : 0; raw[i] = id;
      var p = PARENT[id] || id; mask[i] = p;
      [id, p].forEach(function (k) {
        if (!k) return; var px = i % W, py = (i / W) | 0, b = bbox[k] || (bbox[k] = { x0: W, y0: H, x1: 0, y1: 0 });
        if (px < b.x0) b.x0 = px; if (px > b.x1) b.x1 = px; if (py < b.y0) b.y0 = py; if (py > b.y1) b.y1 = py;
      });
    }
    // Una máscara recortable por región animada
    Object.keys(PARENT).forEach(function (k) {
      var rc = document.createElement('canvas'); rc.width = W; rc.height = H;
      var rx = rc.getContext('2d'), im = rx.createImageData(W, H);
      for (var j = 0; j < W * H; j++) if (raw[j] === +k) im.data[j * 4 + 3] = 255;
      rx.putImageData(im, 0, 0); regionCanvas[k] = rc;
    });
    if (karlHome) {
      var ki = document.getElementById('karl-day'), applyKarl = function () {
        var kc = document.createElement('canvas'); kc.width = W; kc.height = H;
        var kx = kc.getContext('2d'); kx.drawImage(ki, 0, 0); var kd = kx.getImageData(0, 0, W, H).data;
        for (var j = 0; j < W * H; j++) if (kd[j * 4 + 3] > 128) { mask[j] = 19; var qx = j % W, qy = (j / W) | 0, kb = bbox[19] || (bbox[19] = { x0: W, y0: H, x1: 0, y1: 0 });
          if (qx < kb.x0) kb.x0 = qx; if (qx > kb.x1) kb.x1 = qx; if (qy < kb.y0) kb.y0 = qy; if (qy > kb.y1) kb.y1 = qy; }
      };
      if (ki.complete && ki.naturalWidth) applyKarl(); else ki.addEventListener('load', applyKarl);
    }
    window.FKMAP = { bbox: bbox, region: regionCanvas, karlHome: karlHome, raw: raw };
    // Vuelves de una página interior: el cuarto se aleja desde el objeto del que sales
    var from = null; try { from = sessionStorage.getItem('fk_from'); sessionStorage.removeItem('fk_from'); } catch (e) {}
    var fb = from && bbox[+from];
    if (fb && !reduced) {
      stage.style.transformOrigin = ((fb.x0 + fb.x1) / 2 / W * 100) + '% ' + ((fb.y0 + fb.y1) / 2 / H * 100) + '%';
      stage.style.transform = 'scale(4)'; void stage.offsetWidth;
      stage.classList.add('zoom');
      requestAnimationFrame(function () { stage.style.transform = ''; setTimeout(function () { stage.classList.remove('zoom'); }, 500); });
    }
    buildIcons();
    if (window.Anim) Anim.start(); else document.addEventListener('DOMContentLoaded', function () { Anim.start(); });   // la máscara puede venir de caché antes que room-anim.js
  };
  mimg.src = 'assets/room/mask.png?v=' + ART_V;
  function spotAt(px, py) { return (mask && px >= 0 && py >= 0 && px < W && py < H) ? mask[py * W + px] : 0; }

  // Contorno del objeto bajo el cursor
  function highlight(id) {
    hctx.clearRect(0, 0, W, H); if (!id || !mask) return;
    var img = hctx.createImageData(W, H), d = img.data;
    var col = body.dataset.time === 'day' ? [242, 193, 78] : [240, 160, 75];
    for (var y = 1; y < H - 1; y++) for (var x = 1; x < W - 1; x++) {
      var i = y * W + x; if (mask[i] !== id) continue;
      var edge = mask[i - 1] !== id || mask[i + 1] !== id || mask[i - W] !== id || mask[i + W] !== id;
      var o = i * 4;
      if (edge) { d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255; }
      else { d[o] = 255; d[o + 1] = 255; d[o + 2] = 255; d[o + 3] = 28; }
    }
    hctx.putImageData(img, 0, 0);
  }

  // Noche: el cursor es la luz (foco escalonado, en píxeles de verdad)
  var darkImg = dctx.createImageData(W, H);
  function drawDark(cx, cy) {
    var d = darkImg.data;
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var dx = x - cx, dy = (y - cy) * 1.15, r = dx * dx + dy * dy, a;
      a = r < 26 * 26 ? 0 : r < 34 * 34 ? 40 : r < 44 * 44 ? 70 : 95;
      var o = (y * W + x) * 4; d[o] = 12; d[o + 1] = 10; d[o + 2] = 18; d[o + 3] = a;
    }
    dctx.putImageData(darkImg, 0, 0);
  }

  // Cursor de mano pixelada (dibujado en código, 11x13)
  var HAND = ['....XX.....', '...X..X....', '...X..X....', '...X..XXX..', '...X..X..XX', '.XXX..X..X.X', 'X..X.......X', 'X..........X', '.X.........X', '..X........X', '...X......X.', '....X.....X.', '....XXXXXX..'];
  var EYE = ['...........', '...........', '...XXXXX...', '..X.....X..', '.X..XXX..X.', 'X..X...X..X', 'X..X.X.X..X', 'X..X...X..X', '.X..XXX..X.', '..X.....X..', '...XXXXX...', '...........', '...........'];
  var cursorCache = {};
  function cursorURL(shape, fill, line) {
    var k = shape + fill + line; if (cursorCache[k]) return cursorCache[k];
    var rows = shape === 'hand' ? HAND : EYE, c = document.createElement('canvas'); c.width = 12; c.height = 13;
    var x = c.getContext('2d');
    rows.forEach(function (r, y) { var inside = false;
      for (var i = 0; i < r.length; i++) { if (r[i] === 'X') { x.fillStyle = line; x.fillRect(i, y, 1, 1); } }
    });
    // relleno simple: píxeles entre bordes en cada fila
    rows.forEach(function (r, y) { var a = r.indexOf('X'), b = r.lastIndexOf('X');
      for (var i = a + 1; i < b; i++) if (r[i] === '.') { x.fillStyle = fill; x.fillRect(i, y, 1, 1); } });
    return (cursorCache[k] = c.toDataURL());
  }
  var currentSpot = 0;
  function drawCursor(id) {
    var day = body.dataset.time === 'day';
    cursorEl.style.backgroundImage = 'url(' + cursorURL(id ? 'eye' : 'hand', day ? '#efe4cc' : '#eadfc8', day ? '#2b211c' : '#14121a') + ')';
  }

  // ── Interacción con el ratón ─────────────────────────────────────────
  var lastMove = 0;
  function pointFromEvent(e) {
    var r = stage.getBoundingClientRect(), s = r.width / W;
    return { x: Math.floor((e.clientX - r.left) / s), y: Math.floor((e.clientY - r.top) / s), s: s, rx: e.clientX - r.left, ry: e.clientY - r.top };
  }
  stage.addEventListener('mousemove', function (e) {
    var p = pointFromEvent(e);
    cursorEl.style.left = (p.rx - 5 * p.s) + 'px'; cursorEl.style.top = (p.ry - 1 * p.s) + 'px';
    var now = performance.now(); if (now - lastMove < 16) return; lastMove = now;
    if (body.dataset.time === 'night' && hasHover) drawDark(p.x, p.y);
    ambientEar(p.x, p.y);
    var id = spotAt(p.x, p.y);
    if (id !== currentSpot) { if (id) T('pasar por encima', id); currentSpot = id; highlight(id); drawCursor(id); showLine(id); if (id) blip(660, .03); Anim.hoverDog(id === 14); Anim.hoverKawaii(id === 30); }
    idleReset();
  });
  stage.addEventListener('mouseleave', function () { currentSpot = 0; Anim.hoverKawaii(false); highlight(0); showLine(0); if (body.dataset.time === 'night') drawDark(-999, -999); });
  stage.addEventListener('click', function (e) {
    if (dlg.contains(e.target)) return;
    var p = pointFromEvent(e), id = spotAt(p.x, p.y);
    ambientEar(p.x, p.y);
    if (touch) { currentSpot = id; highlight(id); }
    if (id) look(id); else if (!dlg.classList.contains("open")) lookNothing(); else closeDialog();
  });

  function showLine(id) {
    line.innerHTML = id ? '<span class="verb">' + tr('Mirar') + '</span> ' + SPOTS[id].name : '&nbsp;';
  }

  // ── Diálogo con máquina de escribir ──────────────────────────────────
  // En el móvil (y en ventanas estrechas) el diálogo sale del escenario y es un bocadillo fijo abajo
  // (.sheet): dentro del escenario, Safari de iPhone lo recortaba con el cuarto y tapaba la pantalla.
  // Ahí el texto va por páginas que caben (como un RPG de portátil): ▼ o tocar el texto = sigue.
  var typing = null, openSpot = 0, pages = [''], pageI = 0, pageLive = '', finishPage = null;
  var dlgPage = document.getElementById('dlg-page'), dlgNext = document.getElementById('dlg-next');
  document.getElementById('dlg-next-t').textContent = tr('Sigue');
  function placeDialog() {
    var sheet = !body.classList.contains('wide') && !body.classList.contains('mid');
    dlg.classList.toggle('sheet', sheet);
    if (sheet && dlg.parentNode === stage) body.appendChild(dlg);
    else if (!sheet && dlg.parentNode !== stage) stage.appendChild(dlg);
  }
  placeDialog();
  addEventListener('resize', placeDialog);
  function splitPages(text) {
    if (!dlg.classList.contains('sheet') || !dlgText.clientWidth) return [text];
    var lh = parseFloat(getComputedStyle(dlgText).lineHeight) || 24;
    var max = lh * (body.classList.contains('land') ? 3 : 4) + 2;
    var m = dlgText.cloneNode(false); m.removeAttribute('id');
    m.style.cssText = 'position:absolute;visibility:hidden;left:0;top:0;height:auto;max-height:none;overflow:visible;width:' + dlgText.clientWidth + 'px';
    dlg.appendChild(m);
    var fits = function (t) { m.textContent = t + ' ▌'; return m.offsetHeight <= max; };
    var out = [], cur = '';
    if (fits(text)) { dlg.removeChild(m); return [text]; }
    text.replace(/([.!?…:]+[»")\]]*\s+)/g, '$1\u0001').split('\u0001').forEach(function (u) {
      if (fits((cur + u).trim())) { cur += u; return; }
      if (cur.trim()) out.push(cur.trim());
      cur = '';
      if (fits(u.trim())) { cur = u; return; }
      u.split(/(\s+)/).forEach(function (w) {   // una frase que no cabe sola: por palabras
        if (!cur.trim() || fits((cur + w).trim())) cur += w; else { out.push(cur.trim()); cur = w.replace(/^\s+/, ''); }
      });
    });
    if (cur.trim()) out.push(cur.trim());
    dlg.removeChild(m);
    return out.length ? out : [text];
  }
  function say(who, text, live, useLabel, onUse) {
    clearInterval(typing); typing = null;
    if (dlgOpts) dlgOpts.innerHTML = '';
    dlgWho.textContent = who; dlgLive.textContent = ''; dlg.classList.add('open');
    dlgUse.style.display = useLabel ? '' : 'none'; dlgUse.textContent = useLabel || '';
    dlgUse.onclick = onUse || null;
    pages = splitPages(text); pageI = 0; pageLive = live || '';
    showPage();
  }
  function showPage() {
    var text = pages[pageI], last = pageI === pages.length - 1;
    dlg.classList.toggle('paged', pages.length > 1); dlg.classList.toggle('more', !last);
    dlgPage.textContent = pages.length > 1 ? (pageI + 1) + '/' + pages.length : '';
    dlgText.scrollTop = 0;
    finishPage = function () { clearInterval(typing); typing = null; dlgText.textContent = text; dlgLive.textContent = last ? pageLive : ''; };
    if (reduced) { finishPage(); return; }
    var i = 0; dlgText.textContent = '';
    typing = setInterval(function () {
      i++; dlgText.innerHTML = text.slice(0, i).replace(/&/g, '&amp;').replace(/</g, '&lt;') + '<span class="caret">▌</span>';
      if (i % 3 === 0) blip(320 + Math.random() * 80, .02);
      if (i >= text.length) finishPage();
    }, 24);
  }
  function nextPage() {
    if (typing) { finishPage(); return; }   // primer toque: termina de escribir; el siguiente, pasa de página
    if (pageI < pages.length - 1) { pageI++; blip(540, .03); showPage(); }
  }
  dlgText.addEventListener('click', nextPage);
  dlgNext.addEventListener('click', function (e) { e.stopPropagation(); nextPage(); });
  function closeDialog() { clearInterval(typing); typing = null; dlg.classList.remove('open', 'paged', 'more'); openSpot = 0; }
  dlgClose.addEventListener('click', closeDialog);
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && dlg.classList.contains('open')) { e.preventDefault(); closeDialog(); } });   // preventDefault: así no abre la pausa

  // ── Mensajes troll: cuando ya has leído los de un objeto, salen estos al azar ──
  var TROLLS = {
    30: ['Me explicó CALCULATE tres veces. A la cuarta me hizo un dibujo. Con florecitas.',
         'He intentado hacer un gráfico de tarta con mis miniaturas sin pintar. Era un círculo entero.',
         'Si las barras suben, es que va bien. Es todo lo que sé de Power BI. El resto lo sabe ella.'],
    1: ['¿Otra vez la tele? Esto no es un bar, aquí no ponemos el fútbol.',
        'Si le das un golpe en el lateral se ve mejor. Pruébalo. No, en serio, no lo pruebes.',
        'El juego no tiene botón de guardar. Como la vida misma.',
        'Esa tele ha sobrevivido a tres mudanzas y a un apagón. A ti te veo más flojo.',
        'Llevas tanto rato mirándola que el fontanero de la pantalla ya te saluda.'],
    2: ['Si respiras muy fuerte se cae el estandarte. Ya ha pasado. Dos veces.',
        'No, no te dejo pintar uno. La última persona que lo intentó pintó los ojos por fuera.',
        'Pintar miniaturas es fácil: solo hacen falta pulso, paciencia y la autoestima de un caracol.',
        'Ese pincel cuesta más que tu móvil. No lo mires tanto que se gasta.',
        '¿Ves esa mancha en la mesa? Es arte. Bueno, es tinta. Es arte de tinta.'],
    3: ['Si lo lees en voz alta compila. Prueba. No, no lo pruebes.',
        'Pesa tanto que la mesa ya tiene la marca. Es la única dependencia que no se puede actualizar.',
        'Página 404: «tema no encontrado». Es broma. Lo comprueba un script cada vez que subo algo.',
        'Tirada de Sabiduría para no copiar de Stack Overflow. Has fallado.'],
    4: ['Click. Clack. Click. Clack. Sí, ya sé que es divertido.',
        'Cada vez que lo enciendes, una polilla en algún lugar del mundo encuentra su propósito.',
        'Ese flexo ha visto cosas. Muchas a las 3 de la mañana. Ninguna buena.'],
    5: ['Están ordenados por orden de «a ver cuándo me lo leo».',
        'Sí, ese libro gordo lo he empezado cuatro veces. Las cuatro me quedé en el mismo capítulo.',
        'Si te llevas uno, Kinder te sigue hasta casa. Avisado quedas.',
        'Los libros de abajo son para sujetar los de arriba. Funcionan igual de bien sin leer.'],
    6: ['Sopla antes de tirarlo. Es ciencia. Ciencia de taberna, pero ciencia.',
        'El rojo saca críticos. El azul, pifias. El verde, vergüenza ajena.',
        '¿Contando los dados? Son más de los que parecen. Siempre son más.',
        'Ningún dado ha salido herido en la creación de esta web. Algunos jugadores, sí.'],
    7: ['Godzilla ha pestañeado. Lo juro. Y luego ha rugido un poquito.',
        'Ese póster tiene más seguidores que yo. Y no ha publicado nada. Bueno, ha destruido Tokio unas treinta veces.',
        'Dice que no te va a juzgar. Miente. Ya te ha juzgado. Y te ha pisado.'],
    8: ['El balón está firmado. Por mí. No vale nada.',
        'Mi récord de triples seguidos en el pasillo es once. Nadie lo vio. Cuenta igual.',
        'Si miras el póster durante un tiempo muerto, el tiempo muerto se alarga.'],
    9: ['El CD de la pista 3 sigue sonando. Ya es parte de la casa.',
        'El botón de «Bass Boost» está roto. De usarlo demasiado. No me arrepiento.',
        'Esa minicadena ha sonado más que el despertador. Y me ha despertado menos.',
        'Si subes el volumen, los vecinos suben al cuarto. Ya lo he comprobado.'],
    10: ['Faltan días para el próximo lanzamiento gordo. Los tengo contados. Con rotulador.',
         'Los domingos están en rojo porque son días de partida. Y de resaca de partida.',
         'Si arrancas todas las hojas, no pasa el tiempo. Lo he intentado. No funciona.'],
    11: ['Un post-it dice «comprar post-its». Está escrito en un post-it.',
         'Hay más post-its que líneas de código. Es una metodología. Se llama «ánimo».',
         'Si lees el amarillo de arriba en voz alta, Unity se cuelga. Sin excepciones.'],
    12: ['Fuera hace bueno. Eso dicen. No lo he comprobado.',
         'Un día salí por esa ventana. Volví enseguida: no había wifi.',
         'Se ve el mundo exterior. Gráficos increíbles, la jugabilidad no tanto.'],
    13: ['Ahí dentro hay un diseño de esta web que ya nunca verá la luz. Descanse en paz.',
         'La papelera tiene más contenido que algunas webs que conozco.',
         'Si encuentras un mando rojo ahí dentro, no es el mío. (Es el mío.)'],
    14: ['Kinder ha abierto un ojo. Lo ha vuelto a cerrar. Has sido evaluado.',
         'No está dormido, está en modo ahorro de energía.',
         'Kinder es el verdadero administrador de esta web. Yo solo tecleo.',
         'Si lo despiertas, el responsable de sacarlo a pasear eres tú.',
         'Ronca en 8 bits. Literalmente. Escucha bien.'],
    15: ['Esa silla tiene la forma exacta de mí. No vas a estar cómodo.',
         'Gira. Gira mucho. No preguntes cómo lo sé.',
         'La compré «ergonómica». Mi espalda sigue esperando la ergonomía.'],
    16: ['Las pilas están al 1 %. Desde 1998.',
         'Si la soplas, carga más rápido. Eso no es verdad, pero sienta bien.',
         'Tiene una partida guardada de hace 20 años. Si la borras, te borro yo.'],
    17: ['Las plantas me escuchan. A veces demasiado. Una se ha aprendido el reglamento de baloncesto.',
         'Esa planta ha sobrevivido a mí. Eso es más de lo que pueden decir muchos tamagotchis.',
         'Les pongo música para que crezcan. La de la izquierda prefiere el chiptune.'],
    18: ['Bug acaba de nadar hacia atrás. Es un bug, pero no lo arreglo: es una feature.',
         'Píxel es el líder. Byte es el listo. Bug… Bug está.',
         'Si tocas el cristal, les rompes la inmersión.'],
    20: ['Ese PC tiene más polvo dentro que un desván. Y más secretos.',
         'Aquí compilo. Y espero. Y vuelvo a compilar. Y espero más.',
         'Shhh. Está compilando. Si haces ruido empieza otra vez.',
         'Tiene 400 pestañas abiertas en el navegador. Todas importantes. Ninguna leída.'],
    21: ['Esa carta vale una fortuna. O nada. Depende del día y del formato.',
         'Si la sacas de la funda se oye un grito lejano. Es el mío.',
         'Ordenadas por colores. Las incoloras, en un sobre aparte, castigadas.'],
    22: ['Una chincheta roja = noticia gorda. Dos chinchetas = me he pasado con el café.',
         'Hay un recorte debajo de otro recorte. Es la noticia más antigua del corcho. Ni yo sé cuál es.',
         'Si quitas una chincheta, se cae todo. Es como el código de la web.']
  };
  var TROLL_ANY = ['¿Otra vez? Me estás gastando el objeto.',
    'Si lo miras tanto le vas a sacar brillo.',
    'Te veo con muchas ganas de clicar. ¿Has probado a entrar?',
    'Este objeto ya no tiene nada más que contarte. Bueno, igual sí. Pero no te lo voy a decir.',
    'Clic número… he perdido la cuenta. Tú también, ¿a que sí?',
    'Achievement desbloqueado: mirar lo mismo muchas veces. Es mentira, no hay logro. Todavía.',
    'Sigue, sigue. Cada clic me da un Freakcoin. Es broma. O no.',
    'Vale, ya está bien. Kinder te está mirando raro.',
    'Si le das otra vez, igual explota. Prueba. (No explota.)',
    'Ya sé que soy fascinante, pero hay más cosas en el cuarto.'];
  var TROLL_FLOOR = ['Eso es el suelo. Muy bonito, sí. Lo barrí en 2023.',
    'Has clicado en la nada. La nada te devuelve la mirada.',
    'Ahí no hay nada. Bueno, una pelusa. Se llama Gerardo.',
    'Es una pared. Es muy buena pared. Aguanta el techo y todo.',
    '¿Buscas algo? Prueba con los objetos que brillan. Esto no brilla.',
    'Clic en el vacío. Muy existencial. Muy de las 3 de la mañana.',
    'Si sigues clicando en el suelo, vas a hacer un agujero y caer al piso de abajo. (Todavía no existe.)',
    'Nada por aquí… nada por allá… sigue sin haber nada.',
    'Esa esquina está maldita. Ni Kinder se acerca.'];
  if (I18N) { TROLLS = {}; TROLL_ANY = I18N.any; TROLL_FLOOR = I18N.floor; }
  function pickTroll(list, key) {
    save.lastTroll = save.lastTroll || {};
    var i = Math.floor(Math.random() * list.length); if (list.length > 1 && i === save.lastTroll[key]) i = (i + 1) % list.length;
    save.lastTroll[key] = i; return list[i];
  }
  var floorClicks = 0;
  function lookNothing() {
    T('clic en el vacío'); floorClicks++;
    if (floorClicks === 12) achieve('vacio', 'Explorador del vacío', 'Has clicado doce veces en la nada. La nada te lo agradece.');
    say('Karlete', pickTroll(TROLL_FLOOR, 'floor'), '', null);
  }

  function look(id) {
    T('mirar', id);
    var s = SPOTS[id]; openSpot = id;
    if (id === 30) Anim.kawaii();
    var n = save.looks[id] || 0;
    var text = n < s.looks.length ? s.looks[n] : pickTroll(Math.random() < 0.7 && TROLLS[id] ? TROLLS[id] : TROLL_ANY, id);
    save.looks[id] = n + 1;
    if (save.seen.indexOf(id) < 0) { save.seen.push(id); if (save.seen.filter(function (k) { return k !== 19; }).length >= Object.keys(SPOTS).length - 1) achieve('explorer', 'Explorador del cuarto', 'Lo has mirado todo. Hasta la papelera.'); }
    var wasNew = !!NEWS_SPOTS[id];
    if (wasNew) { save.cleared[id] = NEWS_SPOTS[id]; delete NEWS_SPOTS[id]; markInventory(); }
    persist();
    say(id === 14 ? 'Kinder' : 'Karlete', (wasNew ? tr('¡Hay novedades! ') : '') + text, s.live ? s.live() : '', s.use + ' ▸', function () { use(id); });
  }

  // ── USAR: pausa de impacto + zoom hacia el objeto + navegar ──────────
  function use(id) {
    var s = SPOTS[id];
    if (s.action === 'lamp') { var t = body.dataset.time === 'day' ? 'night' : 'day'; sessionStorage.setItem('fk_time', t); setTime(t); tickClock(); blip(180, .06); closeDialog(); return; }
    if (s.action === 'window') {
      var nightW = body.dataset.time === 'night', kinds = nightW ? ['dragon', 'ufo', 'star'] : ['dragon', 'ufo', 'dragon'], k = kinds[Math.floor(Math.random() * kinds.length)];
      Anim.flyby(k); sfx('paper'); save.win = (save.win || 0) + 1; persist();
      var W_TXT = {
        dragon: nightW ? 'Un dragón dorado cruza por delante de la luna. Seguro que va a Poniente. O a por pizza.' : '¿Eso era un dragón? Rojo, y con prisa. En esta calle pasa más a menudo de lo que debería.',
        ufo: nightW ? 'Una nave con lucecitas. Tranquilo: vienen a por el Wi-Fi, no a por ti.' : 'Un platillo volante a plena luz del día. Ni se esconden ya.',
        star: 'Una estrella fugaz. Pide un deseo. El mío: que salga Vientos de Invierno.'
      };
      if (save.win >= 3) achieve('ventana', 'Mirón', 'Te has asomado a la ventana tres veces. Fuera hay de todo: dragones, ovnis y algún vecino.');
      say('Karlete', tr(W_TXT[k]), '', null); return;
    }
    if (s.action === 'pet') {
      save.pets = (save.pets || 0) + 1; persist();
      Anim.wag(); sfx('bark'); achieve('amigo', 'Mejor amigo', 'Has acariciado a Kinder. Ya eres de la familia.');
      if (save.pets >= 5) achieve('pesado', 'Pesado con Kinder', 'Lo has acariciado {n} veces. Ahora te sigue a todas partes.');
      say('Kinder', tr(save.pets === 1 ? '¡Guau! (Mueve la cola, abre un ojo y vuelve a dormirse con cara de felicidad.)' : save.pets >= 5 ? '¡Guau, guau! (Se pone panza arriba. Has ganado esta partida.)' : '(Cola a toda velocidad. Sigue sin levantarse, pero se nota que le caes bien.)'), '', null); return;
    }
    if (s.action === 'ephemeris') {
      sfx('paper');
      var dd = new Date(), MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
      if (I18N) MESES = I18N.months;
      // Una de cada tres hojas trae, por detrás, una letra de la llave del desván (js/room-desvan.js)
      save.tears = (save.tears || 0) + 1; persist();
      var back = save.tears % 3 === 0 ? tr('🗝 A boli, por detrás: «La 5ª letra de la llave del desván es una E».') : ephemeris();
      say(tr('El calendario'), tr('Hoy es {d} de {m}. Arrancas la hoja y, por detrás, hay algo apuntado a boli…', { d: dd.getDate(), m: MESES[dd.getMonth()] }), back, tr('El calendario de 2026 ▸'), function () { go(10, '2026.html'); }); return;
    }
    if (s.action === 'talk') {
      var nw = ARTS[0];
      say('Karlete', tr(nw ? 'Lo último que he subido es esto. ¿Le echas un ojo?' : 'Ahora mismo no hay nada nuevo. Vuelve en un rato.'), nw ? '→ «' + cut(nw.title, 90) + '»' : '', nw ? tr('Leerlo ▸') : null, nw ? function () { go(19, 'articles/' + nw.id + '.html'); } : null);
      return;
    }
    if (s.action === 'water') {
      Anim.water(); sfx('pour'); achieve('jardinero', 'Jardinero friki', 'Has regado las plantas de un desconocido. Te lo agradecen.');
      say('Karlete', tr('Glu, glu, glu… La de la esquina ha estirado una hoja. Creo que te ha saludado.'), '', null); return;
    }
    if (s.action === 'feed') {
      Anim.feed(); sfx('bloop'); achieve('acuario', 'Hora de comer', 'Píxel, Byte y Bug suben a por su comida.');
      say('Karlete', tr('Echas una pizca de comida… y los tres suben como si fuera el día de lanzamiento de un juego.'), '', null); return;
    }
    if (s.action === 'bin') { sfx('paper'); achieve('basura', 'Rebuscador', 'Has rebuscado en la papelera de un desconocido.'); say('Karlete', tr('Encuentras: un boceto de la web antigua, un ticket de una pizza y un d6 que juraría que estaba trucado. El boceto aún funciona, por si te pica la nostalgia.'), '', tr('Ver la web de antes ▸'), function () { go(13, 'clasico.html'); }); return; }
    if (s.action === 'dice') {
      sfx('dice');
      var roll = 1 + Math.floor(Math.random() * 20);
      var msg = roll === 20 ? tr('¡CRÍTICO! Sale un 20. Los dioses del rol te sonríen… y te abren la mesa de rol.') : roll === 1 ? tr('Pifia. Sale un 1. El dado rueda bajo la mesa y despierta a Kinder. Aun así, la partida te espera.') : tr('Sale un {n}. Suficiente para sentarte a la mesa de rol.', { n: roll });
      if (roll === 20) achieve('critico', '¡Crítico!', 'Has sacado un 20 natural en el cuarto.');
      say(tr('El d20'), msg, s.live ? s.live() : '', tr('A la mesa de rol ▸'), function () { go(id, s.href); });
      return;
    }
    go(id, s.href);
  }
  // ── 🧪 Modo prueba: ?prueba=1 apunta lo que hace el probador (solo en su navegador) ──
  var TEST = new URLSearchParams(location.search).get('prueba') === '1' ? { t0: Date.now(), ev: [], looked: {}, empty: 0, inv: 0, hovered: {}, entered: [] } : null;
  function T(type, id) {
    if (!TEST) return; if (type === 'pasar por encima') { if (TEST.hovered[id]) return; TEST.hovered[id] = 1; }
    var sec = Math.round((Date.now() - TEST.t0) / 100) / 10;
    TEST.ev.push(sec + ' s · ' + type + (id ? ' · ' + (SPOTS[id] ? SPOTS[id].name : id) : ''));
    if (type === 'mirar') { TEST.looked[id] = TEST.looked[id] || sec; if (TEST.firstLook === undefined) TEST.firstLook = sec; }
    if (type === 'clic en el vacío') TEST.empty++;
    if (type === 'inventario') TEST.inv++;
    if (type === 'pasar por encima' && TEST.firstHover === undefined) TEST.firstHover = sec;
    if (type === 'entrar') TEST.entered.push(SPOTS[id].key);
  }
  function testReport() {
    var ids = Object.keys(SPOTS).filter(function (k) { return +k !== 19; }), seen = ids.filter(function (k) { return TEST.looked[k]; });
    var miss = ids.filter(function (k) { return !TEST.looked[k]; }).map(function (k) { return SPOTS[k].name; });
    var dur = Math.round((Date.now() - TEST.t0) / 1000);
    return ['PRUEBA DE «EL CUARTO» — ' + new Date().toLocaleString('es-ES'),
      'Dispositivo: ' + (touch ? 'táctil' : 'ratón') + ' · pantalla ' + innerWidth + '×' + innerHeight + ' · duración ' + dur + ' s',
      '',
      '¿Entiende que hay que pinchar?',
      '  Primer objeto pasado por encima: ' + (TEST.firstHover !== undefined ? TEST.firstHover + ' s' : 'nunca / táctil'),
      '  Primer objeto mirado: ' + (TEST.firstLook !== undefined ? TEST.firstLook + ' s' : '¡NUNCA!'),
      '  Clics en el vacío: ' + TEST.empty + ' · usos del inventario: ' + TEST.inv,
      '',
      '¿Lo encuentra todo?',
      '  Objetos descubiertos: ' + seen.length + ' de ' + ids.length,
      '  Sin descubrir: ' + (miss.join(', ') || 'ninguno 🎉'),
      '  Secciones en las que «entró»: ' + (TEST.entered.join(', ') || 'ninguna'),
      '',
      'Orden de descubrimiento:',
      seen.sort(function (a, b) { return TEST.looked[a] - TEST.looked[b]; }).map(function (k) { return '  ' + TEST.looked[k] + ' s · ' + SPOTS[k].name; }).join('\n'),
      '',
      'Registro completo:', TEST.ev.map(function (e) { return '  ' + e; }).join('\n')].join('\n');
  }
  if (TEST) {
    var tb = document.getElementById('test-btn'), tp = document.getElementById('test-panel'), to = document.getElementById('test-out');
    tb.hidden = false;
    tb.addEventListener('click', function () { to.value = testReport(); tp.classList.add('open'); to.focus(); to.select(); });
    document.getElementById('test-close').addEventListener('click', function () { tp.classList.remove('open'); });
    document.getElementById('test-copy').addEventListener('click', function () {
      to.select(); (navigator.clipboard ? navigator.clipboard.writeText(to.value) : Promise.reject()).catch(function () { document.execCommand('copy'); });
      this.textContent = tr('¡Copiado!');
    });
  }

  function go(id, href) {
    if (TEST) { T('entrar', id); closeDialog(); say(tr('Prueba'), tr('(Aquí entrarías en «{k}». En modo prueba te quedas en el cuarto: sigue explorando.)', { k: SPOTS[id].key }), '', null); return; }
    closeDialog(); blip(120, .12);
    if (SPOTS[id] && SPOTS[id].ext) {                    // otra web: pestaña nueva, el cuarto se queda como estaba
      window.open(href, '_blank', 'noopener');
      if (id === 30) achieve('kawaii', 'CALCULATE([Amor])', 'Has visitado Kawaii BI. El resultado de la medida es infinito.');
      return;
    }
    if (href.charAt(0) === '#') { var tg = document.querySelector(href); if (tg) tg.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); return; }
    if (reduced) { location.href = ROOT + href; return; }
    stage.classList.add('impact');                       // fotograma de impacto
    setTimeout(function () {
      stage.classList.remove('impact');
      var b = bbox[id] || { x0: 200, x1: 200, y0: 120, y1: 120 };
      stage.style.transformOrigin = ((b.x0 + b.x1) / 2 / W * 100) + '% ' + ((b.y0 + b.y1) / 2 / H * 100) + '%';
      stage.classList.add('zoom'); stage.style.transform = 'scale(4)';
      setTimeout(function () { location.href = ROOT + href; }, 450);
    }, 90);                                              // pausa de impacto
  }

  addEventListener('pageshow', function (e) { if (e.persisted) { stage.classList.remove('zoom', 'impact'); stage.style.transform = ''; } });

  // ── Inventario (teclado y móvil) ─────────────────────────────────────
  // Objetos con sección = enlaces de verdad (buscadores y sin JS llegan igual); con JS, clic = MIRAR.
  var inv = document.getElementById('inventory');
  Object.keys(SPOTS).forEach(function (k) {
    if (+k === 19 && !karlHome) return;
    var s = SPOTS[k], b = document.createElement(s.href ? 'a' : 'button');
    if (s.href) b.href = s.href; else b.type = 'button';
    if (s.ext) { b.target = '_blank'; b.rel = 'noopener'; }
    b.className = 'inv-item'; b.dataset.spot = k;
    b.innerHTML = '<span class="ico" aria-hidden="true"></span><span class="txt"><span class="k">' + s.key + '<span class="new-tag">' + tr('¡nuevo!') + '</span></span>' + s.name.charAt(0).toUpperCase() + s.name.slice(1) + '</span>';
    b.addEventListener('mouseenter', function () { highlight(+k); });
    b.addEventListener('focus', function () { highlight(+k); });
    b.addEventListener('mouseleave', function () { highlight(0); });
    b.addEventListener('blur', function () { highlight(0); });
    b.addEventListener('click', function (e) { e.preventDefault(); T('inventario', +k); look(+k); stage.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' }); });
    inv.appendChild(b);
  });
  function markInventory() {
    Array.prototype.forEach.call(inv.querySelectorAll('.inv-item'), function (b) { b.classList.toggle('is-new', !!NEWS_SPOTS[b.dataset.spot]); });
  }
  markInventory();

  // Iconos del inventario: cada objeto recortado del cuarto con su zona del mapa (fondo transparente).
  // Objetos grandes → se reducen por un factor ENTERO (rejilla de píxel intacta).
  var roomPix = {};
  function roomData(mode) {
    if (roomPix[mode]) return roomPix[mode];
    var im = document.querySelector('.room-' + mode); if (!im.complete || !im.naturalWidth) return null;
    var c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d'); x.drawImage(im, 0, 0);
    return (roomPix[mode] = x.getImageData(0, 0, W, H).data);
  }
  // La pieza más grande de un objeto (las plantas son varias macetas: el icono enseña la grande)
  var pieces = {};
  function mainPiece(id) {
    if (pieces[id]) return pieces[id];
    var b = bbox[id]; if (!b) return null;
    var seen = new Uint8Array(W * H), best = null;
    for (var y = b.y0; y <= b.y1; y++) for (var x = b.x0; x <= b.x1; x++) {
      var i0 = y * W + x; if (seen[i0] || mask[i0] !== id) continue;
      var st = [i0], list = []; seen[i0] = 1;
      while (st.length) { var i = st.pop(); list.push(i); var px = i % W, py = (i / W) | 0;
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (dv) { var nx = px + dv[0], ny = py + dv[1], j = ny * W + nx;
          if (nx >= 0 && ny >= 0 && nx < W && ny < H && !seen[j] && mask[j] === id) { seen[j] = 1; st.push(j); } }); }
      if (!best || list.length > best.length) best = list;
    }
    var keep = new Uint8Array(W * H), r = { x0: W, y0: H, x1: 0, y1: 0, keep: keep };
    // se aceptan también las piezas pequeñas pegadas (a ≤ 3 px) a la grande: dados, botones, etc.
    best.forEach(function (i) { keep[i] = 1; var px = i % W, py = (i / W) | 0; if (px < r.x0) r.x0 = px; if (px > r.x1) r.x1 = px; if (py < r.y0) r.y0 = py; if (py > r.y1) r.y1 = py; });
    for (var y2 = Math.max(b.y0, r.y0 - 3); y2 <= Math.min(b.y1, r.y1 + 3); y2++) for (var x2 = Math.max(b.x0, r.x0 - 3); x2 <= Math.min(b.x1, r.x1 + 3); x2++) {
      var j2 = y2 * W + x2; if (mask[j2] === id && !keep[j2]) { keep[j2] = 1; if (x2 < r.x0) r.x0 = x2; if (x2 > r.x1) r.x1 = x2; if (y2 < r.y0) r.y0 = y2; if (y2 > r.y1) r.y1 = y2; }
    }
    return (pieces[id] = r);
  }
  function buildIcons() {
    if (!mask) return;
    var data = roomData(body.dataset.time); if (!data) { setTimeout(buildIcons, 200); return; }
    // Polaroid de «Sobre mí»: Kinder recortado del propio cuarto (con su trozo de alfombra)
    var pc = document.getElementById('kinder-pic'), kb = bbox[14];
    if (pc && kb) {
      var m = 10, x0 = Math.max(0, kb.x0 - m), y0 = Math.max(0, kb.y0 - m), x1 = Math.min(W - 1, kb.x1 + m), y1 = Math.min(H - 1, kb.y1 + m);
      var pw = x1 - x0 + 1, ph = y1 - y0 + 1; pc.width = pw; pc.height = ph;
      var px = pc.getContext('2d'), pim = px.createImageData(pw, ph);
      for (var yy = 0; yy < ph; yy++) for (var xx = 0; xx < pw; xx++) {
        var si = ((y0 + yy) * W + (x0 + xx)) * 4, di = (yy * pw + xx) * 4;
        pim.data[di] = data[si]; pim.data[di + 1] = data[si + 1]; pim.data[di + 2] = data[si + 2]; pim.data[di + 3] = 255;
      }
      px.putImageData(pim, 0, 0);
    }
    Array.prototype.forEach.call(inv.querySelectorAll('.inv-item'), function (btn) {
      var id = +btn.dataset.spot, box = btn.querySelector('.ico'), b = mainPiece(id); if (!b || !box) return;
      var w = b.x1 - b.x0 + 1, h = b.y1 - b.y0 + 1, k = Math.max(1, Math.ceil(Math.max(w, h) / 48));
      var cw = Math.ceil(w / k), ch = Math.ceil(h / k), c = document.createElement('canvas'); c.width = cw; c.height = ch;
      var cx = c.getContext('2d'), im = cx.createImageData(cw, ch), d = im.data;
      for (var oy = 0; oy < ch; oy++) for (var ox = 0; ox < cw; ox++) {
        // de cada bloque k×k, el primer píxel que sea del objeto
        var hit = -1;
        for (var sy = 0; sy < k && hit < 0; sy++) for (var sx = 0; sx < k; sx++) {
          var px = b.x0 + ox * k + sx, py = b.y0 + oy * k + sy; if (px > b.x1 || py > b.y1) continue;
          if (mask[py * W + px] === id && b.keep[py * W + px]) { hit = py * W + px; break; }
        }
        if (hit < 0) continue; var o = (oy * cw + ox) * 4;
        if (raw[hit] === 26) { var sk = body.dataset.time === 'day' ? [158, 199, 216] : [46, 58, 74]; d[o] = sk[0]; d[o + 1] = sk[1]; d[o + 2] = sk[2]; }  // el cielo se pinta aparte
        else { d[o] = data[hit * 4]; d[o + 1] = data[hit * 4 + 1]; d[o + 2] = data[hit * 4 + 2]; }
        d[o + 3] = 255;
      }
      cx.putImageData(im, 0, 0);
      var room = parseInt(getComputedStyle(box).width, 10) || 52, z = Math.max(1, Math.floor(room / Math.max(cw, ch)));
      c.style.width = cw * z + 'px'; c.style.height = ch * z + 'px';
      box.innerHTML = ''; box.appendChild(c);
    });
  }

  // ── Sonido (apagado por defecto, WebAudio, 0 KB) ─────────────────────
  var actx = null, soundOn = false, btnSound = document.getElementById('btn-sound');
  // La preferencia se comparte con las páginas interiores durante la sesión (sessionStorage 'fk_snd')
  function setSound(on, quiet) {
    soundOn = on; btnSound.setAttribute('aria-pressed', soundOn);
    btnSound.textContent = tr(soundOn ? '🔊 Sonido: sí' : '🔈 Sonido: no');
    try { sessionStorage.setItem('fk_snd', soundOn ? '1' : '0'); } catch (e) {}
    if (soundOn && !actx) actx = new (window.AudioContext || window.webkitAudioContext)();
    if (actx && actx.state === 'suspended') actx.resume();
    ambientOn(soundOn);
    if (!quiet) blip(880, .05);
  }
  btnSound.addEventListener('click', function () { setSound(!soundOn); });
  // Vienes de otra página con el sonido encendido: se reanuda con tu primer gesto (el navegador lo exige)
  var sndPref = null; try { sndPref = sessionStorage.getItem('fk_snd'); } catch (e) {}
  if (sndPref === '1') {
    btnSound.textContent = tr('🔊 Sonido: sí'); btnSound.setAttribute('aria-pressed', 'true');
    var resume = function (e) {
      removeEventListener('pointerdown', resume, true); removeEventListener('keydown', resume, true);
      if (e.target === btnSound) return;   // el propio clic del botón lo apaga, como siempre
      setSound(true, true);
    };
    soundOn = true; addEventListener('pointerdown', resume, true); addEventListener('keydown', resume, true);
  }
  function blip(freq, dur) {
    if (!soundOn || !actx) return;
    var o = actx.createOscillator(), g = actx.createGain(); o.type = 'square'; o.frequency.value = freq;
    g.gain.setValueAtTime(.04, actx.currentTime); g.gain.exponentialRampToValueAtTime(.0001, actx.currentTime + dur);
    o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime + dur);
  }

  // ── Ambiente del cuarto: todo sintetizado (0 KB), espacial y según la hora ──
  // Cada fuente está «en su sitio»: panorama según su x en el cuarto y volumen
  // según lo cerca que esté el cursor. Día: pájaros en la ventana + ventilador del PC.
  // Noche: un búho o un lobo lejano, de vez en cuando, + zumbido de la tele. Siempre: la minicadena.
  var SRC = { radio: [140, 105], pc: [335, 130], win: [308, 47], tv: [95, 150] };
  var amb = null, earX = W / 2, earY = H / 2;
  function noiseBuf() {
    var n = actx.sampleRate * 2, b = actx.createBuffer(1, n, actx.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return b;
  }
  function chain(x) {   // gain → panner → bus ; devuelve el gain de entrada
    var g = actx.createGain(), p = actx.createStereoPanner ? actx.createStereoPanner() : null;
    g.gain.value = 0;
    if (p) { p.pan.value = (x / W * 2 - 1) * 0.8; g.connect(p); p.connect(amb.bus); } else g.connect(amb.bus);
    return g;
  }
  function loopNoise(dest, type, freq, q) {
    var s = actx.createBufferSource(); s.buffer = amb.noise; s.loop = true;
    var f = actx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q || 0.7;
    s.connect(f); f.connect(dest); s.start(); return s;
  }
  function buildAmbient() {
    amb = { bus: actx.createGain() }; amb.bus.gain.value = 0; amb.bus.connect(actx.destination);
    amb.noise = noiseBuf();
    amb.g = { radio: chain(SRC.radio[0]), pc: chain(SRC.pc[0]), win: chain(SRC.win[0]), tv: chain(SRC.tv[0]) };
    // Minicadena: lejos y apagadita (filtro paso bajo), como si sonara al otro lado del cuarto
    amb.radioLP = actx.createBiquadFilter(); amb.radioLP.type = 'lowpass'; amb.radioLP.frequency.value = 1400;
    amb.radioLP.connect(amb.g.radio);
    // Ventilador del PC (día) y zumbido de tubo (noche)
    loopNoise(amb.pcIn = actx.createGain(), 'lowpass', 380); amb.pcIn.connect(amb.g.pc);
    var hum = actx.createOscillator(); hum.type = 'sawtooth'; hum.frequency.value = 50;
    var hlp = actx.createBiquadFilter(); hlp.type = 'lowpass'; hlp.frequency.value = 160;
    amb.tvIn = actx.createGain(); hum.connect(hlp); hlp.connect(amb.tvIn); amb.tvIn.connect(amb.g.tv); hum.start();
    amb.nightCall = 0;
    amb.step = 0; amb.next = actx.currentTime + 0.1;
    amb.timer = setInterval(scheduler, 90);
  }
  // Canción en bucle (Do · La m · Fa · Sol), 8 corcheas por compás, 104 bpm
  var ROOTS = [48, 45, 41, 43], LEAD = [
    [72, 0, 76, 79, 0, 76, 74, 0], [72, 0, 69, 72, 76, 0, 72, 0],
    [69, 0, 72, 77, 0, 76, 72, 0], [74, 0, 71, 67, 71, 74, 79, 0]];
  function midi(n) { return 440 * Math.pow(2, (n - 69) / 12); }
  function note(dest, type, freq, t, dur, vol) {
    var o = actx.createOscillator(), g = actx.createGain(); o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + .02);
  }
  function scheduler() {
    var eighth = 60 / 104 / 2;
    while (amb.next < actx.currentTime + 0.3) {
      var bar = (amb.step >> 3) % 4, s = amb.step % 8, t = amb.next;
      note(amb.radioLP, 'triangle', midi(ROOTS[bar] + (s % 4 === 3 ? 7 : 0)), t, eighth * 0.9, .22);
      if (LEAD[bar][s]) note(amb.radioLP, 'square', midi(LEAD[bar][s]), t, eighth * 1.6, .05);
      amb.next += eighth; amb.step++;
    }
    var night = body.dataset.time === 'night';
    // Grillos y búho de noche; pájaros de día
    if (night) { amb.nightCall++; if (amb.nightCall > 330 && Math.random() < 0.012) { amb.nightCall = 0; (Math.random() < 0.65 ? owl : wolf)(); } }
    else if (Math.random() < 0.02) chirp();
  }
  function wolf() {   // aullido lejano: sube, se sostiene y cae (filtrado, muy bajito)
    var t = actx.currentTime + 0.1, o = actx.createOscillator(), v = actx.createOscillator(), vg = actx.createGain(), g = actx.createGain(), lp = actx.createBiquadFilter();
    o.type = 'triangle'; o.frequency.setValueAtTime(330, t); o.frequency.exponentialRampToValueAtTime(620, t + 0.7); o.frequency.setValueAtTime(620, t + 1.6); o.frequency.exponentialRampToValueAtTime(380, t + 2.6);
    v.frequency.value = 5; vg.gain.value = 9; v.connect(vg); vg.connect(o.frequency);
    lp.type = 'lowpass'; lp.frequency.value = 1200;
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.045, t + 0.5); g.gain.setValueAtTime(.045, t + 1.8); g.gain.exponentialRampToValueAtTime(.0001, t + 2.7);
    o.connect(lp); lp.connect(g); g.connect(amb.g.win); o.start(t); v.start(t); o.stop(t + 2.8); v.stop(t + 2.8);
  }
  function owl() {   // «uh… uh-uuuh»
    [[0, 0.22], [0.5, 0.12], [0.66, 0.45]].forEach(function (p) {
      var t = actx.currentTime + 0.1 + p[0], o = actx.createOscillator(), g = actx.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(410, t); o.frequency.linearRampToValueAtTime(370, t + p[1]);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.05, t + 0.05); g.gain.exponentialRampToValueAtTime(.0001, t + p[1]);
      o.connect(g); g.connect(amb.g.win); o.start(t); o.stop(t + p[1] + 0.02);
    });
  }
  function chirp() {
    var t = actx.currentTime + 0.05, n = 2 + (Math.random() * 3 | 0), base = 2600 + Math.random() * 1200;
    for (var i = 0; i < n; i++) {
      var o = actx.createOscillator(), g = actx.createGain(), t0 = t + i * 0.11; o.type = 'sine';
      o.frequency.setValueAtTime(base, t0); o.frequency.exponentialRampToValueAtTime(base * 1.45, t0 + 0.06);
      g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.05, t0 + 0.01); g.gain.exponentialRampToValueAtTime(.0001, t0 + 0.07);
      o.connect(g); g.connect(amb.g.win); o.start(t0); o.stop(t0 + 0.09);
    }
  }
  // Mezcla: base según la hora × cercanía del cursor (0,55 lejos … 1,6 encima)
  function ambientMix(ramp) {
    if (!amb) return;
    var night = body.dataset.time === 'night', t = actx.currentTime + (ramp || 0.25);
    var base = { radio: night ? 0.35 : 0.55, pc: night ? 0 : 0.5, win: 0.9, tv: night ? 0.5 : 0 };
    amb.pcIn.gain.value = 0.35; amb.tvIn.gain.value = 0.12;
    Object.keys(base).forEach(function (k) {
      var dx = SRC[k][0] - earX, dy = SRC[k][1] - earY, near = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / 220);
      var v = base[k] * (0.55 + near * 1.05) * (k === 'radio' && currentSpot === 9 ? 1.5 : 1);
      amb.g[k].gain.linearRampToValueAtTime(v, t);
    });
  }
  function ambientOn(on) {
    if (on && !amb) buildAmbient();
    if (!amb) return;
    amb.bus.gain.setTargetAtTime(on ? 0.5 : 0, actx.currentTime, 0.3);
    if (on) ambientMix(0.6);
  }
  function ambientEar(x, y) { earX = x; earY = y; if (soundOn) ambientMix(0.15); }
  document.addEventListener('visibilitychange', function () {
    if (!actx || !soundOn) return; if (document.hidden) actx.suspend(); else actx.resume();
  });

  // ── Efectos de objeto (también sintetizados) ─────────────────────────
  var SFX = {
    bark: function () {   // «¡guau!» de perrete pequeño: dos golpes de cuadrada que caen
      [0, 0.16].forEach(function (d) {
        var t = actx.currentTime + d, o = actx.createOscillator(), g = actx.createGain(), f = actx.createBiquadFilter();
        o.type = 'square'; o.frequency.setValueAtTime(620, t); o.frequency.exponentialRampToValueAtTime(300, t + 0.09);
        f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 1.2;
        g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.0001, t + 0.11);
        o.connect(f); f.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 0.13);
      });
    },
    bloop: function () { for (var i = 0; i < 4; i++) { var t = actx.currentTime + i * 0.12 + Math.random() * 0.05, o = actx.createOscillator(), g = actx.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(300, t); o.frequency.exponentialRampToValueAtTime(900, t + 0.06);
      g.gain.setValueAtTime(.08, t); g.gain.exponentialRampToValueAtTime(.0001, t + 0.07); o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 0.08); } },
    pour: function () { var s = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain(), t = actx.currentTime;
      s.buffer = amb ? amb.noise : noiseBuf(); f.type = 'bandpass'; f.frequency.setValueAtTime(700, t); f.frequency.linearRampToValueAtTime(1400, t + 1.4);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.12, t + 0.1); g.gain.exponentialRampToValueAtTime(.0001, t + 1.6);
      s.connect(f); f.connect(g); g.connect(actx.destination); s.start(t); s.stop(t + 1.7); },
    dice: function () { for (var i = 0; i < 7; i++) { var d = 0.04 * i + 0.012 * i * i; setTimeout(function () { blip(1400 + Math.random() * 900, .015); }, d * 1000); } },
    paper: function () { var s = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain(), t = actx.currentTime;
      s.buffer = amb ? amb.noise : noiseBuf(); f.type = 'highpass'; f.frequency.value = 2500;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.1, t + 0.03); g.gain.exponentialRampToValueAtTime(.0001, t + 0.35);
      s.connect(f); f.connect(g); g.connect(actx.destination); s.start(t); s.stop(t + 0.4); }
  };
  function sfx(name) { if (soundOn && actx) SFX[name](); }

  // ── Logros ───────────────────────────────────────────────────────────
  var toastTimer;
  function achieve(key, title, text) {
    if (save.ach.indexOf(key) >= 0) return; save.ach.push(key); persist();
    toastEl.innerHTML = '<b>' + tr('🏆 Logro desbloqueado: ') + tr(title) + '</b>' + tr(text, { n: save.pets || 0 }); toastEl.classList.add('show');
    blip(988, .08); setTimeout(function () { blip(1319, .12); }, 90);
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 4200);
  }
  var hr = new Date().getHours(); if (hr >= 2 && hr < 5) achieve('noctambulo', 'Noctámbulo', 'Visitar el cuarto entre las 2 y las 5 de la mañana.');

  // ── La pestaña te echa de menos ──────────────────────────────────────
  var baseTitle = document.title;
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) document.title = tr('¡Eh! ¿A dónde vas? 👀');
    else { document.title = tr('Sabía que volverías'); setTimeout(function () { document.title = baseTitle; }, 2500); }
  });

  // ── Inactividad ──────────────────────────────────────────────────────
  var idleT;
  function idleReset() { clearTimeout(idleT); idleT = setTimeout(function () { if (!dlg.classList.contains('open')) say('Karlete', tr('¿Sigues ahí? ¿Te has dormido como Kinder?'), '', null); }, 60000); }
  idleReset();

  // ── Código Konami ────────────────────────────────────────────────────
  var KON = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'], kpos = 0;
  function konami(key) {
    kpos = (key === KON[kpos]) ? kpos + 1 : (key === KON[0] ? 1 : 0);
    if (kpos === KON.length) { kpos = 0;
      achieve('konami', 'Hacker de la vieja escuela', '↑↑↓↓←→←→BA. El cuarto estaba dentro de una tele. Y la tele, dentro de un navegador.');
      // El zoom infinito (js/room-zoom.js): el cuarto es un juego en la tele de otro cuarto… y al final, un navegador
      if (window.RoomZoom && !RoomZoom.running()) RoomZoom.start(function () { say('Karlete', tr('Espera… ¿eso es un navegador? ¿Con mi pestaña abierta? Entonces el que juega eres tú. O yo. O Kinder.'), '', null); });
      else { stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake'); } }
  }
  addEventListener('keydown', function (e) { konami(e.key); });
  // En el móvil: ↑↑↓↓←→←→ deslizando el dedo y luego dos toques (B y A)
  var tch = null;
  addEventListener('touchstart', function (e) { var t = e.touches[0]; tch = t ? [t.clientX, t.clientY] : null; }, { passive: true });
  addEventListener('touchend', function (e) {
    var t = e.changedTouches[0]; if (!tch || !t) return;
    var dx = t.clientX - tch[0], dy = t.clientY - tch[1], ax = Math.abs(dx), ay = Math.abs(dy); tch = null;
    if (Math.max(ax, ay) < 30) { if (kpos >= 8) konami(KON[kpos]); else kpos = 0; return; }   // toque: B y luego A
    konami(ay > ax ? (dy < 0 ? 'ArrowUp' : 'ArrowDown') : (dx < 0 ? 'ArrowLeft' : 'ArrowRight'));
  }, { passive: true });

  // ── La web viva: Karlete pregunta por lo último del corcho (js/preguntas-data.js) ──
  // Solo en español. Una pregunta por visita: primero el resultado de una quiniela que votaste,
  // luego la opinión más reciente sin contestar, luego una quiniela abierta. Cada una se pregunta 2 veces como mucho.
  var QS = (LANG === 'es' && typeof FK_PREGUNTAS !== 'undefined') ? FK_PREGUNTAS : [];
  function pendingQ() {
    var i, q, now = Date.now();
    for (i = 0; i < QS.length; i++) { q = QS[i];
      if (q.tipo === 'quiniela' && q.resultado != null && save.q[q.id] != null && !save.qr[q.id]) return { q: q, reveal: true }; }
    for (i = 0; i < QS.length; i++) { q = QS[i];
      if (q.tipo === 'opinion' && save.q[q.id] == null && (save.qAsked[q.id] || 0) < 2 && daysSince(parseDate(q.fecha)) <= 21) return { q: q }; }
    for (i = 0; i < QS.length; i++) { q = QS[i]; var c = parseDate(q.cierra);
      if (q.tipo === 'quiniela' && q.resultado == null && save.q[q.id] == null && (save.qAsked[q.id] || 0) < 2 && (!c || c.getTime() + 864e5 > now)) return { q: q }; }
    return null;
  }
  function askQ(q, prefix) {
    save.qAsked[q.id] = (save.qAsked[q.id] || 0) + 1; persist();
    say('Karlete', (prefix ? prefix + ' ' : '') + q.ask, '', null);
    q.opts.forEach(function (o, i) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = o.t;
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        save.q[q.id] = i; persist(); blip(740, .05);
        var answered = QS.filter(function (x) { return x.tipo === 'opinion' && save.q[x.id] != null; }).length;
        if (answered >= 3) achieve('opinador', 'Opinador profesional', 'Le has contestado a Karlete tres preguntas. Ya tiene con quién discutir.');
        if (q.tipo === 'quiniela') achieve('quiniela', 'Quinielista', 'Has votado tu primera quiniela friki. Cuando se sepa el resultado, te lo cuento al entrar.');
        say('Karlete', o.r, q.art ? '→ ' + tr('Lo tienes en el corcho.') : '', q.art ? tr('Leer el recorte ▸') : null, q.art ? function () { go(22, 'articles/' + q.art + '.html'); } : null);
      });
      dlgOpts.appendChild(b);
    });
  }
  function revealQ(q, prefix) {
    save.qr[q.id] = 1; var mine = save.q[q.id], hit = mine === q.resultado;
    save.vid = save.vid || { ok: 0, n: 0 }; save.vid.n++; if (hit) save.vid.ok++; persist();
    if (hit) achieve('vidente', 'Friki vidente', 'Has acertado una quiniela del cuarto. Karlete empieza a sospechar.');
    var res = q.opts[q.resultado].t;
    say('Karlete', (prefix ? prefix + ' ' : '') + (hit
      ? '¡Acertaste la quiniela de ' + q.tema + '! Salió «' + res + '». Llevas ' + save.vid.ok + ' de ' + save.vid.n + '. ¿Tienes una bola de cristal o lees los rumores?'
      : 'La quiniela de ' + q.tema + ': salió «' + res + '» y tú dijiste «' + q.opts[mine].t + '». Llevas ' + save.vid.ok + ' de ' + save.vid.n + '. La bola de cristal necesita pilas.'), '', null);
  }
  // Lo que te queda por leer de la última tanda del corcho (lo que marca news.html / los recortes en 'fk_news')
  function unreadLast() {
    if (!ARTS.length) return null;
    var read = []; try { read = (JSON.parse(localStorage.getItem('fk_news') || '{}').read) || []; } catch (e) {}
    var batch = ARTS.filter(function (a) { return a.date === ARTS[0].date; });
    return { total: batch.length, left: batch.filter(function (a) { return read.indexOf(a.id) < 0; }).length };
  }
  // Freakochapa recién clavada (7 días) y sin leer: Karlete la enseña al entrar, antes que las preguntas (3 visitas como mucho)
  function freshChapa() {
    var a = ARTS.filter(function (x) { return x.badgeLabel === 'FREAKOCHAPA'; })[0], d = a && parseDate(a.date);
    if (!d || daysSince(d) >= 7) return null;
    var read = []; try { read = (JSON.parse(localStorage.getItem('fk_news') || '{}').read) || []; } catch (e) {}
    save.chapa = save.chapa || {};
    return read.indexOf(a.id) >= 0 || (save.chapa[a.id] || 0) >= 3 ? null : a;
  }
  // Frases que solo salen en fechas concretas
  function seasonLine() {
    var d = new Date(), m = d.getMonth() + 1, day = d.getDate(), k = day + '/' + m;
    var DAY = { '24/12': 'Es Nochebuena. Kinder vigila debajo de la mesa por si cae algo de turrón.',
      '25/12': '¡Feliz Navidad! Si te han regalado un juego, cuéntamelo. Si te han regalado calcetines, también, que te consuelo.',
      '31/12': 'Última noche del año. Las uvas, a la vez que las campanadas. No como los parches, que llegan siempre tarde.',
      '1/1': 'Feliz año nuevo. Propósito: acabar el regimiento de Bretonia. Lo pongo cada año. Cada año.',
      '5/1': 'Esta noche vienen los Reyes. He dejado el mando rojo a la vista, por si quieren jugar.',
      '6/1': 'Han venido los Reyes. A mí me han traído carbón… de azúcar, que conste.',
      '23/4': 'Hoy es el Día del Libro. Ya sabes cuál me falta en la estantería.',
      '4/5': 'Que la Fuerza te acompañe. Hoy es 4 de mayo: May the 4th be with you.',
      '25/5': '¡Feliz Día del Orgullo Friki! Hoy el cuarto está de fiesta. Mira por la ventana.' };
    if (DAY[k]) return DAY[k];
    if (window.FK_SEASON === 'navidad') return 'Está nevando en la ventana. En Freakonia, en diciembre, siempre nieva. Lo pone en el código.';
    if (window.FK_SEASON === 'halloween') return 'Semana de Halloween: hay más murciélagos de lo normal y la luna se ha puesto naranja. No es culpa mía.';
    return '';
  }
  if (window.FK_SEASON === 'navidad') achieve('navidad', 'Navidad en el cuarto', 'Has visto nevar por la ventana del cuarto.');
  if (window.FK_SEASON === 'halloween') achieve('halloween', 'Truco o trato', 'Has visitado el cuarto en la semana de Halloween.');

  // ── Saludo: el cuarto se acuerda de ti ───────────────────────────────
  setTimeout(function () {
    var msg, extra = [], es = LANG === 'es', ch = freshChapa();
    if (ch) {
      save.chapa[ch.id] = (save.chapa[ch.id] || 0) + 1; persist();
      say('Karlete', tr(save.visits === 1 ? '¡Hombre, una visita! Llegas a punto: acabo de clavar una freakochapa en el corcho. Léela y luego ya me revuelves el cuarto.'
        : 'Otra vez por aquí, y yo con una freakochapa recién clavada. La he escrito yo, así que no me vale un «luego la leo».'),
        '→ «' + cut(ch.title, 90) + '»', tr('Leerlo ▸'), function () { go(22, 'articles/' + ch.id + '.html'); });
      return;
    }
    if (save.visits === 1) msg = tr('¡Hombre, una visita! Pasa, pasa… y no pises las miniaturas. Esto es mi cuarto: haz clic en lo que quieras para MIRARLO, y si te gusta, ENTRA.');
    else {
      var nuevas = lastVisit ? ARTS.filter(function (a) { var d = parseDate(a.date); return d && d > lastVisit; }).length : 0;
      var away = lastVisit ? daysSince(lastVisit) : 0;
      msg = (es && away >= 30 ? '¡Cuánto tiempo! Pensaba que te había comido un dragón. ' : tr('Otra vez por aquí (visita nº {n}). ', { n: save.visits }))
        + (nuevas ? tr(nuevas === 1 ? 'Desde la última vez he subido {n} noticia.' : 'Desde la última vez he subido {n} noticias.', { n: nuevas }) : tr('No he subido nada nuevo desde tu última visita… estaba pintando.'));
      if (es) {
        var u = unreadLast();
        if (u && u.total && nuevas) extra.push(u.left === u.total ? 'De la última tanda no has leído ninguna. Ninguna. Te estoy mirando.' : u.left ? 'De la última tanda te quedan ' + u.left + ' de ' + u.total + ' por leer.' : 'Te has leído la última tanda entera. Respeto.');
        var week = save.days.filter(function (k) { var p = k.split('-'); return daysSince(new Date(+p[0], +p[1] - 1, +p[2])) < 7; }).length;
        if (week >= 3) extra.push(week >= 6 ? 'Has venido ' + week + ' días esta semana. ¿Quieres que te haga una copia de la llave?' : 'Ya van ' + week + ' días esta semana por aquí. Eres de la casa.');
      }
    }
    if (es) {
      var now = new Date(), wd = now.getDay(), fresh = ARTS[0] && daysSince(parseDate(ARTS[0].date)) < 1;
      if (wd === 2 || wd === 6) extra.push(fresh ? 'Hoy es día de corcho y los recortes ya están clavados.' : now.getHours() < 21 ? 'Hoy es día de corcho: a lo largo del día clavo los recortes nuevos.' : '');
      var sl = seasonLine(); if (sl) extra.push(sl);
    }
    extra = extra.filter(Boolean);
    if (!karlOnline) msg += tr(' (Nota en la puerta: «He ido a por pizza, vuelvo en 5 min». La nota es de hace {n} días.)', { n: daysAway });
    // Una pregunta por visita (desde la segunda: en la primera bastante tienes con el cuarto)
    var pq = save.visits > 1 ? pendingQ() : null;
    if (pq) { if (pq.reveal) revealQ(pq.q, msg); else askQ(pq.q, msg); return; }
    if (es && save.visits > 1 && Math.random() < 0.35) {   // a veces se acuerda de lo que le contestaste
      var past = QS.filter(function (x) { return x.tipo === 'opinion' && save.q[x.id] != null; });
      if (past.length) { var pq2 = past[Math.floor(Math.random() * past.length)];
        extra.push('Por cierto, sobre ' + pq2.tema + ' me dijiste «' + pq2.opts[save.q[pq2.id]].t + '». Lo tengo apuntado en un post-it.'); }
    }
    say('Karlete', msg + (extra.length ? ' ' + extra.slice(0, 2).join(' ') : ''), '', null);
  }, 700);

  renderClips();

  // ── Sin scroll en las columnas: el inventario se compacta hasta caber entero
  // y en el corcho solo se quedan los recortes que caben completos ──────────
  function fitPanels() {
    var side = body.classList.contains('wide') || body.classList.contains('mid');
    ['cols2', 'compact', 'tiny', 'cols3'].forEach(function (k) { inv.classList.remove(k); });
    if (side) {
      var steps = ['cols2', 'compact', 'cols3', 'tiny'];
      for (var i = 0; i < steps.length && inv.scrollHeight > inv.clientHeight + 1; i++) {
        if (steps[i] === 'cols3' && inv.clientWidth < 3 * 150) continue;
        inv.classList.add(steps[i]);
      }
    }
    var cork = document.querySelector('.cork'); if (!cork || !clipsEl) return;
    var lis = clipsEl.children;
    for (var j = 0; j < lis.length; j++) lis[j].classList.remove('off');
    if (!body.classList.contains('wide')) return;
    clipsEl.classList.add('measuring');   // medir apilados arriba y luego repartir los que caben
    var limit = cork.clientHeight - 8;
    for (var k = 0; k < lis.length; k++) if (k > 0 && lis[k].offsetTop + lis[k].offsetHeight > limit) {
      for (var m = k; m < lis.length; m++) lis[m].classList.add('off'); break;
    }
    clipsEl.classList.remove('measuring');
  }
  Array.prototype.forEach.call(inv.querySelectorAll('.inv-item'), function (b) { var sp = SPOTS[b.dataset.spot]; if (sp) b.title = sp.key + ' · ' + sp.name; });
  fitPanels();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitPanels);
  addEventListener('load', fitPanels);
  addEventListener('resize', function () { clearTimeout(fitPanels.t); fitPanels.t = setTimeout(fitPanels, 120); });
  // Lo que usa la trampilla del desván (js/room-desvan.js)
  window.Room = {
    say: say, tr: tr, sfx: sfx,
    desvan: function () { achieve('desvan', 'La llave del desván', 'Seis letras desperdigadas por la web y una trampilla abierta. Sube con cuidado: hay polvo.'); }
  };

  ready = true; tickClock(); drawCursor(0);
  if (body.dataset.time === 'night' && hasHover) drawDark(-999, -999);
})();
