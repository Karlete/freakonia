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
- **Al cerrar:** `node _gen_presence.js` (el aviso «conectado / ha ido a por pizza» de la portada), entrada nueva arriba en `commit.md` (`## Sesión N — YYYY-MM-DD`), commit y push a `main`.
- Al final de cada sesión el código lo revisan ChatGPT y Grok.

---

## Design system

Conviven dos sistemas mientras dura el rediseño: la **portada (`index.html`) ya es la 2.0 «El Cuarto»**; el resto de páginas siguen con el diseño clásico hasta que se migren (F4 del plan). **No mezclarlos en la misma página.**

### Design system 2.0 «El Cuarto» (portada y páginas migradas)

#### Concepto
- **Una sola metáfora: el cuarto.** Cada sección es un objeto; cada componente es algo físico del cuarto (papel, post-it, caja, cinta, tecla de consola). Si no puedes decir qué objeto es, no es un componente de Freakonia.
- **Pixel art retro, nunca realista.** Nada de degradados suaves, desenfoques, redondeos ni imágenes de otro estilo.

#### Ficheros
| Fichero | Qué tiene |
|---|---|
| `css/fk2/tokens.css` | Fuentes, paletas día/noche, tipografía, medidas, movimiento, capas. **Única fuente de colores.** |
| `css/fk2/components.css` | Componentes `.fk-*` (ver abajo). Requiere `tokens.css`. |
| `css/room.css` · `js/room*.js` | La portada (El Cuarto). Textos en inglés en `js/room-i18n.js`. |

#### Dos paletas según la hora real
`data-time="day"` (8:00–20:00) / `data-time="night"`: en `<body>` (lo pone JS; el flexo del cuarto lo cambia a mano). **Nunca colores sueltos: solo `var(--…)`.**

| Token semántico | ☀ Día «Sábado por la mañana» | ☾ Noche «Las 3 de la madrugada» | Uso |
|---|---|---|---|
| `--bg` | `#efe4cc` papel | `#14121a` oscuridad | Fondo de página |
| `--panel` | `#fff8e6` papel claro | `#2a2430` sombra | Diálogos, tarjetas |
| `--ink` | `#2b211c` tinta | `#eadfc8` texto | Texto y bordes |
| `--ink-soft` | `#5a5550` | `#a8a090` | Texto secundario |
| `--accent` | `#c8412f` dado | `#f0a04b` flexo | **Decoración** (sombras, marcas, bordes «nuevo») |
| `--accent-ink` | `#902f22` | `#f0a04b` | Acento **para texto** |
| `--link` | `#3c5a8f` vaquero | `#6fc3c9` tele | Enlaces |
| `--note` / `--note-ink` | `#f2c14e` / `#745d25` | `#c9a13c` / `#c9a13c` | Resaltado (post-it) / dorado para texto |
| `--ok` | `#3e6b50` | `#5a8f5e` | Éxito |
| `--toast-title` | `#f2c14e` | `#80291f` | Título de logro |

Colores de la paleta base: `--c-*` (ver `tokens.css`). Solo se permiten sus derivados ×0.72 y ×0.48.
**Contraste:** todo texto ≥ 4,5:1 (AA). De día `--accent` da 3,9:1 → **nunca para texto pequeño** (usa `--accent-ink`). De noche, **prohibidos para texto**: `--c-red`, `--c-steel`, `--c-wood`, `--c-blue`.

#### Tipografía
- Títulos, UI, botones, etiquetas → `var(--font-title)` → **Silkscreen**, siempre en MAYÚSCULAS. Nítida a 16 · 24 · 32 px en titulares.
- Cuerpo y diálogos → `var(--font-body)` → **Pixelify Sans**, mínimo 16 px.
- Escala: `--fs-label` 11 · `--fs-ui` 13 · `--fs-h3` 16 · `--fs-h2` 24 · `--fs-h1` 32 · `--fs-small` 16 · `--fs-body` 20 · `--fs-lead` 22.
- Fuentes autoalojadas (licencia OFL). **Nunca** Google Fonts ni CDNs.

