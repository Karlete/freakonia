/* Migra las noticias (articles/*.html) del diseño clásico al 2.0 («el recorte en grande»).
   Saca de cada HTML viejo su contenido (título, fecha, foto, entradilla, párrafos, tags, fuente y sección)
   y lo vuelca en article-template.html. Los textos no se tocan: solo se quitan los estilos en línea.
   Uso:  node _migrate_articles.js            → reescribe articles/*.html
         node _migrate_articles.js --dry      → solo dice qué haría
   Se salta los stubs «Contenido movido» (noindex) y las páginas que ya estén migradas. */
'use strict';
const fs = require('fs'), path = require('path');
const DRY = process.argv.includes('--dry');
const DIR = path.join(__dirname, 'articles');
const TPL = fs.readFileSync(path.join(__dirname, 'article-template.html'), 'utf8');
const src = fs.readFileSync(path.join(__dirname, 'js', 'articles-index.js'), 'utf8');
const ARTS = new Function(src + ';return ARTICLES_INDEX;')();
const byId = {}; ARTS.forEach((a) => { if (!byId[a.id]) byId[a.id] = a; });
const PAGE_TOPIC = { 'gaming.html': 'gaming', 'esports.html': 'esports', 'nba.html': 'nba', 'warhammer.html': 'warhammer', 'got.html': 'got', 'magic.html': 'magic', 'rol.html': 'rol', 'gamedev.html': 'gamedev' };

const m1 = (s, re) => { const m = re.exec(s); return m ? m[1] : ''; };
const strip = (h) => h.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const attr = (s) => String(s).replace(/&(?!(#\d+|#x[0-9a-f]+|\w+);)/gi, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
// Quita estilos en línea, clases viejas y handlers; deja el HTML del texto como estaba
const clean = (h) => h.replace(/\s(style|class|onerror|onclick)="[^"]*"/g, '').replace(/<img\b/g, '<img loading="lazy"').trim();

let done = 0, skipped = [];
fs.readdirSync(DIR).filter((f) => f.endsWith('.html')).forEach((f) => {
  const file = path.join(DIR, f), id = f.slice(0, -5), s = fs.readFileSync(file, 'utf8');
  if (/noindex/.test(s)) return skipped.push(f + ' (stub)');
  if (/article-clip\.css/.test(s)) return skipped.push(f + ' (ya migrado)');
  const art = (/<article[^>]*>([\s\S]*?)<\/article>/.exec(s) || [])[1];
  if (!art) return skipped.push(f + ' (sin <article>)');
  const a = byId[id] || {};

  const titleTxt = m1(s, /<title>([\s\S]*?) — Freakonia<\/title>/) || a.title || id;
  const titleHtml = m1(s, /class="page-header-title"[^>]*>([\s\S]*?)<\/h1>/).trim() || attr(titleTxt);
  const desc = m1(s, /<meta name="description" content="([^"]*)"/) || attr((a.summary || '').slice(0, 155));
  const date = strip(m1(art, /class="news-card-date"[^>]*>([\s\S]*?)<\/span>/)).replace(/^📅\s*/, '');
  const cat = strip(m1(art, /class="news-card-cat[^"]*"[^>]*>([\s\S]*?)<\/span>/));
  const catEmoji = (cat.split(' ')[0] || '').trim(), catLabel = cat.split(' ').slice(1).join(' ').trim();
  const img = m1(art, /<img[^>]*\ssrc="\.\.\/([^"]+)"/) || a.img || 'assets/img/news/gaming_generic.webp';
  // Partes del artículo: [cabecera] <img> <div entradilla> <div párrafos>? <div pie>
  const afterImg = art.slice(art.search(/<img\b/));

  // entradilla = primer div tras la foto
  const sumHtml = (m1(afterImg, /<div\b[^>]*>([\s\S]*?)<\/div>/) || attr(a.summary || '')).trim();
  const paras = []; const bodyDiv = /<div\b[^>]*>\s*(<p[\s\S]*?<\/p>)\s*<\/div>/.exec(afterImg);
  if (bodyDiv) { const reP = /<p\b[^>]*>([\s\S]*?)<\/p>/g; let mp; while ((mp = reP.exec(bodyDiv[1]))) { const t = clean(mp[1]); if (strip(t) || /<img/.test(t)) paras.push(t); } }
  const tags = []; const reT = /<span class="tag">([\s\S]*?)<\/span>/g; let mt; while ((mt = reT.exec(art))) tags.push(mt[1].trim());
  const srcA = /<a href="([^"]+)" target="_blank" rel="noopener" class="btn">([\s\S]*?)<\/a>/.exec(art);
  const goA = /<a href="\.\.\/([^"]+)" class="btn btn-pink">[\s\S]*?IR A ([^<]*)<\/a>/.exec(art);
  const page = a.page || (goA && goA[1]) || 'news.html';
  const pageLabel = a.pageLabel || (goA && goA[2].trim()) || 'Noticias';
  const topic = a.topic && PAGE_TOPIC[a.page] ? a.topic : (PAGE_TOPIC[page] || a.topic || 'misc');
  const emoji = a.emoji || catEmoji || '📰', badge = a.badgeLabel || catLabel || 'NOTICIA';

  let srcBtn = '';
  if (srcA) {
    const href = srcA[1].startsWith('http') ? srcA[1] : null;
    if (href) srcBtn = '<a href="' + href + '" target="_blank" rel="noopener" class="btn">' + srcA[2].replace(/^\s*(&gt;|>)(&gt;|>)\s*/, '&gt;&gt; ').trim() + '</a>';
  }
  let out = TPL;
  const body = paras.length ? '<div class="cl-body">\n      ' + paras.map((p) => '<p>' + p + '</p>').join('\n      ') + '\n    </div>' : '';
  out = out.replace(/<div class="cl-body">[\s\S]*?<\/div>/, () => body);
  if (!body) out = out.replace(/\n\s*\n(\s*<footer class="cl-foot">)/, '\n$1');
  const R = {
    '[ID]': id, '[SUMMARY_155]': desc, '[TOPIC]': topic, '[PAGELABEL]': pageLabel, '[PAGE]': page, '[IMG]': img,
    '[DD · MES · YYYY]': date || (a.date || ''), '[EMOJI]': emoji, '[BADGELABEL]': badge, '[SUMMARY]': sumHtml,
    '[TAGS_HTML]': tags.map((t) => '<span class="tag">' + t + '</span>').join(''), '[SOURCE_BTN]': srcBtn
  };
  // [TITLE] va dos veces como atributo (alt, og:title) y dos como texto (<title>, <h1>)
  out = out.replace('<title>[TITLE] — Freakonia</title>', () => '<title>' + attr(titleTxt) + ' — Freakonia</title>')
    .replace('<h1 class="hl">[TITLE]</h1>', () => '<h1 class="hl">' + titleHtml + '</h1>')
    .split('[TITLE]').join(attr(strip(titleTxt)));
  Object.keys(R).forEach((k) => { out = out.split(k).join(R[k]); });
  out = out.replace('[SOURCE_BTN] ', '');
  const left = out.match(/\[[A-Z_0-9·\s]{2,}\]/g);
  if (left) return skipped.push(f + ' (marcadores sin rellenar: ' + left.join(', ') + ')');
  if (!DRY) fs.writeFileSync(file, out);
  done++;
});
console.log((DRY ? '[prueba] ' : '') + done + ' noticias migradas.' + (skipped.length ? ' Saltadas:\n  ' + skipped.join('\n  ') : ''));
