/* Freakonia 2.0 · los secretos comunes a toda la web (cuarto, páginas y recortes):
   · ESC = PAUSA: menú de pausa con la VITRINA de todos los logros de la web (catálogo en js/fk2/logros-data.js,
     generado por _gen_logros.js; lee los logros guardados de cada página en su localStorage, no guarda nada nuevo).
   · Al imprimir: el MANUAL DE INSTRUCCIONES de Freakonia (salvo en los recortes y en las páginas con impresión
     propia: <body data-print="own">).
   · Un mensaje en la consola del navegador (y kinder()).
   La cargan js/fk2/page.js (páginas interiores) e index.html (el cuarto). Idioma: el del cuarto (localStorage 'sp-lang'). */
(function () {
  'use strict';
  var me = document.currentScript, base = me ? me.src.replace(/js\/fk2\/extras\.js.*$/, '') : '';
  var EN = false; try { EN = localStorage.getItem('sp-lang') === 'en'; } catch (e) {}
  function t(es, en) { return EN ? en : es; }
  var body = document.body, isClip = /\/articles\//.test(location.pathname);
  var isRoom = !isClip && !document.querySelector('script[src*="fk2/page.js"]');   // el cuarto no carga page.js
  function el(tag, cls, txt) { var n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }

  // ── Los objetos del cuarto (para el manual) ──
  var OBJ = [
    ['La tele y la consola', 'The TV and the console', 'gaming.html'], ['La tele culona', 'The old TV', 'nostalgia.html'],
    ['La consola portátil', 'The handheld', 'esports.html'], ['El póster del balón', 'The basketball poster', 'nba.html'],
    ['La estantería', 'The bookshelf', 'got.html'], ['La mesa de pintar', 'The painting desk', 'warhammer.html'],
    ['La carpeta de Magic', 'The Magic binder', 'magic.html'], ['Los dados', 'The dice', 'rol.html'],
    ['El tocho de Java', 'The Java brick', 'java.html'], ['El PC', 'The PC', 'gamedev.html'],
    ['El corcho', 'The corkboard', 'news.html'], ['El póster de Godzilla', 'The Godzilla poster', 'quiz.html'],
    ['La minicadena', 'The hi-fi', 'social.html'], ['La papelera', 'The bin', 'clasico.html']
  ];

  // ── Logros: lo desbloqueado sale de lo que guarda cada página ──
  function unlocked(key) { try { var s = JSON.parse(localStorage.getItem(key) || '{}'); return (s && s.ach) || []; } catch (e) { return []; } }
  function loadOne(src, cb) { var s = document.createElement('script'); s.src = src; s.onload = function () { cb(); }; s.onerror = function () { cb(true); }; document.head.appendChild(s); }
  function loadLogros(cb) {
    // en inglés, también los nombres traducidos (js/i18n/en/logros.js; en las páginas ya lo carga js/fk2/i18n.js)
    function en(err) { if (err || !EN || window.FK_LOGROS_EN) return cb(err); loadOne(base + 'js/i18n/en/logros.js', function () { cb(); }); }
    if (window.FK_LOGROS) return en();
    loadOne(base + 'js/fk2/logros-data.js', en);
  }
  function L(s) { return (EN && window.FK_LOGROS_EN && FK_LOGROS_EN[s]) || s; }
  function placeName(p) { if (!EN) return p.name; for (var i = 0; i < OBJ.length; i++) if (OBJ[i][2] === p.page) return OBJ[i][1]; return p.page === 'index.html' ? 'My room' : p.name; }
  function tally() {
    var n = 0, all = 0; (window.FK_LOGROS || []).forEach(function (p) { var u = unlocked(p.key); all += p.ach.length; p.ach.forEach(function (a) { if (u.indexOf(a[0]) >= 0) n++; }); });
    return { n: n, all: all };
  }

  // ── Sonido de pausa (solo si el sonido está encendido) ──
  var actx = null;
  function blip(up) {
    var on = false; try { on = sessionStorage.getItem('fk_snd') === '1'; } catch (e) {} if (!on) return;
    try {
      var c = (window.FK && FK.sound && FK.sound.ctx && FK.sound.ctx()) || actx || (actx = new (window.AudioContext || window.webkitAudioContext)());
      [up ? 660 : 880, up ? 880 : 660].forEach(function (f, i) {
        var o = c.createOscillator(), g = c.createGain(), t0 = c.currentTime + i * .09;
        o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(.05, t0); g.gain.exponentialRampToValueAtTime(.001, t0 + .08);
        o.connect(g); g.connect(c.destination); o.start(t0); o.stop(t0 + .09);
      });
    } catch (e) {}
  }

  // ════════════════════════════════════════════════════════════════════
  //  PAUSA (ESC)
  // ════════════════════════════════════════════════════════════════════
  var LINES = EN
    ? ['The game is paused. Your life is not.', 'Paused. Kinder is still waiting for his walk.', 'Bathroom break? I\'ll wait.', 'In 1993 you could pause and go have your snack. Same here.']
    : ['El juego está en pausa. Tu vida, no.', 'Pausa. Kinder sigue esperando su paseo.', '¿Al baño? Te espero.', 'En 1993 pausabas y te ibas a merendar. Aquí igual.'];
  var ov = null, lastFocus = null, count = 0;
  function build() {
    ov = el('div', 'fk-pause'); ov.hidden = true;
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-labelledby', 'fk-pause-t');
    ov.innerHTML = '<div class="fk-pause__box fk-panel">' +
      '<h2 class="fk-pause__t" id="fk-pause-t">' + t('Pausa', 'Pause') + '<span class="fk-caret" aria-hidden="true">_</span></h2>' +
      '<p class="fk-pause__line"></p>' +
      '<div class="fk-pause__menu">' +
      '<button type="button" class="fk-btn" data-p="go">▶ ' + t('Continuar', 'Continue') + '</button>' +
      '<button type="button" class="fk-btn fk-btn--ghost" data-p="vit">🏆 ' + t('Vitrina de logros', 'Trophy cabinet') + ' <span class="fk-pause__n"></span></button>' +
      '<button type="button" class="fk-btn fk-btn--ghost" data-p="man">🖨 ' + t('Manual de instrucciones', 'Instruction manual') + '</button>' +
      (isRoom ? '' : '<a class="fk-btn fk-btn--ghost" data-p="room" data-back href="' + (base || './') + '">◄ ' + t('Volver al cuarto', 'Back to the room') + '</a>') +
      '</div>' +
      '<div class="fk-vit" hidden></div>' +
      '<p class="fk-pause__foot fk-label">' + t('ESC para seguir', 'ESC to resume') + '</p></div>';
    body.appendChild(ov);
    ov.addEventListener('click', function (e) {
      if (e.target === ov) return close();
      var b = e.target.closest('[data-p]'); if (!b) return;
      var p = b.dataset.p;
      if (p === 'go') close();
      else if (p === 'vit') showVit();
      else if (p === 'back') showMenu();
      else if (p === 'man') { close(); setTimeout(function () { window.print(); }, 60); }
      else if (p === 'room' && body.dataset.spot) try { sessionStorage.setItem('fk_from', body.dataset.spot); } catch (er) {}
    });
    ov.addEventListener('keydown', function (e) {   // el foco no se escapa del menú
      if (e.key !== 'Tab') return;
      var f = Array.prototype.filter.call(ov.querySelectorAll('button, a[href]'), function (x) { return x.offsetParent; });
      if (!f.length) return; var i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    });
  }
  function open() {
    if (!ov) build();
    lastFocus = document.activeElement; count++;
    ov.querySelector('.fk-pause__line').textContent = LINES[(count - 1) % LINES.length];
    showMenu(); ov.hidden = false; body.classList.add('fk-paused'); blip(false);
    loadLogros(function () { var k = tally(); ov.querySelector('.fk-pause__n').textContent = k.all ? '(' + k.n + '/' + k.all + ')' : ''; });
  }
  function close() { if (!ov || ov.hidden) return; ov.hidden = true; body.classList.remove('fk-paused'); blip(true); if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  function showMenu() {
    ov.querySelector('.fk-pause__menu').hidden = false; ov.querySelector('.fk-pause__line').hidden = false; ov.querySelector('.fk-vit').hidden = true;
    ov.querySelector('.fk-pause__box').classList.remove('is-vit');
    setTimeout(function () { var b = ov.querySelector('[data-p="go"]'); if (b) b.focus(); }, 0);
  }

  // ── La vitrina ──
  function showVit() {
    var box = ov.querySelector('.fk-vit');
    loadLogros(function (err) {
      box.innerHTML = '';
      if (err || !window.FK_LOGROS) { box.appendChild(el('p', null, t('La vitrina está cerrada por inventario. Vuelve luego.', 'The cabinet is closed for stocktaking. Come back later.'))); }
      else {
        var k = tally(), pct = k.all ? Math.round(k.n / k.all * 100) : 0;
        var head = el('div', 'fk-vit__head');
        head.appendChild(el('h3', 'fk-vit__t', t('Vitrina de logros', 'Trophy cabinet')));
        head.appendChild(el('p', 'fk-vit__sum', k.n + ' / ' + k.all + ' · ' + pct + '%'));
        var bar = el('div', 'fk-vit__bar'); bar.setAttribute('aria-hidden', 'true'); var fill = el('i'); fill.style.width = pct + '%'; bar.appendChild(fill); head.appendChild(bar);
        head.appendChild(el('p', 'fk-vit__say', k.n === 0 ? t('Vacía. Ni el polvo se ha molestado en venir.', 'Empty. Not even dust bothered to show up.')
          : pct < 25 ? t('Algo es algo. La vitrina del bar de abajo tiene más trofeos, pero son de petanca.', 'Better than nothing. The bar downstairs has more trophies, but they are for bowls.')
          : pct < 75 ? t('Esto empieza a parecer la vitrina de alguien que se lo curra.', 'This is starting to look like the cabinet of someone who tries.')
          : pct < 100 ? t('Te queda poco. Y lo sabes. Y yo sé que lo sabes.', 'Almost there. You know it. And I know you know it.')
          : t('Completa. Oficialmente sabes más de mi cuarto que yo.', 'Complete. You officially know my room better than I do.')));
        box.appendChild(head);
        var list = el('div', 'fk-vit__list');
        FK_LOGROS.forEach(function (p) {
          var u = unlocked(p.key), got = p.ach.filter(function (a) { return u.indexOf(a[0]) >= 0; }).length;
          var sec = el('section', 'fk-vit__place');
          var h = el('h4'); var a = el('a', null, placeName(p)); a.href = base + p.page; h.appendChild(a); h.appendChild(el('span', null, ' ' + got + '/' + p.ach.length)); sec.appendChild(h);
          var ul = el('ul');
          p.ach.forEach(function (x) {
            var on = u.indexOf(x[0]) >= 0, li = el('li', on ? 'on' : 'off');
            li.appendChild(el('b', null, (on ? '🏆 ' : '🔒 ') + (on ? L(x[1]) : '???')));
            li.appendChild(el('span', null, on ? L(x[2]) : t('Sigue tocando cosas por aquí.', 'Keep poking around here.')));
            ul.appendChild(li);
          });
          sec.appendChild(ul); list.appendChild(sec);
        });
        box.appendChild(list);
      }
      var back = el('button', 'fk-btn fk-btn--ghost', '◄ ' + t('Atrás', 'Back')); back.type = 'button'; back.dataset.p = 'back'; box.appendChild(back);
      ov.querySelector('.fk-pause__menu').hidden = true; ov.querySelector('.fk-pause__line').hidden = true; box.hidden = false;
      ov.querySelector('.fk-pause__box').classList.add('is-vit'); box.scrollTop = 0; back.focus();
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || e.altKey || e.ctrlKey || e.metaKey) return;
    if (ov && !ov.hidden) { e.preventDefault(); if (!ov.querySelector('.fk-vit').hidden) showMenu(); else close(); return; }
    var tg = e.target, tag = tg && tg.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (tg && tg.isContentEditable)) return;
    // Si otra cosa ha usado el ESC (cerrar un diálogo, un menú…), no hay pausa
    setTimeout(function () { if (!e.defaultPrevented && !document.querySelector('dialog[open]')) open(); }, 0);
  });

  // ════════════════════════════════════════════════════════════════════
  //  MANUAL DE INSTRUCCIONES (solo al imprimir)
  // ════════════════════════════════════════════════════════════════════
  if (!isClip && body.dataset.print !== 'own') {
    var man = el('section', 'fk-manual'); man.setAttribute('aria-hidden', 'true');
    function sec(title, html) { return '<h2>' + title + '</h2>' + html; }
    var objs = '<ul class="fk-manual__obj">' + OBJ.map(function (o) { return '<li><b>' + t(o[0], o[1]) + '</b> → freakonia.com/' + o[2] + '</li>'; }).join('') + '</ul>';
    var here = (document.title || '').split(/ [—|–-] /)[0];
    function paint() {
      var k = tally();
      man.innerHTML =
        '<div class="fk-manual__cover"><p class="fk-manual__brand">FREAKONIA</p><h1>' + t('Manual de instrucciones', 'Instruction manual') + '</h1>' +
        '<p>' + t('Para 1 jugador · Requiere ratón, dedo o mucha paciencia', '1 player · Requires mouse, finger or a lot of patience') + '</p>' +
        '<p class="fk-manual__here">' + t('Impreso desde: ', 'Printed from: ') + here + '</p></div>' +
        sec(t('1 · Aviso importante', '1 · Important warning'), '<p>' + t('Esta web contiene pixel art, trolleo y un perro llamado Kinder. Si notas mareo, deja de mirar la pantalla y ve a acariciar a un perro. A Kinder, si puede ser.', 'This website contains pixel art, trolling and a dog called Kinder. If you feel dizzy, stop looking at the screen and go pet a dog. Kinder, ideally.') + '</p>') +
        sec(t('2 · Controles', '2 · Controls'), '<ul><li><b>' + t('Clic / toque', 'Click / tap') + '</b>: ' + t('tocar cosas. Todo se toca.', 'poke things. Everything can be poked.') + '</li>' +
          '<li><b>' + t('Pasar el ratón', 'Hover') + '</b>: ' + t('ver qué es cada objeto.', 'see what each object is.') + '</li>' +
          '<li><b>ESC</b>: ' + t('pausa, la vitrina de logros y este manual.', 'pause, the trophy cabinet and this manual.') + '</li>' +
          '<li><b>' + t('El flexo', 'The desk lamp') + '</b>: ' + t('día o noche (la web cambia de color según la hora real).', 'day or night (the site changes colour with the real time).') + '</li>' +
          '<li><b>🔈</b>: ' + t('sonido. Viene apagado de fábrica, como debe ser.', 'sound. Off by default, as it should be.') + '</li>' +
          '<li><b>↑↑↓↓←→←→BA</b>: ' + t('no lo intentes en el cuarto. En serio.', 'don\'t try it in the room. Seriously.') + '</li>' +
          '<li><b>🗝</b>: ' + t('la 4ª letra de la llave del desván es una D. Este manual no se autodestruirá: guárdalo.', 'the 4th letter of the attic key is a D. This manual won\'t self-destruct: keep it.') + '</li></ul>') +
        sec(t('3 · El cuarto', '3 · The room'), '<p>' + t('Cada objeto del cuarto es una sección. Si te pierdes, vuelve al cuarto: freakonia.com', 'Each object in the room is a section. If you get lost, go back to the room: freakonia.com') + '</p>' + objs) +
        sec(t('4 · Logros', '4 · Trophies'), '<p>' + (k.all ? t('Llevas ' + k.n + ' de ' + k.all + '. ', 'You have ' + k.n + ' of ' + k.all + '. ') : '') +
          t('Los que faltan no te los voy a contar: para eso está la vitrina (ESC).', 'I won\'t tell you the missing ones: that\'s what the cabinet is for (ESC).') + '</p>') +
        sec(t('5 · Garantía', '5 · Warranty'), '<p>' + t('Freakonia se entrega tal cual, sin garantía de ningún tipo. Lo único garantizado: cuando leas esto, The Winds of Winter seguirá sin salir.', 'Freakonia is provided as is, with no warranty whatsoever. The only guarantee: when you read this, The Winds of Winter still won\'t be out.') + '</p>') +
        sec(t('6 · Atención al cliente', '6 · Customer service'), '<p>' + t('Enciende la minicadena (freakonia.com/social.html) y deja un mensaje en el contestador. Si no contesto, es que estoy jugando.', 'Turn on the hi-fi (freakonia.com/social.html) and leave a message on the answering machine. If I don\'t reply, I\'m playing.') + '</p>') +
        '<p class="fk-manual__foot">' + t('Hecho a mano por Karlete · freakonia.com · Sin cookies, sin trampas (bueno, alguna).', 'Handmade by Karlete · freakonia.com · No cookies, no cheats (well, a few).') + '</p>';
    }
    body.appendChild(man); body.classList.add('fk-has-manual');
    addEventListener('beforeprint', function () { loadLogros(paint); paint(); });
  }

  // ════════════════════════════════════════════════════════════════════
  //  LA CONSOLA
  // ════════════════════════════════════════════════════════════════════
  var DOG = '\n   __      _\n o\'\')}____//\n  `_/      )\n  (_(_/-(_/\n';
  window.kinder = function () {
    console.log('%c' + DOG, 'font-family:monospace');
    return t('¡Guau! (Kinder te da las gracias. Ahora ve a acariciarle en el cuarto, que cuenta para un logro.)', 'Woof! (Kinder says thanks. Now go pet him in the room: it counts for a trophy.)');
  };
  var cs = getComputedStyle(body), tok = function (v, d) { return (cs.getPropertyValue(v) || '').trim() || d; };
  try {
    console.log('%c FREAKONIA %c ' + t('el cuarto de Karlete', 'Karlete\'s room'),
      'font:bold 20px monospace;background:' + tok('--c-ink', '#2b211c') + ';color:' + tok('--c-postit', '#f2c14e') + ';padding:4px 8px', 'font:14px monospace;color:' + tok('--c-red', '#c8412f'));
    console.log('%c' + t(
      '¿Mirando la consola? Eso es de ser de los míos.\n' +
      'Aquí no hay nada roto (que yo sepa). Si encuentras un bug, es una feature: cuéntamelo en el contestador de la minicadena.\n\n' +
      'Pistas para curiosos:\n · Pulsa ESC.\n · Escribe kinder() aquí abajo.\n · Mira el código fuente del cuarto (Ctrl+U): te he dejado una carta.\n\n' +
      '🗝 Y apunta esto en un papel: la 1ª letra de la llave del desván es una K.',
      'Peeking at the console? You\'re one of us.\n' +
      'Nothing is broken here (as far as I know). If you find a bug, it\'s a feature: tell me on the hi-fi\'s answering machine.\n\n' +
      'Hints for the curious:\n · Press ESC.\n · Type kinder() down here.\n · View the room\'s source (Ctrl+U): I left you a letter.\n\n' +
      '🗝 And write this down on paper: the 1st letter of the attic key is a K.'),
      'font:13px/1.5 monospace');
  } catch (e) {}
})();