#### Reglas visuales
- **Sin redondeos** (`border-radius: 0`). Esquinas «escalonadas» con `.fk-steps`.
- Bordes de 2 px (`--bd`) o 4 px (`--bd-thick`). Sombras **duras**, sin desenfoque (`3px 3px 0`).
- Medidas en múltiplos de 4 px (`--sp-1` … `--sp-7`).
- Movimiento siempre **a pasos** (`--t-fast`, `--t-med`, `--t-slow`, `steps()`); animaciones a 10 fps. `prefers-reduced-motion` las apaga todas.
- Foco de teclado visible: marco discontinuo en `--accent`.
- Arte del cuarto: escala **entera** con `image-rendering: pixelated`.

#### Componentes (`css/fk2/components.css`)
| Clase | Objeto | Para qué |
|---|---|---|
| `.fk` | — | Contenedor base (fondo, tinta, tipografía) |
| `.fk-btn` (`--ghost`, `--hud`) | Tecla de consola | Botones y acciones |
| `.fk-panel` + `.fk-dialog` (`.fk-who`, `.fk-say`, `.fk-live`, `.fk-actions`) | Cuadro de diálogo RPG | Textos de MIRAR, avisos |
| `.fk-toast` | Aviso de trofeo | Logros |
| `.fk-clip` (`.fk-kicker`) | Recorte de periódico con chincheta | Noticias |
| `.fk-postit` (`--blue`) | Post-it | Avisos cortos, devlog, «nuevo» |
| `.fk-box` (`__body`, `__band`) | Caja de juego con lomo | Juegos, demos, secciones |
| `.fk-note` | Nota con celo | Citas, avisos importantes, «sobre mí» |
| `.fk-tag` (`--new`, `--fill`) | Etiqueta | Topics y tags |
| `.fk-inv` (`__ico`, `__key`) | Objeto del inventario | Menú accesible (icono recortado del cuarto) |
| `.pocket` + `.pocket-list` | El inventario al pie | En las páginas interiores: los objetos del cuarto como enlaces a cada sección (`js/fk2/inventory.js` pinta los iconos; `data-spot` = id del objeto) |
| `.fk-bang` | «!» de misión | Novedad |
| `.hud` (`.hud-btn`, `.hud-cell`) + `.pts-layer`/`.pt` + `.trophy` | Marcador arcade | Barra fija de las páginas-juego (gaming, esports): puntos, oro, sonido, flexo |
| `.fk-label` · `.fk-soft` · `.fk-steps` | — | Utilidades |

Componentes propios de una página: en su CSS, con prefijo `.fk-` y usando solo tokens. Antes de crear uno, mirar los que ya hay.

#### Textos
Primera persona, en masculino, con humor y **trolleo** (Karlete es así). Los textos de MIRAR escalan al repetir. Ningún texto genérico: errores, botones y avisos hablan el idioma del cuarto. No inventar datos personales de Karlete ni de Kinder.

### Diseño clásico (resto de páginas, hasta migrarlas a la 2.0)

#### Colores (variables en `css/main.css` — no cambiar los hex, no usar colores sueltos)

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

#### Tipografía
- Títulos, UI, botones, labels: `var(--font-primary)` → **Press Start 2P** (mínimo `0.45rem`).
- Cuerpo y párrafos: `var(--font-secondary)` → **VT323** (mínimo `16px`).
- Las fuentes se sirven desde `assets/fonts/` (woff2 locales). **Nunca** Google Fonts ni CDNs.

#### Reglas visuales
- **Sin `border-radius` en ningún sitio.** Todo cuadrado o escalonado.
- Borde estándar: `border: 4px solid var(--accent-primary)`; acento/hover: `border-color: var(--accent-secondary)`.
- Hover: glow neón con `box-shadow`.
- Sin librerías externas; no redefinir clases globales en el CSS de una página.

#### Componentes reutilizables
- `css/components.css`: `.btn` (`-pink` `-blue` `-gold` `-green` `-small` `-block`), `.card*`, `.game-card*`, `.bar-container/.bar-track/.bar-fill.(green|pink|blue|gold)`, `.stats-row/.stat-box`, navbar y dropdowns, `.scroll-to-top`, footer.
- `css/main.css`: `.section-title`, `.pixel-divider`, `.tag`, `.status-badge`, `.page-header`, `.crt-overlay`, `.reveal`.
- `css/animations.css`: keyframes, `.glitch`, `.stagger`.
- Componentes propios de una página viven en su `css/[página].css` o en su `<style>` inline: búscalos ahí antes de crear uno nuevo.

