/* Freakonia 2.0 · NOTICIAS = «el corcho en grande» (news.html)
   Lee ARTICLES_INDEX y clava cada noticia como un recorte (mismo .clip que la portada).
   · Capas: 12 recortes por capa; las noticias viejas quedan debajo.
   · Caja de chinchetas: filtro por sección (también con #gaming, #nba… en la URL).
   · Lupa: búsqueda (tecla «/»). Sin resultados → un post-it de «pedido» (solo en tu navegador).
   · Hilo rojo: une con hilo los recortes de la capa que comparten tag o sección.
   · Lo leído lleva marca a lápiz; lo nuevo desde tu última visita, sello rojo.
   Estado del visitante en localStorage 'fk_news' (sin cookies). */
(function () {
  'use strict';
  var MONTHS = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
  var TOPIC_VAR = { gaming: 1, esports: 1, nba: 1, warhammer: 1, got: 1, magic: 1, rol: 1, gamedev: 1, ia: 1 };
  var reduced = window.FK ? FK.reduced : false;
  var $ = function (id) { return document.getElementById(id); };
  var body = document.body;

  function parseDate(s) { var p = (s || '').split('/'); return p.length === 3 ? new Date(+p[2], +p[1] - 1, +p[0]) : null; }
  function daysSince(d) { return Math.floor((Date.now() - d.getTime()) / 864e5); }
  function relDay(d) { var n = daysSince(d); return n <= 0 ? 'hoy' : n === 1 ? 'ayer' : 'hace ' + n + ' días'; }
  function fmtDate(d) { return ('0' + d.getDate()).slice(-2) + ' · ' + MONTHS[d.getMonth()] + ' · ' + d.getFullYear(); }
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  // ── Datos ────────────────────────────────────────────────────────────
  var ARTS = (typeof ARTICLES_INDEX !== 'undefined' ? ARTICLES_INDEX : []).map(function (a, i) {
    var d = parseDate(a.date);
    return { a: a, d: d, t: d ? d.getTime() : 0, i: i, topic: TOPIC_VAR[a.topic] ? a.topic : 'gaming',
      text: norm([a.title, a.summary, (a.tags || []).join(' '), a.topic, a.badgeLabel, a.source].join(' ')) };
  }).sort(function (x, y) { return (y.t - x.t) || (x.i - y.i); });

  var LABEL = {}, COUNT = {};
  ARTS.forEach(function (n) { LABEL[n.topic] = LABEL[n.topic] || n.a.badgeLabel || n.topic; COUNT[n.topic] = (COUNT[n.topic] || 0) + 1; });

  // ── Lo que recuerda el corcho de ti (localStorage, sin cookies) ─────
  var store = {};
  try { store = JSON.parse(localStorage.getItem('fk_news') || '{}'); } catch (e) {}
  store.read = store.read || []; store.wishes = store.wishes || [];
  // «Tu última visita» se fija al entrar y no cambia al recargar en la misma sesión
  var prevLast = null;
  try { prevLast = sessionStorage.getItem('fk_news_prev'); } catch (e) {}
  if (prevLast === null) { prevLast = String(store.last || ''); try { sessionStorage.setItem('fk_news_prev', prevLast); } catch (e) {} }
  prevLast = prevLast ? +prevLast : 0;
  store.last = Date.now();
  function persist() { try { localStorage.setItem('fk_news', JSON.stringify(store)); } catch (e) {} }
  persist();
  function isNew(n) { return n.d && ((prevLast && n.t > prevLast) || daysSince(n.d) <= 2); }

  // ── Estado ───────────────────────────────────────────────────────────
  var state = { topic: 'all', q: '', layer: 0, yarn: false };
  var h = location.hash.replace('#', '');
  if (COUNT[h]) state.topic = h;

  // ── Cabecera ─────────────────────────────────────────────────────────
  $('count').textContent = ARTS.length;
  if (ARTS.length && ARTS[0].d) $('updated').textContent = 'Último recorte: ' + relDay(ARTS[0].d) + ' (' + fmtDate(ARTS[0].d) + ')';
  (function karlNote() {
    if (!prevLast) return;   // primera visita: se queda el texto de bienvenida del HTML
    var n = ARTS.filter(function (x) { return x.t > prevLast; }).length;
    var since = relDay(new Date(prevLast));
    since = since === 'hoy' ? 'hoy mismo' : since;
    $('karl-text').textContent = n > 0
      ? 'Desde tu última visita (' + since + ') he clavado ' + n + (n === 1 ? ' recorte nuevo. Lleva' : ' recortes nuevos. Llevan') + ' sello rojo. No hace falta que aplaudas. Bueno, sí.'
      : 'Nada nuevo desde tu última visita (' + since + '). Estoy en ello. O he ido a por pizza. Una de dos.';
  })();

  // ── Karlete habla (bocadillo abajo) ──────────────────────────────────
  var sayEl = $('say'), sayTimer;
  function say(text) {
    $('say-text').textContent = text; sayEl.hidden = false;
    clearTimeout(sayTimer); sayTimer = setTimeout(function () { sayEl.hidden = true; }, 4200 + text.length * 35);
  }
  sayEl.addEventListener('click', function () { sayEl.hidden = true; });
  var said = {};
  function sayOnce(k, text) { if (said[k]) return; said[k] = 1; say(text); }

  // ── Sonido (WebAudio sintetizado, 0 KB; apagado por defecto, compartido con el cuarto) ──
  // Chincheta = «tic» metálico + golpe sordo de corcho. Cada recorte suena al quedar clavado.
  var noise = null;
  function noiseBuf(ac) {
    if (noise) return noise;
    noise = ac.createBuffer(1, ac.sampleRate * 0.4, ac.sampleRate);
    var d = noise.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return noise;
  }
  function burst(ac, t, type, freq, q, vol, dur) {
    var s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf(ac); f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(ac.destination); s.start(t, Math.random() * 0.2); s.stop(t + dur + 0.02);
  }
  function tone(ac, t, type, f0, f1, vol, dur) {
    var o = ac.createOscillator(), g = ac.createGain(); o.type = type;
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  var SFX = {
    pin: function (ac, t, v) {   // tic de la punta + toc del corcho
      var r = 0.9 + Math.random() * 0.25; v = v || 1;
      burst(ac, t, 'bandpass', 3600 * r, 4, 0.22 * v, 0.03);
      tone(ac, t, 'sine', 240 * r, 90, 0.22 * v, 0.07);
    },
    rattle: function (ac, t) {   // remover la caja de chinchetas
      for (var i = 0; i < 6; i++) burst(ac, t + i * 0.035 + Math.random() * 0.02, 'bandpass', 4200 + Math.random() * 1800, 6, 0.08, 0.025);
    },
    yarn: function (ac, t) {     // el hilo se estira entre chinchetas
      tone(ac, t, 'triangle', 196, 150, 0.08, 0.45); tone(ac, t + 0.01, 'triangle', 294, 220, 0.04, 0.35);
    },
    paper: function (ac, t) {    // un post-it que se despega / se pega
      burst(ac, t, 'highpass', 1800, 0.7, 0.07, 0.12); burst(ac, t + 0.09, 'highpass', 2400, 0.7, 0.05, 0.08);
    }
  };
  function sfx(name, delay, v) {
    var ac = window.FK && FK.sound ? FK.sound.ctx() : null;
    if (ac && ac.state === 'running') SFX[name](ac, ac.currentTime + (delay || 0), v);
  }

  // ── Foto «pixelada» como el cuarto (canvas pequeño + tramado Bayer 4×4) ──
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pixelPhoto(src, box, big) {
    var im = new Image();
    im.onload = function () {
      var w = big ? 128 : 80, hh = big ? 72 : 45, c = document.createElement('canvas'); c.width = w; c.height = hh;
      var x = c.getContext('2d');
      if (/\/news\/cuarto\//.test(src)) {   // dibujo del cuarto (_gen_news_art.py): ya es pixel art, va sin tramado
        c.width = 160; c.height = 90; x.imageSmoothingEnabled = false; x.drawImage(im, 0, 0, 160, 90); box.innerHTML = ''; box.appendChild(c); return;
      }
      var r = im.width / im.height, sw = im.width, sh = im.height, sx = 0, sy = 0;
      if (r > w / hh) { sw = im.height * w / hh; sx = (im.width - sw) / 2; } else { sh = im.width * hh / w; sy = (im.height - sh) / 2; }
      x.drawImage(im, sx, sy, sw, sh, 0, 0, w, hh);
      var d = x.getImageData(0, 0, w, hh), p = d.data, lv = 6, step = 255 / (lv - 1);
      for (var i = 0; i < p.length; i += 4) {
        var px = (i / 4) % w, py = ((i / 4) / w) | 0, t = (BAYER[(py % 4) * 4 + px % 4] / 16 - 0.5) * step * 0.55;
        for (var k = 0; k < 3; k++) p[i + k] = Math.max(0, Math.min(255, Math.round((p[i + k] + t) / step) * step));
      }
      x.putImageData(d, 0, 0); box.innerHTML = ''; box.appendChild(c);
    };
    im.src = src;
  }

  // ── Un recorte ───────────────────────────────────────────────────────
  function clip(n, idx, feat) {
    var a = n.a, li = el('li'), hs = hash(a.id);
    var noPhoto = !a.img || /_generic\./.test(a.img);
    if (feat) li.className = 'feat'; else if (noPhoto) li.className = 'col';
    li.style.setProperty('--i', idx);
    li.style.setProperty('--dx', ((hs % 5) - 2) * 2 + 'px');
    li.style.setProperty('--dy', (((hs >> 3) % 4) - 1) * 2 + 'px');
    li.dataset.id = a.id;

    var c = el('a', 'clip'); c.href = 'articles/' + a.id + '.html';
    c.style.setProperty('--tc', 'var(--t-' + n.topic + ')'); c.style.setProperty('--ton', 'var(--t-' + n.topic + '-on)');
    li.style.setProperty('--tc', 'var(--t-' + n.topic + ')');
    var th = null;
    if (feat || !noPhoto) {
      th = el('span', 'thumb'); var em = el('span', 'emoji', a.emoji || '🗞️'); em.setAttribute('aria-hidden', 'true'); th.appendChild(em);
      c.appendChild(th);
    }
    var cb = el('span', 'cb'), kick = el('span', 'kick');
    kick.appendChild(el('span', 'band', (th ? '' : (a.emoji || '') + ' ') + (a.badgeLabel || a.topic)));
    var when = el('time', 'when', n.d ? relDay(n.d) : a.date);
    if (n.d) { when.dateTime = n.d.getFullYear() + '-' + ('0' + (n.d.getMonth() + 1)).slice(-2) + '-' + ('0' + n.d.getDate()).slice(-2); when.title = fmtDate(n.d); }
    kick.appendChild(when);
    cb.appendChild(kick);
    var hl = el('span', 'hl', a.title), sum = el('span', 'sum', a.summary || '');
    hl.setAttribute('data-noi18n', ''); sum.setAttribute('data-noi18n', '');   // los titulares se quedan en español (js/fk2/i18n.js)
    cb.appendChild(hl); cb.appendChild(sum);
    if (a.source) cb.appendChild(el('span', 'via', 'Vía ' + a.source));
    c.appendChild(cb);
    if (isNew(n)) c.appendChild(el('span', 'stamp', '¡nuevo!'));
    if (store.read.indexOf(a.id) >= 0) { c.classList.add('is-read'); c.appendChild(el('span', 'readmark', '✓ leído')); }
    c.addEventListener('click', function () {
      if (store.read.indexOf(a.id) < 0) { store.read.push(a.id); if (store.read.length > 400) store.read.shift(); persist(); }
    });
    li.appendChild(c);
    if (th && a.img) pixelPhoto(a.img, th, feat);
    return li;
  }

  // ── Caja de chinchetas ───────────────────────────────────────────────
  var pinsEl = $('pins');
  function pinSlot(key, label, count, tc, ton) {
    var b = el('button', 'pin-slot'); b.type = 'button'; b.dataset.topic = key;
    b.style.setProperty('--tc', tc); b.style.setProperty('--ton', ton);
    var pin = el('span', 'pin'); pin.setAttribute('aria-hidden', 'true');
    b.appendChild(pin); b.appendChild(document.createTextNode(label + ' ')); b.appendChild(el('span', 'n', count));
    if (key !== 'all' && prevLast && ARTS.some(function (x) { return x.topic === key && x.t > prevLast; })) {
      var bang = el('span', 'fk-bang', '!'); bang.title = 'Hay recortes nuevos'; b.appendChild(bang);
    }
    b.addEventListener('click', function () {
      state.topic = (state.topic === key && key !== 'all') ? 'all' : key; state.layer = 0;
      var bg = b.querySelector('.fk-bang'); if (bg) bg.remove();
      sfx('rattle');
      history.replaceState(null, '', state.topic === 'all' ? location.pathname + location.search : '#' + state.topic);
      render(true);
    });
    pinsEl.appendChild(b);
  }
  pinSlot('all', 'Todas', ARTS.length, 'var(--clip-ink)', 'var(--clip-paper)');
  Object.keys(COUNT).sort(function (x, y) { return COUNT[y] - COUNT[x]; }).forEach(function (k) {
    pinSlot(k, LABEL[k], COUNT[k], 'var(--t-' + k + ')', 'var(--t-' + k + '-on)');
  });

  // ── Pintar el corcho ─────────────────────────────────────────────────
  var clipsEl = $('clips'), statusEl = $('status'), layersEl = $('layers'), emptyEl = $('empty');
  function filtered() {
    var words = norm(state.q).split(/\s+/).filter(Boolean);
    return ARTS.filter(function (n) {
      if (state.topic !== 'all' && n.topic !== state.topic) return false;
      for (var i = 0; i < words.length; i++) if (n.text.indexOf(words[i]) < 0) return false;
      return true;
    });
  }
  // Recortes por capa según las columnas que caben: 3 filas llenas (mín. 10).
  // En la capa de encima el destacado ocupa 2×2, así que caben 3 menos.
  var cols = 1;
  function measureCols() { return Math.max(1, getComputedStyle(clipsEl).gridTemplateColumns.split(' ').length); }
  function plan(list) {
    var rows = Math.max(3, Math.ceil(10 / cols)), per = cols * rows;
    var feat = !state.q && list.length > 3, first = feat && cols >= 2 ? per - 3 : per;
    var pages = 1 + Math.ceil(Math.max(0, list.length - first) / per);
    return { per: per, first: first, feat: feat, pages: pages,
      from: function (l) { return l === 0 ? 0 : first + (l - 1) * per; }, size: function (l) { return l === 0 ? first : per; } };
  }
  function render(animate) {
    cols = measureCols();
    var list = filtered(), P = plan(list), pages = P.pages;
    if (state.layer >= pages) state.layer = pages - 1;
    var from = P.from(state.layer), shown = list.slice(from, from + P.size(state.layer));
    clipsEl.innerHTML = '';
    clipsEl.classList.toggle('still', !animate);
    shown.forEach(function (n, i) {
      var feat = i === 0 && state.layer === 0 && P.feat;
      var li = clip(n, animate && !reduced ? i : 0, feat);
      if (!animate) li.style.animation = 'none';
      clipsEl.appendChild(li);
      if (animate && i < 16) sfx('pin', (reduced ? 0 : i * 0.06) + (reduced ? i * 0.03 : 0.36), feat ? 1.3 : 0.8);
    });
    Array.prototype.forEach.call(pinsEl.children, function (b) { b.setAttribute('aria-pressed', b.dataset.topic === state.topic ? 'true' : 'false'); });

    // tira de recuento
    var what = state.topic === 'all' ? '' : 'Chincheta ' + LABEL[state.topic] + ' · ';
    if (state.q) what += '«' + state.q + '» · ';
    statusEl.textContent = list.length
      ? what + (pages > 1 ? 'Capa ' + (state.layer + 1) + ' de ' + pages + ' · ' : '') + list.length + (list.length === 1 ? ' recorte' : ' recortes')
      : what + 'Ningún recorte';

    // sin resultados
    emptyEl.hidden = list.length > 0;
    if (!list.length) {
      $('empty-text').textContent = state.q
        ? 'No hay nada sobre «' + state.q + '» en el corcho' + (state.topic !== 'all' ? ' con chincheta ' + LABEL[state.topic] : '') + '. Ni debajo. He mirado.'
        : 'Aquí no hay nada clavado. Raro.';
      $('wish-btn').hidden = !state.q || store.wishes.indexOf(state.q.trim()) >= 0;
    }
    renderLayers(pages);
    if (state.yarn) drawYarn();
  }

  // ── Capas (paginación) ───────────────────────────────────────────────
  function renderLayers(pages) {
    layersEl.innerHTML = '';
    if (pages <= 1) return;
    layersEl.appendChild(el('span', 'lbl', 'Capa:'));
    function btn(label, layer, opts) {
      var b = el('button', null, label); b.type = 'button';
      if (opts && opts.title) b.title = opts.title;
      if (layer === state.layer && !(opts && opts.nav)) b.setAttribute('aria-current', 'page');
      if (opts && opts.disabled) b.disabled = true;
      b.addEventListener('click', function () { goLayer(layer); });
      layersEl.appendChild(b);
    }
    btn('▲', state.layer - 1, { nav: 1, disabled: state.layer === 0, title: 'Capa de encima (más nuevas)' });
    var last = -1;
    for (var i = 0; i < pages; i++) {
      if (i === 0 || i === pages - 1 || Math.abs(i - state.layer) <= 1) {
        if (last >= 0 && i - last > 1) layersEl.appendChild(el('span', 'gap', '…'));
        btn(String(i + 1), i, { title: i === 0 ? 'La de encima' : i === pages - 1 ? 'La del fondo' : '' }); last = i;
      }
    }
    btn('▼', state.layer + 1, { nav: 1, disabled: state.layer === pages - 1, title: 'Capa de debajo (más viejas)' });
  }
  function goLayer(l) {
    var pages = plan(filtered()).pages;
    if (l < 0 || l >= pages || l === state.layer) return;
    state.layer = l; render(true);
    statusEl.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    if (l === pages - 1 && pages > 2) sayOnce('bottom', 'Has llegado al fondo del corcho. Debajo solo hay pared y agujeros de chinchetas de otras épocas.');
    else if (l >= 3) sayOnce('deep', 'Cuidado, que aquí abajo hay recortes que ya ni yo recordaba. Algunos siguen teniendo razón.');
  }

  // ── Lupa ─────────────────────────────────────────────────────────────
  var qEl = $('q'), qTimer;
  qEl.addEventListener('input', function () {
    clearTimeout(qTimer);
    qTimer = setTimeout(function () { state.q = qEl.value.trim(); state.layer = 0; render(false); }, 140);
  });
  qEl.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); qEl.value = ''; state.q = ''; render(false); qEl.blur(); } });
  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && document.activeElement !== qEl && !/INPUT|TEXTAREA/.test((document.activeElement || {}).tagName)) {
      e.preventDefault(); qEl.focus(); sayOnce('slash', 'Atajo de teclado. Como en las webs serias. Que no se diga.');
    }
  });

  // ── Pedidos (post-its azules que se quedan en tu navegador) ──────────
  var wishesEl = $('wishes');
  function renderWishes() {
    wishesEl.innerHTML = '';
    store.wishes.forEach(function (w, i) {
      var d = el('div', 'wish'), t = el('span'); t.appendChild(el('b', null, 'Pedido:')); t.appendChild(document.createTextNode(w));
      var x = el('button', null, '✕'); x.type = 'button'; x.setAttribute('aria-label', 'Despegar el pedido «' + w + '»');
      x.addEventListener('click', function () { sfx('paper'); store.wishes.splice(i, 1); persist(); renderWishes(); render(false); });
      d.appendChild(t); d.appendChild(x); wishesEl.appendChild(d);
    });
  }
  $('wish-btn').addEventListener('click', function () {
    var w = state.q.trim(); if (!w) return;
    if (store.wishes.indexOf(w) < 0) { store.wishes.push(w); if (store.wishes.length > 4) store.wishes.shift(); persist(); }
    renderWishes(); $('wish-btn').hidden = true; sfx('paper');
    say('Apuntado en un post-it. Se queda en tu navegador, así que no lo veré. Pero así parece que me importa. (Me importa.)');
  });
  renderWishes();

  // ── Hilo rojo: une recortes con tags o sección en común ──────────────
  var wrap = $('clips-wrap'), cv = $('yarn'), notesEl = $('yarn-notes'), yarnBtn = $('yarn-btn');
  var YARN_LINES = [
    'Vale. Esto es lo que hago a las 3 de la madrugada.',
    'Cada hilo une recortes que tienen algo en común. No estoy loco. El corcho lo está.',
    'Si lo quitas y lo vuelves a poner, los hilos siguen ahí. Siempre han estado ahí.',
    'Ya está. Lo he visto. Todo encaja. No se lo digas a Kinder.'
  ];
  var NOTE_TPL = ['¿¿{t}?? ¿Coincidencia?', 'Todo lleva a {t}', '{t}. Otra vez.', 'Sigue a {t}', '{t} sabe algo'];
  var yarnCount = 0, yarnAnim;
  yarnBtn.addEventListener('click', function () {
    state.yarn = !state.yarn;
    yarnBtn.setAttribute('aria-pressed', String(state.yarn));
    body.classList.toggle('yarn-on', state.yarn);
    $('where').textContent = state.yarn ? 'Estás mirando: el corcho (de madrugada)' : 'Estás mirando: el corcho';
    if (state.yarn) { drawYarn(); sfx('yarn'); say(YARN_LINES[Math.min(yarnCount++, YARN_LINES.length - 1)]); }
    else { clearInterval(yarnAnim); notesEl.innerHTML = ''; Array.prototype.forEach.call(clipsEl.children, function (li) { li.classList.remove('linked'); }); }
  });

  // Cada grupo (tag o sección) se une como un árbol de hilos cortos: cada recorte, al más cercano ya unido.
  function edges(lis, pts) {
    var groups = {}, out = [], seen = {};
    lis.forEach(function (li, i) {
      var n = ARTS.filter(function (x) { return x.a.id === li.dataset.id; })[0]; if (!n) return;
      (n.a.tags || []).forEach(function (t) { var k = norm(t); (groups[k] = groups[k] || { label: t, m: [] }).m.push(i); });
    });
    function d(a, b) { return Math.hypot(pts[a].x - pts[b].x, pts[a].y - pts[b].y); }
    function add(g, kind) {
      var inTree = [g.m[0]], rest = g.m.slice(1);
      while (rest.length && out.length < 10) {
        var best = null;
        rest.forEach(function (r, ri) { inTree.forEach(function (t) { var dd = d(r, t); if (!best || dd < best.d) best = { d: dd, r: r, ri: ri, t: t }; }); });
        rest.splice(best.ri, 1); inTree.push(best.r);
        var p = Math.min(best.r, best.t) + ':' + Math.max(best.r, best.t); if (seen[p]) continue; seen[p] = 1;
        out.push({ a: best.t, b: best.r, label: g.label, kind: kind });
      }
    }
    Object.keys(groups).map(function (k) { return groups[k]; }).filter(function (g) { return g.m.length > 1; })
      .sort(function (x, y) { return y.m.length - x.m.length; }).forEach(function (g) { add(g, 'tag'); });
    if (out.length < 4) {   // pocas coincidencias de tags: también por sección
      var tg = {};
      lis.forEach(function (li, i) { var n = ARTS.filter(function (x) { return x.a.id === li.dataset.id; })[0]; if (n) (tg[n.topic] = tg[n.topic] || { label: LABEL[n.topic], m: [] }).m.push(i); });
      Object.keys(tg).forEach(function (k) { if (tg[k].m.length > 1) add(tg[k], 'topic'); });
    }
    return out;
  }
  function drawYarn() {
    clearInterval(yarnAnim); notesEl.innerHTML = '';
    var lis = Array.prototype.slice.call(clipsEl.children);
    lis.forEach(function (li) { li.classList.remove('linked'); });
    var W = Math.ceil(wrap.clientWidth / 2), H = Math.ceil(wrap.clientHeight / 2);
    cv.width = W; cv.height = H; cv.style.width = (W * 2) + 'px'; cv.style.height = (H * 2) + 'px';
    var x = cv.getContext('2d'); x.clearRect(0, 0, W, H);
    if (!lis.length) return;
    var wr = wrap.getBoundingClientRect();
    var pts = lis.map(function (li) { var r = li.firstChild.getBoundingClientRect(); return { x: (r.left - wr.left + r.width / 2) / 2, y: (r.top - wr.top) / 2 }; });
    var E = edges(lis, pts);
    var col = getComputedStyle(body).getPropertyValue('--stamp').trim() || 'red';
    // cada hilo: curva que cuelga un poco (bezier cuadrática) muestreada y trazada en píxeles enteros
    var curves = E.map(function (e) {
      var p = pts[e.a], q = pts[e.b], len = Math.hypot(q.x - p.x, q.y - p.y);
      var mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2 + Math.min(40, len * 0.12), steps = Math.max(8, Math.round(len / 3)), pp = [];
      for (var s = 0; s <= steps; s++) { var t = s / steps, u = 1 - t; pp.push([Math.round(u * u * p.x + 2 * u * t * mx + t * t * q.x), Math.round(u * u * p.y + 2 * u * t * my + t * t * q.y)]); }
      lis[e.a].classList.add('linked'); lis[e.b].classList.add('linked');
      return { pp: pp, e: e, len: len };
    });
    function plot(px, py) { x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(px, py + 1, 1, 1); x.fillStyle = col; x.fillRect(px, py, 1, 1); }
    function line(a, b) {   // Bresenham
      var x0 = a[0], y0 = a[1], x1 = b[0], y1 = b[1], dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, err = dx + dy;
      for (var guard = 0; guard < 4000; guard++) { plot(x0, y0); if (x0 === x1 && y0 === y1) break; var e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx; } if (e2 <= dx) { err += dx; y0 += sy; } }
    }
    function draw(prog) {
      x.clearRect(0, 0, W, H);
      curves.forEach(function (c) { var n = Math.round((c.pp.length - 1) * prog); for (var i = 1; i <= n; i++) line(c.pp[i - 1], c.pp[i]); });
    }
    if (reduced) draw(1);
    else { var prog = 0; draw(0); yarnAnim = setInterval(function () { prog = Math.min(1, prog + 0.2); draw(prog); if (prog >= 1) clearInterval(yarnAnim); }, 100); }
    // notas de Karlete en los hilos más largos con tag distinto
    var used = {}, k = 0, placed = [];
    curves.filter(function (c) { return c.e.kind === 'tag'; }).sort(function (a, b) { return b.len - a.len; }).forEach(function (c) {
      var key = norm(c.e.label); if (used[key] || k >= 3) return; used[key] = 1;
      var p = pts[c.e.a], q = pts[c.e.b], len = c.len;
      var nx = (p.x + q.x), ny = (p.y + q.y) + Math.min(40, len * 0.12);   // punto medio de la curva (×2 = px CSS)
      if (placed.some(function (o) { return Math.abs(o[0] - nx) < 200 && Math.abs(o[1] - ny) < 70; })) return;
      placed.push([nx, ny]);
      var note = el('span', 'yarn-note', NOTE_TPL[(hash(key) + k) % NOTE_TPL.length].replace('{t}', c.e.label.toUpperCase()));
      note.style.left = nx + 'px'; note.style.top = ny + 'px'; notesEl.appendChild(note); k++;
    });
  }
  var rsT; addEventListener('resize', function () { clearTimeout(rsT); rsT = setTimeout(function () { if (measureCols() !== cols) render(false); else if (state.yarn) drawYarn(); }, 150); });

  // ── Pinchar el corcho vacío ──────────────────────────────────────────
  var CORK_LINES = [
    'Eso es corcho. Muy bonito, pero no es una noticia.',
    'Sigues pinchando el corcho. Le vas a hacer agujeros sin chincheta.',
    'Cada agujero lo tapo yo luego con un recorte. Que lo sepas.',
    'Vale. Toma una chincheta. No la pierdas.',
    'Otra. Tengo una caja entera, no me asustas.',
    'Kinder también hace esto. Pero Kinder es un perro y tiene excusa.'
  ];
  var corkClicks = 0, strays = 0, board = $('board');
  board.addEventListener('click', function (e) {
    if (e.target.closest('a, button, input, label, .karl-note, .wish, .title-card, .pinbox, .status, .empty, .layers, .yarn-note')) return;
    var line = CORK_LINES[Math.min(corkClicks, CORK_LINES.length - 1)]; corkClicks++;
    if (corkClicks >= 4 && strays < 24) {
      var br = board.getBoundingClientRect(), p = el('span', 'stray-pin');
      var keys = Object.keys(COUNT), t = keys[strays % keys.length];
      p.style.left = (e.clientX - br.left - board.clientLeft) + 'px'; p.style.top = (e.clientY - br.top - board.clientTop) + 'px';
      p.style.setProperty('--tc', 'var(--t-' + t + ')');
      board.appendChild(p); strays++; sfx('pin', 0.1);
    }
    if (corkClicks <= CORK_LINES.length || corkClicks % 5 === 0) say(line);
  });

  // ── Barra de arriba: flexo (día/noche) y reloj ───────────────────────
  var lamp = $('lamp');
  function paintLamp() { var d = window.FK ? FK.time() === 'day' : true; lamp.textContent = d ? '☀' : '☾'; lamp.setAttribute('aria-label', d ? 'Es de día: apagar la luz' : 'Es de noche: encender la luz'); }
  if (window.FK) {
    lamp.addEventListener('click', function () { FK.toggleTime(); });
    FK.onTime(function () { paintLamp(); if (state.yarn) drawYarn(); });
  }
  paintLamp();
  function tick() { var d = new Date(); $('clock').textContent = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  tick(); setInterval(tick, 10000);

  // ── Botón de sonido ──────────────────────────────────────────────────
  var sndBtn = $('snd');
  function paintSnd() { var on = window.FK && FK.sound && FK.sound.on(); sndBtn.textContent = on ? '🔊 Sonido: sí' : '🔈 Sonido: no'; sndBtn.setAttribute('aria-pressed', on ? 'true' : 'false'); }
  if (window.FK && FK.sound) sndBtn.addEventListener('click', function () {
    FK.sound.set(!FK.sound.on()); paintSnd();
    if (FK.sound.on()) setTimeout(function () { sfx('pin'); }, 60);
  }); else sndBtn.hidden = true;
  paintSnd();

  // ── La pestaña te echa de menos ──────────────────────────────────────
  var title = document.title;
  document.addEventListener('visibilitychange', function () { document.title = document.hidden ? '📌 ¡Que se despega un recorte!' : title; });

  addEventListener('hashchange', function () { var t = location.hash.replace('#', ''); state.topic = COUNT[t] ? t : 'all'; state.layer = 0; render(true); });
  render(true);
})();
