/* Inglés: lo común a todas las páginas interiores (marcador, inventario, pie). Ver js/fk2/i18n.js. */
FK_I18N({
  // Marcador
  '◄ Cuarto': '◄ Room', '◄ Volver al cuarto': '◄ Back to my room', 'Marcador': 'Scoreboard',
  '🔈 No': '🔈 Off', '🔊 Sí': '🔊 On', '🔈 Sonido: no': '🔈 Sound: off', '🔊 Sonido: sí': '🔊 Sound: on',
  'Día / noche (como el flexo del cuarto)': 'Day / night (like the desk lamp in my room)',
  'Récord': 'High score', 'Créditos': 'Credits', 'Insertar moneda': 'Insert coin',
  // Inventario
  'Inventario': 'Inventory',
  'Lo que llevas encima. Sirve para ir a cualquier rincón sin pasar por el cuarto (el cuarto te echa de menos, pero lo entiende).': 'What you\'re carrying. Use it to jump to any corner without going through my room (the room misses you, but it gets it).',
  'El cuarto': 'My room', 'Volver con Kinder': 'Back to Kinder',
  'La tele y la consola': 'The TV and the console', 'La tele culona': 'The chunky old TV',
  'La consola portátil': 'The handheld console', 'El póster del balón': 'The basketball poster',
  'Juego de Tronos': 'Game of Thrones', 'La estantería': 'The bookshelf', 'La mesa de pintar': 'The painting desk',
  'La carpeta de Magic': 'The Magic binder', 'Rol': 'RPGs', 'Los dados': 'The dice', 'El tocho de Java': 'The Java brick',
  'El PC': 'The PC', 'Los post-its': 'The post-its', 'Noticias': 'News', 'El corcho': 'The corkboard',
  'Ficha friki': 'Geek ID card', 'El póster de Godzilla': 'The Godzilla poster', 'El póster de Kawaii BI ↗': 'The Kawaii BI poster ↗', 'La minicadena': 'The hi-fi',
  // Pie
  'Volver al cuarto': 'Back to my room', 'La web de antes': 'The old website', 'Privacidad': 'Privacy',
  // Logros, avisos y botones comunes
  '¡Logro!': 'Achievement!', 'Logro desbloqueado': 'Achievement unlocked', 'Cerrar': 'Close', 'Karlete:': 'Karlete:',
  'Selecciona fase': 'Select stage', 'Al principio': 'Back to the top', 'Capítulos de esta página': 'Chapters on this page', 'Selector de fase': 'Stage select',
  'Estás aquí': 'You are here', 'hoy': 'today', 'ayer': 'yesterday', 'hoy mismo': 'earlier today', '¡nuevo!': 'new!', '¡NUEVO!': 'NEW!',
  '▶ JUGAR AQUÍ': '▶ PLAY HERE', '■ CERRAR JUEGO': '■ CLOSE GAME', 'Ver en YouTube': 'Watch on YouTube'
}, [
  [/^hace (\d+) días$/, '$1 days ago'],
  [/^🏆 Logro: (.+)$/, function (m, t) { return '🏆 Achievement: ' + FK.t(t); }],
  [/^(\d{1,2}) · (ENE|FEB|MAR|ABR|MAY|JUN|JUL|AGO|SEP|OCT|NOV|DIC) · (\d{4})$/, function (m, d, mo, y) { return d + ' · ' + ({ ENE: 'JAN', ABR: 'APR', AGO: 'AUG', DIC: 'DEC' }[mo] || mo) + ' · ' + y; }],
  [/^Vía (.+)$/, 'Via $1'],
  [/^© (\d{4}) Freakonia — Karlete · ◄ Insert coin ►$/, '© $1 Freakonia — Karlete · ◄ Insert coin ►'],
  [/^(\S+ )?IA$/, function (m, e) { return (e || '') + 'AI'; }],
  [/^(\S+ )?(ESPORTS|GAMING|GOT|NBA|GAMEDEV|MTG|WARHAMMER|MAGIC|FREAKOCHAPA)$/, '$1$2'],
  [/^(Freakonia|GameDev|Gaming|Esports|NBA|Warhammer|Magic|Java|Devlog|Social|Nostalgia TV|X|YouTube|itch\.io|Twitch|Karlete|Kinder|[\w.]+@[\w.]+|© \d{4} Freakonia — Karlete)$/, '$1']
]);
