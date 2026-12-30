# FLUJO DE NOTICIAS

> Para publicar noticias basta con este fichero (y `task.md`). La tarea programada en la nube también lo lee desde https://freakonia.com/NOTICIAS.md.

**Las noticias llegan escritas en `task.md`. No leer artículos existentes ni `js/articles-index.js` entero.**
Una noticia = **tres operaciones**: HTML + línea en el índice + sitemap. Cada tanda, además, la **operación 4** (lo que pregunta la web). Luego, registro en `commit.md`.

> ⚠️ `js/news-data.js`, `NEWS_DATA`, `// ── NOTICIA N ──`, `article.html?id=` y el `NEWS_TRACKER` de `estado.md` **ya no existen**.
> Si un prompt los menciona está desactualizado: aplicar este flujo y avisar, sin preguntar.

## Calendario (desde el 14/12/2026)
| Día | Qué recoge | Topics preferentes |
|---|---|---|
| **Martes** | El fin de semana: ligas de esports, NBA, avances de Warhammer del domingo | esports · nba · warhammer · magic |
| **Sábado** | La semana: Directs/State of Play, estudios, series, IA | gaming · gamedev · got · rol · ia |

- **5 noticias por tanda** (10 a la semana). Si no hay 5 buenas, **mínimo 3: nunca se salta el día**.
- Los topics preferentes son orientativos: manda la rotación (que ningún topic pase más de una semana sin salir).
- **IA: una por semana**, dentro de las 5 y mejor el sábado, sin quitar sitio a gaming y gamedev. Con gancho friki: modelos que se puedan trastear, robots, IA en los juegos, polémicas y meteduras de pata. Nada de bolsa, rondas de inversión ni notas de prensa. Si va de **hacer** juegos, es `gamedev`.
- Las freakochapas van aparte, fuera del calendario (como mucho una al mes).
- Una tarea programada en la nube propone candidatas esos dos días por la mañana; **Karlete elige** y se publican con este flujo. La tarea nunca publica sola.

## Comprobaciones previas
- **Duplicados y rotación:** `grep -o "id:'[^']*'" js/articles-index.js | head -30` — ids recientes; evitar repetir tema y priorizar los topics que no salieron en el último batch.
- **Imagen:** si el `img` de `task.md` no existe en `assets/img/news/`, usar el dibujo del topic: `assets/img/news/cuarto/[topic]-1.webp` o `-2.webp`, **el que no lleve la noticia anterior de ese topic** (`grep -o "cuarto/[topic]-[12]" js/articles-index.js | head -1`). Las `*_generic.*` viejas ya no se usan.
- **Accent:** si `task.md` trae uno distinto al de la tabla, manda la tabla.
- **Warhammer:** solo Warhammer Fantasy / The Old World (y su rol, WFRP). **Nada de 40K ni Age of Sigmar**, tampoco sus videojuegos: descartar la noticia y avisar.

## OPERACIÓN 1 — Crear `articles/[ID].html`
Copiar `article-template.html` y sustituir los marcadores:
- `[ID]` → id del artículo (nombre de fichero y canonical).
- `[TITLE]`, `[SUMMARY]`, `[TOPIC]`, `[ACCENT]`, `[EMOJI]`, `[BADGELABEL]`, `[PAGE]`, `[PAGELABEL]` → los mismos valores que en el índice.
- `[IMG]` → el mismo valor que el campo `img` del índice, **ruta completa**: `assets/img/news/cuarto/gaming-1.webp` (la plantilla ya antepone `../`).
- `[DD · MES · YYYY]` → `26 · MAY · 2026` (ENE FEB MAR ABR MAY JUN JUL AGO SEP OCT NOV DIC).
- `[SUMMARY_155]` → primeros 155 caracteres del summary, corte tal cual, escapando `"` y `&`.
- `[TAGS_HTML]` → cada tag como `<span class="tag">TAG</span>`.
- `[SOURCE_BTN]` → con URL: `<a href="[URL]" target="_blank" rel="noopener" class="btn">&gt;&gt; FUENTE: [SOURCE]</a>`; sin URL, quitarlo.
- Párrafos `[P1]`…`[P4]`: usar solo los que haya. Si `task.md` solo trae `summary` (lo habitual), quitar entero el `<div class="cl-body">`: la página muestra el summary como entradilla.
- `[TITLE]` va también en atributos (`alt`, `og:title`): si lleva comillas dobles, escribirlas como `&quot;`. `[TOPIC]` pone el color del recorte (`data-topic`).
- La plantilla es la 2.0 («el recorte en grande»): no añadir estilos en línea; el diseño sale de `css/article-clip.css`.