#### Esqueleto de una página (raíz)
```html
<head>  main.css + components.css + animations.css + css/[página].css · canonical · OG/Twitter (og:image absoluta) · JSON-LD </head>
<body>
  <div class="crt-overlay" aria-hidden="true"></div>
  <button id="scroll-to-top" class="scroll-to-top" aria-label="Volver al inicio" title="Volver al inicio (ESC)">▲</button>
  <nav class="navbar">…</nav>            <!-- menú de abajo -->
  page-header o hero propio
  <main> secciones .section > .container </main>
  <footer class="site-footer">…</footer> <!-- copiar de clasico.html -->
  <script src="js/main.js"></script>
  <script src="js/analytics.js" defer></script>
</body>
```

#### Menú (igual en todas las páginas)
Copiar el `<ul class="nav-menu">` de `clasico.html` (en `articles/` las rutas llevan `../`; la plantilla ya lo tiene). Estructura:

`🏠 Inicio` · `🎮 GameDev` · **🕹 Gaming ▾** (Gaming, Esports, 🎯 Quiz Retro) · **🐉 Fantasía ▾** (GoT, Warhammer, MtG, Rol) · `🏀 NBA` · **📡 Comunidad ▾** (Java, Social) · `📰 News` · `🗺 Universo` · botón `🌐 EN`

El estado activo lo pone `setActiveNav()` en `js/main.js`: no añadir `active` a mano. Desktop: hover abre el submenú; móvil: click.

---

## Mapa del sitio

