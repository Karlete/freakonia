/* Freakonia — genera js/fk2/logros-data.js: el catálogo de TODOS los logros de la web para la vitrina
   (menú de pausa, tecla ESC). Lee las llamadas achieve('clave', 'Título', 'Texto') de cada JS.
   Si un título o texto se construye con variables, se queda con los trozos fijos y pone «…».
   Uso: node _gen_logros.js   (cada vez que se añada o cambie un logro en cualquier página) */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = __dirname;
// js de la página → [página, clave de localStorage, id del objeto del cuarto, nombre]
const PAGES = [
  ['room', 'index.html', 'fk_room', 0, 'El cuarto'],
  ['gaming-tv', 'gaming.html', 'fk_gaming', 1, 'La tele y la consola'],
  ['warhammer-bench', 'warhammer.html', 'fk_wh', 2, 'La mesa de pintar'],
  ['java-bible', 'java.html', 'fk_java', 3, 'El tocho de Java'],
  ['got-shelf', 'got.html', 'fk_got', 5, 'La estantería'],
  ['rol-table', 'rol.html', 'fk_rol', 6, 'La mesa de rol'],
  ['ficha', 'quiz.html', 'fk_ficha', 7, 'La ficha de friki'],
  ['nba-court', 'nba.html', 'fk_nba', 8, 'La pista'],
  ['social-hifi', 'social.html', 'fk_social', 9, 'La minicadena'],
  ['esports-rift', 'esports.html', 'fk_esports', 16, 'La partida'],
  ['magic-binder', 'magic.html', 'fk_magic', 21, 'La carpeta de Magic'],
  ['nostalgia-tv', 'nostalgia.html', 'fk_nostalgia', 23, 'La tele culona'],
  ['desvan', 'desvan.html', 'fk_desvan', 0, 'El desván'],
  ['2026', '2026.html', 'fk_2026', 10, 'El calendario de 2026']
];

// Lee los argumentos de una llamada a partir de la posición del «(»: respeta cadenas y paréntesis
function args(s, i) {
  const out = []; let depth = 0, cur = '', q = null;
  for (i++; i < s.length; i++) {
    const c = s[i];
    if (q) { cur += c; if (c === '\\') { cur += s[++i]; continue; } if (c === q) q = null; continue; }
    if (c === "'" || c === '"' || c === '`') { q = c; cur += c; continue; }
    if (c === '(' || c === '[' || c === '{') depth++;
    if (c === ')' || c === ']' || c === '}') { if (depth === 0) { out.push(cur.trim()); return out; } depth--; }
    if (c === ',' && depth === 0) { out.push(cur.trim()); cur = ''; continue; }
    cur += c;
  }
  return out;
}
// 'a' + x + 'b' → «a…b»
function lit(a) {
  if (!a) return '';
  const parts = []; const re = /'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"/g; let m, last = 0, gap = false;
  while ((m = re.exec(a))) { if (a.slice(last, m.index).replace(/[\s+]/g, '')) gap = true; if (gap && parts.length) parts.push('…'); gap = false; parts.push((m[1] != null ? m[1] : m[2]).replace(/\\(.)/g, '$1')); last = re.lastIndex; }
  if (a.slice(last).replace(/[\s+]/g, '')) parts.push('…');
  return parts.join('').replace(/…+/g, '…').trim();
}

const out = []; let total = 0;
PAGES.forEach(([js, page, key, spot, name]) => {
  const s = fs.readFileSync(path.join(ROOT, 'js', js + '.js'), 'utf8');
  const list = [], seen = {};
  const re = /achieve\(\s*'([a-z0-9_-]+)'/gi; let m;
  while ((m = re.exec(s))) {
    if (seen[m[1]]) continue;
    const a = args(s, s.indexOf('(', m.index));
    seen[m[1]] = 1; list.push([m[1], lit(a[1]), lit(a[2])]);
  }
  total += list.length;
  out.push({ page, key, spot, name, ach: list });
  console.log('  ' + name + ': ' + list.length);
});
fs.writeFileSync(path.join(ROOT, 'js/fk2/logros-data.js'),
  '/* Generado por _gen_logros.js: todos los logros de la web, por página ([clave, título, texto]). No editar a mano. */\n' +
  'var FK_LOGROS = ' + JSON.stringify(out, null, 1).replace(/\n\s*(?=[\]"\d])/g, ' ').replace(/\[ "/g, '["') + ';\n');
console.log('Vitrina: ' + total + ' logros en ' + out.length + ' sitios');
