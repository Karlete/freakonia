/* Wololol · páginas sobrias (privacidad, privacy, soporte).
   Se leen igual sin JavaScript: esto solo enciende el flexo (día/noche) y tiñe la colcha
   del equipo que te tocó en la landing (localStorage 'fk_wololol', solo en tu navegador). */
(function () {
  'use strict';
  var lamp = document.getElementById('lamp');
  if (lamp && window.FK) {
    var en = document.documentElement.lang === 'en';
    var paint = function () {
      var d = FK.time() === 'day'; lamp.textContent = d ? '☀' : '☾';
      lamp.setAttribute('aria-label', en ? (d ? 'Daytime: switch the light off' : 'Night-time: switch the light on') : (d ? 'Es de día: apagar la luz' : 'Es de noche: encender la luz'));
    };
    lamp.hidden = false;
    lamp.addEventListener('click', function () { FK.toggleTime(); });
    FK.onTime(paint); paint();
  }
  var TEAMS = ['blue', 'red', 'green', 'yellow', 'cyan', 'purple', 'grey', 'orange'];
  try {
    var s = JSON.parse(localStorage.getItem('fk_wololol') || '{}');
    if (TEAMS.indexOf(s.team) >= 0) document.body.dataset.team = s.team;
  } catch (e) {}
})();
