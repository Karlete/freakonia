/* Genera los datos de «El tocho» (java.html) a partir del repo local de JavaDev Bible.
   Uso:  node _gen_javabible.js [ruta al repo]      (por defecto ../JavadevBible)
   Escribe:
   · js/javabible-data.js → JDB: capítulos, temas (título, url, descripción, ¿en español?, ¿revisado?) y cifras.
   · js/javabible-qa.js   → JDB_QA: una pregunta junior y una senior de cada tema (se carga solo al usarla).
   Si el tema tiene versión en español (javabible/es/…), se usan su título, su descripción y sus preguntas. */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(process.argv[2] || path.join(__dirname, '..', 'JavadevBible'));
const JB = path.join(ROOT, 'javabible');
if (!fs.existsSync(path.join(JB, 'data', 'search-index.json'))) { console.error('No encuentro JavaDev Bible en ' + ROOT); process.exit(1); }

const CATS = [
  ['Java Fundamentals', 'Fundamentos de Java'], ['Advanced Java Concepts', 'Java avanzado'], ['Spring Framework', 'Spring Framework'],
  ['Jakarta EE & Enterprise Java', 'Jakarta EE'], ['Databases & Persistence', 'Bases de datos y persistencia'],
  ['Security & Authentication', 'Seguridad y autenticación'], ['Build Tools & Project Management', 'Maven, Gradle y compañía'],
  ['Web Concepts & Architecture', 'La web por dentro'], ['Application Servers & Deployment', 'Servidores y despliegue'],
  ['Java Versions & Compatibility', 'Versiones de Java'], ['Tools & Ecosystem', 'Herramientas'], ['Best Practices', 'Buenas prácticas'],
  ['AI & Java', 'IA y Java'], ['Modern Spring Stack', 'El stack moderno de Spring']
];
const read = (f) => fs.readFileSync(f, 'utf8');
const idx = (f) => { const d = JSON.parse(read(f)); return Array.isArray(d) ? d : (d.pages || d.items || Object.values(d)); };
const EN = idx(path.join(JB, 'data', 'search-index.json'));
const esIdxF = path.join(JB, 'es', 'data', 'search-index.json');
const ES = fs.existsSync(esIdxF) ? idx(esIdxF) : [];
const esBy = {}; ES.forEach((p) => { esBy[p.url.replace(/^\.?\/?/, '')] = p; });

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', mdash: '—', ndash: '–', hellip: '…', rarr: '→', larr: '←', times: '×', laquo: '«', raquo: '»', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”' };
function text(html) {
  return html.replace(/<code[^>]*>([\s\S]*?)<\/code>/g, (m, c) => '`' + c.replace(/<[^>]+>/g, '') + '`')
    .replace(/<[^>]+>/g, '').replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) => e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : +e.slice(1)) : (ENT[e] != null ? ENT[e] : m))
    .replace(/\s+/g, ' ').trim();
}
// Corta en el final de una frase sin pasar de max caracteres (y sin dejar un `código` abierto)
function cut(s, max) {
  if (s.length <= max) return s;
  let best = -1; const re = /[.!?](\s|$)/g; let m;
  while ((m = re.exec(s)) && m.index < max) { const part = s.slice(0, m.index + 1); if ((part.match(/`/g) || []).length % 2 === 0) best = m.index + 1; }
  if (best > 80) return s.slice(0, best);
  let c = s.slice(0, max).replace(/\s+\S*$/, ''); if ((c.match(/`/g) || []).length % 2) c = c.replace(/`[^`]*$/, '');
  return c + '…';
}
function qa(html) {
  const sen = html.search(/info-box-title">🔥/);
  const out = { j: null, s: null }, re = /<details class="qa">\s*<summary>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g; let m;
  while ((m = re.exec(html))) {
    const lvl = sen >= 0 && m.index > sen ? 's' : 'j';
    if (!out[lvl]) out[lvl] = [text(m[1]), cut(text(m[2]), 460)];
  }
  return out;
}

const topics = [], qas = [];
let reviewed = 0, esCount = 0;
CATS.forEach(([en], ci) => {
  EN.filter((p) => p.category === en).sort((a, b) => a.title.localeCompare(b.title)).forEach((p) => {
    const url = p.url.replace(/^\.?\/?/, ''), file = path.join(JB, url), esFile = path.join(JB, 'es', url);
    const html = read(file), es = fs.existsSync(esFile), esP = esBy[url];
    const r = /class="reviewed-stamp"/.test(html); if (r) reviewed++; if (es) esCount++;
    const t = { t: es && esP ? esP.title : p.title, c: ci, u: url, d: text((es && esP ? esP.description : p.description) || '') };
    if (es) t.es = 1; if (r) t.r = 1;
    topics.push(t);
    const q = qa(es ? read(esFile) : html);
    qas.push([q.j, q.s]);
  });
});
const missing = EN.filter((p) => !CATS.some(([en]) => en === p.category));
if (missing.length) { console.error('Categorías sin traducir en CATS: ' + [...new Set(missing.map((p) => p.category))].join(', ')); process.exit(1); }

const head = '/* GENERADO por _gen_javabible.js a partir de JavaDev Bible (' + new Date().toISOString().slice(0, 10) + '). No editar a mano. */\n';
const data = { base: 'https://karlete.github.io/javadevbible/javabible/', repo: 'https://github.com/Karlete/javadevbible',
  cats: CATS.map((c) => c[1]), n: topics.length, reviewed: reviewed, es: esCount, topics: topics };
fs.writeFileSync(path.join(__dirname, 'js', 'javabible-data.js'), head + 'var JDB = ' + JSON.stringify(data) + ';\n');
fs.writeFileSync(path.join(__dirname, 'js', 'javabible-qa.js'), head + 'var JDB_QA = ' + JSON.stringify(qas) + ';\n');
const qn = qas.reduce((n, q) => n + (q[0] ? 1 : 0) + (q[1] ? 1 : 0), 0);
console.log(topics.length + ' temas en ' + CATS.length + ' capítulos · ' + reviewed + ' revisados · ' + esCount + ' en español · ' + qn + ' preguntas');
