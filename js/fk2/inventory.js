/* Freakonia 2.0 · el INVENTARIO de las páginas interiores
   Los enlaces van en el HTML (sirven sin JS y para buscadores):
     <ul class="pocket-list"><li><a class="fk-inv" href="gaming.html" data-spot="1">
       <span class="fk-inv__ico" aria-hidden="true"></span><span><span class="fk-inv__key">Gaming</span>La tele</span></a></li>…
   Este script pinta en cada .fk-inv__ico el objeto recortado del propio cuarto
   (mask.png + el arte del cuarto de la hora actual), igual que el inventario de la portada.
   Solo descarga el arte cuando el inventario está a punto de verse. Marca dónde estás (<body data-spot>).
   Requiere js/fk2/page.js (FK.time / FK.onTime). Desde una subcarpeta (articles/): <script … data-base="../">. */
(function () {
  'use strict';
  var BASE = (document.currentScript && document.currentScript.dataset.base) || '';
  var ART_V = 8;               // = ART_V de js/room.js (súbelo a la vez al regenerar el arte)
  var W = 448, H = 264;
  var PARENT = { 24: 1, 25: 18, 26: 12, 27: 9, 28: 20, 29: 23 };   // regiones animadas → su objeto (como en room.js)
  var root = document.querySelector('.pocket'); if (!root) return;
  var items = Array.prototype.slice.call(root.querySelectorAll('[data-spot]'));
  var here = document.body.dataset.spot;
  items.forEach(function (a) {
    if (a.dataset.spot === here && !a.hasAttribute('data-back')) {
      a.setAttribute('aria-current', 'page'); a.classList.add('is-here');
      var k = a.querySelector('.fk-inv__key'); if (k) k.textContent = 'Estás aquí';
    }
  });

  var mask = null, raw = null, bbox = {}, pieces = {}, art = {};
  function load(src, cb) { var im = new Image(); im.onload = function () { cb(im); }; im.src = src; }
  function pixels(im) { var c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d'); x.drawImage(im, 0, 0); return x.getImageData(0, 0, W, H).data; }

  function readMask(im) {
    var d = pixels(im); mask = new Uint8Array(W * H); raw = new Uint8Array(W * H);
    for (var i = 0; i < W * H; i++) {
      var id = d[i * 4 + 3] > 128 ? Math.round(d[i * 4] / 8) : 0, p = PARENT[id] || id;
      raw[i] = id; mask[i] = p; if (!p) continue;
      var px = i % W, py = (i / W) | 0, b = bbox[p] || (bbox[p] = { x0: W, y0: H, x1: 0, y1: 0 });
      if (px < b.x0) b.x0 = px; if (px > b.x1) b.x1 = px; if (py < b.y0) b.y0 = py; if (py > b.y1) b.y1 = py;
    }
  }
  // La pieza más grande del objeto + las piezas pegadas a ≤ 3 px (mismo criterio que la portada)
  function mainPiece(id) {
    if (pieces[id]) return pieces[id];
    var b = bbox[id]; if (!b) return null;
    var seen = new Uint8Array(W * H), best = null;
    for (var y = b.y0; y <= b.y1; y++) for (var x = b.x0; x <= b.x1; x++) {
      var i0 = y * W + x; if (seen[i0] || mask[i0] !== id) continue;
      var st = [i0], list = []; seen[i0] = 1;
      while (st.length) {
        var i = st.pop(); list.push(i); var px = i % W, py = (i / W) | 0;
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (dv) {
          var nx = px + dv[0], ny = py + dv[1], j = ny * W + nx;
          if (nx >= 0 && ny >= 0 && nx < W && ny < H && !seen[j] && mask[j] === id) { seen[j] = 1; st.push(j); }
        });
      }
      if (!best || list.length > best.length) best = list;
    }
    var keep = new Uint8Array(W * H), r = { x0: W, y0: H, x1: 0, y1: 0, keep: keep };
    best.forEach(function (i) { keep[i] = 1; var px = i % W, py = (i / W) | 0; if (px < r.x0) r.x0 = px; if (px > r.x1) r.x1 = px; if (py < r.y0) r.y0 = py; if (py > r.y1) r.y1 = py; });
    for (var y2 = Math.max(b.y0, r.y0 - 3); y2 <= Math.min(b.y1, r.y1 + 3); y2++) for (var x2 = Math.max(b.x0, r.x0 - 3); x2 <= Math.min(b.x1, r.x1 + 3); x2++) {
      var j2 = y2 * W + x2; if (mask[j2] === id && !keep[j2]) { keep[j2] = 1; if (x2 < r.x0) r.x0 = x2; if (x2 > r.x1) r.x1 = x2; if (y2 < r.y0) r.y0 = y2; if (y2 > r.y1) r.y1 = y2; }
    }
    return (pieces[id] = r);
  }
  function paint() {
    var t = window.FK ? FK.time() : 'day', data = art[t];
    if (!mask) return;
    if (!data) { load(BASE + 'assets/room/room_' + t + '_x1.webp?v=' + ART_V, function (im) { art[t] = pixels(im); paint(); }); return; }
    items.forEach(function (a) {
      var id = +a.dataset.spot, box = a.querySelector('.fk-inv__ico'), b = mainPiece(id); if (!b || !box) return;
      var w = b.x1 - b.x0 + 1, h = b.y1 - b.y0 + 1, k = Math.max(1, Math.ceil(Math.max(w, h) / 48));
      var cw = Math.ceil(w / k), ch = Math.ceil(h / k), c = document.createElement('canvas'); c.width = cw; c.height = ch;
      var cx = c.getContext('2d'), im = cx.createImageData(cw, ch), d = im.data;
      for (var oy = 0; oy < ch; oy++) for (var ox = 0; ox < cw; ox++) {
        var hit = -1;
        for (var sy = 0; sy < k && hit < 0; sy++) for (var sx = 0; sx < k; sx++) {
          var px = b.x0 + ox * k + sx, py = b.y0 + oy * k + sy; if (px > b.x1 || py > b.y1) continue;
          if (mask[py * W + px] === id && b.keep[py * W + px]) { hit = py * W + px; break; }
        }
        if (hit < 0) continue; var o = (oy * cw + ox) * 4;
        if (raw[hit] === 26) { var sk = t === 'day' ? [158, 199, 216] : [46, 58, 74]; d[o] = sk[0]; d[o + 1] = sk[1]; d[o + 2] = sk[2]; }   // el cielo de la ventana
        else { d[o] = data[hit * 4]; d[o + 1] = data[hit * 4 + 1]; d[o + 2] = data[hit * 4 + 2]; }
        d[o + 3] = 255;
      }
      cx.putImageData(im, 0, 0);
      var room = parseInt(getComputedStyle(box).width, 10) || 52, z = Math.max(1, Math.floor(room / Math.max(cw, ch)));
      c.style.width = cw * z + 'px'; c.style.height = ch * z + 'px';
      box.innerHTML = ''; box.appendChild(c);
    });
  }
  function start() { load(BASE + 'assets/room/mask.png?v=' + ART_V, function (im) { readMask(im); paint(); }); }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); start(); } }, { rootMargin: '600px 0px' });
    io.observe(root);
  } else start();
  if (window.FK) FK.onTime(paint);
})();
