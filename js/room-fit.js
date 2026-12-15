/* El cuarto · escala entera del escenario (--s) y disposición (body.wide / mid / land / pannable).
   Se carga justo después de <body> en index.html para que el escenario tenga su tamaño desde el principio
   (sin esto, la página salta al cargar: CLS). js/room.js la vuelve a llamar al redimensionar. */
(function () {
  'use strict';
  var W = 448, H = 264, body = document.body;
  var touch = matchMedia('(hover: none)').matches;
  function fit() {
    var land = new URLSearchParams(location.search).get('land') === '1' || (touch && innerWidth > innerHeight && innerHeight < 560);
    body.classList.toggle('land', land);
    if (land) {   // horizontal: cabe entero en alto (la barra mide ~30 px) y deja sitio al inventario
      var sl = Math.max(1, Math.floor((innerHeight - 34) / H));
      if (W * sl > innerWidth - 170) sl = Math.max(1, sl - 1);
      document.documentElement.style.setProperty('--s', sl); body.classList.remove('pannable'); return;
    }
    // Pantalla ancha: corcho | cuarto | inventario (si el cuarto cabe al menos a ×2 dejando 300 px a cada lado)
    var sw = Math.floor(Math.min((innerWidth - 2 * 300 - 96) / W, (innerHeight - 100) / H));
    var wide = !touch && sw >= 2;
    // Pantalla mediana (portátil): cuarto | inventario, y el corcho debajo
    var sm = Math.floor(Math.min((innerWidth - 300 - 72) / W, (innerHeight - 100) / H));
    var mid = !wide && !touch && sm >= 2;
    body.classList.toggle('wide', wide); body.classList.toggle('mid', mid);
    if (wide || mid) { document.documentElement.style.setProperty('--s', Math.min(wide ? sw : sm, 4)); body.classList.remove('pannable'); return; }
    var s = Math.max(1, Math.floor(Math.min((innerWidth - 24) / W, (innerHeight - 100) / H)));
    // Móvil en vertical: el cuarto lo más grande que quepa en alto (hasta ×2) y se recorre deslizando
    // (como un escenario de aventura). La escala es entera en píxeles FÍSICOS: en un iPhone (×3) puede
    // ser 4/3 o 5/3, y cada píxel del arte sigue siendo un bloque exacto de 4 o 5 píxeles de pantalla.
    if (touch && innerHeight > innerWidth) {
      var dpr = window.devicePixelRatio || 1, room = Math.min(2, (innerHeight - 150) / H);
      s = Math.max(1, Math.floor(room * dpr + 1e-6) / dpr);
    }
    s = Math.min(s, 4);
    document.documentElement.style.setProperty('--s', s);
    var pannable = W * s > innerWidth;
    body.classList.toggle('pannable', pannable);
    var wrap = document.getElementById('stage-wrap');
    if (wrap && pannable && !fit.centered) { fit.centered = true; requestAnimationFrame(function () { wrap.scrollLeft = W * s * 0.55 - innerWidth / 2; }); }
  }
  window.fkFit = fit; fit();
})();
