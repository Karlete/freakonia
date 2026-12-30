/* Freakonia 2.0 · una noticia = «el recorte en grande» (articles/*.html)
   · Chincheta, foto pixelada como el cuarto (o el emoji de la sección si la foto es genérica).
   · Freakochapa (badgeLabel FREAKOCHAPA): página de revista con el post-it de «opinión».
   · Al lado: el recorte anterior y el siguiente y lo último del corcho (de ARTICLES_INDEX).
   · Lo marca como leído en el corcho (localStorage 'fk_news', el mismo que news.html).
   · Lectura: una columna, la frase clave de cada párrafo con rotulador, una cita destacada,
     minutos de lectura, lupa (tamaño de letra, se guarda en 'fk_news') y Kinder corriendo por la barra de progreso.
   · Freakochapa con lista («1. Juego — texto ▣ 8 / 10 FREAKCOINS»): tabla de Freakcoins ordenable y una ficha por juego.
   Requiere js/fk2/page.js y js/articles-index.js. Sin JS el recorte se lee entero igual. */
(function () {
  'use strict';
  // La noticia se queda en español aunque la web esté en inglés (js/fk2/i18n.js no toca lo que lleva data-noi18n)
  Array.prototype.forEach.call(document.querySelectorAll('.big-clip .hl, .big-clip .lead, .big-clip .cl-body, .big-clip .tags, .big-clip .photo'), function (e) { e.setAttribute('data-noi18n', ''); });
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  var TOPICS = { gaming: 1, esports: 1, nba: 1, warhammer: 1, got: 1, magic: 1, rol: 1, gamedev: 1, ia: 1 };
  var MES = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
  var A = window.ARTICLES_INDEX || [];
  var id = location.pathname.split('/').pop().replace(/\.html$/, '');
  var idx = -1; for (var i = 0; i < A.length; i++) if (A[i].id === id) { idx = i; break; }
  var cur = idx >= 0 ? A[idx] : null;

  // ── Día / noche ──
  var lamp = $('lamp');
  function paintLamp() { var d = window.FK ? FK.time() === 'day' : true; lamp.textContent = d ? '☀' : '☾'; lamp.setAttribute('aria-label', d ? 'Es de día: apagar la luz' : 'Es de noche: encender la luz'); }
  if (lamp && window.FK) { lamp.addEventListener('click', function () { FK.toggleTime(); }); FK.onTime(paintLamp); paintLamp(); }

  // ── Leído (lo ve el corcho) ──
  var store = {};
  try { store = JSON.parse(localStorage.getItem('fk_news') || '{}'); } catch (e) {}
  store.read = store.read || [];
  if (store.read.indexOf(id) < 0) { store.read.push(id); if (store.read.length > 400) store.read.shift(); try { localStorage.setItem('fk_news', JSON.stringify(store)); } catch (e) {} }

  // ── El recorte: chincheta, foto y Freakochapa ──
  var clip = $('clip');
  if (clip) {
    var wrap = el('div', 'clip-wrap'); clip.parentNode.insertBefore(wrap, clip); wrap.appendChild(el('i', 'pin')); wrap.appendChild(clip);
    var chapa = (cur && cur.badgeLabel === 'FREAKOCHAPA') || /^freakochapa-/.test(id);
    if (chapa) {
      clip.classList.add('chapa');
      var mh = clip.querySelector('.masthead span'); if (mh) mh.textContent = 'Freakochapa · La revista del cuarto';
      var n = el('p', 'chapa-note'); n.appendChild(el('b', null, '✎ Opinión')); n.appendChild(document.createTextNode('Esto no es una noticia: es lo que pienso yo. Sin filtros y con mucha nostalgia.'));
      if (cur && cur.freakcoin && cur.freakcoin.score != null) { n.appendChild(el('br')); n.appendChild(el('b', null, '🪙 Freakcoin: ' + cur.freakcoin.score + '/10')); if (cur.freakcoin.verdict) n.appendChild(document.createTextNode(cur.freakcoin.verdict)); }
      clip.insertBefore(n, clip.querySelector('.hl'));
    }
    var fig = clip.querySelector('.photo'), img = fig && fig.querySelector('img');
    if (fig) fig.setAttribute('data-emoji', (cur && cur.emoji) || '📰');
    if (img) {
      var generic = /_generic\./.test(img.getAttribute('src') || '');
      if (generic) fig.classList.add('generic');
      else if (/\/news\/cuarto\//.test(img.getAttribute('src') || '')) fig.classList.add('art');   // dibujo del cuarto: va tal cual
      else {
        var go = function () { pixel(img, fig); };
        img.onerror = function () { fig.classList.add('generic'); };
        if (img.complete && img.naturalWidth) go(); else img.addEventListener('load', go);
      }
    }
  }
  // ══ LECTURA ═══════════════════════════════════════════════════════
  var body = clip && clip.querySelector('.cl-body');
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function seen(nodes, fn) {
    if (!('IntersectionObserver' in window) || REDUCED) { nodes.forEach(fn); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { fn(e.target); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -25% 0px' });
    nodes.forEach(function (n) { io.observe(n); });
  }
  // la primera frase de un párrafo → <mark class="key"> (respeta enlaces y negritas de dentro)
  function keySentence(pEl) {
    var w = document.createTreeWalker(pEl, NodeFilter.SHOW_TEXT, null), n, acc = 0;
    while ((n = w.nextNode())) {
      var re = /[.!?…](?=\s|$)/g, m;
      while ((m = re.exec(n.data))) {
        if (acc + m.index < 35) continue;
        if (acc + m.index > 230) return;
        try {
          var r = document.createRange(); r.setStart(pEl, 0); r.setEnd(n, m.index + 1);
          var mk = document.createElement('mark'); mk.className = 'key'; mk.appendChild(r.extractContents()); pEl.insertBefore(mk, pEl.firstChild);
        } catch (e) {}
        return;
      }
      acc += n.data.length;
    }
  }
  function sentences(t) { return (t.match(/[^.!?…]+[.!?…]+/g) || []).map(function (x) { return x.trim(); }); }
  function pullQuote(ps) {
    if (ps.length < 4) return;
    var best = null, bs = -1;
    for (var i = 1; i < ps.length - 1; i++) sentences(ps[i].textContent).forEach(function (t, si) {
      if (si === 0 || t.length < 60 || t.length > 170) return;
      var sc = (/[«"“]/.test(t) ? 3 : 0) + (/\d/.test(t) ? 2 : 0) + (/!/.test(t) ? 1 : 0) - Math.abs(i - ps.length / 2) * .3;
      if (sc > bs) { bs = sc; best = { t: t.replace(/^[—–-]\s*/, ''), at: i }; }
    });
    if (!best) return;
    var q = el('aside', 'pull', best.t); q.setAttribute('aria-hidden', 'true'); q.setAttribute('data-who', chapaArt ? 'Karlete' : 'Del recorte');
    var after = ps[best.at];
    after.parentNode.insertBefore(q, after.nextSibling);
  }
  var chapaArt = clip && clip.classList.contains('chapa');

  // ── Freakochapa con lista: cada «<strong>N. Juego</strong> — texto ▣ X / 10» pasa a ser una ficha ──
  var VERD = [[10, 'Obra maestra'], [9, 'Juegarral'], [8, 'Muy top'], [7, 'Notable alto'], [6, 'Cumple'], [5, 'Para nostálgicos'], [0, 'Solo con mucho cariño']];
  function verdict(v) { for (var i = 0; i < VERD.length; i++) if (v >= VERD[i][0]) return VERD[i][1]; return ''; }
  function coins(v, big) {
    var c = el('span', 'coins'); c.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 10; i++) { var k = el('i', 'coin' + (v >= i + 1 ? ' on' : v > i ? ' half' : '')); k.style.setProperty('--i', i); c.appendChild(k); }
    return c;
  }
  function fmt(v) { return String(v).replace('.', ','); }
  function buildList() {
    var ps = [].slice.call(body.children).filter(function (n) { return n.tagName === 'P'; });
    var games = [];
    ps.forEach(function (pp) {
      var st = pp.querySelector('strong'); if (!st) return;
      var m = /^\s*(\d+)\.\s*(.+)$/.exec(st.textContent); if (!m) return;
      games.push({ p: pp, st: st, n: +m[1], name: m[2].trim() });
    });
    if (games.length < 3) return false;
    body.classList.add('list');
    var board = el('section', 'board'); board.id = 'tabla';
    var hd = el('header'); hd.appendChild(el('h2', null, '🪙 La tabla de Freakcoins'));
    var sort = el('div', 'sort'), bList = el('button', null, 'Orden de la lista'), bTop = el('button', null, 'Más Freakcoins');
    bList.type = bTop.type = 'button'; bList.setAttribute('aria-pressed', 'true'); bTop.setAttribute('aria-pressed', 'false');
    sort.appendChild(bList); sort.appendChild(bTop); hd.appendChild(sort); board.appendChild(hd);
    var ol = el('ol'); board.appendChild(ol);
    var total = 0, nScored = 0, best = null, worst = null;
    games.forEach(function (g, k) {
      // la nota: «▣ 8 / 10 FREAKCOINS» (en un <span> o en el texto)
      var sp = [].slice.call(g.p.querySelectorAll('span')).filter(function (x) { return /\/\s*10/.test(x.textContent); })[0];
      var mm = /(\d+(?:[.,]\d+)?)\s*\/\s*10/.exec(sp ? sp.textContent : g.p.textContent);
      g.score = mm ? parseFloat(mm[1].replace(',', '.')) : null;
      if (sp) sp.remove();
      if (g.score != null) { total += g.score; nScored++; if (!best || g.score > best.score) best = g; if (!worst || g.score < worst.score) worst = g; }
      var im = g.p.querySelector('img'); if (im) im.remove();
      g.st.remove();
      // el «— » que separaba el título del texto
      var f = g.p.firstChild; while (f && f.nodeType === 3 && !f.data.trim()) { var nx = f.nextSibling; f.remove(); f = nx; }
      if (f && f.nodeType === 3) f.data = f.data.replace(/^\s*[—–-]\s*/, '');
      var art = el('article', 'game'); art.id = 'juego-' + g.n;
      art.appendChild(el('span', 'rank', 'Nº ' + (g.n < 10 ? '0' : '') + g.n));
      var ga = el('div', 'g-art'); art.appendChild(ga);
      if (im) { ga.appendChild(im); im.onerror = function () { ga.hidden = true; }; var go = function () { pixel(im, ga, 200); }; if (im.complete && im.naturalWidth) go(); else im.addEventListener('load', go); }
      else { ga.style.display = 'none'; art.style.gridTemplateColumns = '1fr'; }
      var tx = el('div', 'g-txt'); art.appendChild(tx);
      tx.appendChild(el('h2', 'g-t', g.name));
      g.p.parentNode.insertBefore(art, g.p); tx.appendChild(g.p);
      if (g.score != null) {
        var fc = el('div', 'fc'); fc.setAttribute('aria-label', fmt(g.score) + ' de 10 Freakcoins: ' + verdict(g.score));
        fc.appendChild(el('span', 'lbl', 'Freakcoins de Karlete'));
        fc.appendChild(coins(g.score)); var b = el('b', null, fmt(g.score)); b.appendChild(el('small', null, ' / 10')); fc.appendChild(b); fc.appendChild(el('em', null, verdict(g.score)));
        tx.appendChild(fc); g.fc = fc;
      }
      var nav = el('nav', 'g-nav'); nav.setAttribute('aria-label', 'Moverse por la lista');
      var up = el('a', null, '▲ A la tabla'); up.href = '#tabla'; nav.appendChild(up);
      if (games[k + 1]) { var dn = el('a', null, 'Siguiente: ' + games[k + 1].name + ' ▼'); dn.href = '#juego-' + games[k + 1].n; nav.appendChild(dn); }
      tx.appendChild(nav);
      var li = el('li'), a = el('a'); a.href = '#juego-' + g.n; li.dataset.n = g.n; li.dataset.s = g.score == null ? -1 : g.score;
      a.appendChild(el('span', 'n', (g.n < 10 ? '0' : '') + g.n)); a.appendChild(el('span', 't', g.name));
      a.appendChild(g.score != null ? coins(g.score) : el('span')); a.appendChild(el('span', 'sc', g.score != null ? fmt(g.score) : '—'));
      li.appendChild(a); ol.appendChild(li); g.li = li;
    });
    if (best) best.li.classList.add('top');
    if (nScored) {
      var av = el('p', 'avg');
      av.appendChild(el('span', null, 'Media: ' + fmt(Math.round(total / nScored * 10) / 10) + ' / 10'));
      av.appendChild(el('span', null, '👑 ' + best.name + ' (' + fmt(best.score) + ')'));
      if (worst !== best) av.appendChild(el('span', null, '🥄 Cuchara de palo: ' + worst.name + ' (' + fmt(worst.score) + ')'));
      board.appendChild(av);
    }
    function order(byScore) {
      bList.setAttribute('aria-pressed', byScore ? 'false' : 'true'); bTop.setAttribute('aria-pressed', byScore ? 'true' : 'false');
      games.slice().sort(function (x, y) { return byScore ? ((y.score == null ? -1 : y.score) - (x.score == null ? -1 : x.score)) || x.n - y.n : x.n - y.n; })
        .forEach(function (g) { ol.appendChild(g.li); });
    }
    bList.addEventListener('click', function () { order(false); });
    bTop.addEventListener('click', function () { order(true); });
    body.insertBefore(board, games[0].p.closest('.game'));
    seen(games.filter(function (g) { return g.fc; }).map(function (g) { return g.fc; }), function (n) { n.classList.add('on'); });
    // texto suelto (intro y despedida): su frase clave también
    [].slice.call(body.children).filter(function (n) { return n.tagName === 'P'; }).forEach(keySentence);
    return true;
  }
  if (body) {
    if (!(chapaArt && buildList())) {
      var ps = [].slice.call(body.children).filter(function (n) { return n.tagName === 'P' && n.textContent.trim().length > 60; });
      ps.forEach(keySentence);
      pullQuote(ps);
      // un respiro cada cuatro párrafos en los textos largos
      if (ps.length >= 7) for (var o = 3; o < ps.length - 2; o += 4) { var orn = el('p', 'orn', '✦ ✦ ✦'); orn.setAttribute('aria-hidden', 'true'); ps[o].parentNode.insertBefore(orn, ps[o].nextSibling); }
    }
    seen([].slice.call(body.querySelectorAll('.key')), function (n) { n.classList.add('on'); });
  }

  // ── Minutos de lectura + lupa ──
  if (clip) {
    var words = ((clip.querySelector('.lead') || {}).textContent || '').split(/\s+/).length + (body ? body.textContent.split(/\s+/).length : 0);
    var mins = Math.max(1, Math.round(words / 200));
    var tools = el('p', 'tools');
    tools.appendChild(el('span', null, '⏱ ' + mins + ' min de lectura' + (mins >= 5 ? ' · coge un café' : '')));
    var lupa = el('span', 'lupa'); lupa.appendChild(el('span', null, '🔍 Lupa'));
    var bMinus = el('button', null, 'A−'), bPlus = el('button', null, 'A+');
    bMinus.type = bPlus.type = 'button'; bMinus.setAttribute('aria-label', 'Letra más pequeña'); bPlus.setAttribute('aria-label', 'Letra más grande');
    lupa.appendChild(bMinus); lupa.appendChild(bPlus); tools.appendChild(lupa);
    var lead = clip.querySelector('.lead'); if (lead) lead.parentNode.insertBefore(tools, lead.nextSibling);
    var SIZES = [18, 20, 22, 25], si = SIZES.indexOf(store.fs); if (si < 0) si = 1;
    var setFs = function (i) {
      si = Math.max(0, Math.min(SIZES.length - 1, i)); clip.style.setProperty('--art-fs', SIZES[si] + 'px');
      bMinus.disabled = si === 0; bPlus.disabled = si === SIZES.length - 1;
      store.fs = SIZES[si]; try { localStorage.setItem('fk_news', JSON.stringify(store)); } catch (e) {}
    };
    bMinus.addEventListener('click', function () { setFs(si - 1); }); bPlus.addEventListener('click', function () { setFs(si + 1); });
    setFs(si);
  }

  // ── Kinder corre por la barra de progreso mientras lees ──
  if (clip) {
    var bar = el('div', 'readbar'), fill = el('i'), cv = document.createElement('canvas'), bub = el('span', 'bub', '¡Guau! Leído');
    bar.setAttribute('aria-hidden', 'true'); cv.width = 20; cv.height = 13; bar.appendChild(fill); bar.appendChild(cv); bar.appendChild(bub); document.body.appendChild(bar);
    var cx = cv.getContext('2d');
    // 20×13: Kinder (negro, como en el cuarto) — corre (2 pasos) o se sienta al acabar
    var RUN = [['.............XX.....', '............XXXX....', 'X..........XXXXXo...', '.X.........XXXXXXX..', '.XXXXXXXXXXXXXX.....', '..XXXXXXXXXXXXX.....', '..XXXXXXXXXXXX......', '..XX..X....X.XX.....', '.XX....X..X...XX....'],
               ['.............XX.....', '............XXXX....', '...........XXXXXo...', 'XX.........XXXXXXX..', '..XXXXXXXXXXXXX.....', '..XXXXXXXXXXXXX.....', '..XXXXXXXXXXXX......', '...XX.X...X.XX......', '...X..X...X..X......']],
        SIT = ['.............XX.....', '............XXXX....', '...........XXXXXo...', '...........XXXXXXX..', '.........XXXXXX.....', '.......XXXXXXXX.....', 'X.....XXXXXXXXX.....', '.X...XXXXXXXXXX.....', '..XXXXXXXX.X.XX.....'];
    var cs = getComputedStyle(document.body), dogC = (cs.getPropertyValue('--c-ink') || '').trim() || '#14121a', eyeC = (cs.getPropertyValue('--clip-paper') || '').trim() || '#fff8e6';
    function dog(rows) {
      cx.clearRect(0, 0, 20, 13);
      // contorno claro para que se vea de día y de noche
      rows.forEach(function (r, y) { for (var x = 0; x < r.length; x++) if (r[x] !== '.') { cx.fillStyle = eyeC; cx.fillRect(x - 1, y + 3, 3, 3); } });
      rows.forEach(function (r, y) { for (var x = 0; x < r.length; x++) if (r[x] !== '.') { cx.fillStyle = r[x] === 'o' ? eyeC : dogC; cx.fillRect(x, y + 4, 1, 1); } });
    }
    var step = 0, lastP = -1, done = false;
    var onScroll = function () {
      var r = clip.getBoundingClientRect(), total = r.height - innerHeight * .6, pc = total > 0 ? Math.max(0, Math.min(1, -r.top / total)) : 1;
      fill.style.width = (pc * 100) + '%';
      cv.style.left = 'calc(' + (pc * 100) + '% - ' + (pc * 40) + 'px)';
      if (pc >= .99) { if (!done) { done = true; dog(SIT); bar.classList.add('done'); setTimeout(function () { bar.classList.remove('done'); }, 2200); } }
      else { done = false; if (Math.abs(pc - lastP) > .004 && !REDUCED) step++; dog(RUN[step % 2]); }
      lastP = pc;
    };
    addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); onScroll();
  }

  // Foto «pixelada» (canvas pequeño + tramado Bayer 4×4), como el corcho y el cuarto
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pixel(im, box, w) {
    try {
      w = w || 240; var h = Math.max(1, Math.round(w * im.naturalHeight / im.naturalWidth));
      var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d'); x.drawImage(im, 0, 0, w, h);
      var d = x.getImageData(0, 0, w, h), p = d.data, step = 255 / 6;
      for (var i = 0; i < p.length; i += 4) {
        var px = (i / 4) % w, py = ((i / 4) / w) | 0, t = (BAYER[(py % 4) * 4 + px % 4] / 16 - .5) * step * .55;
        for (var k = 0; k < 3; k++) p[i + k] = Math.max(0, Math.min(255, Math.round((p[i + k] + t) / step) * step));
      }
      x.putImageData(d, 0, 0); c.setAttribute('role', 'img'); c.setAttribute('aria-label', im.alt || '');
      box.insertBefore(c, im); im.hidden = true;
    } catch (e) { /* imagen de otro dominio: se queda la foto tal cual */ }
  }
  function thumb(a, box) {
    var noPhoto = !a.img || /_generic\./.test(a.img);
    box.appendChild(el('span', 'emoji', a.emoji || '📰'));
    if (noPhoto) return;
    var im = new Image();
    im.onload = function () {
      var w = 80, hh = 45, c = document.createElement('canvas'); c.width = w; c.height = hh;
      var x = c.getContext('2d'), r = im.width / im.height, sw = im.width, sh = im.height, sx = 0, sy = 0;
      if (/\/news\/cuarto\//.test(a.img)) { c.width = 160; c.height = 90; x.imageSmoothingEnabled = false; x.drawImage(im, 0, 0, 160, 90); box.innerHTML = ''; box.appendChild(c); return; }
      if (r > w / hh) { sw = im.height * w / hh; sx = (im.width - sw) / 2; } else { sh = im.width * hh / w; sy = (im.height - sh) / 2; }
      x.drawImage(im, sx, sy, sw, sh, 0, 0, w, hh);
      try {
        var d = x.getImageData(0, 0, w, hh), p = d.data, step = 255 / 5;
        for (var i = 0; i < p.length; i += 4) { var px = (i / 4) % w, py = ((i / 4) / w) | 0, t = (BAYER[(py % 4) * 4 + px % 4] / 16 - .5) * step * .55; for (var k = 0; k < 3; k++) p[i + k] = Math.max(0, Math.min(255, Math.round((p[i + k] + t) / step) * step)); }
        x.putImageData(d, 0, 0);
      } catch (e) {}
      box.innerHTML = ''; box.appendChild(c);
    };
    im.src = '../' + a.img;
  }
  function date(a) { var m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(a.date || ''); return m ? (+m[1]) + ' ' + MES[+m[2] - 1] + ' ' + m[3] : ''; }
  function card(a, who) {
    var li = el('li'), c = el('a', 'clip'); c.href = a.id + '.html';
    var t = TOPICS[a.topic] ? a.topic : null;
    if (t) { c.style.setProperty('--tc', 'var(--t-' + t + ')'); c.style.setProperty('--ton', 'var(--t-' + t + '-on)'); }
    else { c.style.setProperty('--tc', 'var(--ink)'); c.style.setProperty('--ton', 'var(--panel)'); }
    var th = el('span', 'thumb'); thumb(a, th); c.appendChild(th);
    var cb = el('span', 'cb'), k = el('span', 'kick');
    k.appendChild(el('span', 'band', (a.emoji ? a.emoji + ' ' : '') + (a.badgeLabel || a.pageLabel || ''))); k.appendChild(el('span', 'when', date(a)));
    if (who) cb.appendChild(el('span', 'who', who));
    var hl = el('span', 'hl', a.title); hl.setAttribute('data-noi18n', '');
    cb.appendChild(k); cb.appendChild(hl); c.appendChild(cb);
    if (store.read.indexOf(a.id) >= 0) c.appendChild(el('span', 'read', '✓ leído'));
    li.appendChild(c); return li;
  }

  // ── Al lado: más recortes ──
  var more = $('more');
  if (more && A.length) {
    var ul = el('ul'), used = {}; used[id] = 1;
    if (cur) {
      var newer = idx > 0 ? A[idx - 1] : null, older = idx < A.length - 1 ? A[idx + 1] : null;
      if (older) { ul.appendChild(card(older, '◄ Recorte anterior')); used[older.id] = 1; }
      if (newer) { ul.appendChild(card(newer, 'Recorte siguiente ►')); used[newer.id] = 1; }
    }
    var h = el('h2', 'tape', 'Más del corcho'); more.appendChild(h);
    var n = 0; for (var j = 0; j < A.length && n < 3; j++) if (!used[A[j].id]) { ul.appendChild(card(A[j], n ? null : 'Lo último')); used[A[j].id] = 1; n++; }
    more.appendChild(ul);
  }
})();