| Página | Notas |
|---|---|
| `index.html` | **El Cuarto** (2.0): point & click en pixel art; cada objeto es una sección. Lee `ARTICLES_INDEX` (titulares, novedades, dado) y `presence.json`. Debajo: últimos recortes, sobre mí (`#sobre-mi`) y pie. i18n ES/EN (`js/room-i18n.js`) |
| `clasico.html` | La portada antigua (noindex), enlazada como «la web de antes» desde la papelera y el pie |
| `gamedev.html` | Hub único: Fallen Valkyrie (partida en curso + registro de hitos) + **devlog** «save points» + demos itch.io + mi historia |
| `gaming.html` | **La tele y la consola** (2.0, `css/gaming-tv.css` + `js/gaming-tv.js`): marcador arcade (puntos, récord, créditos), tele con canales (1 = minijuego *Kinder Run*, 2 = teletexto con las últimas de gaming de `ARTICLES_INDEX`, 3 = efemérides de `GAMING_HISTORY`; teclear 100/150/888…), mapa del mundo y una fase por consola con la pantalla de su época (Master System, Game Boy, SNES, PlayStation, MS-DOS) + videoclub (YouTube con fachada, nocookie). Fotos pixeladas al vuelo (`img.px`). Partida en localStorage `fk_gaming` |
| `esports.html` | **La partida** (2.0, `css/esports-rift.css` + `js/esports-rift.js`): pantalla de carga 5 contra 5, perfil del invocador, notas del parche, el Tribunal (jugable), el chat de Twitch y la Grieta: cada temporada (S1–S16) es una torre que cae al bajar, minimapa en pantallas anchas, ¡Victoria! en la última. Logros en localStorage `fk_esports` |
| `nba.html` | **La pista** (2.0, `css/nba-court.css` + `js/nba-court.js`): parqué de fondo, marcador del pabellón Karlete contra Babylon (siempre va uno por delante), cada parte es un cuarto (1º, 2º, descanso, 3º, 4º, prórroga). Tiros libres de 24 s con física (aro y tablero), mates de 2016 pixelados en directo en el videomarcador, jueces, madrugada del All-Star, máquina de trades, álbum de cromos. Récord y logros en localStorage `fk_nba` |
| `magic.html` | **La carpeta** (2.0, `css/magic-binder.css` + `js/magic-binder.js`): el archivador de cartas. Reserva de maná en el marcador (se gana girando cartas, eligiendo color y «jugando una tierra» en cada hoja), sobres de 8 cartas (nombres reales de la era clásica, arte pixel generado; el primero gratis, luego 3 de maná), el ciber de Cánovas animado, ediciones como páginas de fundas con línea del tiempo, y «tu archivador» con lo que te sale. Guardado en localStorage `fk_magic` |
| `warhammer.html` | **La mesa de pintar** (2.0, `css/warhammer-bench.css` + `js/warhammer-bench.js`): alfombrilla de corte de fondo; **pinta tu caballero** bretoniano (8 botes, 10 partes, pincel de maquillaje que se sale, lavado y luces); los 16 ejércitos en gris imprimación que se pintan; 2D6 en el marcador; el cambio de cajas de 1996; regla de medir con las ediciones; el Fin de los Tiempos quema el mapa del Viejo Mundo al bajar y The Old World lo levanta; «¡Por la Dama!» = carga con tu caballero. Solo Fantasy/The Old World. Guardado en localStorage `fk_wh` |
| `got.html` | **La estantería** (2.0, `css/got-shelf.css` + `js/got-shelf.js`): tablones de madera de fondo; lomos de los cinco libros + el hueco con polvo de *The Winds of Winter* (pulsa: aún no ha salido) y la caja de DVD de las 8 temporadas. Marcador con los días sin TWoW (en vivo desde el 12/07/2011), bajas y cuervos a GRRM (con excusas). Libros abiertos con sello de lacre, estandartes de las casas que se juran, **libro de armas** (nueve blasones en pixel art dibujados por el JS, un folio por casa con origen, serie, final, miembros y estadísticas inventadas; jurar lealtad desde el folio) y el test «¿De qué casa eres?», tres huevos de dragón, R+L=?, «la lista» de bajas que se tacha sola por temporada (Jon se destacha), nieva más cuanto más bajas hasta la T8, escalera del caos de Meñique, «Dracarys». **Mapa de Poniente** propio en pixel art (`assets/img/got/poniente.png`, 320×398, solo clases de terreno; lo pinta el JS con nuestra paleta): zoom, arrastre, 38 lugares con ficha, buscador, cuatro grandes viajes animados e índice de lugares en HTML. **Ruta del caballero** fija en el borde izquierdo (cajón «🗺 Mapa» por debajo de 1900 px): una parada por sección, de norte a sur. Temporadas en cuatro frases + casas + «📍 Dónde» (lleva al mapa) y la versión larga plegada. Guardado en localStorage `fk_got` |
| `rol.html` | **La mesa de rol** (2.0, en el cuarto son los dados, objeto 6; `css/rol-table.css` + `js/rol-table.js`): fieltro verde con la cuadrícula del mapa de batalla. Marcador = hoja de personaje (PV, Cordura, PX y nivel, tiradas). **Bandeja de dados** fija a la derecha (cajón por debajo de 1880 px): d4–d100 en pixel art que ruedan, críticos y pifias, tecla R = d20. Pantalla del máster con ojos (espiar detrás cuesta 1 PV), recorte de 1994 que se sella como bulo, JOC con sobres sin vender que entierran el logo, el cofre de la colección, los cuatro mundos con minijuego (críticos de MERP, Tormentosa Ley/Caos con las reglas de la casa, Cordura de Cthulhu, dado salvaje del D6), crea tu personaje (imprimible) y la mesa de Colins con sus diez sillas. Fotos ligeras en `assets/img/rol/` (webp). Guardado en localStorage `fk_rol` |
| `social.html` | **La minicadena** (2.0, `css/social-hifi.css` + `js/social-hifi.js`): tela de altavoz de fondo y la minicadena de tres pisos. «Darle al play», dial de FM con ruido entre emisoras, Seek y volumen hasta el 11 (el vecino golpea la pared). Cinco emisoras oficiales (X, YouTube, itch.io, Twitch en pruebas con carta de ajuste, correo) y **ocho piratas** fuera de la guía, una por rincón del cuarto, que se quedan enlazadas al encontrarlas. Doble pletina (Rec en la A = Twitch, copia a alta velocidad a la B = YouTube, cinta que se engancha y se rebobina con boli), cargador de tres CD (Samurai Kitchen, Stars Lander y el CD rayado «Grandes éxitos» con todas las secciones, que salta a la pista 3 hasta que le das un golpe), dedicatorias (en antena y por `mailto:`; no se guarda nada) y contestador. **Los 40 Frikis** (97.7): un programa de radio (Karlete habla y canta con su voz sobre un colchón chiptune; el robot hace cortinillas, cuñas inventadas, señal horaria y el contestador). **Contestador** (`#contestador`): graba hasta 1 min en el navegador y se manda a mano. Salidas traseras = enlaces a las redes (conectores que se enchufan). **El disco de oro** (`#oro`): los socios de `PIXEL_DONORS`, cada uno con su emisora. Dial lateral = capítulos (la aguja sigue al scroll). Música de emisora generada y original. Guardado en localStorage `fk_social` |
| `java.html` | **El tocho** (2.0, `css/java-bible.css` + `js/java-bible.js`): la JavaDev Bible como libraco de programación de los 90 sobre la mesa de madera. Portada con taza de café (sorbos = cafés; demasiados y tiemblas), dedicatoria y prólogo, **índice** de los temas reales (buscador, filtros ES/revisados/sin leer, nota al margen, esquina doblada en los abiertos, «abrir por cualquier página»), los diez mandamientos + confesionario, **la entrevista** (preguntas junior/senior reales, 5 por ronda), el CD-ROM (= servidor MCP, con instalador), fe de erratas (`verify.sh` animado), Génesis + «la Vulgata» (el mismo programa de Java 1.2 a Java 25) y colofón. Datos: `js/javabible-data.js` + `js/javabible-qa.js` (se carga al usarla), **generados** con `node _gen_javabible.js` desde `../JavadevBible`: regenerar cuando cambie la biblia. Guardado en localStorage `fk_java`. En el cuarto es el libro abierto de la mesa (objeto 3); los dados (objeto 6) llevan a Rol |
| `news.html` | **El corcho en grande** (2.0, `css/news-board.css` + `js/news-board.js`): lee `ARTICLES_INDEX`; caja de chinchetas = filtro por topic (`#gaming`), lupa = búsqueda, capas = paginación, «hilo rojo» une recortes con tags en común |
| `articles/[id].html` | **El recorte en grande** (2.0, `css/article-clip.css` + `js/article-clip.js`): un HTML estático por noticia, sacado de `article-template.html`. El recorte despinchado del corcho: chincheta y banda del color de la sección, foto pixelada (o el emoji si es genérica), entradilla, columnas de periódico, fuente como sello; al lado, el recorte anterior/siguiente y lo último. Freakochapa = página de revista con post-it de opinión (y su Freakcoin si el índice lo trae). Lo marca como leído en el corcho (`fk_news`). Hay también stubs «Contenido movido» (noindex, fuera del index y del sitemap). `_migrate_articles.js` pasó las 230 al 2.0 (12/2026) |
| `quiz.html` + `quiz-*.html` | **La ficha de friki** (2.0, el póster del caballero, objeto 7; `css/ficha.css` + `js/ficha.js`): ya no hay test. El caballero del póster (canvas) comenta lo que haces; **fotomatón** con tu cara en pixel art 32×32 (piel, pelo, cara, gafas, cabeza, ropa, al azar, foto con cuenta atrás); **hoja de personaje**: nick, el/la, 6 stats con 12 puntos libres → clase + apellido, hasta 3 sellos de fandom, plataforma, juego de tu vida y lema; **carnet** en canvas (1280×800, tokens `--fi-*`) que el caballero sella («APTO») y se descarga en PNG o se comparte (archivo o enlace `#f=…`, que abre la ficha de otro en modo visita). Los `quiz-*.html` son las redirecciones del test antiguo con su OG: `?resultado=…&gender=…` prepara los stats de esa clase. Guardado en localStorage `fk_ficha` |
| `universo.html` | Ya no existe: redirige al cuarto (noindex). La ventana del cuarto (objeto 12) es ahora una acción: al asomarte pasa un dragón, un ovni o una estrella fugaz |
| `privacidad.html` · `404.html` | Legal / error |
| `fallen-valkyrie.html` | Solo redirección → `gamedev.html#devlog` |

