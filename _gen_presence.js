// Genera presence.json para la portada (El Cuarto): cuándo publiqué por última vez.
// Ejecutar al CERRAR cada sesión, antes del commit:  node _gen_presence.js
// Lee la noticia más reciente de js/articles-index.js y el último save point del devlog de gamedev.html.
// Sin APIs externas: es un fichero estático que la portada lee con fetch.
'use strict';
const fs = require('fs');
const path = require('path');
const root = __dirname;

function iso(d) { return d ? d.toISOString().slice(0, 10) : null; }

// Última noticia (la primera línea del índice es la más reciente; aun así se busca la máxima)
const src = fs.readFileSync(path.join(root, 'js/articles-index.js'), 'utf8');
let lastArticle = null;
for (const m of src.matchAll(/date:'(\d{2})\/(\d{2})\/(\d{4})'/g)) {
  const d = new Date(Date.UTC(+m[3], +m[2] - 1, +m[1]));
  if (!lastArticle || d > lastArticle) lastArticle = d;
}

// Último save point del devlog (el primero que aparece en gamedev.html es el más reciente)
const gd = fs.readFileSync(path.join(root, 'gamedev.html'), 'utf8');
const dm = gd.match(/class="save-date" datetime="(\d{4})-(\d{2})-(\d{2})"/);
const lastDevlog = dm ? new Date(Date.UTC(+dm[1], +dm[2] - 1, +dm[3])) : null;

const lastPublish = [lastArticle, lastDevlog].filter(Boolean).sort((a, b) => b - a)[0] || null;
const out = {
  lastPublish: iso(lastPublish),
  lastArticle: iso(lastArticle),
  lastDevlog: iso(lastDevlog),
  generated: iso(new Date())
};
fs.writeFileSync(path.join(root, 'presence.json'), JSON.stringify(out, null, 2) + '\n');
console.log('presence.json →', out);
