/* ════════════════════════════════════════════════════════════════════
   LA TRAMPILLA DEL DESVÁN (el ARG pequeño de Freakonia)
   Un cordón cuelga del techo del cuarto. Arriba hay una trampilla con un candado de SEIS LETRAS.
   Las letras están desperdigadas por la web, una en cada sitio (cada pista dice «la Nª letra es X»):
     1 · la consola del navegador (js/fk2/extras.js)      2 · el código fuente del cuarto (Ctrl+U, index.html)
     3 · una página que no existe (404.html)               4 · el manual de instrucciones impreso (js/fk2/extras.js)
     5 · el reverso del calendario (js/room.js)            6 · la BIOS del PC (js/gamedev-os.js)
   Con la llave, baja la escalera y se sube a desvan.html. Se recuerda en localStorage 'fk_desvan'.
   ════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var stage = document.getElementById('stage'); if (!stage) return;
  var W = 448, H = 264, X = 241, LEN = 18;   // el cordón, en píxeles del cuarto: entre el calendario y la ventana
  var KEY = 'KINDER', ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function R() { return window.Room || { say: function () {}, tr: function (s) { return s; }, sfx: function () {}, desvan: function () {} }; }
  function tr(s) { return R().tr(s); }
  function sfx(n) { try { R().sfx(n); } catch (e) {} }
  var st = {}; try { st = JSON.parse(localStorage.getItem('fk_desvan') || '{}') || {}; } catch (e) {}
  function persist() { try { localStorage.setItem('fk_desvan', JSON.stringify(st)); } catch (e) {} }

  // ── El cordón (y luego la escalera), en pixel art ──
  var cord = document.createElement('button'); cord.type = 'button'; cord.className = 'cord';
  cord.setAttribute('aria-label', tr('Un cordón que cuelga del techo'));
  cord.style.left = ((X - 6) / W * 100) + '%'; cord.style.width = (14 / W * 100) + '%';
  cord.style.height = ((LEN + 8) / H * 100) + '%';
  var cc = document.createElement('canvas'); cc.width = 14; cc.height = LEN + 8; cord.appendChild(cc); stage.appendChild(cord);
  function col(v, d) { return getComputedStyle(document.body).getPropertyValue(v).trim() || d; }
  function paintCord(pull, ladder) {
    var x = cc.getContext('2d'); x.clearRect(0, 0, cc.width, cc.height);
    var ink = col('--ink', '#2b211c'), rope = col('--c-wood', '#a86f3c'), ring = col('--note', '#f2c14e');
    if (ladder) {   // la escalera plegable bajando
      var n = Math.min(cc.height, ladder);
      x.fillStyle = ink; x.fillRect(3, 0, 1, n); x.fillRect(10, 0, 1, n);
      x.fillStyle = rope; for (var y = 3; y < n; y += 4) x.fillRect(4, y, 6, 1);
      return;
    }
    var len = LEN + (pull || 0);
    x.fillStyle = rope; x.fillRect(7, 0, 1, len);
    x.fillStyle = ink; x.fillRect(5, len, 5, 1); x.fillRect(5, len + 4, 5, 1); x.fillRect(4, len + 1, 1, 3); x.fillRect(10, len + 1, 1, 3);
    x.fillStyle = ring; x.fillRect(5, len + 1, 5, 1); x.fillRect(5, len + 3, 5, 1);
  }
  paintCord(0);
  new MutationObserver(function () { paintCord(0); }).observe(document.body, { attributes: true, attributeFilter: ['data-time'] });   // día / noche

  function climb() {
    sfx('paper'); var k = 0;
    if (reduced) { location.href = 'desvan.html'; return; }
    var iv = setInterval(function () { k += 4; paintCord(0, k); if (k >= cc.height) { clearInterval(iv); setTimeout(function () { location.href = 'desvan.html'; }, 250); } }, 100);
  }
  cord.addEventListener('click', function (e) {
    e.stopPropagation();
    if (!reduced) { paintCord(2); setTimeout(function () { paintCord(0); }, 150); }
    if (st.open) { R().say(tr('La trampilla'), tr('La escalera ya está bajada. Arriba se oye… nada. Es un desván. Sube.'), '', tr('Subir ▴'), climb); return; }
    openLock();
  });
  // que el cuarto no lo tome por un clic en la pared
  ['pointerdown', 'pointermove', 'mousedown'].forEach(function (ev) { cord.addEventListener(ev, function (e) { e.stopPropagation(); }); });

  // ── El candado de seis letras ──
  var ov = null, letters = (st.try || 'AAAAAA').split(''), pos = 0, tries = 0;
  var WRONG = [
    'Clac… no. El candado se ríe de ti. Los candados no se ríen. Este sí.',
    'Seis letras, una en cada sitio: la consola del navegador, el código fuente del cuarto, una página que no existe, el manual impreso, el calendario y el PC.',
    '¿«AAAAAA»? Eso lo probé yo también. Varias veces.',
    'Cada pista dice qué número de letra es. Apúntalas en un papel, como en los 90.',
    'Pista gratis: la llave es de la casa. Y ladra.'
  ];
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function openLock() {
    if (!ov) {
      ov = el('div', 'lock'); ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-labelledby', 'lock-t');
      var box = el('div', 'lock__box');
      var h = el('h2', 'lock__t', tr('La trampilla del desván')); h.id = 'lock-t'; box.appendChild(h);
      box.appendChild(el('p', 'lock__say', tr('Un cordón cuelga del techo. Arriba hay una trampilla con un candado de seis letras.')));
      var wheels = el('div', 'lock__wheels');
      for (var i = 0; i < 6; i++) (function (i) {
        var w = el('div', 'lock__w'), up = el('button', 'lock__arr', '▲'), dn = el('button', 'lock__arr', '▼'), ch = el('button', 'lock__ch', letters[i]);
        up.type = dn.type = ch.type = 'button'; up.tabIndex = dn.tabIndex = -1;
        up.setAttribute('aria-label', tr('Letra anterior')); dn.setAttribute('aria-label', tr('Letra siguiente'));
        up.addEventListener('click', function () { pos = i; spin(-1); }); dn.addEventListener('click', function () { pos = i; spin(1); });
        ch.addEventListener('click', function () { pos = i; spin(1); }); ch.addEventListener('focus', function () { pos = i; });
        w.appendChild(up); w.appendChild(ch); w.appendChild(dn); wheels.appendChild(w);
      })(i);
      box.appendChild(wheels);
      box.appendChild(el('p', 'lock__msg', '')).setAttribute('aria-live', 'polite');
      var act = el('div', 'lock__act'), go = el('button', 'fk-btn', tr('🗝 Abrir')), no = el('button', 'fk-btn fk-btn--ghost', tr('Dejarlo'));
      go.type = no.type = 'button'; go.addEventListener('click', tryOpen); no.addEventListener('click', closeLock);
      act.appendChild(go); act.appendChild(no); box.appendChild(act);
      ov.appendChild(box); document.body.appendChild(ov);
      ov.addEventListener('click', function (e) { if (e.target === ov) closeLock(); });
    }
    ov.hidden = false; ov.querySelector('.lock__msg').textContent = ''; focusPos();
  }
  function chs() { return ov.querySelectorAll('.lock__ch'); }
  function focusPos() { chs()[pos].focus({ preventScroll: true }); }
  function setCh(c) { letters[pos] = c; chs()[pos].textContent = c; }
  function spin(d) { setCh(ABC[(ABC.indexOf(letters[pos]) + d + ABC.length) % ABC.length]); focusPos(); sfx('dice'); }
  function closeLock() { if (ov) ov.hidden = true; st.try = letters.join(''); persist(); cord.focus({ preventScroll: true }); }
  function tryOpen() {
    var msg = ov.querySelector('.lock__msg'), box = ov.querySelector('.lock__box');
    st.try = letters.join(''); persist();
    if (st.try === KEY) {
      st.open = true; st.when = st.when || new Date().toISOString().slice(0, 10); persist();
      msg.textContent = tr('¡CLAC! El candado se abre. Baja una escalera llena de polvo…');
      R().desvan(); setTimeout(function () { ov.hidden = true; climb(); }, reduced ? 300 : 1100);
      return;
    }
    msg.textContent = tr(WRONG[Math.min(tries++, WRONG.length - 1)]);
    pos = 0; focusPos();   // a volver a probar desde la primera rueda
    if (!reduced) { box.classList.remove('nope'); void box.offsetWidth; box.classList.add('nope'); }
    sfx('dice');
  }
  addEventListener('keydown', function (e) {
    if (!ov || ov.hidden) return;
    e.stopPropagation();
    var k = e.key;
    if (k === 'Escape') { e.preventDefault(); closeLock(); }
    else if (k === 'ArrowUp') { e.preventDefault(); spin(-1); }
    else if (k === 'ArrowDown') { e.preventDefault(); spin(1); }
    else if (k === 'ArrowLeft' || k === 'Backspace') { e.preventDefault(); pos = Math.max(0, pos - 1); focusPos(); }
    else if (k === 'ArrowRight') { e.preventDefault(); pos = Math.min(5, pos + 1); focusPos(); }
    else if (k === 'Enter') { if (!(document.activeElement && document.activeElement.classList.contains('fk-btn'))) { e.preventDefault(); tryOpen(); } }
    else if (k.length === 1 && /[a-z]/i.test(k) && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); setCh(k.toUpperCase()); if (pos < 5) { pos++; focusPos(); } else ov.querySelector('.lock__act .fk-btn').focus(); sfx('dice'); }
  }, true);
})();