JS de la portada: `room.js` · `room-anim.js` · `room-i18n.js`. Arte: `assets/room/` (se genera en Blender; al regenerarlo, subir `ART_V` en `room.js` **y** en `js/fk2/inventory.js`).
Común a las páginas interiores 2.0: `js/fk2/page.js` (día/noche compartido, volver al cuarto, `FK.sound`: sonido apagado por defecto y compartido con el cuarto en la sesión) · `js/fk2/inventory.js`.
JS del resto: `main.js` (nav, scroll-reveal, sonido de click, embeds itch.io `toggleGameEmbed`, scroll-to-top) · `articles-index.js` · `youtube.js` · `twitter.js` · `gaming-history.js` · `pixels-data.js` / `pixels-rain.js` · `analytics.js`.
Scripts de mantenimiento en la raíz: `_gen_presence.js` (genera `presence.json`), `_gen_javabible.js` (datos de `java.html` desde el repo de JavaDev Bible), `_gen_sitemap.js`, `_gen_favicons.js`, `_seo_patch.js`, `_update_imgs2.js`.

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
- Párrafos `[P1]`…`[P4]`: usar solo los que haya. Si `task.md` solo trae `summary` (lo habitual), quitar entero el `<div class="cl-body">`: la página muestra el summary como entradilla.
- `[TITLE]` va también en atributos (`alt`, `og:title`): si lleva comillas dobles, escribirlas como `&quot;`. `[TOPIC]` pone el color del recorte (`data-topic`).
- La plantilla es la 2.0 («el recorte en grande»): no añadir estilos en línea; el diseño sale de `css/article-clip.css`.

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
- Tocar `news.html`, `index.html`, `js/news-board.js` o cualquier `.css` durante un flujo de noticias.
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
3. Actualizar `.fv-save-time` y el botón «Última sesión» (`#save-NN`). La portada lo lee sola vía `presence.json` (post-it azul del cuarto).
4. **La fecha nunca puede ser anterior a la de la última entrada.**

