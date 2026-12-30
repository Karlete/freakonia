/* Inglés: los recortes (articles/*.html). La noticia en sí se queda en español (data-noi18n). */
FK_I18N({
  'Estás leyendo: un recorte de IA': 'You\'re reading: a clipping from AI', 'Sección: IA ▸': 'Section: AI ▸', 'Ir a IA ▸': 'Go to AI ▸',
  '◄ Al corcho': '◄ To the corkboard', 'Al cuarto': 'To my room', '◄ Volver al corcho': '◄ Back to the corkboard',
  'Es de noche: encender la luz': 'It\'s night: turn the light on', 'Es de día: apagar la luz': 'It\'s daytime: turn the light off',
  'Freakonia · El diario del cuarto': 'Freakonia · The Bedroom Gazette', 'Freakochapa · La revista del cuarto': 'Freakochapa · The Bedroom Magazine',
  'Esto no es una noticia: es lo que pienso yo. Sin filtros y con mucha nostalgia.': 'This isn\'t news: it\'s what I think. No filter and loads of nostalgia.',
  '🔍 Lupa': '🔍 Magnifier', 'Letra más pequeña': 'Smaller text', 'Letra más grande': 'Bigger text',
  'Más recortes del corcho': 'More clippings from the corkboard', 'Más del corcho': 'More from the corkboard',
  '◄ Recorte anterior': '◄ Previous clipping', 'Recorte siguiente ►': 'Next clipping ►', 'Lo último': 'Latest',
  'Lo que llevas encima. Sirve para ir a cualquier rincón sin pasar por el cuarto.': 'What you\'re carrying. Use it to jump to any corner without going through my room.',
  '¡Guau! Leído': 'Woof! Read', 'Del recorte': 'From the clipping',
  '🪙 La tabla de Freakcoins': '🪙 The Freakcoin table', 'Orden de la lista': 'List order', 'Más Freakcoins': 'Most Freakcoins',
  'Freakcoins de Karlete': 'Karlete\'s Freakcoins', 'Moverse por la lista': 'Move through the list', '▲ A la tabla': '▲ To the table',
  'Obra maestra': 'Masterpiece', 'Juegarral': 'Absolute banger', 'Muy top': 'Top notch', 'Notable alto': 'Very good', 'Cumple': 'Does the job',
  'Para nostálgicos': 'For nostalgics', 'Solo con mucho cariño': 'Only with a lot of love'
}, [
  [/^Estás leyendo: un recorte de (.+)$/, 'You\'re reading: a clipping from $1'],
  [/^Sección: (.+) ▸$/, 'Section: $1 ▸'], [/^Ir a (.+) ▸$/, 'Go to $1 ▸'],
  [/^⏱ (\d+) min de lectura( · coge un café)?$/, function (m, n, c) { return '⏱ ' + n + ' min read' + (c ? ' · grab a coffee' : ''); }],
  [/^>> FUENTE: (.+)$/, '>> SOURCE: $1'],
  [/^(\d{1,2}) (ENE|FEB|MAR|ABR|MAY|JUN|JUL|AGO|SEP|OCT|NOV|DIC) (\d{4})$/, function (m, d, mo, y) { return d + ' ' + ({ ENE: 'JAN', ABR: 'APR', AGO: 'AUG', DIC: 'DEC' }[mo] || mo) + ' ' + y; }],
  [/^© (\d{4}) Freakonia — Karlete · ◄ Insert coin ►$/, '© $1 Freakonia — Karlete · ◄ Insert coin ►'],
  [/^(.+) — Freakonia$/, '$1 — Freakonia'],
  [/^Siguiente: (.+) ▼$/, 'Next: $1 ▼'], [/^Media: (.+) \/ 10$/, 'Average: $1 / 10'], [/^🥄 Cuchara de palo: (.+)$/, '🥄 Wooden spoon: $1'],
  [/^(.+) de 10 Freakcoins: (.+)$/, function (m, a, v) { return a + ' out of 10 Freakcoins: ' + FK.t(v); }]
]);
