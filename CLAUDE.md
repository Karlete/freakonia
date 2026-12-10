# CLAUDE.md — Freakonia

Web personal friki con estética pixel art CRT. Dueño: **Karlete** (hombre: los textos en primera persona, en masculino).
Stack: HTML5 + CSS3 + Vanilla JS, sin frameworks ni build. Hosting: GitHub Pages (rama `main`, raíz `/`) → https://freakonia.com

Este fichero es la **única fuente de reglas y estado** del proyecto (`estado.md` se eliminó el 06/12/2026; su historial queda en git).

## Ficheros de trabajo

| Fichero | Para qué | ¿Público? |
|---|---|---|
| `CLAUDE.md` | Reglas, convenciones y flujos (este fichero) | sí |
| `commit.md` | Registro de sesiones (la más reciente arriba) | sí |
| `task.md` | Tarea/noticias de la sesión; se vacía al terminar | no (gitignored) |
| `news_source.md` | Fuentes recomendadas por topic | sí |
| `article-template.html` | Plantilla de los artículos de noticias | sí |
| `WEB_LANDING_FREAKONIA.md`, `freakonia_plan_actuacion.md`, `docs/` | Documentos privados de Fallen Valkyrie | no (gitignored) |

**Privacidad:** el repo es público. Nunca subir datos personales ni documentos/info no publicada de Fallen Valkyrie.
Nada de terceros que pongan cookies (ni Google Fonts, ni GA4): ver `privacidad.html`. La analítica opcional sin cookies está en `js/analytics.js`.

## Inicio y cierre de sesión

- **Si el prompt menciona `task.md` o noticias:** ir directo al FLUJO DE NOTICIAS (no leer nada más).
- **Si la tarea toca HTML/CSS/JS:** leer el código existente equivalente antes de escribir. No inferir, no inventar: copiar el patrón existente y aplicar los datos nuevos.
- **Al cerrar:** entrada nueva arriba en `commit.md` (`## Sesión N — YYYY-MM-DD`), commit y push a `main`.
- Al final de cada sesión el código lo revisan ChatGPT y Grok.

---

## Design system

### Colores (variables en `css/main.css` — no cambiar los hex, no usar colores sueltos)

| Variable | Valor | Uso |
|---|---|---|
| `--bg` | `#0a0a0a` | Fondo de página |
| `--bg-surface` | `#111111` | Navbar, footer, paneles |
| `--bg-card` | `#161616` | Cards y bloques |
| `--accent-primary` | `#00ff41` | Verde matrix: acento principal, títulos, bordes |
| `--accent-secondary` | `#ff00ff` | Magenta: hover, detalles, badges |
| `--accent-tertiary` | `#00bfff` | Azul eléctrico: info, secundarios |
| `--accent-warn` | `#ffcc00` | Oro: WIP, avisos, destacados |
| `--text` / `--text-dim` / `--text-bright` | `#e0e0e0` / `#888888` / `#ffffff` | Texto normal / secundario / títulos |

Glows: `--glow-green`, `--glow-pink`, `--glow-blue`, `--glow-gold` (para `box-shadow` en hover).

### Tipografía
- Títulos, UI, botones, labels: `var(--font-primary)` → **Press Start 2P** (mínimo `0.45rem`).
- Cuerpo y párrafos: `var(--font-secondary)` → **VT323** (mínimo `16px`).
- Las fuentes se sirven desde `assets/fonts/` (woff2 locales). **Nunca** Google Fonts ni CDNs.

### Reglas visuales
- **Sin `border-radius` en ningún sitio.** Todo cuadrado o escalonado.
- Borde estándar: `border: 4px solid var(--accent-primary)`; acento/hover: `border-color: var(--accent-secondary)`.
- Hover: glow neón con `box-shadow`.
- Sin librerías externas; no redefinir clases globales en el CSS de una página.

### Componentes reutilizables
- `css/components.css`: `.btn` (`-pink` `-blue` `-gold` `-green` `-small` `-block`), `.card*`, `.game-card*`, `.bar-container/.bar-track/.bar-fill.(green|pink|blue|gold)`, `.stats-row/.stat-box`, navbar y dropdowns, `.scroll-to-top`, footer.
- `css/main.css`: `.section-title`, `.pixel-divider`, `.tag`, `.status-badge`, `.page-header`, `.crt-overlay`, `.reveal`.
- `css/animations.css`: keyframes, `.glitch`, `.stagger`.
- Componentes propios de una página viven en su `css/[página].css` o en su `<style>` inline: búscalos ahí antes de crear uno nuevo.

### Esqueleto de una página (raíz)
```html
<head>  main.css + components.css + animations.css + css/[página].css · canonical · OG/Twitter (og:image absoluta) · JSON-LD </head>
<body>
  <div class="crt-overlay" aria-hidden="true"></div>
  <button id="scroll-to-top" class="scroll-to-top" aria-label="Volver al inicio" title="Volver al inicio (ESC)">▲</button>
  <nav class="navbar">…</nav>            <!-- menú de abajo -->
  page-header o hero propio
  <main> secciones .section > .container </main>
  <footer class="site-footer">…</footer> <!-- copiar de index.html -->
  <script src="js/main.js"></script>
  <script src="js/analytics.js" defer></script>
</body>
```