## OPERACIÓN 2 — Una línea al TOP de `js/articles-index.js`
Justo debajo de `var ARTICLES_INDEX = [`:
```js
{ id:'[ID]', topic:'[TOPIC]', category:'[TOPIC]', emoji:'[EMOJI]', badgeLabel:'[BADGELABEL]', title:'[TITLE]', summary:'[SUMMARY]', date:'[DD/MM/YYYY]', img:'assets/img/news/[FICHERO]', url:'[URL]', page:'[PAGE]', pageLabel:'[PAGELABEL]', accent:'[ACCENT]', source:'[SOURCE]', tags:['TAG1','TAG2'] },
```
Verificar: `node -e "eval(require('fs').readFileSync('js/articles-index.js','utf8')+';console.log(ARTICLES_INDEX.length)')"`

## OPERACIÓN 3 — URL en `sitemap.xml`
Justo debajo de `<!-- ARTICLES -->` (el fichero usa CRLF):
```xml
  <url>
    <loc>https://freakonia.com/articles/[ID].html</loc>
    <lastmod>[YYYY-MM-DD]</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>
```

## OPERACIÓN 4 — Lo que pregunta la web (`js/preguntas-data.js`)
Arriba del todo de `FK_PREGUNTAS`, con la `fecha` de la tanda (el formato está explicado en la cabecera del fichero):
- **1 o 2 `opinion`**: Karlete pregunta por una noticia de la tanda al entrar en el cuarto; 2-3 respuestas, cada una con su réplica troll. `tema` corto («Star Wars en Magic»): Karlete lo usa para acordarse luego.
- **3 o 4 `quiz`** con su `ok`: el test «¿Te has enterado?» del teletexto (gaming.html, pág. 300). Datos comprobados en la fuente, nada inventado.
- **Quinielas**: de vez en cuando una nueva (algo que se sepa en 1-3 semanas). En cada tanda, revisar las abiertas: si ya se sabe, poner `resultado` (índice de la opción ganadora) y el cuarto se lo cuenta a quien votó.
- Verificar: `node -e "new Function(require('fs').readFileSync('js/preguntas-data.js','utf8'))"`.

## Al terminar
Vaciar `task.md`, `node _gen_presence.js`, entrada en `commit.md` y resumen de la tanda. Commit y push, con el OK de Karlete.

## Prohibido
- Leer artículos de `articles/` como plantilla, o leer `js/articles-index.js` entero.
- Tocar `news.html`, `index.html`, `js/news-board.js` o cualquier `.css` durante un flujo de noticias.
- Usar PowerShell para escribir ficheros (rompe la codificación): Node.js o escritura directa.

## Topics

| topic | accent | page | pageLabel | badgeLabel | emoji | img por defecto (`cuarto/`) |
|---|---|---|---|---|---|---|
| got | #cc2200 | got.html | GoT | GOT | 🐉 | got-1 / got-2 |
| esports | #C89B3C | esports.html | Esports | ESPORTS | 🏆 | esports-1 / esports-2 |
| gaming | #00bfff | gaming.html | Gaming | GAMING | 🕹️ | gaming-1 / gaming-2 |
| gamedev | #00ff41 | gamedev.html | GameDev | GAMEDEV | 🎮 | gamedev-1 / gamedev-2 |
| magic | #9933ff | magic.html | MTG | MTG | ✨ | magic-1 / magic-2 |
| warhammer | #8B0000 | warhammer.html | Warhammer | WARHAMMER | ⚔️ | warhammer-1 / warhammer-2 |
| rol | #cc9900 | rol.html | Rol | ROL | 🎲 | rol-1 / rol-2 |
| nba | #FF8C00 | nba.html | NBA | NBA | 🏀 | nba-1 / nba-2 |
| ia | #33d6c8 | news.html#ia | IA | IA | 🤖 | ia-1 / ia-2 |

`ia` no tiene página ni objeto en el cuarto (decisión de Karlete, 30/12/2026): su «página» es el corcho filtrado, `news.html#ia`.

## Freakochapas (artículos de opinión de Karlete)
Mismo flujo, con estos campos en el índice:

| Campo | Valor |
|---|---|
| `badgeLabel` | `'FREAKOCHAPA'` |
| `isFreakochapa` | `true` |
| `freakcoin` | `{ score: N, verdict: '...' }` |
| `source` | `'freakonia.com'` |
| `url` | `''` (sin botón de fuente) |
