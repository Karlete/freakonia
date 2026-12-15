/* ════════════════════════════════════════════════════════════════════
   EL DESVÁN (desvan.html): la habitación secreta encima del cuarto
   Se sube con la llave de seis letras (js/room-desvan.js). Bombilla (sin luz no se ve nada), seis cajas
   de mudanza que se abren (cada una lleva a su sitio de la web), el polvo del marcador y el salón de la fama:
   la viga donde se firma con tres letras (FK.hiscore 'desvan': cuanto antes abras las seis, más puntos).
   Guardado en localStorage 'fk_desvan' (el mismo que usa la trampilla: open, try, when; aquí, ach y boxes).
   ════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function T(t) { return t && window.FK && FK.t ? FK.t(t) : t; }
  var body = document.body, reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var save = {}; try { save = JSON.parse(localStorage.getItem('fk_desvan') || '{}') || {}; } catch (e) {}
  save.ach = save.ach || []; save.boxes = save.boxes || [];
  function persist() { try { localStorage.setItem('fk_desvan', JSON.stringify(save)); } catch (e) {} }

  // ── Sonido (Web Audio; solo con FK.sound) ──
  function ac() { var c = window.FK && FK.sound ? FK.sound.ctx() : null; return c && c.state === 'running' ? c : null; }
  function tone(type, f0, f1, vol, dur) { var a = ac(); if (!a) return; var t = a.currentTime, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur); }
  function noise(dur, vol, freq) { var a = ac(); if (!a) return; var n = a.sampleRate * dur, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; var s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime;
    s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(a.destination); s.start(t); }
  var SFX = {
    click: function () { tone('square', 900, 700, .04, .05); },
    box: function () { noise(.35, .12, 700); tone('triangle', 180, 90, .06, .2); },
    sneeze: function () { noise(.5, .15, 1800); tone('sawtooth', 500, 200, .05, .3); },
    trophy: function () { [784, 988, 1175, 1568].forEach(function (f, i) { setTimeout(function () { tone('square', f, f, .04, .08); }, i * 70); }); }
  };
  function sfx(n) { try { SFX[n](); } catch (e) {} }

  // ── Karlete y logros ──
  var sayEl = $('say'), sayT;
  function say(t) { t = T(t); $('say-text').textContent = t; sayEl.hidden = false; clearTimeout(sayT); sayT = setTimeout(function () { sayEl.hidden = true; }, 4000 + t.length * 35); }
  sayEl.addEventListener('click', function () { sayEl.hidden = true; });
  var toast = $('toast'), toastT;
  function achieve(k, title, text) {
    if (save.ach.indexOf(k) >= 0) return; save.ach.push(k); persist();
    toast.innerHTML = ''; toast.appendChild(el('b', null, '🏆 Logro: ' + title)); toast.appendChild(document.createTextNode(text));
    toast.hidden = false; sfx('trophy'); clearTimeout(toastT); toastT = setTimeout(function () { toast.hidden = true; }, 4500);
  }

  // ── ¿Con llave o colado? ──
  var withKey = !!save.open;
  if (withKey) achieve('subir', 'Polizón del desván', 'Has abierto la trampilla con la llave. Nadie sube aquí desde 1999.');
  else { $('dv-colado').hidden = false; achieve('colado', 'Colado por la URL', 'Has subido sin abrir el candado. Eso en mis tiempos se llamaba «pirata».'); }

  // ── La bombilla ──
  var bulb = $('bulb'), lit = false, pulls = 0;
  var PULL = [
    'Clic. Se hace la luz. Bueno, una luz amarilla de 40 vatios. Lo suficiente para ver el polvo.',
    'Clic. Oscuridad. Clic. Luz. Sí, funciona. No, no hay más bombillas.',
    'Como sigas tirando, te quedas con la cadena en la mano. Me pasó en 2003.'
  ];
  bulb.addEventListener('click', function () {
    lit = !lit; pulls++; sfx('click');
    body.classList.toggle('dv-off', !lit); bulb.setAttribute('aria-pressed', lit ? 'true' : 'false');
    if (lit) { achieve('luz', 'Hágase la luz', 'Has encendido la bombilla del desván. 40 vatios de pura emoción.'); say(PULL[Math.min(Math.floor(pulls / 2), PULL.length - 1)]); }
  });

  // ── Las cajas ──
  var BOXES = [
    { id: 'consolas', lbl: 'CONSOLAS', year: '1990–1998', items: ['Master System II', 'Game Boy', 'Super Nintendo', 'PlayStation', 'Un PC con MS-DOS'],
      txt: 'Todas las consolas por las que he pasado, cada una con un cable de corriente que no es el suyo. Los cartuchos huelen a soplido.', href: 'gaming.html#mundo', go: 'Jugar en la tele ▸' },
    { id: 'rol', lbl: 'ROL · JOC', year: '1994', items: ['El Señor de los Anillos (MERP)', 'Stormbringer', 'La Llamada de Cthulhu', 'La Guerra de las Galaxias (D6)'],
      txt: 'Los libros de JOC Internacional con las esquinas comidas y hojas de personaje con agujeros de tanto borrar los puntos de vida.', href: 'rol.html#joc', go: 'Ir a la mesa de rol ▸' },
    { id: 'miniaturas', lbl: 'MINIATURAS', year: '1996', items: ['La caja de 5ª edición', 'Caballeros bretonianos', 'Un bote de gris imprimación'],
      txt: 'Mis caballeros bretonianos, en gris imprimación durante tres meses. Algunos siguen así. No los mires directamente.', href: 'warhammer.html#historia', go: 'A la mesa de pintar ▸' },
    { id: 'magic', lbl: 'CARTAS · CÁNOVAS', year: '1996', items: ['Ice Age', 'Mirage', 'Tempest'],
      txt: 'Cartas de mi época de Cánovas, con fundas o sin ellas según lo responsable que fuera yo ese año (casi nunca).', href: 'magic.html#historia', go: 'Abrir la carpeta ▸' },
    { id: 'vhs', lbl: 'CINTAS VHS', year: '1988–1999', items: ['Cintas grabadas de la tele', 'Una etiqueta tachada tres veces', 'Un boli para rebobinar'],
      txt: 'Series y pelis grabadas de la tele, con los anuncios en medio y el final cortado porque se acabó la cinta.', href: 'nostalgia.html#videoteca', go: 'Poner la tele culona ▸' },
    { id: 'web', lbl: 'LA WEB DE ANTES', year: '2025', items: ['Fondo negro', 'Verde matrix', 'Press Start 2P'],
      txt: 'La primera versión de Freakonia. La tiré a la papelera del cuarto, pero alguien la ha subido aquí arriba. Sospecho de Kinder.', href: 'clasico.html', go: 'Encenderla ▸' }
  ];
  var boxesEl = $('boxes'), openEl = $('open'), dust = 0, t0 = Date.now(), sneezes = 0;
  function paintHud() { $('dust-n').textContent = Math.min(100, dust) + '%'; $('box-n').textContent = save.boxes.length + '/' + BOXES.length; }
  function puff(node) {
    if (reduced) return;
    var p = el('span', 'dv-puff'); p.setAttribute('aria-hidden', 'true'); node.appendChild(p); setTimeout(function () { p.remove(); }, 900);
  }
  function show(b) {
    openEl.innerHTML = '';
    var note = el('article', 'fk-note dv-note');
    note.appendChild(el('h3', 'dv-note__t', T(b.lbl) + ' · ' + b.year));
    note.appendChild(el('p', null, T(b.txt)));
    var ul = el('ul', 'dv-items'); b.items.forEach(function (i) { ul.appendChild(el('li', null, T(i))); }); note.appendChild(ul);
    var a = el('a', 'fk-btn', T(b.go)); a.href = b.href; note.appendChild(a);
    openEl.appendChild(note);
  }
  BOXES.forEach(function (b) {
    var btn = el('button', 'dv-box'); btn.type = 'button'; btn.dataset.id = b.id;
    btn.appendChild(el('span', 'dv-box__tape')).setAttribute('aria-hidden', 'true');
    btn.appendChild(el('span', 'dv-box__lbl', b.lbl));
    btn.appendChild(el('span', 'dv-box__year', b.year));
    if (save.boxes.indexOf(b.id) >= 0) btn.classList.add('open');
    btn.addEventListener('click', function () {
      if (!lit) { say(sneezes ? 'Sigues sin luz. La bombilla está arriba del todo, la del cable.' : 'No veo nada. ¿Y si tiras de la cadena de la bombilla?'); sneezes++; return; }
      sfx('box'); puff(btn); btn.classList.add('open');
      var first = save.boxes.indexOf(b.id) < 0;
      if (first) { save.boxes.push(b.id); persist(); dust += 17; }
      else dust += 5;
      paintHud(); show(b);
      if (dust >= 100 && save.ach.indexOf('achis') < 0) {
        sfx('sneeze'); if (!reduced) { body.classList.remove('dv-shake'); void body.offsetWidth; body.classList.add('dv-shake'); }
        say('¡AAACHÍS! El polvo del desván tiene treinta años de solera. Salud.');
        achieve('achis', '¡Aaachís!', 'Has levantado el 100% del polvo del desván. Ahora todo está igual de sucio, pero en el aire.');
      }
      if (save.boxes.length === BOXES.length) allOpen(first);
    });
    boxesEl.appendChild(btn);
  });

  // ── El salón de la fama ──
  var sign = $('sign'), beamTxt = $('beam-txt'), signed = false;
  function score() { return Math.max(100, 1000 - Math.round((Date.now() - t0) / 1000)); }
  function allOpen(now) {
    if (now) achieve('cajas', 'Rata de desván', 'Has abierto las seis cajas del desván. Ya sabes más de mí que mi madre.');
    if (!withKey) { beamTxt.textContent = T('Sin llave no se firma. Baja al cuarto, busca el cordón y abre el candado como Dios manda.'); return; }
    if (signed) return;
    sign.disabled = false;
    beamTxt.textContent = T('Las seis cajas abiertas. Saca el boli y firma en la viga.');
    if (now) say('¡Ya está todo revuelto! Ahora firma en la viga, que para eso has subido.');
  }
  sign.addEventListener('click', function () {
    if (sign.disabled) return;
    var pts = score(); signed = true; sign.disabled = true;
    achieve('fama', 'En la viga', 'Has firmado en el salón de la fama del desván. Tus iniciales, al lado de las de Kinder.');
    var shown = window.FK && FK.hiscore && FK.hiscore.enter('desvan', pts, function () { beamTxt.textContent = T('Firmado. Ya estás en la viga. Baja con cuidado, que el tercer peldaño cruje.'); });
    if (!shown) beamTxt.textContent = T('Has llegado tarde a la viga: ya no cabe más gente. Vuelve a intentarlo más rápido (cada visita cuenta desde que subes).');
  });

  // ── Sonido y flexo del marcador ──
  var sndBtn = $('snd'), lamp = $('lamp');
  function paintSnd() { var on = window.FK && FK.sound && FK.sound.on(); sndBtn.textContent = on ? '🔊 Sí' : '🔈 No'; sndBtn.setAttribute('aria-pressed', on ? 'true' : 'false'); }
  function paintLamp() { var d = window.FK ? FK.time() === 'day' : true; lamp.textContent = d ? '☀' : '☾'; lamp.setAttribute('aria-label', d ? 'Es de día: apagar la luz' : 'Es de noche: encender la luz'); }
  if (window.FK && FK.sound) sndBtn.addEventListener('click', function () { FK.sound.set(!FK.sound.on()); paintSnd(); setTimeout(function () { sfx('click'); }, 60); });
  else sndBtn.hidden = true;
  if (window.FK) { lamp.addEventListener('click', function () { FK.toggleTime(); sfx('click'); }); FK.onTime(paintLamp); }
  paintSnd();

  // Si ya lo habías abierto todo en otra visita, la viga está lista (el tiempo cuenta desde que subes)
  if (save.boxes.length === BOXES.length) allOpen(false);
  paintHud();
  setTimeout(function () { say(withKey ? 'Bienvenido al desván. Lo que hay aquí arriba no sale en ningún menú. Primero, la luz.' : 'Mira quién ha subido sin llave… Bueno, ya que estás: la luz es la cadena de la bombilla.'); }, 700);
})();