### Menú (igual en todas las páginas)
Copiar el `<ul class="nav-menu">` de `index.html` (en `articles/` las rutas llevan `../`; la plantilla ya lo tiene). Estructura:

`🏠 Inicio` · `🎮 GameDev` · **🕹 Gaming ▾** (Gaming, Esports, 🎯 Quiz Retro) · **🐉 Fantasía ▾** (GoT, Warhammer, MtG, Rol) · `🏀 NBA` · **📡 Comunidad ▾** (Java, Social) · `📰 News` · `🗺 Universo` · botón `🌐 EN`

El estado activo lo pone `setActiveNav()` en `js/main.js`: no añadir `active` a mano. Desktop: hover abre el submenú; móvil: click.

---

## Mapa del sitio

| Página | Notas |
|---|---|
| `index.html` | Hero + sprite, slider «¿Qué se cuece?» (lee `ARTICLES_INDEX`), banner `.fv-feature`, tarjeta `.last-devlog`, Pixel Patron, widget de efemérides, quiz CTA. i18n ES/EN completo |
| `gamedev.html` | Hub único: Fallen Valkyrie (partida en curso + registro de hitos) + **devlog** «save points» + demos itch.io + mi historia |
| `gaming.html` · `esports.html` · `got.html` · `warhammer.html` · `magic.html` · `rol.html` · `nba.html` · `java.html` · `social.html` | Secciones temáticas |
| `news.html` | Lista de noticias: lee `ARTICLES_INDEX`, filtros por topic, búsqueda y paginación |
| `articles/[id].html` | Un HTML estático por noticia. Hay también stubs «Contenido movido» (noindex, fuera del index y del sitemap) |
| `quiz.html` + `quiz-*.html` | Quiz retro (5 arquetipos, chico/chica); los `quiz-*` son redirecciones con OG propio para compartir |
| `universo.html` | Mapa canvas interactivo (`js/universo.js`) |
| `privacidad.html` · `404.html` | Legal / error |
| `fallen-valkyrie.html` | Solo redirección → `gamedev.html#devlog` |
| `article.html` | ⚠ Obsoleto, no se enlaza desde ningún sitio. Pendiente de borrar |

JS: `main.js` (nav, scroll-reveal, sonido de click, embeds itch.io `toggleGameEmbed`, scroll-to-top) · `articles-index.js` · `article-page.js` · `news.js` · `freakcoin.js` · `youtube.js` · `twitter.js` · `gaming-history.js` · `pixels-data.js` / `pixels-rain.js` · `universo.js` · `analytics.js`.
Scripts de mantenimiento en la raíz: `_gen_sitemap.js`, `_gen_favicons.js`, `_seo_patch.js`, `_update_imgs2.js`.

---

## FLUJO DE NOTICIAS

**Las noticias llegan escritas en `task.md`. No leer artículos existentes ni `js/articles-index.js` entero.**
Una noticia = **tres operaciones**: HTML + línea en el índice + sitemap. Luego, registro en `commit.md`.

> ⚠️ `js/news-data.js`, `NEWS_DATA`, `// ── NOTICIA N ──`, `article.html?id=` y el `NEWS_TRACKER` de `estado.md` **ya no existen**.
> Si un prompt los menciona está desactualizado: aplicar este flujo y avisar, sin preguntar.

### Comprobaciones previas
- **Duplicados y rotación:** `grep -o "id:'[^']*'" js/articles-index.js | head -30` — ids recientes; evitar repetir tema y priorizar los topics que no salieron en el último batch.
- **Imagen:** `ls assets/img/news/ | grep generic` — si el `img` de `task.md` no existe, usar el fallback del topic (tabla de abajo).
- **Accent:** si `task.md` trae uno distinto al de la tabla, manda la tabla.
- **Warhammer:** solo Warhammer Fantasy / The Old World (y su rol, WFRP). **Nada de 40K ni Age of Sigmar**, tampoco sus videojuegos: descartar la noticia y avisar.

### OPERACIÓN 1 — Crear `articles/[ID].html`
Copiar `article-template.html` y sustituir los marcadores:
- `[ID]` → id del artículo (nombre de fichero y canonical).
- `[TITLE]`, `[SUMMARY]`, `[TOPIC]`, `[ACCENT]`, `[EMOJI]`, `[BADGELABEL]`, `[PAGE]`, `[PAGELABEL]` → los mismos valores que en el índice.
- `[IMG]` → el mismo valor que el campo `img` del índice, **ruta completa**: `assets/img/news/gaming_generic.webp` (la plantilla ya antepone `../`).
- `[DD · MES · YYYY]` → `26 · MAY · 2026` (ENE FEB MAR ABR MAY JUN JUL AGO SEP OCT NOV DIC).
- `[SUMMARY_155]` → primeros 155 caracteres del summary, corte tal cual, escapando `"` y `&`.
- `[TAGS_HTML]` → cada tag como `<span class="tag">TAG</span>`.
- `[SOURCE_BTN]` → con URL: `<a href="[URL]" target="_blank" rel="noopener" class="btn">&gt;&gt; FUENTE: [SOURCE]</a>`; sin URL, quitarlo.
- Párrafos `[P1]`…`[P4]`: usar solo los que haya. Si `task.md` solo trae `summary` (lo habitual), quitar entero el `<div>` de párrafos: la página muestra el summary destacado.