Datos fijos de FV: **metroidvania 2D inspirado en Ghouls 'n Ghosts** (no «2D RPG»), protagonista Kirsa, en Unity. El progreso se muestra con el registro de hitos `.quest-track` (`.done` / `.current`), no con barras de porcentaje.

### El disco de oro (antes Pixel Patron; socios de Freakonia FM en `social.html#oro`)
El socio paga 5 € por PayPal con su nick en el concepto → añadir un objeto a `PIXEL_DONORS` en `js/pixels-data.js` (arriba del todo) → push. Con eso ya sale en los créditos del disco, Los 40 Frikis (97.7) lo leen en antena y tiene **emisora propia en el dial** («Radio NICK», frecuencia fija sacada del nick). `clasico.html` sigue leyendo el mismo fichero.
- **Su canción dedicada** (la compone y la canta Karlete): grabarla, dejarla en `assets/audio/k40/socio-NICK.m4a` y añadir `dedicatoria: 'assets/audio/k40/socio-NICK.m4a'` a su objeto. Sin ese campo, su emisora pone una sintonía y avisa de que la canción está «en el estudio».
- **Mensajes del contestador** (`social.html#contestador`): los oyentes graban hasta 1 min en su navegador (nada se sube) y me lo mandan por correo o con el menú de compartir del móvil. Para emitir uno (solo con permiso; los de socios, siempre): audio recortado en `assets/audio/k40/msg-NICK-N.m4a` + objeto arriba en `FM_MENSAJES` (`js/fm-data.js`). Suena en Los 40 Frikis con filtro de teléfono. Si piden quitarlo: borrar línea y audio. Explicado en `privacidad.html#contestador`.
- Las voces de Los 40 Frikis son grabaciones de Karlete (`assets/audio/k40/*.m4a`, guion en `docs/guion-40-frikis.md`); los nicks los lee la voz local del sistema.

---

## Pendientes
- **Rediseño «El Cuarto» (Freakonia 2.0) en marcha:** antes de tocarlo, leer `docs/PLAN_REDISENO.md` (estado, reglas, fases; privado, gitignored). Portada publicada (F3); quedan las páginas interiores (F4).
- i18n ES/EN en el resto de páginas (hoy solo la portada está completa).
- Probar el layout en móviles reales.
- La rama `feat/fallen-valkyrie-landing` mueve el devlog a `fallen-valkyrie/devlog/`: adaptarla antes de mergear (el devlog se queda en `gamedev.html`). No pushearla antes de la demo.
