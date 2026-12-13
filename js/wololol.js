/* Wololol (wololol/index.html) — el móvil de Karlete, olvidado encima de la cama, con la app abierta.
   · ¡WOLOLO!: el monje levanta el báculo, suena su voz (solo con FK.sound encendido) y te cambia de equipo:
     toda la página (colcha, monje, sellos) se tiñe del color nuevo.
   · El prado: 12 ovejas que se convierten a tu equipo. Si cambias de equipo, las viejas son herejes.
   · 15 pergaminos (uno prohibido), carrusel de capturas, oráculo y cojín moralizador con tormenta.
   · ES por defecto, EN con el botón del marcador (?lang=en · localStorage 'sp-lang', el de toda la web).
   · Partida en localStorage 'fk_wololol' (equipo, ovejas, logros). Nada sale del navegador.
   Requiere js/fk2/page.js. */
(function () {
  'use strict';

  // ▼ Cuando la app esté publicada: PLAY_URL = 'https://play.google.com/store/apps/details?id=com.freakonia.wololol'
  //   y guardar la insignia oficial de Google, sin modificar, en assets/wololol/google-play-badge-es.png y -en.png
  //   (descargada de https://play.google.com/intl/es/badges/; no se enlaza a su servidor para no cargar nada de terceros).
  var PLAY_URL = null;

  var $ = function (id) { return document.getElementById(id); };
  var body = document.body, reduced = window.FK ? FK.reduced : false;
  body.classList.add('wl-js');
  function cssv(n) { return getComputedStyle(body).getPropertyValue(n).trim(); }
  function pick(a, not) { var x; do { x = a[Math.floor(Math.random() * a.length)]; } while (a.length > 1 && x === not); return x; }

  // ── Partida ─────────────────────────────────────────────────────────
  var KEY = 'fk_wololol', s = {};
  try { s = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
  s.sheep = Array.isArray(s.sheep) && s.sheep.length === 12 ? s.sheep : [null, null, null, null, null, null, null, null, null, null, null, null];
  s.ach = s.ach || []; s.teams = s.teams || []; s.wl = s.wl || 0; s.forb = s.forb || 0; s.orc = s.orc || 0; s.mor = s.mor || 0; s.shots = s.shots || [];
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }

  // ── Idioma ──────────────────────────────────────────────────────────
  var qLang = new URLSearchParams(location.search).get('lang');
  var LANG = qLang === 'en' || qLang === 'es' ? qLang : 'es';
  if (!qLang) try { if (localStorage.getItem('sp-lang') === 'en') LANG = 'en'; } catch (e) {}

  var TEAMS = [
    { k: 'blue', e: '🧙‍♂️', es: ['azul', 'la Hermandad del Lunes'], en: ['blue', 'the Monday Brotherhood'] },
    { k: 'red', e: '🐉', es: ['rojo', 'los Dragones del Bufé'], en: ['red', 'the Buffet Dragons'] },
    { k: 'green', e: '🐸', es: ['verde', 'las Ranas Filósofas'], en: ['green', 'the Philosopher Frogs'] },
    { k: 'yellow', e: '👑', es: ['amarillo', 'los Reyes del Sofá'], en: ['yellow', 'the Couch Kings'] },
    { k: 'cyan', e: '🧜', es: ['cian', 'las Sirenas de Secano'], en: ['cyan', 'the Landlocked Mermaids'] },
    { k: 'purple', e: '🦄', es: ['morado', 'los Unicornios Fiscales'], en: ['purple', 'the Tax Unicorns'] },
    { k: 'grey', e: '🗿', es: ['gris', 'los Moáis Pasivo-Agresivos'], en: ['grey', 'the Passive-Aggressive Moai'] },
    { k: 'orange', e: '🦊', es: ['naranja', 'los Zorros de Oficina'], en: ['orange', 'the Office Foxes'] }
  ];
  function team(k) { for (var i = 0; i < TEAMS.length; i++) if (TEAMS[i].k === k) return TEAMS[i]; return null; }

  // Textos que pinta el JS
  var TX = {
    es: {
      monk: 'El monje', button: 'El botón', ach: '🏆 Logro: ',
      conv: function (t) { return '¡Wololo! Ahora eres del equipo <span class="wl-chip">' + t.es[0] + '</span>: ' + t.es[1] + '.'; },
      again: 'Pulsa para convertirte otra vez.',
      soundOff: 'El monje acaba de gritar «¡wololo!» con toda su alma. Si quieres oírlo, enciende el sonido arriba (🔈).',
      noTeam: 'Primero pulsa ¡WOLOLO! en el móvil: el monje necesita saber de qué equipo eres.',
      already: ['Esa ya es de los tuyos. No la marees.', 'Ya está convertida. Más fe no le cabe.', 'Esa oveja ya reza en tu idioma.'],
      heretics: 'Herejes. Vuelve a convertirlas.',
      all: '¡Rebaño completo! Las doce son de tu equipo. Por ahora.',
      wololo: '¡wololo!',
      forb: ['Te he dicho que no.', '¿Tú eres así en tu casa?', 'Vale. Se lo diré al monje.', 'El monje ya lo sabe. Y está decepcionado.'],
      scroll: ['Esa viene en la app. Aquí solo tengo el pergamino.', 'El monje no deja hacer spoilers. Ni uno.', 'Funciona de maravilla. En el móvil. Cuando salga.', 'Si te lo cuento todo aquí, ¿para qué te la vas a bajar?'],
      flock: 'Practica aquí con doce ovejas. En la app son cien niveles.',
      oracleGo: 'El oráculo te espera aquí abajo. Y juzga.',
      moralGo: 'Abajo hay un cojín con una frase preciosa. Disfrútala mientras dure.',
      empty: 'El oráculo no lee mentes. Todavía. Escribe una pregunta.',
      thinking: 'El oráculo está consultando a los astros…',
      shots: ['Menú de Wololol: el monje y las chorradas de la app', 'El Rebaño: el puzle de juntar tres ovejas', 'El mapa de niveles del Rebaño, con cofres y capítulos', 'La clasificación del reino, con rivales absurdos', 'Frases moralizadoras: ánimo durante un segundo', 'Insultos cultos: ofende con diccionario', 'El oráculo del monje: agita el móvil y te responde'],
      oracle: ['Sí. Apúntalo antes de que me arrepienta.', 'Afirmativo, mi señor.', 'No. Y no insistas.', 'Ni de broma.', 'Los astros dicen que no, y tu madre tampoco.', 'No. El monje se ha reído un rato.', 'Negativo. Ni con un wololo.', 'Jamás. Bueno, casi jamás. No.', 'Pregúntalo otra vez cuando no sea lunes.', 'El monje está de siesta. Vuelve luego.', 'Concéntrate y vuelve a preguntar. Más fuerte.'],
      moral: [['Sé tú mismo.', 'Bueno, pensándolo mejor, sé otro.'], ['Los sueños se cumplen.', 'Los de otros, sobre todo.'], ['Cada día es una nueva oportunidad.', 'De hacerlo exactamente igual de mal.'], ['Lo importante no es ganar, es participar.', 'Eso lo dicen siempre los que ganan.'], ['Si puedes soñarlo, puedes hacerlo.', 'Salvo volar. Y lo del ático en el centro.'], ['Sigue así: eres un pilar fundamental de la empresa.', 'Por eso no te van a subir el sueldo. Los pilares no se mueven.']],
      soon: '▶ Muy pronto en Google Play', badge: 'Disponible en Google Play',
      sndOn: '🔊 Sí', sndOff: '🔈 No', sndT: 'Sonido (la voz del monje y las ovejas). Apagado por defecto',
      day: 'Es de día: apagar la luz', night: 'Es de noche: encender la luz', langT: 'Read it in English',
      title: 'Wololol · La app más inútil del reino · Freakonia',
      desc: 'Puzle de ovejas con 100 niveles y 15 chorradas útiles-inútiles para Android. Sin anuncios, sin cuentas, sin rastreo.',
      A: {
        converso: ['Converso', 'Tu primer wololo. Ya eres de un equipo. No te encariñes.'],
        pastor: ['Pastor de almas', 'Las doce ovejas son de tu equipo. Lluvia de lana para celebrarlo.'],
        chaquetero: ['Chaquetero', 'Has sido de los ocho equipos. Tu lealtad es admirable(mente flexible).'],
        prohibido: ['Te lo advertí', 'Has pulsado el botón prohibido tres veces. El monje toma nota.'],
        oraculo: ['Consulta del más allá', 'Cinco preguntas al oráculo. Ninguna respuesta útil. Perfecto.'],
        positivo: ['Positividad tóxica', 'Tres dosis de ánimo seguidas. Así de bien te va.'],
        miron: ['Mirón', 'Has visto las siete capturas. Ya conoces la app mejor que su madre.']
      }
    },
    en: {
      monk: 'The monk', button: 'The button', ach: '🏆 Achievement: ',
      conv: function (t) { return 'Wololo! You\'re now on the <span class="wl-chip">' + t.en[0] + '</span> team: ' + t.en[1] + '.'; },
      again: 'Tap to convert yourself again.',
      soundOff: 'The monk just shouted "wololo!" with all his soul. Turn the sound on up top (🔈) if you want to hear it.',
      noTeam: 'Tap WOLOLO! on the phone first: the monk needs to know which team you\'re on.',
      already: ['That one\'s already yours. Leave it alone.', 'Already converted. It can\'t hold any more faith.', 'That sheep already prays in your language.'],
      heretics: 'Heretics. Convert them again.',
      all: 'Full flock! All twelve are on your team. For now.',
      wololo: 'wololo!',
      forb: ['I said no.', 'Is this how you behave at home?', 'Fine. I\'m telling the monk.', 'The monk knows. He\'s disappointed.'],
      scroll: ['That one\'s in the app. All I have here is the scroll.', 'The monk doesn\'t allow spoilers. Not one.', 'Works wonderfully. On your phone. Once it\'s out.', 'If I told you everything here, why would you download it?'],
      flock: 'Practise here with twelve sheep. The app has a hundred levels.',
      oracleGo: 'The oracle is waiting down here. Judging.',
      moralGo: 'There\'s a cushion down there with a lovely quote. Enjoy it while it lasts.',
      empty: 'The oracle doesn\'t read minds. Yet. Type a question.',
      thinking: 'The oracle is consulting the stars…',
      shots: ['Wololol menu: the monk and the app\'s silly tools', 'The Flock: the match-three sheep puzzle', 'The Flock level map, with chests and chapters', 'The kingdom leaderboard, full of absurd rivals', 'Deflating pep talks: uplifting for about a second', 'Posh insults: offend with a dictionary', 'The Monk\'s Oracle: shake your phone and get an answer'],
      oracle: ['Yes. Write it down before I change my mind.', 'Affirmative, my liege.', 'No. And don\'t push it.', 'Not a chance.', 'The stars say no. So does your mum.', 'No. The monk had a good laugh, though.', 'Negative. Not even with a wololo.', 'Never. Well, almost never. No.', 'Ask again when it\'s not Monday.', 'The monk is napping. Come back later.', 'Concentrate and ask again. Harder.'],
      moral: [['Just be yourself.', 'Actually, on second thoughts, be someone else.'], ['Every day is a fresh start.', 'To fail in exciting new ways.'], ['It\'s not about winning, it\'s about taking part.', 'Said every winner, ever.'], ['If you can dream it, you can do it.', 'Terms and conditions apply. Mostly to you.'], ['Every cloud has a silver lining.', 'Yours is tin foil.'], ['You\'re a valued member of the team.', 'Valued at roughly the same as the office plant.']],
      soon: '▶ Coming soon to Google Play', badge: 'Get it on Google Play',
      sndOn: '🔊 On', sndOff: '🔈 Off', sndT: 'Sound (the monk\'s voice and the sheep). Off by default',
      day: 'Daytime: switch the light off', night: 'Night-time: switch the light on', langT: 'Léela en español',
      title: 'Wololol · The most useless app in the kingdom · Freakonia',
      desc: 'A sheep puzzle with 100 levels and 15 useful-useless gadgets for Android. No ads, no accounts, no tracking.',
      A: {
        converso: ['Convert', 'Your first wololo. You\'re on a team now. Don\'t get attached.'],
        pastor: ['Shepherd of souls', 'All twelve sheep are on your team. A wool shower to celebrate.'],
        chaquetero: ['Turncoat', 'You\'ve been on all eight teams. Your loyalty is admirably flexible.'],
        prohibido: ['I warned you', 'You pressed the forbidden button three times. The monk has been informed.'],
        oraculo: ['Word from beyond', 'Five questions to the oracle. Not one useful answer. Perfect.'],
        positivo: ['Toxic positivity', 'Three doses of encouragement in a row. That\'s how well it\'s going.'],
        miron: ['Peeping Tom', 'You\'ve seen all seven screenshots. You know the app better than its mum does.']
      }
    }
  };
  var ACH_N = 7;
  function t(k) { return TX[LANG][k]; }

  // Textos fijos del HTML en inglés (el español es el del propio HTML)
  var EN = {
    'hud.back': '◄ Room', 'hud.team': '⚑ Team', 'hud.sheep': '🐑 Sheep', 'hud.ach': '🏆 Trophies',
    'hero.note': 'Karlete left his phone on the bed. It\'s unlocked. Your call.',
    'hero.tag': 'The most useless app in the kingdom', 'hero.monkAlt': 'The monk: hood, white beard and golden staff',
    'hero.conv0': 'Tap the button. The monk doesn\'t bite: he converts.',
    'hero.claim': '15 useful-useless gadgets. No ads. No accounts. No tracking.', 'hero.soon': '▶ Coming soon to Google Play',
    'flock.t': 'Convert the flock', 'flock.intro': 'Twelve sheep grazing with no direction and no faith. Tap them and they join your team. Halo included.',
    'flock.alt': 'The meadow with twelve sheep', 'flock.count': 'Sheep converted:', 'flock.help': 'With a keyboard: ← → to pick a sheep, Enter to give it a wololo.',
    'apps.t': 'The 15 gadgets', 'apps.intro': 'Fifteen scrolls of questionable wisdom. All of them come with the app.',
    'a1.t': 'The Flock', 'a1.s': '100 levels to convert the whole flock. Plus a free pen to let off steam.',
    'a2.t': 'Who pays?', 'a2.s': 'Everyone puts a finger down. The monk picks the victim.',
    'a3.t': 'Deflating pep talks', 'a3.s': 'They lift your spirits. For about a second.',
    'a4.t': 'Useless clocks', 'a4.s': 'What time is it in Tuvalu? Nobody knows. You will.',
    'a5.t': 'Posh insults', 'a5.s': 'Offend with a dictionary.',
    'a6.t': 'When does my movie end?', 'a6.s': 'Cutting-edge tech. You enter the data.',
    'a7.t': 'Planes in the sky', 'a7.s': 'How many are flying over you right now.',
    'a8.t': 'Excuse machine', 'a8.s': '8,000 excuses. All believable.',
    'a9.t': 'How long until…?', 'a9.s': 'Friday, Christmas or the World Cup.',
    'a10.t': 'Life-o-meter', 'a10.s': 'Heartbeats, blinks and wololos so far.',
    'a11.t': 'The Monk\'s Oracle', 'a11.s': 'Shake your phone. The monk decides your fate.',
    'a12.t': 'Your medieval name', 'a12.s': 'Coat of arms included.',
    'a13.t': 'Name the baby', 'a13.s': 'Biblical, old-fashioned or superhero. You pick the trauma.',
    'a14.t': 'Nostalgia-meter', 'a14.s': 'Cartoons from when you were happy and didn\'t know it.',
    'a15.t': 'Forbidden button', 'a15.s': 'Don\'t press it.',
    'shots.t': 'Screenshots', 'shots.alt': 'App screenshots', 'shots.prev': 'Previous screenshot', 'shots.next': 'Next screenshot',
    'oracle.t': 'Ask the oracle', 'oracle.lbl': 'Ask it a yes-or-no question', 'oracle.ph': 'Should I have another biscuit?', 'oracle.btn': '🔮 Ask',
    'oracle.wait': 'The oracle is waiting. And judging.', 'oracle.fine': 'Your question never leaves this browser: it isn\'t sent or stored anywhere. The monk is discreet.',
    'moral.t': 'Pep talk of the day', 'moral.btn': '💖 Another dose of positivity',
    'perm.t': 'What the app asks for, and why', 'perm.h1': 'Permission', 'perm.h2': 'What for', 'perm.h3': 'If you say no',
    'perm.r1a': 'Internet', 'perm.r1b': 'Planes and "How long until…?"', 'perm.r1c': 'Those two won\'t work; everything else will',
    'perm.r2a': '<strong>Approximate</strong> location (never precise)', 'perm.r2b': 'Counting the planes near you', 'perm.r2c': 'It uses Madrid',
    'perm.r3a': 'Vibration', 'perm.r3b': 'Making the phone shake when it should',
    'perm.r4a': 'Google Play purchases', 'perm.r4b': 'The Secret Monk (optional, once it exists)', 'perm.r4c': 'Nothing: the whole app is free',
    'perm.s1': 'No ads', 'perm.s2': 'No accounts', 'perm.s3': 'No tracking', 'perm.priv': 'Privacy Policy', 'perm.sup': 'Support',
    'foot.sup': 'Support', 'foot.back': 'Back to the room', 'foot.by': 'Wololol is an app by Freakonia Estudio'
  };
  var ES = {};   // el español original, para volver a él
  function each(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }
  each('[data-i18n]', function (n) { ES['t:' + n.dataset.i18n] = n.textContent; });
  each('[data-i18n-html]', function (n) { ES['h:' + n.dataset.i18nHtml] = n.innerHTML; });
  each('[data-i18n-attr]', function (n) { n.dataset.i18nAttr.split(',').forEach(function (p) { var kv = p.split(':'); ES['a:' + kv[1]] = n.getAttribute(kv[0]); }); });
  each('[data-i18n-href]', function (n) { n.dataset.hrefEs = n.getAttribute('href'); });

  function applyLang() {
    var en = LANG === 'en';
    document.documentElement.lang = LANG;
    each('[data-i18n]', function (n) { var k = n.dataset.i18n; n.textContent = en && EN[k] ? EN[k] : ES['t:' + k]; });
    each('[data-i18n-html]', function (n) { var k = n.dataset.i18nHtml; n.innerHTML = en && EN[k] ? EN[k] : ES['h:' + k]; });
    each('[data-i18n-attr]', function (n) { n.dataset.i18nAttr.split(',').forEach(function (p) { var kv = p.split(':'); n.setAttribute(kv[0], en && EN[kv[1]] ? EN[kv[1]] : ES['a:' + kv[1]]); }); });
    each('[data-i18n-href]', function (n) { n.setAttribute('href', en ? n.dataset.i18nHref : n.dataset.hrefEs); });
    document.title = t('title');
    var md = document.querySelector('meta[name="description"]'); if (md) md.setAttribute('content', t('desc'));
    var lb = $('lang'); lb.hidden = false; lb.textContent = en ? 'ES' : 'EN'; lb.lang = en ? 'es' : 'en'; lb.title = t('langT');
    $('say-who').textContent = t('monk');
    paintConv(); paintPlay(); paintSnd(); paintLamp(); showShot(shot, true); showMoral(false); paintHud();
    $('ball-say').textContent = en ? EN['oracle.wait'] : ES['t:oracle.wait'];
  }
  $('lang').addEventListener('click', function () {
    LANG = LANG === 'en' ? 'es' : 'en';
    try { localStorage.setItem('sp-lang', LANG); } catch (e) {}
    try { history.replaceState(null, '', location.pathname + (LANG === 'en' ? '?lang=en' : '') + location.hash); } catch (e) {}
    applyLang(); sfx('blip');
  });

  // ── Sonido (Web Audio sintetizado + la voz del monje). Solo si FK.sound está encendido ──
  function ctx() { return window.FK && FK.sound ? FK.sound.ctx() : null; }
  function tone(type, f0, f1, vol, dur, delay, vib) {
    var a = ctx(); if (!a) return;
    var t0 = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t0); o.frequency.linearRampToValueAtTime(f1, t0 + dur);
    if (vib) { var l = a.createOscillator(), lg = a.createGain(); l.frequency.value = vib; lg.gain.value = f0 * .06; l.connect(lg); lg.connect(o.frequency); l.start(t0); l.stop(t0 + dur); }
    g.gain.setValueAtTime(vol, t0); g.gain.setValueAtTime(vol, t0 + dur * .7); g.gain.linearRampToValueAtTime(0, t0 + dur);
    o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + dur + .02);
  }
  function noise(dur, vol, freq, delay, type) {
    var a = ctx(); if (!a) return;
    var n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    var src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t0 = a.currentTime + (delay || 0);
    src.buffer = b; f.type = type || 'lowpass'; f.frequency.value = freq; g.gain.value = vol;
    src.connect(f); f.connect(g); g.connect(a.destination); src.start(t0);
  }
  function notes(list, type, vol, step) { list.forEach(function (f, i) { if (f) tone(type, f, f, vol, step * .9, i * step); }); }
  var SFX = {
    blip: function () { tone('square', 880, 880, .03, .05); },
    baa: function () { var f = 360 + Math.random() * 120; tone('sawtooth', f, f * .85, .05, .5, 0, 28); },
    sparkle: function () { notes([1319, 1568, 2093], 'square', .025, .05); },
    trophy: function () { notes([784, 988, 1175, 1568], 'square', .04, .07); },
    no: function () { notes([220, 165], 'square', .05, .14); },
    thump: function () { tone('sine', 140, 50, .2, .18); noise(.08, .12, 900); },
    mystic: function () { notes([523, 659, 784, 988, 1175], 'sine', .05, .09); },
    thunder: function () { noise(1.4, .25, 300); tone('sine', 60, 30, .15, .8); },
    page: function () { noise(.15, .08, 2400, 0, 'bandpass'); },
    win: function () { notes([523, 659, 784, 1047, 0, 784, 1047], 'square', .05, .09); }
  };
  function sfx(n) { try { SFX[n](); } catch (e) {} }
  var voice = null, warnedSound = false;
  function sayWololo() {
    if (!(window.FK && FK.sound && FK.sound.on())) {
      if (!warnedSound) { warnedSound = true; say(t('soundOff')); }
      return;
    }
    if (!voice) { voice = new Audio('/assets/wololol/wololo.mp3'); }
    try {
      voice.pause(); voice.currentTime = 0;
      voice.preservesPitch = false; voice.mozPreservesPitch = false; voice.webkitPreservesPitch = false;
      voice.playbackRate = .8 + Math.random() * .5;
      var p = voice.play(); if (p && p.catch) p.catch(function () {});
    } catch (e) {}
  }

  // ── Bocadillo, logros, puntos ───────────────────────────────────────
  var sayEl = $('say'), sayT;
  function say(text, who) {
    $('say-who').textContent = who || t('monk'); $('say-text').textContent = text; sayEl.hidden = false;
    clearTimeout(sayT); sayT = setTimeout(function () { sayEl.hidden = true; }, 3500 + text.length * 40);
  }
  sayEl.addEventListener('click', function () { sayEl.hidden = true; });
  var toast = $('toast'), toastT;
  function achieve(k) {
    if (s.ach.indexOf(k) >= 0) return; s.ach.push(k); persist(); paintHud();
    var a = t('A')[k]; toast.innerHTML = '';
    var b = document.createElement('b'); b.textContent = t('ach') + a[0]; toast.appendChild(b); toast.appendChild(document.createTextNode(a[1]));
    toast.hidden = false; sfx('trophy'); clearTimeout(toastT); toastT = setTimeout(function () { toast.hidden = true; }, 5000);
  }
  function pt(txt, at) {
    if (reduced || !at) return;
    var r = at.getBoundingClientRect(), p = document.createElement('span'); p.className = 'pt'; p.textContent = txt;
    p.style.left = (r.left + r.width / 2 - 20) + 'px'; p.style.top = (r.top - 8) + 'px'; $('pts').appendChild(p);
    setTimeout(function () { p.remove(); }, 1000);
  }
  function paintHud() {
    var tm = team(s.team);
    $('h-team').textContent = tm ? tm.e + ' ' + tm[LANG][0].toUpperCase() : '—';
    $('h-sheep').textContent = converted() + '/12'; $('flock-n').textContent = converted() + '/12';
    $('h-wl').textContent = s.wl; $('h-ach').textContent = s.ach.length + '/' + ACH_N;
  }
  function roll(id) { var v = $(id); v.classList.remove('roll'); void v.offsetWidth; v.classList.add('roll'); }

  // ── Sonido y flexo del marcador ─────────────────────────────────────
  var sndBtn = $('snd'), lamp = $('lamp');
  function paintSnd() { var on = window.FK && FK.sound && FK.sound.on(); sndBtn.textContent = on ? t('sndOn') : t('sndOff'); sndBtn.setAttribute('aria-pressed', on ? 'true' : 'false'); sndBtn.title = t('sndT'); }
  function paintLamp() { var d = window.FK ? FK.time() === 'day' : true; lamp.textContent = d ? '☀' : '☾'; lamp.setAttribute('aria-label', d ? t('day') : t('night')); }
  if (window.FK && FK.sound) { sndBtn.hidden = false; sndBtn.addEventListener('click', function () { FK.sound.set(!FK.sound.on()); paintSnd(); setTimeout(function () { sfx('baa'); }, 60); }); }
  if (window.FK) { lamp.hidden = false; lamp.addEventListener('click', function () { FK.toggleTime(); sfx('blip'); }); FK.onTime(function () { paintLamp(); drawMeadowBg(); drawMeadow(); drawStorm(); }); }

  // ── Google Play ─────────────────────────────────────────────────────
  function paintPlay() {
    var box = $('play'); box.innerHTML = '';
    if (PLAY_URL) {
      var a = document.createElement('a'); a.href = PLAY_URL; a.target = '_blank'; a.rel = 'noopener';
      var im = document.createElement('img'); im.src = '/assets/wololol/google-play-badge-' + LANG + '.png'; im.alt = t('badge');
      a.appendChild(im); box.appendChild(a);
    } else {
      var sp = document.createElement('span'); sp.className = 'wl-play-soon'; sp.setAttribute('aria-disabled', 'true'); sp.setAttribute('role', 'link');
      sp.textContent = t('soon'); box.appendChild(sp);
    }
  }

  // ════ 1 · EL MONJE ═══════════════════════════════════════════════════
  // Medio monje (12 columnas) que se refleja: H túnica · h su sombra · S/s piel · B/b barba · E ojos y boca · G cinturón dorado
  var HALF = [
    '..........HH', '........HHHH', '.......HHHHH', '......HHHHHH', '.....HHHHhhh', '.....HHHhsSS', '....HHHhsSSS', '....HHHhSESS',
    '....HHHhSSSs', '....HHHhBSSS', '....HHHBBBBB', '...HHHHBBBBE', '...HHHHBBBBB', '...HHHHbBBBB', '..HHHHHhbBBB', '..HHHHHHhbBB',
    '..HHHHHHHhbB', '.HHHHHHHHHhb', '.HHHHHHHHHHH', '.HHhHHHHHHHH', '.HhGGGGGGGGG', '.HHHHHHHHHHH', 'HHHhHHHHHHHH', 'HHHhHHHHHHHH',
    'HHHhHHHHHHHH', 'HHhHHHHHHHHH', 'HHhHHHHHHHHH', 'HHHHHHHHHHHH', 'hhhhhhhhhhhh', '...EEE......'
  ];
  var MW = 64, MH = 56, OX = 20, OY = 20;
  var monk = $('monk'), mx = monk.getContext('2d'), monkUp = false, waveF = -1, blink = false, waveT = null;
  function monkPixels() {
    var g = [], x, y;
    for (y = 0; y < MH; y++) { g.push([]); for (x = 0; x < MW; x++) g[y].push(''); }
    function put(px, py, c) { if (px >= 0 && py >= 0 && px < MW && py < MH) g[py][px] = c; }
    HALF.forEach(function (row, ry) {
      var full = row + row.split('').reverse().join('');
      for (var rx = 0; rx < full.length; rx++) {
        var c = full[rx]; if (c === '.') continue;
        if (blink && c === 'E' && ry === 7) c = 's';
        put(OX + rx, OY + ry, c);
      }
    });
    // Brazo derecho y báculo
    var sx = OX + 27, top = monkUp ? OY - 10 : OY - 2, hand = monkUp ? OY + 6 : OY + 14;
    for (y = top + 3; y <= (monkUp ? OY + 22 : OY + 29); y++) put(sx, y, 'W');
    for (x = -1; x <= 1; x++) { put(sx + x, top, 'G'); put(sx + x, top + 1, 'G'); put(sx + x, top + 2, 'g'); }
    put(sx, top - 1, 'G');
    for (y = hand + 1; y <= hand + 3; y++) for (x = OX + 21; x <= sx - 1; x++) put(x, y, 'H');
    if (monkUp) for (y = hand + 3; y <= OY + 16; y++) { put(OX + 21, y, 'H'); put(OX + 22, y, 'h'); }
    put(sx - 1, hand, 'S'); put(sx, hand, 'S'); put(sx + 1, hand, 'S'); put(sx - 1, hand + 1, 's'); put(sx + 1, hand + 1, 's');
    // Contorno
    var out = g.map(function (r) { return r.slice(); });
    for (y = 0; y < MH; y++) for (x = 0; x < MW; x++) {
      if (g[y][x]) continue;
      if ((y > 0 && g[y - 1][x]) || (y < MH - 1 && g[y + 1][x]) || (x > 0 && g[y][x - 1]) || (x < MW - 1 && g[y][x + 1])) out[y][x] = 'O';
    }
    return { g: out, orb: [sx, top + 1] };
  }
  function circle(ctx2, cx, cy, r, col) {
    ctx2.fillStyle = col; var x = r, y = 0, err = 1 - r;
    while (x >= y) {
      [[x, y], [y, x], [-y, x], [-x, y], [-x, -y], [-y, -x], [y, -x], [x, -y]].forEach(function (p) { ctx2.fillRect(cx + p[0], cy + p[1], 1, 1); });
      y++; if (err < 0) err += 2 * y + 1; else { x--; err += 2 * (y - x) + 1; }
    }
  }
  function drawMonk() {
    var P = { H: cssv('--team'), h: cssv('--team-lo'), S: cssv('--wl-skin'), s: cssv('--wl-skin-lo'), B: cssv('--wl-beard'), b: cssv('--wl-beard-lo'),
      E: cssv('--wl-line'), G: cssv('--wl-gold'), g: cssv('--wl-gold-lo'), W: cssv('--wl-staff'), O: cssv('--wl-line') };
    var m = monkPixels(); mx.clearRect(0, 0, MW, MH);
    if (waveF >= 0) {   // ondas que salen del báculo
      for (var k = 0; k < 3; k++) { var r = waveF * 4 - k * 7; if (r > 2) circle(mx, m.orb[0], m.orb[1], r, k % 2 ? P.G : P.H); }
    }
    for (var y = 0; y < MH; y++) for (var x = 0; x < MW; x++) { var c = m.g[y][x]; if (c) { mx.fillStyle = P[c]; mx.fillRect(x, y, 1, 1); } }
    if (monkUp) { mx.fillStyle = P.B; [[-3, -2], [3, -2], [0, -4], [-3, 3], [3, 3]].forEach(function (d) { mx.fillRect(m.orb[0] + d[0], m.orb[1] + d[1], 1, 1); }); }
  }
  function monkCast() {
    monkUp = true; clearInterval(waveT);
    if (reduced) { drawMonk(); setTimeout(function () { monkUp = false; drawMonk(); }, 700); return; }
    waveF = 0; drawMonk();
    waveT = setInterval(function () {
      waveF++; if (waveF > 12) { clearInterval(waveT); waveF = -1; monkUp = false; }
      drawMonk();
    }, 100);
  }
  setInterval(function () { if (monkUp || document.hidden) return; blink = true; drawMonk(); setTimeout(function () { blink = false; drawMonk(); }, 150); }, 3400);

  // ── ¡WOLOLO! ────────────────────────────────────────────────────────
  function paintConv() {
    var tm = team(s.team), c = $('conv');
    if (!tm) { c.textContent = LANG === 'en' ? EN['hero.conv0'] : ES['t:hero.conv0']; return; }
    c.innerHTML = t('conv')(tm) + '<br><small>' + t('again') + '</small>';
  }
  $('wololo').addEventListener('click', function () {
    var btn = this; btn.classList.add('is-hit'); setTimeout(function () { btn.classList.remove('is-hit'); }, 150);
    sayWololo();
    var prev = s.team, next = pick(TEAMS.map(function (x) { return x.k; }), prev);
    s.team = next; s.wl++; if (s.teams.indexOf(next) < 0) s.teams.push(next); persist();
    body.dataset.team = next; monkCast(); paintConv(); paintHud(); roll('h-team'); roll('h-wl'); pt('+1 ✨', btn);
    if (s.sheep.some(function (k) { return k && k !== next; })) setFlockMsg(t('heretics'));
    else setFlockMsg('');
    drawMeadow(); achieve('converso');
    if (s.teams.length >= TEAMS.length) achieve('chaquetero');
  });

  // ════ 2 · EL PRADO ═══════════════════════════════════════════════════
  var SHEEP = ['...wwww.......', '.wwwwwwww.....', 'wwwwwwwwwwFF..', 'wwwwwwwwwFFFF.', 'wwwwwwwwwFeFFF', 'vwwwwwwwwFFFF.', '.vvwwwwwvv.F..', '..vvvvvvv.....'];
  var LEGS = [['..F.F...F.F...', '..F.F...F.F...'], ['.F...F.F...F..', '..F.F...F.F...']];
  var SW = 14, SH = 10;
  var mcv = $('meadow'), mctx = mcv.getContext('2d'), wrap = $('meadow-wrap'), bubbles = $('bubbles');
  var W = 240, H = 120, SC = 4, bg = document.createElement('canvas'), flock = [], sel = 0, frame = 0, meadowOn = false, meadowT = null;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function seeded(n) { var x = Math.sin(n * 99.13) * 43758.5453; return x - Math.floor(x); }
  function grassTop() { return Math.round(H * .34); }
  function resizeMeadow() {
    var cw = wrap.clientWidth || 300;
    SC = cw >= 720 ? 4 : cw >= 480 ? 3 : 2;
    W = Math.min(240, Math.floor(cw / SC)); H = Math.max(90, Math.round(W * .5));
    mcv.width = W; mcv.height = H; mcv.style.width = W * SC + 'px'; mcv.style.height = H * SC + 'px';
    bg.width = W; bg.height = H;
    if (!flock.length) for (var i = 0; i < 12; i++) flock.push({ x: 0, y: 0, vx: 0, dir: 1, wait: 0, fx: 0 });
    flock.forEach(function (sh) { sh.x = rnd(2, W - SW - 2); sh.y = rnd(grassTop() + 4, H - SH - 2); sh.dir = Math.random() < .5 ? 1 : -1; sh.vx = rnd(.3, .8); sh.wait = Math.floor(rnd(0, 30)); });
    drawMeadowBg(); drawMeadow();
  }
  function drawMeadowBg() {
    var b = bg.getContext('2d'), gt = grassTop(), x, y, i;
    b.fillStyle = cssv('--wl-sky-day'); b.fillRect(0, 0, W, H);
    if (window.FK && FK.time() === 'night') { b.fillStyle = cssv('--wl-star'); for (i = 0; i < 24; i++) b.fillRect(Math.floor(seeded(i) * W), Math.floor(seeded(i + 50) * (gt - 8)), 1, 1); }
    b.fillStyle = cssv('--wl-hill');
    for (x = 0; x < W; x++) { var hh = Math.round(6 + 5 * Math.sin(x / 17) + 3 * Math.sin(x / 7 + 1)); b.fillRect(x, gt - hh, 1, hh); }
    b.fillStyle = cssv('--wl-grass'); b.fillRect(0, gt, W, H - gt);
    b.fillStyle = cssv('--wl-grass-lo'); for (i = 0; i < W * H / 60; i++) { x = Math.floor(seeded(i + 7) * W); y = gt + 2 + Math.floor(seeded(i + 300) * (H - gt - 2)); b.fillRect(x, y, 1, 2); b.fillRect(x + 2, y + 1, 1, 1); }
    b.fillStyle = cssv('--wl-grass-hi'); for (i = 0; i < W * H / 90; i++) { x = Math.floor(seeded(i + 900) * W); y = gt + 2 + Math.floor(seeded(i + 1300) * (H - gt - 2)); b.fillRect(x, y, 1, 1); }
    b.fillStyle = cssv('--wl-flower'); for (i = 0; i < W / 14; i++) { x = Math.floor(seeded(i + 2000) * W); y = gt + 6 + Math.floor(seeded(i + 2100) * (H - gt - 8)); b.fillRect(x, y, 1, 1); }
    b.fillStyle = cssv('--wl-fence');   // la valla del corral
    b.fillRect(0, gt - 1, W, 1); b.fillRect(0, gt - 4, W, 1); for (x = 2; x < W; x += 12) b.fillRect(x, gt - 6, 2, 7);
  }
  function colorOf(k) {
    if (!k) return [cssv('--wl-wool'), cssv('--wl-wool-lo')];
    return [cssv('--wl-' + k), cssv('--wl-' + k + '-lo')];
  }
  function drawSheep(c, sh, i) {
    var rows = SHEEP.concat(LEGS[sh.moving ? (frame + i) % 2 : 0]), cols = colorOf(s.sheep[i]);
    var P = { w: cols[0], v: cols[1], F: cssv('--wl-face'), e: cssv('--wl-wool'), O: cssv('--wl-line'), G: cssv('--wl-gold') };
    var bx = Math.round(sh.x), by = Math.round(sh.y), x, y;
    function at(px, py) { if (py < 0 || py >= SH || px < 0 || px >= SW) return '.'; var ch = rows[py][sh.dir > 0 ? px : SW - 1 - px]; return ch; }
    c.fillStyle = P.O;   // contorno
    for (y = -1; y <= SH; y++) for (x = -1; x <= SW; x++) {
      if (at(x, y) !== '.') continue;
      if (at(x + 1, y) !== '.' || at(x - 1, y) !== '.' || at(x, y + 1) !== '.' || at(x, y - 1) !== '.') c.fillRect(bx + x, by + y, 1, 1);
    }
    for (y = 0; y < SH; y++) for (x = 0; x < SW; x++) { var ch = at(x, y); if (ch !== '.') { c.fillStyle = P[ch]; c.fillRect(bx + x, by + y, 1, 1); } }
    if (s.sheep[i]) {   // aureola sobre la cabeza
      var hx = bx + (sh.dir > 0 ? 9 : 0); c.fillStyle = P.G;
      c.fillRect(hx + 1, by - 4, 3, 1); c.fillRect(hx, by - 3, 1, 1); c.fillRect(hx + 4, by - 3, 1, 1);
    }
    if (sh.fx > 0) { c.fillStyle = P.G; var d = 7 - sh.fx; [[-2 - d, 2], [SW + 1 + d, 3], [5, -3 - d], [8, SH + d]].forEach(function (p) { c.fillRect(bx + p[0], by + p[1], 1, 1); }); }
    if (i === sel && mcv === document.activeElement) {   // la oveja elegida con el teclado
      c.fillStyle = P.O; c.fillRect(bx + 5, by - 9, 5, 1); c.fillRect(bx + 6, by - 8, 3, 1); c.fillRect(bx + 7, by - 7, 1, 1);
    }
  }
  function drawMeadow() {
    if (!bg.width) return;
    mctx.drawImage(bg, 0, 0);
    flock.map(function (sh, i) { return i; }).sort(function (a, b) { return flock[a].y - flock[b].y; }).forEach(function (i) { drawSheep(mctx, flock[i], i); });
  }
  function stepMeadow() {
    frame++;
    var gt = grassTop();
    flock.forEach(function (sh) {
      if (sh.fx > 0) sh.fx--;
      if (sh.wait > 0) { sh.wait--; sh.moving = false; return; }
      sh.moving = true; sh.x += sh.vx * sh.dir;
      if (Math.random() < .08) sh.y += Math.random() < .5 ? -1 : 1;
      sh.y = Math.max(gt + 4, Math.min(H - SH - 2, sh.y));
      if (sh.x < 1) { sh.x = 1; sh.dir = 1; } if (sh.x > W - SW - 1) { sh.x = W - SW - 1; sh.dir = -1; }
      if (Math.random() < .03) { sh.wait = Math.floor(rnd(10, 40)); if (Math.random() < .5) sh.dir *= -1; }
    });
    drawMeadow();
  }
  function startMeadow() { if (meadowT || reduced) return; meadowT = setInterval(function () { if (!document.hidden) stepMeadow(); }, 100); }
  function stopMeadow() { clearInterval(meadowT); meadowT = null; }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { if (es[0].isIntersecting) startMeadow(); else stopMeadow(); }).observe(mcv);
  else startMeadow();

  function converted() { return s.sheep.filter(function (k) { return k && k === s.team; }).length; }
  function setFlockMsg(m) { $('flock-msg').textContent = m; }
  function bubble(sh, text) {
    var b = document.createElement('span'); b.className = 'wl-bubble'; b.textContent = text;
    var off = (wrap.clientWidth - W * SC) / 2;
    b.style.left = (off + (sh.x + SW / 2) * SC) + 'px'; b.style.top = ((sh.y - 5) * SC) + 'px';
    bubbles.appendChild(b); setTimeout(function () { b.remove(); }, 950);
  }
  function convert(i) {
    var sh = flock[i];
    if (!s.team) { say(t('noTeam')); sfx('no'); return; }
    if (s.sheep[i] === s.team) { bubble(sh, '…'); say(pick(t('already'))); sfx('baa'); return; }
    s.sheep[i] = s.team; sh.fx = 6; sh.wait = 12; persist();
    bubble(sh, t('wololo')); sfx('baa'); sfx('sparkle'); paintHud(); roll('h-sheep');
    var n = converted();
    if (n === 12) { setFlockMsg(t('all')); achieve('pastor'); woolRain(); sfx('win'); }
    else if (s.sheep.some(function (k) { return k && k !== s.team; })) setFlockMsg(t('heretics'));
    else setFlockMsg('');
    drawMeadow();
  }
  function hit(e) {
    var r = mcv.getBoundingClientRect(), lx = (e.clientX - r.left) / r.width * W, ly = (e.clientY - r.top) / r.height * H, best = -1;
    flock.forEach(function (sh, i) { if (lx >= sh.x - 2 && lx <= sh.x + SW + 2 && ly >= sh.y - 4 && ly <= sh.y + SH + 2 && (best < 0 || sh.y > flock[best].y)) best = i; });
    return best;
  }
  mcv.addEventListener('click', function (e) { var i = hit(e); if (i >= 0) { sel = i; convert(i); } });
  mcv.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { sel = (sel + 1) % 12; e.preventDefault(); drawMeadow(); }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { sel = (sel + 11) % 12; e.preventDefault(); drawMeadow(); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); convert(sel); }
  });
  mcv.addEventListener('focus', drawMeadow); mcv.addEventListener('blur', drawMeadow);
  addEventListener('resize', function () { clearTimeout(resizeMeadow.t); resizeMeadow.t = setTimeout(resizeMeadow, 200); });

  // Lluvia de lana (12/12)
  function woolRain() {
    if (reduced) return;
    var cv = document.createElement('canvas'), k = 4, w = Math.ceil(innerWidth / k), h = Math.ceil(innerHeight / k), c = cv.getContext('2d');
    cv.className = 'wl-wool'; cv.width = w; cv.height = h; document.body.appendChild(cv);
    var cols = [cssv('--wl-wool'), cssv('--team'), cssv('--wl-wool-lo'), cssv('--wl-gold')], flakes = [];
    for (var i = 0; i < 90; i++) flakes.push({ x: Math.random() * w, y: -Math.random() * h, v: rnd(1.5, 3.5), c: cols[i % 4], s: 1 + (i % 3 === 0 ? 1 : 0) });
    var f = 0, T = setInterval(function () {
      c.clearRect(0, 0, w, h); f++;
      flakes.forEach(function (p) { p.y += p.v; p.x += (f + p.x) % 6 < 3 ? .5 : -.5; c.fillStyle = p.c; c.fillRect(Math.round(p.x), Math.round(p.y), p.s + 1, p.s); });
      if (f > 60) { clearInterval(T); cv.remove(); }
    }, 100);
  }

  // ════ 3 · LOS PERGAMINOS ═════════════════════════════════════════════
  var GO = { flock: ['rebano', 'flock'], oracle: ['oraculo', 'oracleGo'], moral: ['moral', 'moralGo'] };
  each('.wl-scroll', function (b) {
    b.addEventListener('click', function () {
      var k = b.dataset.k;
      if (k === 'forbidden') {
        var m = t('forb'); say(m[Math.min(s.forb, m.length - 1)], t('button'));
        s.forb++; persist(); sfx('no');
        b.classList.remove('is-angry'); void b.offsetWidth; b.classList.add('is-angry');
        if (s.forb >= 3) achieve('prohibido');
        return;
      }
      sfx('page');
      if (GO[k]) { say(t(GO[k][1])); $(GO[k][0]).scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); return; }
      say(pick(t('scroll')));
    });
  });

  // ════ 4 · CAPTURAS ═══════════════════════════════════════════════════
  var SHOTS = ['01_home', '02_game', '03_map', '04_rank', '05_morals', '06_insults', '07_oracle'], shot = 0, img = $('shot'), dots = $('dots');
  SHOTS.forEach(function (n, i) {
    var d = document.createElement('button'); d.type = 'button'; d.setAttribute('aria-label', String(i + 1));
    d.addEventListener('click', function () { showShot(i); }); dots.appendChild(d);
  });
  function showShot(i, quiet) {
    shot = (i + SHOTS.length) % SHOTS.length;
    img.src = '/assets/wololol/' + LANG + '/' + SHOTS[shot] + '.webp'; img.alt = t('shots')[shot];
    if (!quiet && !reduced) { img.classList.remove('is-in'); void img.offsetWidth; img.classList.add('is-in'); }
    $('shot-cap').textContent = (shot + 1) + ' / ' + SHOTS.length + ' · ' + t('shots')[shot];
    Array.prototype.forEach.call(dots.children, function (d, j) { d.setAttribute('aria-current', j === shot ? 'true' : 'false'); });
    if (!quiet) {
      sfx('blip');
      if (s.shots.indexOf(shot) < 0) { s.shots.push(shot); persist(); if (s.shots.length >= SHOTS.length) achieve('miron'); }
    }
  }
  if (s.shots.indexOf(0) < 0) { s.shots.push(0); persist(); }
  $('shot-prev').addEventListener('click', function () { showShot(shot - 1); });
  $('shot-next').addEventListener('click', function () { showShot(shot + 1); });
  var car = $('carousel'), x0 = null;
  car.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') { showShot(shot - 1); e.preventDefault(); } if (e.key === 'ArrowRight') { showShot(shot + 1); e.preventDefault(); } });
  car.addEventListener('pointerdown', function (e) { x0 = e.clientX; });
  car.addEventListener('pointerup', function (e) { if (x0 === null) return; var dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) showShot(shot + (dx < 0 ? 1 : -1)); });
  [1, 2, 3].forEach(function (k) { var p = new Image(); p.src = '/assets/wololol/' + LANG + '/' + SHOTS[k] + '.webp'; });

  // ════ 5 · EL ORÁCULO (todo aquí: la pregunta no sale del navegador) ═══
  var ball = $('ball'), lastAns = null, busy = false;
  $('oracle-form').addEventListener('submit', function (e) {
    e.preventDefault(); if (busy) return;
    var q = $('oracle-q').value.trim(), out = $('ball-say');
    if (!q) { out.textContent = t('empty'); sfx('no'); return; }
    busy = true; out.textContent = t('thinking'); ball.classList.remove('is-lit', 'is-shaking'); void ball.offsetWidth; ball.classList.add('is-shaking'); sfx('mystic');
    setTimeout(function () {
      lastAns = pick(t('oracle'), lastAns); out.textContent = '«' + lastAns + '»'; ball.classList.add('is-lit'); busy = false;
      s.orc++; persist(); if (s.orc >= 5) achieve('oraculo');
    }, reduced ? 200 : 900);
  });

  // ════ 6 · EL COJÍN MORALIZADOR (y su tormenta) ═══════════════════════
  var cushion = $('cushion'), ma = $('moral-a'), mb = $('moral-b'), storm = $('storm'), sc = storm.getContext('2d');
  var dayN = Math.floor(Date.now() / 864e5), moralI = dayN % 6, typeT = null, stormT = null, sf = 0;
  var drops = []; for (var di = 0; di < 40; di++) drops.push({ x: Math.random() * 160, y: Math.random() * 80, v: 3 + Math.random() * 3 });
  function drawStorm(bolt) {
    if (!cushion.classList.contains('is-storm')) return;
    sc.clearRect(0, 0, 160, 80);
    sc.fillStyle = cssv('--wl-storm-hi');
    for (var x = 0; x < 160; x += 2) { var h = 8 + Math.round(4 * Math.sin(x / 9 + sf / 4) + 3 * Math.sin(x / 4)); sc.fillRect(x, 0, 2, h); }
    sc.fillStyle = cssv('--wl-rain'); drops.forEach(function (d) { sc.fillRect(Math.round(d.x), Math.round(d.y), 1, 3); });
    if (bolt) {
      sc.fillStyle = cssv('--wl-bolt'); var bx = 20 + Math.floor(Math.random() * 120), by = 8;
      while (by < 70) { sc.fillRect(bx, by, 2, 4); by += 4; bx += Math.random() < .5 ? -2 : 2; }
    }
  }
  function rain() {
    clearInterval(stormT); sf = 0;
    if (reduced) { drawStorm(true); return; }
    stormT = setInterval(function () {
      if (document.hidden) return; sf++;
      drops.forEach(function (d) { d.y += d.v; d.x -= 1; if (d.y > 80) { d.y = -4; d.x = Math.random() * 170; } if (d.x < 0) d.x += 160; });
      drawStorm(sf < 3 || sf % 37 === 0 || sf % 37 === 1);
    }, 100);
  }
  function showMoral(animate) {
    var pair = t('moral')[moralI % t('moral').length];
    clearInterval(typeT); clearInterval(stormT); cushion.classList.remove('is-storm');
    mb.textContent = pair[1];
    if (!animate || reduced) {
      ma.textContent = pair[0]; ma.classList.add('is-done');
      if (animate) punch(); else { cushion.classList.add('is-storm'); drawStorm(false); }
      return;
    }
    ma.textContent = ''; ma.classList.remove('is-done'); var n = 0;
    typeT = setInterval(function () {
      n++; ma.textContent = pair[0].slice(0, n); if (n % 2) sfx('blip');
      if (n >= pair[0].length) { clearInterval(typeT); ma.classList.add('is-done'); setTimeout(punch, 700); }
    }, 55);
  }
  function punch() {
    cushion.classList.add('is-storm'); sfx('thunder'); rain();
    if (!reduced) { var m = document.querySelector('.wl-bed'); m.classList.remove('wl-shake'); void m.offsetWidth; m.classList.add('wl-shake'); }
  }
  $('moral-btn').addEventListener('click', function () {
    moralI++; showMoral(true); s.mor++; persist(); if (s.mor >= 3) achieve('positivo');
  });
  // La primera vez que el cojín se ve, la frase del día se escribe sola
  if ('IntersectionObserver' in window) {
    var mo = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { mo.disconnect(); showMoral(true); } }, { threshold: .6 });
    mo.observe(cushion);
  }

  // ── Sellos de goma ──────────────────────────────────────────────────
  each('.wl-stamp', function (a) { a.addEventListener('pointerenter', function () { a.classList.remove('is-thump'); void a.offsetWidth; a.classList.add('is-thump'); sfx('thump'); }); });

  // ── Arranque ────────────────────────────────────────────────────────
  if (team(s.team)) body.dataset.team = s.team;
  resizeMeadow(); drawMonk(); applyLang(); showMoral(false);
  if (s.sheep.some(function (k) { return k && k !== s.team; })) setFlockMsg(t('heretics'));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { drawMonk(); });
})();
