/* Freakonia 2.0 · lo común a las páginas interiores (los objetos del cuarto).
   · Día / noche: la misma hora que el cuarto (sessionStorage 'fk_time' o la hora real; ?t=day|night).
   · Volver al cuarto: los enlaces con [data-back] guardan de qué objeto vienes
     (<body data-spot="20">) y el cuarto se aleja desde ese objeto al cargar.
   · toggleGameEmbed(): juegos de itch.io que se cargan solo al darle a jugar.
   · FK.sound: sonido compartido con el cuarto (apagado por defecto).
   · Carga js/fk2/extras.js (pausa con ESC, vitrina de logros, manual al imprimir, mensaje en la consola)
   · Carga js/fk2/hiscore.js (la tabla de récords con iniciales de los minijuegos)
     y js/fk2/i18n.js (el botón EN/ES y el inglés de la página).
   Uso: <script src="js/fk2/page.js"></script> al final del <body>. */
(function () {
  'use strict';
  var body = document.body;
  function realTime() { var h = new Date().getHours(); return (h >= 8 && h < 20) ? 'day' : 'night'; }
  var q = new URLSearchParams(location.search).get('t');
  var saved = null; try { saved = sessionStorage.getItem('fk_time'); } catch (e) {}
  var listeners = [];

  window.FK = {
    reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
    time: function () { return body.dataset.time; },
    setTime: function (t, keep) {
      body.dataset.time = t;
      if (keep) try { sessionStorage.setItem('fk_time', t); } catch (e) {}
      listeners.forEach(function (fn) { fn(t); });
    },
    onTime: function (fn) { listeners.push(fn); },
    toggleTime: function () { FK.setTime(body.dataset.time === 'day' ? 'night' : 'day', true); }
  };
  FK.setTime(q === 'day' || q === 'night' ? q : (saved || realTime()));
  requestAnimationFrame(function () { requestAnimationFrame(function () { body.classList.remove('boot'); }); });

  // Sonido: apagado por defecto. Si lo enciendes (aquí o en el cuarto) sigue encendido en la sesión
  // (sessionStorage 'fk_snd'). El navegador solo deja sonar tras un gesto: se activa con el primer clic/tecla.
  var sndOn = false, actx = null;
  try { sndOn = sessionStorage.getItem('fk_snd') === '1'; } catch (e) {}
  function audio() {
    if (!actx) { var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; actx = new AC(); }
    if (actx.state === 'suspended') actx.resume();
    return actx;
  }
  function wake() { removeEventListener('pointerdown', wake, true); removeEventListener('keydown', wake, true); if (sndOn) audio(); }
  addEventListener('pointerdown', wake, true); addEventListener('keydown', wake, true);
  FK.sound = {
    on: function () { return sndOn; },
    set: function (v) { sndOn = !!v; try { sessionStorage.setItem('fk_snd', sndOn ? '1' : '0'); } catch (e) {} if (sndOn) audio(); },
    ctx: function () { return sndOn ? audio() : null; }
  };

  // Volver al cuarto: el cuarto hará el zoom inverso desde este objeto
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-back]');
    if (a && body.dataset.spot) try { sessionStorage.setItem('fk_from', body.dataset.spot); } catch (er) {}
  });

  // En el móvil el marcador se esconde al bajar y vuelve al subir (como la barra del navegador):
  // fijo ocupaba un cuarto de la pantalla de un iPhone.
  var hud = document.querySelector('.hud'), narrow = matchMedia('(max-width: 720px)'), lastY = scrollY;
  if (hud) addEventListener('scroll', function () {
    var y = scrollY, away = narrow.matches && y > lastY && y > hud.offsetHeight * 2 && !hud.contains(document.activeElement);
    if (Math.abs(y - lastY) > 6 || y < hud.offsetHeight) { hud.classList.toggle('hud-away', away); lastY = y; }
  }, { passive: true });

  // ── El selector de fase (esquina de abajo a la derecha, en todas las páginas interiores) ──
  // «☰ 3/7 · NOMBRE» abre la lista de capítulos (estás aquí ◄) y «▲» vuelve arriba.
  // Capítulos: las <section data-chapter="Nombre" id="…"> de la página; si no hay, los enlaces del
  // carril propio de la página (<nav data-rail>: Rol, Java, la minicadena…). Mientras ese carril se
  // ve, el selector no lo repite (y si el carril tiene su «arriba», tampoco el ▲). <body data-jump="off"> lo quita.
  (function () {
    if (body.dataset.jump === 'off') return;
    var rails = [].slice.call(document.querySelectorAll('[data-rail]'));
    var caps = [].slice.call(document.querySelectorAll('section[data-chapter][id]')).map(function (s) { return { id: s.id, t: s.dataset.chapter }; });
    if (!caps.length) rails.forEach(function (r) {
      [].forEach.call(r.querySelectorAll('ol a[href^="#"]'), function (a) {
        var sp = a.querySelector('span'), t = (sp || a).textContent.replace(/\s+/g, ' ').trim(), id = a.getAttribute('href').slice(1);
        if (t && document.getElementById(id)) caps.push({ id: id, t: t });
      });
    });
    caps.forEach(function (c) { c.el = document.getElementById(c.id); });
    var nav = document.createElement('nav'); nav.className = 'fk-jump'; nav.setAttribute('aria-label', 'Selector de fase');
    nav.innerHTML = (caps.length ? '<div class="fk-jump__menu" id="fk-jump-menu" hidden><p class="fk-jump__t">Selecciona fase</p><ol>' +
      caps.map(function (c, i) { return '<li><a href="#' + c.id + '"><b>' + (i < 9 ? '0' : '') + (i + 1) + '</b> <span>' + c.t.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</span></a></li>'; }).join('') +
      '</ol></div><button type="button" class="fk-jump__btn fk-jump__caps" aria-expanded="false" aria-controls="fk-jump-menu" title="Capítulos de esta página"><b aria-hidden="true">☰</b> <span class="fk-jump__n"></span> <span class="fk-jump__name"></span></button>' : '') +
      '<a class="fk-jump__btn fk-jump__top" href="#" title="Al principio"><b aria-hidden="true">▲</b><span class="fk-sr">Al principio</span></a>';
    body.appendChild(nav);
    var menu = nav.querySelector('.fk-jump__menu'), btn = nav.querySelector('.fk-jump__caps'), top = nav.querySelector('.fk-jump__top');
    var links = [].slice.call(nav.querySelectorAll('ol a')), nEl = nav.querySelector('.fk-jump__n'), nameEl = nav.querySelector('.fk-jump__name');
    function seen(el) { return el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden'; }
    function open(on) { if (!menu) return; menu.hidden = !on; btn.setAttribute('aria-expanded', on); nav.classList.toggle('open', on); if (on) { var a = nav.querySelector('ol a.on') || links[0]; if (a) a.focus(); } }
    if (btn) btn.addEventListener('click', function () { open(menu.hidden); });
    links.forEach(function (a) {
      a.addEventListener('click', function (e) {   // sin cambiar el #: algunas páginas usan el hash para otras cosas
        var t = document.getElementById(a.getAttribute('href').slice(1)); if (!t) return;
        e.preventDefault(); open(false); t.scrollIntoView({ behavior: FK.reduced ? 'auto' : 'smooth', block: 'start' });
      });
    });
    top.addEventListener('click', function (e) { e.preventDefault(); open(false); scrollTo({ top: 0, behavior: FK.reduced ? 'auto' : 'smooth' }); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { e.preventDefault(); open(false); if (btn) btn.focus(); } });
    document.addEventListener('click', function (e) { if (nav.classList.contains('open') && !nav.contains(e.target)) open(false); });
    var pend = false;
    function update() {
      pend = false;
      var ownCaps = rails.some(function (r) { var l = r.querySelector('ol'); return r.dataset.rail === 'always' || (l && seen(l)); });
      var ownTop = rails.some(function (r) { var t = r.querySelector('.rail-top, .rb-top'); return t && seen(t); });
      nav.classList.toggle('no-caps', !caps.length || ownCaps);
      nav.classList.toggle('no-top', ownTop || scrollY < innerHeight * .8);
      if (!caps.length) return;
      var cur = 0, line = innerHeight * .35;
      caps.forEach(function (c, i) { if (c.el && c.el.getBoundingClientRect().top <= line) cur = i; });
      links.forEach(function (a, i) { a.classList.toggle('on', i === cur); if (i === cur) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
      nEl.textContent = (cur + 1) + '/' + caps.length; nameEl.textContent = caps[cur].t;
    }
    var settle = 0;   // y otra vez cuando para el scroll: el carril propio de la página cambia en su propio scroll
    function soon() { if (!pend) { pend = true; requestAnimationFrame(update); } clearTimeout(settle); settle = setTimeout(update, 180); }
    addEventListener('scroll', soon, { passive: true }); addEventListener('resize', soon); addEventListener('load', soon); update();
  })();

  // Juegos de itch.io dentro de la página (solo se cargan al pulsar «jugar»)
  window.toggleGameEmbed = function (btn) {
    var id = btn.dataset.gameId, box = document.getElementById('embed-' + id);
    if (!box) return;
    var open = box.style.display !== 'none';
    Array.prototype.forEach.call(document.querySelectorAll('.game-embed-container'), function (c) {
      c.style.display = 'none'; var f = c.querySelector('iframe'); if (f) f.removeAttribute('src');
    });
    Array.prototype.forEach.call(document.querySelectorAll('.play-embed-btn'), function (b) { b.textContent = b.dataset.label || '▶ JUGAR AQUÍ'; });
    if (!open) {
      var fr = box.querySelector('iframe'); if (fr && fr.dataset.src) fr.src = fr.dataset.src;
      box.style.display = 'block'; btn.textContent = '■ CERRAR JUEGO';
      box.scrollIntoView({ behavior: FK.reduced ? 'auto' : 'smooth', block: 'nearest' });
    }
  };

  // Los secretos comunes (misma carpeta que este fichero)
  var me = document.currentScript; if (me) {
    var x = document.createElement('script'); x.src = me.src.replace(/page\.js(\?.*)?$/, 'extras.js'); x.defer = true; document.body.appendChild(x);
    var y = document.createElement('script'); y.src = me.src.replace(/page\.js(\?.*)?$/, 'i18n.js'); document.body.appendChild(y);   // inglés (sp-lang)
    var z = document.createElement('script'); z.src = me.src.replace(/page\.js(\?.*)?$/, 'hiscore.js'); z.defer = true; document.body.appendChild(z);   // récords con iniciales
  }
})();
