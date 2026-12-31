/* ════════════════════════════════════════════════════════════════════
   EL CALENDARIO DE 2026 (2026.html, objeto 10 del cuarto): el resumen del año
   Doce hojas escritas en el HTML; aquí se enseña una cada vez, se arranca y se le da la vuelta.
   Los días con chincheta y las cuentas salen de ARTICLES_INDEX (solo lo fechado en 2026).
   #m-06 en la URL abre junio. Guardado en localStorage 'fk_2026' (logros y reversos leídos).
   ════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function T(t) { return window.FK && FK.t ? FK.t(t) : t; }
  var reduced = window.FK && FK.reduced;
  var YEAR = 2026, FV_SAVES = 19;   // puntos de guardado del devlog a 31/12/2026
  var save = {}; try { save = JSON.parse(localStorage.getItem('fk_2026') || '{}') || {}; } catch (e) {}
  save.ach = save.ach || []; save.backs = save.backs || [];
  function persist() { try { localStorage.setItem('fk_2026', JSON.stringify(save)); } catch (e) {} }

  // ── Sonido (Web Audio; solo con FK.sound) ──
  function ac() { var c = window.FK && FK.sound ? FK.sound.ctx() : null; return c && c.state === 'running' ? c : null; }
  function rip() { var a = ac(); if (!a) return; var d = .28, n = a.sampleRate * d, b = a.createBuffer(1, n, a.sampleRate), s = b.getChannelData(0);
    for (var i = 0; i < n; i++) s[i] = (Math.random() * 2 - 1) * (i % 900 < 500 ? 1 : .3);
    var src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime; src.buffer = b; f.type = 'highpass'; f.frequency.value = 1400;
    g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); src.connect(f); f.connect(g); g.connect(a.destination); src.start(t); }
  function beep(f, w) { setTimeout(function () { var a = ac(); if (!a) return; var o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
    o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(.04, t); g.gain.exponentialRampToValueAtTime(.0001, t + .09); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + .1); }, w || 0); }

  // ── Karlete, logros y marcador ──
  var sayEl = $('say'), sayT;
  function say(t) { t = T(t); $('say-text').textContent = t; sayEl.hidden = false; clearTimeout(sayT); sayT = setTimeout(function () { sayEl.hidden = true; }, 4000 + t.length * 35); }
  sayEl.addEventListener('click', function () { sayEl.hidden = true; });
  var toast = $('toast'), toastT;
  function achieve(k, title, text) {
    if (save.ach.indexOf(k) >= 0) return; save.ach.push(k); persist();
    toast.innerHTML = ''; toast.appendChild(el('b', null, '🏆 Logro: ' + title)); toast.appendChild(document.createTextNode(text));
    toast.hidden = false; [784, 988, 1175, 1568].forEach(function (f, i) { beep(f, i * 70); }); clearTimeout(toastT); toastT = setTimeout(function () { toast.hidden = true; }, 4500);
  }
  var snd = $('snd'), lamp = $('lamp');
  function paintSnd() { var on = FK.sound.on(); snd.textContent = on ? '🔊 Sí' : '🔈 No'; snd.setAttribute('aria-pressed', on); }
  snd.addEventListener('click', function () { FK.sound.set(!FK.sound.on()); paintSnd(); }); paintSnd();
  function paintLamp() { lamp.textContent = FK.time() === 'day' ? '☀' : '☾'; }
  lamp.addEventListener('click', FK.toggleTime); FK.onTime(paintLamp); paintLamp();

  // ── Los recortes del año, por día ──
  var arts = (typeof ARTICLES_INDEX !== 'undefined' ? ARTICLES_INDEX : []).filter(function (a) { return a.date.slice(6) === String(YEAR); });
  var byDay = {};
  arts.forEach(function (a) { var k = a.date.slice(3, 5) + '-' + a.date.slice(0, 2); (byDay[k] = byDay[k] || []).push(a); });
  var EN = false; try { EN = localStorage.getItem('sp-lang') === 'en'; } catch (e) {}
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  // ── Las hojas ──
  var sheets = [].slice.call(document.querySelectorAll('.yr-sheet')), cur = 0, busy = false;
  var tabs = $('tabs'), next = $('next'), prev = $('prev');
  sheets.forEach(function (s, i) {
    var m = i + 1, box = s.querySelector('[data-days]'), out = s.querySelector('[data-day]'), any = false;
    (EN ? 'MTWTFSS' : 'LMXJVSD').split('').forEach(function (d) { var w = el('span', 'yr-wd', d); w.setAttribute('aria-hidden', 'true'); w.setAttribute('data-noi18n', ''); box.appendChild(w); });
    var first = (new Date(YEAR, i, 1).getDay() + 6) % 7, len = new Date(YEAR, m, 0).getDate();
    for (var b = 0; b < first; b++) box.appendChild(el('span', 'yr-d yr-d--no'));
    for (var d = 1; d <= len; d++) (function (d) {
      var list = byDay[pad(m) + '-' + pad(d)], c = el(list ? 'button' : 'span', 'yr-d' + (list ? ' yr-d--on' : ''), String(d));
      if (list) {
        any = true; c.type = 'button'; c.setAttribute('aria-pressed', 'false'); c.setAttribute('aria-label', 'Día ' + d + ': ' + list.length + (list.length === 1 ? ' recorte' : ' recortes'));
        c.addEventListener('click', function () {
          var was = c.getAttribute('aria-pressed') === 'true';
          [].forEach.call(box.querySelectorAll('[aria-pressed="true"]'), function (x) { x.setAttribute('aria-pressed', 'false'); });
          out.innerHTML = ''; if (was) return hint();
          c.setAttribute('aria-pressed', 'true'); beep(660);
          var ul = el('ul'); ul.setAttribute('data-noi18n', '');
          list.forEach(function (a) { var li = el('li'), l = el('a', null, a.title); l.href = 'articles/' + a.id + '.html'; li.appendChild(l); ul.appendChild(li); });
          out.appendChild(ul);
        });
      }
      box.appendChild(c);
    })(d);
    function hint() { out.innerHTML = ''; out.appendChild(el('p', 'yr-hint', any ? 'Los días con chincheta tienen recortes. Toca uno.' : 'Este mes no hay recortes. Freakonia nació en febrero.')); }
    hint();

    // el reverso, a boli
    var flip = s.querySelector('[data-flip]'), note = s.querySelector('.yr-note'); flip.hidden = false; note.hidden = true; flip.setAttribute('aria-expanded', 'false');
    flip.addEventListener('click', function () {
      note.hidden = !note.hidden; flip.setAttribute('aria-expanded', !note.hidden); flip.textContent = note.hidden ? 'Mirar por detrás' : 'Taparlo'; beep(note.hidden ? 330 : 520);
      if (!note.hidden && save.backs.indexOf(m) < 0) { save.backs.push(m); persist(); if (save.backs.length === 12) achieve('reversos', 'Cotilla de reversos', 'Has leído por detrás las doce hojas. Sabes demasiado de mi año.'); }
    });

    var tb = el('button', 'yr-tab', s.querySelector('h2').textContent.slice(0, 3)); tb.type = 'button';
    tb.addEventListener('click', function () { if (!busy) { show(i); } }); tabs.appendChild(tb);
  });

  function show(i, quiet) {
    cur = i;
    sheets.forEach(function (s, k) { s.hidden = k !== i; });
    [].forEach.call(tabs.children, function (t, k) { t.classList.toggle('torn', k < i); if (k === i) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); });
    $('h-torn').textContent = i + '/12';
    prev.disabled = i === 0; next.textContent = i === 11 ? 'Ver las cuentas ▾' : 'Arrancar la hoja ▸';
    if (!quiet) try { history.replaceState(null, '', '#m-' + pad(i + 1)); } catch (e) {}
  }
  function toTop() { var y = $('tabs').getBoundingClientRect().top; if (y < 0) $('tabs').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); }
  next.addEventListener('click', function () {
    if (busy) return;
    if (cur === 11) {
      $('h-torn').textContent = '12/12'; tabs.children[11].classList.add('torn'); rip();
      achieve('hojas', 'Año nuevo, calendario nuevo', 'Has arrancado las doce hojas de 2026. Ahora, a recogerlas del suelo.');
      say('Doce hojas al suelo. Kinder ya está durmiendo encima de abril.');
      $('numeros').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); return;
    }
    rip();
    if (reduced) { show(cur + 1); toTop(); return; }
    var s = sheets[cur]; busy = true; s.classList.add('rip');
    setTimeout(function () { s.classList.remove('rip'); busy = false; show(cur + 1); toTop(); }, 420);
  });
  prev.addEventListener('click', function () { if (!busy && cur > 0) { beep(300); show(cur - 1); toTop(); } });

  // ── Las cuentas ──
  function stat(n, t) { var d = el('div'); var dd = el('dd', null, String(n)); d.appendChild(el('dt', null, t)); d.appendChild(dd); $('stats').appendChild(d); }
  stat(arts.length, 'recortes en el corcho');
  stat(arts.filter(function (a) { return /GTA ?(VI|6)\b/i.test(a.title); }).length, 'titulares con GTA VI');
  stat(FV_SAVES, 'puntos de guardado de Fallen Valkyrie');
  stat(0, 'libros de Vientos de Invierno');
  // los primeros recortes de Rol y Warhammer se guardaron como 'misc': se cuentan por su página
  var NAME = { got: 'GoT', esports: 'Esports', gaming: 'Gaming', gamedev: 'GameDev', magic: 'Magic', warhammer: 'Warhammer', rol: 'Rol', nba: 'NBA', ia: 'IA' }, count = {};
  arts.forEach(function (a) { var t = NAME[a.topic] ? a.topic : (a.page || '').replace('.html', ''); if (NAME[t]) count[t] = (count[t] || 0) + 1; });
  var order = Object.keys(count).sort(function (a, b) { return count[b] - count[a]; }), max = count[order[0]] || 1;
  order.forEach(function (t) {
    var li = el('li'), bar = el('span', 'yr-bar'); li.appendChild(el('span', 'yr-bar__n', NAME[t])); bar.style.setProperty('--w', Math.round(count[t] / max * 100) + '%'); bar.style.setProperty('--tc', 'var(--t-' + t + ')');
    li.appendChild(bar); li.appendChild(el('b', null, String(count[t]))); $('bars').appendChild(li);
  });

  // ── Arranque ──
  document.body.classList.add('yr-js'); tabs.hidden = false; $('ctl').hidden = false;
  var h = /^#m-(\d\d)$/.exec(location.hash); show(h && +h[1] >= 1 && +h[1] <= 12 ? +h[1] - 1 : 0, true);
})();
