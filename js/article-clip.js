/* Freakonia 2.0 · una noticia = «el recorte en grande» (articles/*.html)
   · Chincheta, foto pixelada como el cuarto (o el emoji de la sección si la foto es genérica).
   · Freakochapa (badgeLabel FREAKOCHAPA): página de revista con el post-it de «opinión».
   · Al lado: el recorte anterior y el siguiente y lo último del corcho (de ARTICLES_INDEX).
   · Lo marca como leído en el corcho (localStorage 'fk_news', el mismo que news.html).
   Requiere js/fk2/page.js y js/articles-index.js. Sin JS el recorte se lee entero igual. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  var TOPICS = { gaming: 1, esports: 1, nba: 1, warhammer: 1, got: 1, magic: 1, rol: 1, gamedev: 1 };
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
      else {
        var go = function () { pixel(img, fig); };
        img.onerror = function () { fig.classList.add('generic'); };
        if (img.complete && img.naturalWidth) go(); else img.addEventListener('load', go);
      }
    }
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
    cb.appendChild(k); cb.appendChild(el('span', 'hl', a.title)); c.appendChild(cb);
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
