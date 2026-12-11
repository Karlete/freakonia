/* Freakonia 2.0 · lo común a las páginas interiores (los objetos del cuarto).
   · Día / noche: la misma hora que el cuarto (sessionStorage 'fk_time' o la hora real; ?t=day|night).
   · Volver al cuarto: los enlaces con [data-back] guardan de qué objeto vienes
     (<body data-spot="20">) y el cuarto se aleja desde ese objeto al cargar.
   · toggleGameEmbed(): juegos de itch.io que se cargan solo al darle a jugar.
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

  // Volver al cuarto: el cuarto hará el zoom inverso desde este objeto
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-back]');
    if (a && body.dataset.spot) try { sessionStorage.setItem('fk_from', body.dataset.spot); } catch (er) {}
  });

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
})();
