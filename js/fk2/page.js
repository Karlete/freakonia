/* Freakonia 2.0 · lo común a las páginas interiores (los objetos del cuarto).
   · Día / noche: la misma hora que el cuarto (sessionStorage 'fk_time' o la hora real; ?t=day|night).
   · Volver al cuarto: los enlaces con [data-back] guardan de qué objeto vienes
     (<body data-spot="20">) y el cuarto se aleja desde ese objeto al cargar.
   · toggleGameEmbed(): juegos de itch.io que se cargan solo al darle a jugar.
   · FK.sound: sonido compartido con el cuarto (apagado por defecto).
   · Carga js/fk2/extras.js (pausa con ESC, vitrina de logros, manual al imprimir, mensaje en la consola)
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
  }
})();
