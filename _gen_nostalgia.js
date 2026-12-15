/* Nostalgia TV — genera lo estático de nostalgia.html a partir de js/nostalgia-data.js:
   · las fichas de la revista (entre <!-- FICHAS:START --> y <!-- FICHAS:END -->), para que se lean sin JS y en buscadores;
   · js/nostalgia-gifs.js con los GIFs que haya en assets/nostalgia/gif/: [id].gif, [id]-2.gif, [id]-3.gif… (id de la serie o peli;
     varios por serie = la tele va cambiando de escena);
   · en cada ficha, data-still con el fotograma fijo de assets/nostalgia/still/[id].webp si existe (lo saca _gen_nostalgia_stills.py).
   Uso: node _gen_nostalgia.js   (cada vez que cambie la parrilla o añadas un GIF) */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = __dirname;
const src = fs.readFileSync(path.join(ROOT, 'js/nostalgia-data.js'), 'utf8');
const NT = new Function(src + ';return { C: NT_CANALES, P: NT_PROGRAMAS };')();

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ── GIFs ──
const gdir = path.join(ROOT, 'assets/nostalgia/gif');
const gifs = {};
if (fs.existsSync(gdir)) fs.readdirSync(gdir).forEach((f) => {
  const m = f.match(/^(.+)\.(gif|webp)$/i); if (!m) return;
  const isId = (x) => NT.P.some((p) => p.id === x);
  let id = m[1]; if (!isId(id)) id = id.replace(/-\d+$/, '');
  if (!isId(id)) { console.warn('  ! GIF sin programa en la parrilla:', f); return; }
  const kb = Math.round(fs.statSync(path.join(gdir, f)).size / 1024);
  if (kb > 600) console.warn('  ! ' + f + ' pesa ' + kb + ' KB (mejor por debajo de 400)');
  (gifs[id] = gifs[id] || []).push('assets/nostalgia/gif/' + f);
});
Object.keys(gifs).forEach((k) => gifs[k].sort((a, b) => (+((a.match(/-(\d+)\.\w+$/) || [])[1]) || 1) - (+((b.match(/-(\d+)\.\w+$/) || [])[1]) || 1)));
fs.writeFileSync(path.join(ROOT, 'js/nostalgia-gifs.js'),
  '/* Generado por _gen_nostalgia.js: los GIFs de assets/nostalgia/gif/ (id → lista de rutas). No editar a mano. */\n' +
  'var NT_GIFS = ' + JSON.stringify(gifs, null, 1).replace(/\n\s*/g, ' ') + ';\n');

// ── Fichas ──
let html = '\n';
for (let c = 1; c <= 4; c++) {
  const ch = NT.C[c], list = NT.P.filter((p) => p.ch === c);
  html += '  <section class="mag-ch" id="c' + c + '" aria-labelledby="t-c' + c + '">\n';
  html += '    <h3 class="mag-band" id="t-c' + c + '">' + c + ' · ' + esc(ch.name) + '</h3>\n';
  html += '    <p class="mag-ch-sub">' + esc(ch.sub) + '. ' + esc(ch.hint) + (c === 4 ? ' Se emite de 22:00 a 3:00.' : '') + '</p>\n';
  html += '    <div class="fichas">\n';
  list.forEach((p) => {
    const unit = p.unit || (p.kind === 'peli' ? 'min' : 'capítulos');
    html += '      <article class="ficha" id="f-' + p.id + '" data-id="' + p.id + '">\n';
    html += '        <canvas class="f-thumb" width="160" height="120" data-est="' + p.id + '"' +
      (fs.existsSync(path.join(ROOT, 'assets/nostalgia/still', p.id + '.webp')) ? ' data-still="assets/nostalgia/still/' + p.id + '.webp"' : '') + ' aria-hidden="true"></canvas>\n';
    html += '        <div class="f-body">\n';
    html += '          <h4 class="f-t" data-noi18n>' + esc(p.t) + '</h4>\n';
    html += '          <p class="f-meta">' + (p.kind === 'peli' ? 'Peli' : 'Serie') + ' · ' + esc(p.y) + ' · ' + esc(p.o) + ' · ' + p.n + ' ' + unit + '</p>\n';
    if (p.es) html += '          <p class="f-es"><b>En España:</b> <span data-noi18n>' + esc(p.es) + '</span></p>\n';
    html += '          <p class="f-sin" data-noi18n>' + esc(p.sin) + '</p>\n';
    if (p.nota) html += '          <p class="f-nota" data-noi18n>' + esc(p.nota) + '</p>\n';
    if (p.eps && p.eps.length) {
      html += '          <details class="f-eps"><summary>Los primeros capítulos</summary><ol data-noi18n>' + p.eps.map((e) => '<li>' + esc(e) + '</li>').join('') + '</ol>';
      if (p.epsOrig) html += '<p class="f-small">Títulos originales: no he encontrado los de España comprobados.</p>';
      html += '</details>\n';
    }
    html += p.rec
      ? '          <div class="fk-postit f-rec"><b>Karlete se acuerda:</b> ' + esc(p.rec) + '</div>\n'
      : '          <div class="fk-postit f-rec is-pending"><b>Karlete se acuerda:</b> lo estoy escribiendo. Llevo así desde 1993.</div>\n';
    html += '          <div class="f-act"><button type="button" class="fk-btn fk-btn--ghost" data-yo="' + p.id + '" aria-pressed="false">Yo la veía</button>' +
      '<button type="button" class="fk-btn fk-btn--ghost" data-when="' + p.id + '">¿Cuándo la echan?</button></div>\n';
    html += '        </div>\n      </article>\n';
  });
  html += '    </div>\n  </section>\n';
}
const pagePath = path.join(ROOT, 'nostalgia.html');
let page = fs.readFileSync(pagePath, 'utf8');
const a = page.indexOf('<!-- FICHAS:START -->'), b = page.indexOf('<!-- FICHAS:END -->');
if (a < 0 || b < 0) throw new Error('Faltan los marcadores FICHAS en nostalgia.html');
page = page.slice(0, a + '<!-- FICHAS:START -->'.length) + html + page.slice(b);
fs.writeFileSync(pagePath, page);
console.log('Nostalgia TV: ' + NT.P.length + ' fichas · ' + Object.values(gifs).reduce((n, l) => n + l.length, 0) + ' GIFs de ' + Object.keys(gifs).length + ' series');