### OPERACIÓN 2 — Una línea al TOP de `js/articles-index.js`
Justo debajo de `var ARTICLES_INDEX = [`:
```js
{ id:'[ID]', topic:'[TOPIC]', category:'[TOPIC]', emoji:'[EMOJI]', badgeLabel:'[BADGELABEL]', title:'[TITLE]', summary:'[SUMMARY]', date:'[DD/MM/YYYY]', img:'assets/img/news/[FICHERO]', url:'[URL]', page:'[PAGE]', pageLabel:'[PAGELABEL]', accent:'[ACCENT]', source:'[SOURCE]', tags:['TAG1','TAG2'] },
```
Verificar: `node -e "eval(require('fs').readFileSync('js/articles-index.js','utf8')+';console.log(ARTICLES_INDEX.length)')"`

### OPERACIÓN 3 — URL en `sitemap.xml`
Justo debajo de `<!-- ARTICLES -->` (el fichero usa CRLF):
```xml
  <url>
    <loc>https://freakonia.com/articles/[ID].html</loc>
    <lastmod>[YYYY-MM-DD]</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>
```

### Al terminar
Vaciar `task.md`, entrada en `commit.md`, commit y push.

### Prohibido
- Leer artículos de `articles/` como plantilla, o leer `js/articles-index.js` entero.
- Tocar `news.html`, `index.html`, `js/news.js` o cualquier `.css` durante un flujo de noticias.
- Usar PowerShell para escribir ficheros (rompe la codificación): Node.js o escritura directa.

### Topics

| topic | accent | page | pageLabel | badgeLabel | emoji | img fallback |
|---|---|---|---|---|---|---|
| got | #cc2200 | got.html | GoT | GOT | 🐉 | got_generic.webp |
| esports | #C89B3C | esports.html | Esports | ESPORTS | 🏆 | esports_generic.webp |
| gaming | #00bfff | gaming.html | Gaming | GAMING | 🕹️ | gaming_generic.webp |
| gamedev | #00ff41 | gamedev.html | GameDev | GAMEDEV | 🎮 | gamedev_generic.webp |
| magic | #9933ff | magic.html | MTG | MTG | ✨ | magic_generic.webp |
| warhammer | #8B0000 | warhammer.html | Warhammer | WARHAMMER | ⚔️ | warhammer_generic.jpg / the_old_world.jpg |
| rol | #cc9900 | rol.html | Rol | ROL | 🎲 | rol_generic.jpg |
| nba | #FF8C00 | nba.html | NBA | NBA | 🏀 | nba_generic.png |

### Freakochapas (artículos de opinión de Karlete)
Mismo flujo, con estos campos en el índice:

| Campo | Valor |
|---|---|
| `badgeLabel` | `'FREAKOCHAPA'` |
| `isFreakochapa` | `true` |
| `freakcoin` | `{ score: N, verdict: '...' }` |
| `source` | `'freakonia.com'` |
| `url` | `''` (sin botón de fuente) |

---

## Otros flujos

### Entrada nueva del devlog de Fallen Valkyrie (`gamedev.html`)
1. Copiar un `<article class="save" id="save-NN">` justo debajo de `<div class="savelog" id="savelog">` (la más reciente arriba).
2. Darle la clase `latest`; a la anterior quitársela y cambiar su «★ ÚLTIMO GUARDADO» por «💾 SAVE POINT».
3. Actualizar `.fv-save-time`, el botón «Última sesión» (`#save-NN`) y, en `index.html`, la tarjeta `.last-devlog` (ES y EN).
4. **La fecha nunca puede ser anterior a la de la última entrada.**

Datos fijos de FV: **metroidvania 2D inspirado en Ghouls 'n Ghosts** (no «2D RPG»), protagonista Kirsa, en Unity. El progreso se muestra con el registro de hitos `.quest-track` (`.done` / `.current`), no con barras de porcentaje.

### Pixel Patron (lluvia de donantes en la portada)
El donante paga 5 € por PayPal con su nick en el concepto → añadir un objeto a `PIXEL_DONORS` en `js/pixels-data.js` → push.

---

## Pendientes
- **Rediseño «El Cuarto» (Freakonia 2.0) en marcha:** antes de tocarlo, leer `docs/PLAN_REDISENO.md` (estado, reglas, fases; privado, gitignored). Hasta la F2 del plan, el design system de este fichero sigue vigente para la web actual.
- Borrar `article.html` (obsoleto).
- i18n ES/EN en el resto de páginas (hoy solo la portada está completa).
- Probar el layout en móviles reales.
- La rama `feat/fallen-valkyrie-landing` mueve el devlog a `fallen-valkyrie/devlog/`: adaptarla antes de mergear (el devlog se queda en `gamedev.html`). No pushearla antes de la demo.
