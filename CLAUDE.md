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
| `REDISENO.md` | El rediseño 2.0 «El Cuarto»: qué cambió y, página a página, qué se puede hacer y cómo funciona | sí |
| `WEB_LANDING_FREAKONIA.md`, `freakonia_plan_actuacion.md`, `docs/` | Documentos privados de Fallen Valkyrie | no (gitignored) |

**Privacidad:** el repo es público. Nunca subir datos personales ni documentos/info no publicada de Fallen Valkyrie.
Nada de terceros que pongan cookies (ni Google Fonts, ni GA4): ver `privacidad.html`. La analítica opcional sin cookies está en `js/analytics.js`.

## Inicio y cierre de sesión

- **Si el prompt menciona `task.md` o noticias:** ir directo al FLUJO DE NOTICIAS (no leer nada más).
- **Si la tarea toca HTML/CSS/JS:** leer el código existente equivalente antes de escribir. No inferir, no inventar: copiar el patrón existente y aplicar los datos nuevos.
- **Al cerrar:** `node _gen_presence.js` (el aviso «conectado / ha ido a por pizza» de la portada), entrada nueva arriba en `commit.md` (`## Sesión N — YYYY-MM-DD`), commit y push a `main`.
- Todo el proyecto se hace con Claude Code y Claude Desktop.

---

## Design system 2.0 «El Cuarto»

**Toda la web es 2.0.** La única excepción es `clasico.html` («la web de antes», noindex): se queda tal cual como el objeto de la papelera del cuarto (ver «La papelera» al final de esta sección). **Nada nuevo se hace con el diseño clásico.**

### Concepto
- **Una sola metáfora: el cuarto.** La portada es el cuarto de Karlete en pixel art (point & click); **cada sección es un objeto del cuarto** y su página es ese objeto «en grande»: la tele (Gaming), la estantería (GoT), la mesa de pintar (Warhammer)… Cada componente es algo físico (papel, post-it, caja, cinta, tecla de consola). Si no puedes decir qué objeto es, no es un componente de Freakonia.
- **Cada página es un juego pequeño**, no un folleto: tiene su marcador, cosas que tocar, logros y textos que trollean. Antes de diseñar una página nueva, mira dos o tres de las que ya hay (tabla de objetos y «Mapa del sitio»).
- **Pixel art retro, nunca realista.** Nada de degradados suaves, desenfoques, redondeos ni imágenes de otro estilo: las fotos se pixelan al vuelo (canvas + tramado Bayer, como en Gaming, el corcho o los recortes).

### Ficheros
| Fichero | Qué tiene |
|---|---|
| `css/fk2/tokens.css` | Fuentes, paletas día/noche, tipografía, medidas, movimiento, capas **y un bloque de tokens por página** (`--jb-*` Java, `--fi-*` ficha, `--wh-*` Warhammer…). **Única fuente de colores.** |
| `css/fk2/components.css` | Componentes `.fk-*`, HUD, inventario, pie, recortes (ver abajo). Requiere `tokens.css`. |
| `js/fk2/page.js` | Común a las páginas interiores: día/noche (`FK.time()`, `FK.onTime()`, `FK.toggleTime()`), sonido (`FK.sound`), «volver al cuarto» (`data-back` + `data-spot` del body). |
| `js/fk2/inventory.js` | Pinta los iconos del inventario recortados del arte del cuarto (`data-base="../"` desde `articles/`). |
| `js/fk2/i18n.js` + `js/i18n/en/` | El inglés de las páginas interiores (lo carga `page.js`): botón EN/ES en el marcador (`sp-lang`, el mismo que el cuarto) y un diccionario por página (`common.js`, `logros.js` y `[página].js`; los recortes usan `article.js`) con el texto español exacto → inglés, más patrones para lo que lleva números. Traduce también lo que el JS escribe después. Las noticias y lo que lleve `data-noi18n` se quedan en español. **Al cambiar un texto de una página, cambiar también su línea en el diccionario** (si no, sale en español); para ver qué falta: `?i18n=missing` con la web en inglés → lista en la consola. Al añadir logros, traducirlos en `logros.js`. |
| `js/fk2/extras.js` | Los secretos comunes (lo carga `page.js`; el cuarto, con su `<script>`): **ESC = pausa** con la **vitrina de logros** de toda la web (`js/fk2/logros-data.js`, generado por `node _gen_logros.js`), el **manual de instrucciones** al imprimir (no en los recortes ni con `<body data-print="own">`, como Rol) y un mensaje en la consola (`kinder()`). Si otro script usa el ESC (cerrar un diálogo), hace `e.preventDefault()` y no hay pausa. |
| `js/fk2/hiscore.js` | **La tabla de récords de las recreativas** (lo carga `page.js`): al acabar un minijuego con puntuación de top 10, tres iniciales (▲▼ o teclear, ENTER graba) y el TOP 10 con la fila nueva parpadeando. Cada juego trae su tabla «de fábrica» (`GAMES`: Kinder, Karlete, Babylon…). Uso: `FK.hiscore.enter('id', puntos, alCerrar)` y botones con `data-hiscore="id"`. Solo en el navegador (`fk_hiscores`, nombrada en `privacidad.html`). Juegos: `kinder-run` (Gaming), `tiros-libres` (NBA) y `desvan` (la viga del desván); para uno nuevo, añadirlo a `GAMES`. |
| `css/[página].css` + `js/[página].js` | Lo propio de cada página (nombre = el objeto: `gaming-tv`, `got-shelf`, `java-bible`, `ficha`…). |
| `css/room.css` · `js/room*.js` | La portada (El Cuarto). Textos en inglés en `js/room-i18n.js`. |

### Objetos del cuarto (`SPOTS` en `js/room.js`; el id es el gris de la máscara / 8)
| id | Objeto | Lleva a / hace |
|---|---|---|
| 1 | la tele y la consola | `gaming.html` |
| 2 | la mesa de pintar | `warhammer.html` |
| 3 | el tocho de Java | `java.html` |
| 4 | el flexo | día / noche |
| 5 | la estantería | `got.html` |
| 6 | los dados | tira un d20 → `rol.html` |
| 7 | el póster de Godzilla (antes, un caballero) | `quiz.html` (la ficha de friki) |
| 8 | el póster del balón | `nba.html` |
| 9 | la minicadena | `social.html` |
| 10 | el calendario | efemérides del día |
| 11 | los post-its | `gamedev.html#devlog` |
| 12 | la ventana | asomarse: dragón, ovni o estrella fugaz |
| 13 | la papelera | `clasico.html` (la web de antes) |
| 14 | Kinder | acariciarlo |
| 15 | la silla | `#sobre-mi` |
| 16 | la consola portátil | `esports.html` |
| 17 | las plantas (tres en la ventana, una en la estantería) | regar |
| 18 | el acuario | dar de comer |
| 19 | Karlete | hablar (qué hay de nuevo) |
| 20 | el PC | `gamedev.html` |
| 21 | la carpeta de Magic | `magic.html` |
| 22 | el corcho | `news.html` |
| 23 | la tele culona (con antena y vídeo, contra la pared izquierda, junto a la mesa) | `nostalgia.html` |

Un objeto que cambia de destino se cambia en **todos** los sitios: `SPOTS` (+ su texto en inglés en `room-i18n.js`), el `data-spot` del `<body>` de la página, el inventario (`.pocket-list`) de **todas** las páginas y, si sale, el CD rayado de `social.html`.

### Dos paletas según la hora real
`data-time="day"` (8:00–20:00) / `data-time="night"`: en `<body>` (lo pone JS; el flexo lo cambia a mano y se recuerda en la sesión). **Nunca colores sueltos: solo `var(--…)`**, también en los canvas (leer los tokens con `getComputedStyle` y repintar en `FK.onTime`).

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
| `--on-note` | `#2b211c` | `#14121a` | Texto sobre `--note` |
| `--ok` | `#3e6b50` | `#5a8f5e` | Éxito |
| `--clip-paper` / `--clip-ink` / `--clip-soft` | `#fff8e6` / `#2b211c` / `#5a5550` | `#d8ccb2` / igual / igual | Papel (recortes, hojas, páginas) y su texto |
| `--screen` + `--ttx-*` | pantalla oscura con colores de teletexto | igual | HUD, pantallas, teletexto |
| `--t-gaming` … `--t-gamedev` (+ `-on`) | un color por sección | igual | Banda y chincheta de cada topic (corcho, recortes, sellos) |
| `--toast-title` | `#f2c14e` | `#80291f` | Título de logro |

Colores de la paleta base: `--c-*` (ver `tokens.css`). Solo se permiten sus derivados ×0.72 y ×0.48.
**Contraste:** todo texto ≥ 4,5:1 (AA). De día `--accent` da 3,9:1 → **nunca para texto pequeño** (usa `--accent-ink`). De noche, **prohibidos para texto**: `--c-red`, `--c-steel`, `--c-wood`, `--c-blue`.

**Tokens de una página nueva:** en un bloque propio de `tokens.css` con prefijo corto (`--xx-*`), con un comentario que diga **sobre qué fondos va el texto y con qué contraste** (copiar el formato de los bloques que ya hay). Comprobar el contraste de cada par texto/fondo (día y noche) antes de usarlo; si no llega a 4,5:1, se cambia el color, no la regla. Los objetos físicos (un carnet, un libro, una pantalla) pueden ser iguales de día y de noche (`:root`).

### Tipografía
- Títulos, UI, botones, etiquetas → `var(--font-title)` → **Silkscreen**, siempre en MAYÚSCULAS. Nítida a 8 · 16 · 24 · 32 px.
- Cuerpo y diálogos → `var(--font-body)` → **Pixelify Sans**, mínimo 16 px. Textos largos (noticias): una sola columna de ~34em, 20 px e interlineado 1,7.
- Escala: `--fs-label` 11 · `--fs-ui` 13 · `--fs-h3` 16 · `--fs-h2` 24 · `--fs-h1` 32 · `--fs-small` 16 · `--fs-body` 20 · `--fs-lead` 22.
- Fuentes autoalojadas en `assets/fonts/fk2/` (licencia OFL, con sus `OFL-*.txt`). **Nunca** Google Fonts ni CDNs. En los canvas: `'Silkscreen'` / `'Pixelify'`, y repintar cuando `document.fonts.load` termine.

### Reglas visuales
- **Sin redondeos** (`border-radius: 0`). Esquinas «escalonadas» con `.fk-steps`; formas redondas con `clip-path` poligonal (monedas, chinchetas).
- Bordes de 2 px (`--bd`) o 4 px (`--bd-thick`). Sombras **duras**, sin desenfoque (`3px 3px 0`). Al pulsar, el botón se hunde (`translate` + sin sombra).
- Medidas en múltiplos de 4 px (`--sp-1` … `--sp-7`).
- Movimiento siempre **a pasos** (`--t-fast`, `--t-med`, `--t-slow`, `steps()`); animaciones de canvas a 10 fps. `prefers-reduced-motion` las apaga todas (CSS y JS).
- Foco de teclado visible: marco discontinuo en `--accent`.
- Pixel art (cuarto, canvas, fotos pixeladas): escala **entera** con `image-rendering: pixelated`. En el móvil vale entera en píxeles **físicos** (`k / devicePixelRatio`: 5/3 en un iPhone), como el cuarto en vertical (`js/room-fit.js`).
- **Móvil:** nada fijo que ocupe más de un tercio de la pantalla. Los diálogos largos van por páginas (el del cuarto: `.dialog.sheet`, «Sigue ▼»); el marcador (`.hud`) se esconde al bajar (`page.js`). Probar en 390×634 (iPhone con barras de Safari), no solo en un Android grande.
- **Rendimiento (PageSpeed):** nada de fotos pesadas (`python _opt_imgs.py`); lo que el JS rellena o redimensiona tiene que tener su hueco reservado desde el CSS (alto mínimo, `aspect-ratio`, tamaño por defecto en móvil), si no la página salta al cargar (CLS); zonas táctiles de 24 px como mínimo.
- Responsive: probado a 1440, 1000 y 375 px. Los carriles y bandejas fijos de los lados pasan a cajón en pantallas estrechas.

### Componentes (`css/fk2/components.css`)
| Clase | Objeto | Para qué |
|---|---|---|
| `.fk` | — | Contenedor base (fondo, tinta, tipografía) |
| `.fk-btn` (`--ghost`, `--hud`) | Tecla de consola | Botones y acciones |
| `.fk-panel` + `.fk-dialog` (`.fk-who`, `.fk-say`, `.fk-live`, `.fk-actions`) | Cuadro de diálogo RPG | Textos de MIRAR, lo que dice Karlete (`.say`: bocadillo fijo abajo) |
| `.fk-toast` + `.trophy` | Aviso de trofeo | Logros |
| `.fk-hs` (lo crea `hiscore.js`) | Pantalla de récords de recreativa | Iniciales y TOP 10 de los minijuegos |
| `.clip` (`.thumb`, `.kick`, `.band`, `.hl`) · `.cork` | Recorte con chincheta · corcho | Noticias (corcho, «más del corcho», portada) |
| `.tape` | Cinta de carrocero | Títulos de bloque |
| `.fk-postit` (`--blue`) | Post-it | Avisos cortos, devlog, «nuevo» |
| `.fk-box` (`__body`, `__band`) | Caja de juego con lomo | Juegos, demos, secciones |
| `.fk-note` | Nota con celo | Citas, avisos importantes, «sobre mí» |
| `.fk-tag` (`--new`, `--fill`) | Etiqueta | Topics y tags |
| `.fk-inv` (`__ico`, `__key`) + `.pocket`/`.pocket-list` | El inventario al pie | En todas las páginas interiores: los objetos del cuarto como enlaces (`data-spot` = id del objeto) |
| `.fk-bang` | «!» de misión | Novedad |
| `.fk-jump` (lo crea `page.js`) | El selector de fase | En todas las páginas interiores, abajo a la derecha: «☰ 3/7 · NOMBRE» abre los capítulos (las `<section data-chapter="Nombre" id="…">`; si no hay, los enlaces del carril propio `<nav data-rail>`) y «▲» vuelve arriba. Si el carril propio se ve, no lo repite (`data-rail="always"`: nunca). `<body data-jump="off">` lo quita |
| `.hud` (`.hud-logo`, `.hud-btn`, `.hud-cell` > `.lbl` + `.val`) + `.pts-layer`/`.pt` | Marcador arcade | Barra fija de arriba de cada página: lo que se cuenta en ella (puntos, maná, PV, cafés…), sonido y flexo |
| `.site-foot` (`.foot-in`) | El pie | Igual en todas las páginas |
| `.fk-label` · `.fk-soft` · `.fk-steps` | — | Utilidades |

Componentes propios de una página: en su CSS, usando solo tokens. Antes de crear uno, mirar los que ya hay (aquí y en las otras páginas).

### Esqueleto de una página interior
```html
<head>  favicons · description · <title> · preload de los dos woff2 (fk2) · css/fk2/tokens.css + css/fk2/components.css + css/[página].css
        · canonical · OG/Twitter (og:image absoluta) · JSON-LD </head>
<body data-time="day" data-spot="[id del objeto]" class="boot">
  <header class="hud">  ◄ Cuarto (data-back) · logo · .hud-cell con lo que cuente la página · 🔈 sonido (#snd) · ☀ flexo (#lamp) </header>
  <main> las secciones de la página (con su riel/carril de capítulos si es larga) </main>
  <nav class="pocket"> el inventario: copiar la lista de cualquier página 2.0 </nav>
  <footer class="site-foot"> copiar de cualquier página 2.0 </footer>
  .fk-toast.trophy (#toast) · .say (#say) · .pts-layer (#pts)
  <script src="js/fk2/page.js"></script>  datos  <script src="js/[página].js"></script>
  <script src="js/fk2/inventory.js"></script>  <script src="js/analytics.js" defer></script>
</body>
```
El JS de la página: IIFE en `'use strict'`, sin librerías. Los logros, con `achieve('clave', 'Título', 'Texto')` guardados en `save.ach` de su `fk_[página]`; **al añadir o cambiar logros, `node _gen_logros.js`** (y si es una página nueva, añadirla a `PAGES` en ese script) para que salgan en la vitrina. Lee los colores de los tokens; el sonido es Web Audio sintetizado y **solo suena si `FK.sound` está encendido** (apagado por defecto, compartido con el cuarto); la partida se guarda en `localStorage` con una clave `fk_[página]` (y si es una clave nueva, se nombra en `privacidad.html`). Logros con `.fk-toast`, mensajes con `.say`. Al acabar: `new Function(fichero)` para la sintaxis, la página en el navegador **de día y de noche**, sin errores en consola.

### Icono y tarjetas para compartir
- **Favicon**: un post-it del cuarto (`--note`) con chincheta (`--accent`) y la F en tinta, en pixel art 32×32 (y uno propio a 16×16). Lo dibuja `_gen_social.py`: SVG, PNG 16/32/180/192/512 (el de 512 vale de *maskable*) y `favicon.ico`. Manifiesto con `theme_color` = `--ink` y fondo = `--bg`.
- **Al compartir** (`og:image` 1200×630): la portada enseña el cuarto entero; cada página, su objeto del cuarto en grande y perfilado como al pasar el ratón, con título, sección, una línea y un post-it troll. Las noticias usan su foto. `clasico.html` conserva su banner viejo.

### Checklist de una página nueva
1. Es un objeto del cuarto (o va dentro de uno) y tiene su `data-spot`.
2. Tiene marcador (HUD), cosas que tocar y logros; nada de «página folleto».
3. Solo tokens (también en canvas); contraste AA comprobado de día y de noche.
4. Silkscreen en mayúsculas para la UI, Pixelify ≥ 16 px para leer.
5. Sin redondeos, sombras duras, animaciones a pasos y `prefers-reduced-motion`.
6. Inventario y pie copiados; «◄ Cuarto» con `data-back`.
7. Nada de terceros con cookies; vídeos de YouTube con fachada (`youtube-nocookie`); nada se sube a ningún sitio.
8. Tarjeta para compartir propia: añadirla a `PAGES` en `_gen_social.py` (objeto del cuarto perfilado + título + frase troll), `python _gen_social.py` y `og:image`/`twitter:image` → `https://freakonia.com/assets/img/og/[página].png`.
9. Cada sección con `id` y `data-chapter="Nombre corto"` (el selector de fase); si la página tiene carril propio, `data-rail` en su `<nav>`.
10. Fila nueva en «Mapa del sitio» de este fichero + URL en `sitemap.xml`.

### Textos
Primera persona, en masculino, con humor y **trolleo** (Karlete es así). Los textos de MIRAR escalan al repetir. Ningún texto genérico: errores, botones y avisos hablan el idioma del cuarto. No inventar datos personales de Karlete ni de Kinder.

### La papelera: `clasico.html` (diseño antiguo)
La web de antes (fondo negro, verde matrix, Press Start 2P + VT323, `css/main.css` + `css/components.css` + `css/animations.css` + `js/main.js`). Se conserva **tal cual** como recuerdo: sale al pulsar la papelera del cuarto y en el pie. No se le añaden secciones ni se copia nada de ella a las páginas 2.0; esos CSS/JS (y sus imágenes en `assets/img/`) solo los usa ella, así que **no se borran**.

---

## Mapa del sitio

| Página | Notas |
|---|---|
| `index.html` | **El Cuarto** (2.0): point & click en pixel art; cada objeto es una sección. Lee `ARTICLES_INDEX` (titulares y novedades en los objetos), `GAMING_HISTORY` (el calendario) y `presence.json` (Karlete conectado o «ha ido a por pizza»). Objetos con acción: flexo, calendario, ventana, papelera, Kinder, plantas, acuario, Karlete y los dados (d20). **La web viva**: al entrar, Karlete pregunta por lo último del corcho o una quiniela (`js/preguntas-data.js`, respuestas en `fk_room`), se acuerda de lo que contestaste, de lo que te queda por leer y de cuántos días has venido; avisa los martes y sábados («día de corcho»); temporadas (`window.FK_SEASON`: nieve en Navidad, Halloween, confeti el 25 de mayo; `?temporada=` para probar) y frases de fechas señaladas. Debajo: últimos recortes, sobre mí (`#sobre-mi`) y pie. i18n ES/EN (`js/room-i18n.js`) |
| `clasico.html` | La portada antigua (noindex), enlazada como «la web de antes» desde la papelera y el pie |
| `gamedev.html` | **Freakonia OS** (2.0, el PC del cuarto, objeto 20; `css/gamedev.css` + `js/gamedev-os.js`): el PC por dentro. Arranque de BIOS (una vez por sesión) y escritorio con ventanas: `FALLEN_VALKYRIE.EXE` (partida en curso + registro de hitos), `C:\FREAKONIA\DEVLOG` (el devlog «save points»; los post-its del cuarto, objeto 11, llevan a `#devlog`), `C:\JUEGOS` (demos de itch.io) y `MI_HISTORIA.TXT`. Sin JS se lee igual (ventanas una debajo de otra) |
| `gaming.html` | **La tele y la consola** (2.0, `css/gaming-tv.css` + `js/gaming-tv.js`): marcador arcade (puntos, récord, créditos), tele con canales (1 = minijuego *Kinder Run*, 2 = teletexto con las últimas de gaming de `ARTICLES_INDEX`, 3 = efemérides de `GAMING_HISTORY`; teclear 100/150/300/888…; la **pág. 300 «¿Te has enterado?»** es el test de la última tanda, de `js/preguntas-data.js`, y cada acierto da 1 crédito), mapa del mundo y una fase por consola con la pantalla de su época (Master System, Game Boy, SNES, PlayStation, MS-DOS) + videoclub (YouTube con fachada, nocookie). Fotos pixeladas al vuelo (`img.px`). Partida en localStorage `fk_gaming` |
| `esports.html` | **La partida** (2.0, `css/esports-rift.css` + `js/esports-rift.js`): pantalla de carga 5 contra 5, perfil del invocador, notas del parche, el Tribunal (jugable), el chat de Twitch y la Grieta: cada temporada (S1–S16) es una torre que cae al bajar, minimapa en pantallas anchas, ¡Victoria! en la última. Logros en localStorage `fk_esports` |
| `nba.html` | **La pista** (2.0, `css/nba-court.css` + `js/nba-court.js`): parqué de fondo, marcador del pabellón Karlete contra Babylon (siempre va uno por delante), cada parte es un cuarto (1º, 2º, descanso, 3º, 4º, prórroga). Tiros libres de 24 s con física (aro y tablero), mates de 2016 pixelados en directo en el videomarcador, jueces, madrugada del All-Star, máquina de trades, álbum de cromos. Récord y logros en localStorage `fk_nba` |
| `magic.html` | **La carpeta** (2.0, `css/magic-binder.css` + `js/magic-binder.js`): el archivador de cartas. Reserva de maná en el marcador (se gana girando cartas, eligiendo color y «jugando una tierra» en cada hoja), sobres de 8 cartas (nombres reales de la era clásica, arte pixel generado; el primero gratis, luego 3 de maná), el ciber de Cánovas animado, ediciones como páginas de fundas con línea del tiempo, y «tu archivador» con lo que te sale. Guardado en localStorage `fk_magic` |
| `warhammer.html` | **La mesa de pintar** (2.0, `css/warhammer-bench.css` + `js/warhammer-bench.js`): alfombrilla de corte de fondo; **pinta tu caballero** bretoniano (8 botes, 10 partes, pincel de maquillaje que se sale, lavado y luces); los 16 ejércitos en gris imprimación que se pintan; 2D6 en el marcador; el cambio de cajas de 1996; regla de medir con las ediciones; el Fin de los Tiempos quema el mapa del Viejo Mundo al bajar y The Old World lo levanta; «¡Por la Dama!» = carga con tu caballero. Solo Fantasy/The Old World. Guardado en localStorage `fk_wh` |
| `got.html` | **La estantería** (2.0, `css/got-shelf.css` + `js/got-shelf.js`): tablones de madera de fondo; lomos de los cinco libros + el hueco con polvo de *The Winds of Winter* (pulsa: aún no ha salido) y la caja de DVD de las 8 temporadas. Marcador con los días sin TWoW (en vivo desde el 12/07/2011), bajas y cuervos a GRRM (con excusas). Libros abiertos con sello de lacre, estandartes de las casas que se juran, **libro de armas** (nueve blasones en pixel art dibujados por el JS, un folio por casa con origen, serie, final, miembros y estadísticas inventadas; jurar lealtad desde el folio) y el test «¿De qué casa eres?», tres huevos de dragón, R+L=?, «la lista» de bajas que se tacha sola por temporada (Jon se destacha), nieva más cuanto más bajas hasta la T8, escalera del caos de Meñique, «Dracarys». **Mapa de Poniente** propio en pixel art (`assets/img/got/poniente.png`, 320×398, solo clases de terreno; lo pinta el JS con nuestra paleta): zoom, arrastre, 38 lugares con ficha, buscador, cuatro grandes viajes animados e índice de lugares en HTML. **Ruta del caballero** fija en el borde izquierdo (cajón «🗺 Mapa» por debajo de 1900 px): una parada por sección, de norte a sur. Temporadas en cuatro frases + casas + «📍 Dónde» (lleva al mapa) y la versión larga plegada. Guardado en localStorage `fk_got` |
| `rol.html` | **La mesa de rol** (2.0, en el cuarto son los dados, objeto 6; `css/rol-table.css` + `js/rol-table.js`): fieltro verde con la cuadrícula del mapa de batalla. Marcador = hoja de personaje (PV, Cordura, PX y nivel, tiradas). **Bandeja de dados** fija a la derecha (cajón por debajo de 1880 px): d4–d100 en pixel art que ruedan, críticos y pifias, tecla R = d20. Pantalla del máster con ojos (espiar detrás cuesta 1 PV), recorte de 1994 que se sella como bulo, JOC con sobres sin vender que entierran el logo, el cofre de la colección, los cuatro mundos con minijuego (críticos de MERP, Tormentosa Ley/Caos con las reglas de la casa, Cordura de Cthulhu, dado salvaje del D6), crea tu personaje (imprimible) y la mesa de Colins con sus diez sillas. Fotos ligeras en `assets/img/rol/` (webp). Guardado en localStorage `fk_rol` |
| `social.html` | **La minicadena** (2.0, `css/social-hifi.css` + `js/social-hifi.js`): tela de altavoz de fondo y la minicadena de tres pisos. «Darle al play», dial de FM con ruido entre emisoras, Seek y volumen hasta el 11 (el vecino golpea la pared). Cinco emisoras oficiales (X, YouTube, itch.io, Twitch en pruebas con carta de ajuste, correo) y **ocho piratas** fuera de la guía, una por rincón del cuarto, que se quedan enlazadas al encontrarlas. Doble pletina (Rec en la A = Twitch, copia a alta velocidad a la B = YouTube, cinta que se engancha y se rebobina con boli), cargador de tres CD (Samurai Kitchen, Stars Lander y el CD rayado «Grandes éxitos» con todas las secciones, que salta a la pista 3 hasta que le das un golpe), dedicatorias (en antena y por `mailto:`; no se guarda nada) y contestador. **Los 40 Frikis** (97.7): un programa de radio (Karlete habla y canta con su voz sobre un colchón chiptune; el robot hace cortinillas, cuñas inventadas, señal horaria y el contestador). **Contestador** (`#contestador`): graba hasta 1 min en el navegador y se manda a mano. Salidas traseras = enlaces a las redes (conectores que se enchufan). **El disco de oro** (`#oro`): los socios de `PIXEL_DONORS`, cada uno con su emisora. Dial lateral = capítulos (la aguja sigue al scroll). Música de emisora generada y original. Guardado en localStorage `fk_social` |
| `nostalgia.html` | **Nostalgia TV, la tele culona** (2.0, objeto 23; `css/nostalgia-tv.css` + `js/nostalgia-tv.js`): la tele de madera del salón con antena de cuernos (se arrastra; la señal depende de ella; «👊 Golpe» o tecla G = un minuto de señal perfecta). **Se emite en directo según la hora real** (`js/nostalgia-data.js`, la lista es de Karlete): 1 La merienda · 2 Ya no soy un crío (bloques de 30 min) · 3 Cine de sábado tarde · 4 Dos rombos (pelis de 2 h; el 4 solo de 22:00 a 3:00, antes hay que «convencer a tu madre»). De 3:00 a 7:00 carta de ajuste; anuncios inventados al final de cada bloque; en diciembre, Pesadilla antes de Navidad de 18 a 20 en el 3. Los Simpson solo hasta la T11 (Carlos Revilla). En pantalla (160×120, paleta `--nt-p0…15` con tramado Bayer): los GIFs de la serie si están en `assets/nostalgia/gif/` (`[id].gif`, `[id]-2.gif`…: cambia de escena cada 20 s; la tele culona del cuarto pone en miniatura lo que echan en el 1; los fotogramas los decodifica `js/nostalgia-gif.js` con `ImageDecoder`, porque un `<img>` invisible no se anima) o su **estampa pixel** (objeto icónico, dibujado por el JS). Vídeo VHS (Rec, se come cintas, rebobinar) y **mi videoteca** (canal AV). Revista **Telefriki**: parrilla de hoy + las fichas (años, cadena española si consta, sinopsis, primeros capítulos reales, el recuerdo de Karlete en un post-it, «yo la veía», «¿cuándo la echan?»). La miniatura de cada ficha es un fotograma real de sus GIFs (`assets/nostalgia/still/[id].webp`, lo saca `python _gen_nostalgia_stills.py`; si elige mal uno, se fija en su `PICK`) o, sin GIF, la estampa. Las fichas y `js/nostalgia-gifs.js` los **genera `node _gen_nostalgia.js`**: al añadir GIFs, primero los fotogramas y luego esto. Guardado en localStorage `fk_nostalgia` |
| `java.html` | **El tocho** (2.0, `css/java-bible.css` + `js/java-bible.js`): la JavaDev Bible como libraco de programación de los 90 sobre la mesa de madera. Portada con taza de café (sorbos = cafés; demasiados y tiemblas), dedicatoria y prólogo, **índice** de los temas reales (buscador, filtros ES/revisados/sin leer, nota al margen, esquina doblada en los abiertos, «abrir por cualquier página»), los diez mandamientos + confesionario, **la entrevista** (preguntas junior/senior reales, 5 por ronda), el CD-ROM (= servidor MCP, con instalador), fe de erratas (`verify.sh` animado), Génesis + «la Vulgata» (el mismo programa de Java 1.2 a Java 25) y colofón. Datos: `js/javabible-data.js` + `js/javabible-qa.js` (se carga al usarla), **generados** con `node _gen_javabible.js` desde `../JavadevBible`: regenerar cuando cambie la biblia. Guardado en localStorage `fk_java`. En el cuarto es el libro abierto de la mesa (objeto 3); los dados (objeto 6) llevan a Rol |
| `news.html` | **El corcho en grande** (2.0, `css/news-board.css` + `js/news-board.js`): lee `ARTICLES_INDEX`; caja de chinchetas = filtro por topic (`#gaming`), lupa = búsqueda, capas = paginación, «hilo rojo» une recortes con tags en común |
| `articles/[id].html` | **El recorte en grande** (2.0, `css/article-clip.css` + `js/article-clip.js`): un HTML estático por noticia, sacado de `article-template.html`. El recorte despinchado del corcho: chincheta y banda del color de la sección, foto pixelada (o el emoji si es genérica), entradilla, columnas de periódico, fuente como sello; al lado, el recorte anterior/siguiente y lo último. Freakochapa = página de revista con post-it de opinión (y su Freakcoin si el índice lo trae). Lo marca como leído en el corcho (`fk_news`). Hay también stubs «Contenido movido» (noindex, fuera del index y del sitemap). `_migrate_articles.js` pasó las 230 al 2.0 (12/2026) |
| `quiz.html` + `quiz-*.html` | **La ficha de friki** (2.0, el póster de Godzilla, objeto 7; `css/ficha.css` + `js/ficha.js`): ya no hay test. Godzilla, el del póster (canvas: abre la mandíbula al hablar y le brillan las aletas), comenta lo que haces; **fotomatón** con tu cara en pixel art 32×32 (piel, pelo, cara, gafas, cabeza, ropa, al azar, foto con cuenta atrás); **hoja de personaje**: nick, el/la, 6 stats con 12 puntos libres → clase + apellido, hasta 3 sellos de fandom, plataforma, juego de tu vida y lema; **carnet** en canvas (1280×800, tokens `--fi-*`) que Godzilla sella («APTO») y se descarga en PNG o se comparte (archivo o enlace `#f=…`, que abre la ficha de otro en modo visita). Los `quiz-*.html` son las redirecciones del test antiguo con su OG: `?resultado=…&gender=…` prepara los stats de esa clase. Guardado en localStorage `fk_ficha` |
| `wololol/` (+ `privacidad/`, `privacy/`, `soporte/`) | **Wololol**, la app de Android de Freakonia Estudio (`com.freakonia.wololol`; `css/wololol.css` + `js/wololol.js`, tokens `--wl-*`, assets en `assets/wololol/`). No es un objeto del cuarto: es **el móvil de Karlete olvidado encima de la cama**; de momento **solo se llega por la URL** (decisión de Karlete, 15/12/2026: nada en el cuarto ni en otras páginas, salvo el enlace a su política en `privacidad.html`); `data-spot="19"` (el «◄ Cuarto» vuelve con zoom desde Karlete). Landing: el monje en canvas y ¡WOLOLO! (voz de Karlete `wololo.mp3`, solo con `FK.sound`) que cambia de equipo y tiñe toda la página (`body[data-team]`), prado con 12 ovejas que convertir, 15 pergaminos (el 🚫 no se deja), capturas en un móvil (sin pixelar: excepción aprobada), oráculo (nada sale del navegador), cojín moralizador con tormenta, tabla de permisos y sellos. ES/EN con el botón del marcador (`?lang=en`, `sp-lang`). Partida en localStorage `fk_wololol`. **Reglas del encargo:** ninguna referencia a videojuegos de terceros (ni en `alt`, metadatos ni comentarios), nada de donaciones, ni APK, ni valoraciones inventadas; sin inventario de secciones. El botón de Google Play sale desactivado hasta poner `PLAY_URL` en `js/wololol.js` (y guardar la insignia oficial en `assets/wololol/`). **Las políticas de privacidad son HTML estático que se lee sin JS (las revisa Google Play): el texto no se toca sin que lo pase Karlete.** Rutas absolutas (`/css/…`) |
| `desvan.html` | **El desván** (secreto, noindex, fuera del sitemap y de los menús; `css/desvan.css` + `js/desvan.js`, tokens `--dv-*`): la habitación encima del cuarto. Se sube por una trampilla del cuarto (`js/room-desvan.js`) con un candado; la llave está repartida por la web, una letra en cada sitio. **Aquí no se escribe ni la llave ni dónde está cada pista** (este fichero es público): la lista completa está en la cabecera de `js/room-desvan.js`. **Si se mueve una pista, cambiar también esa cabecera y las pistas del candado.** Arriba: bombilla (sin luz no se ve nada), seis cajas de mudanza que llevan cada una a su página (solo cosas que ya están publicadas en la web) y la viga del salón de la fama (`FK.hiscore` `desvan`: cuanto antes, más puntos; solo firma quien trae la llave). Guardado en localStorage `fk_desvan` (también el candado) |
| `universo.html` | Ya no existe: redirige al cuarto (noindex). La ventana del cuarto (objeto 12) es ahora una acción: al asomarte pasa un dragón, un ovni o una estrella fugaz |
| `privacidad.html` · `404.html` | Legal / error |
| `fallen-valkyrie.html` | Solo redirección → `gamedev.html#devlog` |
| `article.html` | Solo redirección (noindex): los enlaces antiguos `article.html?id=X` → `articles/X.html` (sin id, al corcho). **No borrar**: hay enlaces viejos compartidos por ahí |

JS de la portada: `room.js` · `room-anim.js` · `room-i18n.js` · `room-zoom.js` (un secreto que se activa con un código de los de antes, también en el móvil; qué hace, en la cabecera del fichero; usa la tele de `Anim.tv`) · `room-desvan.js` (la entrada al desván; usa `window.Room`). Arte: `assets/room/` (se genera en Blender con `docs/lab/cuarto_prueba.blend` → `build_all()`). **Si cambia el cuarto, se cambia todo lo que depende de él:** subir `ART_V` en `room.js`, en `js/fk2/inventory.js` **y** en el `src` de `.room-day` de `index.html` (`?v=N`); comprobar las coordenadas de `docs/lab/anim.json` contra las constantes de `js/room-anim.js` (tele, PC, tele culona, altavoces…) y los `PARENT` de las regiones animadas; repasar los textos de MIRAR del objeto que cambie (ES y EN); `python _gen_social.py` (todas las tarjetas recortan el cuarto; además crea `room_day_x1.webp` y `room_night_x1.webp`, que es lo que carga la web); y la tabla de objetos de este fichero.
Común a las páginas interiores 2.0: `js/fk2/page.js` (día/noche compartido, volver al cuarto, `FK.sound`: sonido apagado por defecto y compartido con el cuarto en la sesión; carga `js/fk2/extras.js`) · `js/fk2/inventory.js`. El código fuente de `index.html` empieza con una carta para quien haga Ctrl+U.
JS del resto: `main.js` (nav, scroll-reveal, sonido de click, embeds itch.io `toggleGameEmbed`, scroll-to-top) · `articles-index.js` · `youtube.js` · `gaming-history.js` · `pixels-data.js` / `pixels-rain.js` · `analytics.js`.
Scripts de mantenimiento en la raíz: `_gen_presence.js` (genera `presence.json`), `_gen_javabible.js` (datos de `java.html` desde el repo de JavaDev Bible), `_gen_sitemap.js`, `_gen_nostalgia.js` (fichas de la revista de `nostalgia.html` y lista de GIFs), `_gen_nostalgia_stills.py` (el fotograma de cada ficha), `_gen_logros.js` (catálogo de la vitrina de logros), `_opt_imgs.py` (copias WebP de 640 px en `assets/img/web/` de las fotos de más de 150 KB que usan las páginas 2.0, y cambia sus rutas; ejecutarlo al añadir fotos grandes), `_gen_news_art.py` (las imágenes por defecto de las noticias: una escena pixel art por topic, dos variantes, en `assets/img/news/cuarto/`; la web las enseña sin tramado), `_gen_social.py` (favicon «post-it con chincheta» y tarjetas para compartir de `assets/img/og/`; si cambia el icono, subir el `?v=N` de los enlaces de iconos en todas las páginas), `_seo_patch.js`, `_update_imgs2.js`.

---

## FLUJO DE NOTICIAS

**Las noticias llegan escritas en `task.md`. No leer artículos existentes ni `js/articles-index.js` entero.**
Una noticia = **tres operaciones**: HTML + línea en el índice + sitemap. Cada tanda, además, la **operación 4** (lo que pregunta la web). Luego, registro en `commit.md`.

> ⚠️ `js/news-data.js`, `NEWS_DATA`, `// ── NOTICIA N ──`, `article.html?id=` y el `NEWS_TRACKER` de `estado.md` **ya no existen**.
> Si un prompt los menciona está desactualizado: aplicar este flujo y avisar, sin preguntar.

### Calendario (desde el 14/12/2026)
| Día | Qué recoge | Topics preferentes |
|---|---|---|
| **Martes** | El fin de semana: ligas de esports, NBA, avances de Warhammer del domingo | esports · nba · warhammer · magic |
| **Sábado** | La semana: Directs/State of Play, estudios, series | gaming · gamedev · got · rol |

- **5 noticias por tanda** (10 a la semana). Si no hay 5 buenas, **mínimo 3: nunca se salta el día**.
- Los topics preferentes son orientativos: manda la rotación (que ningún topic pase más de una semana sin salir).
- Las freakochapas van aparte, fuera del calendario (como mucho una al mes).
- Una tarea programada en la nube propone candidatas esos dos días por la mañana; **Karlete elige** y se publican con este flujo. La tarea nunca publica sola.

### Comprobaciones previas
- **Duplicados y rotación:** `grep -o "id:'[^']*'" js/articles-index.js | head -30` — ids recientes; evitar repetir tema y priorizar los topics que no salieron en el último batch.
- **Imagen:** si el `img` de `task.md` no existe en `assets/img/news/`, usar el dibujo del topic: `assets/img/news/cuarto/[topic]-1.webp` o `-2.webp`, **el que no lleve la noticia anterior de ese topic** (`grep -o "cuarto/[topic]-[12]" js/articles-index.js | head -1`). Las `*_generic.*` viejas ya no se usan.
- **Accent:** si `task.md` trae uno distinto al de la tabla, manda la tabla.
- **Warhammer:** solo Warhammer Fantasy / The Old World (y su rol, WFRP). **Nada de 40K ni Age of Sigmar**, tampoco sus videojuegos: descartar la noticia y avisar.

### OPERACIÓN 1 — Crear `articles/[ID].html`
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

### OPERACIÓN 4 — Lo que pregunta la web (`js/preguntas-data.js`)
Arriba del todo de `FK_PREGUNTAS`, con la `fecha` de la tanda (el formato está explicado en la cabecera del fichero):
- **1 o 2 `opinion`**: Karlete pregunta por una noticia de la tanda al entrar en el cuarto; 2-3 respuestas, cada una con su réplica troll. `tema` corto («Star Wars en Magic»): Karlete lo usa para acordarse luego.
- **3 o 4 `quiz`** con su `ok`: el test «¿Te has enterado?» del teletexto (gaming.html, pág. 300). Datos comprobados en la fuente, nada inventado.
- **Quinielas**: de vez en cuando una nueva (algo que se sepa en 1-3 semanas). En cada tanda, revisar las abiertas: si ya se sabe, poner `resultado` (índice de la opción ganadora) y el cuarto se lo cuenta a quien votó.
- Verificar: `node -e "new Function(require('fs').readFileSync('js/preguntas-data.js','utf8'))"`.

### Al terminar
Vaciar `task.md`, entrada en `commit.md`, commit y push.

### Prohibido
- Leer artículos de `articles/` como plantilla, o leer `js/articles-index.js` entero.
- Tocar `news.html`, `index.html`, `js/news-board.js` o cualquier `.css` durante un flujo de noticias.
- Usar PowerShell para escribir ficheros (rompe la codificación): Node.js o escritura directa.

### Topics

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
- **Plan de acción** con todo lo pendiente (qué hace Karlete, qué hace Claude, ideas vivas, bloqueado): `docs/PLAN_ACCION.md` (privado). Manda sobre `freakonia_plan_actuacion.md` (abril 2026, histórico).
- **Rediseño «El Cuarto» (Freakonia 2.0) terminado** (12/12/2026): todas las páginas migradas. Qué cambió y cómo funciona cada página: `REDISENO.md`. El plan y el registro de sesiones del rediseño siguen en `docs/PLAN_REDISENO.md` (privado, gitignored).
- **Nostalgia TV**: hecha (14/12/2026). GIFs de las 44 fichas y recuerdos de Karlete (campo `rec` en `js/nostalgia-data.js`; los escribió él en cuatro y el resto, a petición suya, se redactó con su estilo) hechos el 14/12/2026. Plan en `docs/PLAN_NOSTALGIA_TV.md` (privado).
- i18n ES/EN: **hecho en toda la web** (15/12/2026): el cuarto, el corcho, los recortes, privacidad y todas las páginas interiores (+ todos los logros), con un diccionario por página en `js/i18n/en/`. Pendiente: que Karlete diga si el tono del inglés le gusta. Lo que se pinta en canvas o se compone a trozos se traduce en el JS de la página con `FK.t` (y el evento `fk:i18n` avisa cuando llega el diccionario, para repintar).
- Wololol: cuando salga en Google Play, `PLAY_URL` + insignia oficial; cuando exista el Monje Clandestino, páginas de condiciones (`/wololol/condiciones/`, `/wololol/terms/`) y aviso legal con los textos de Karlete. Fase 2 (`/wololol/beta/` y `/wololol/prensa/`), en otra rama.
- Probar el layout en móviles reales.
- La rama `feat/fallen-valkyrie-landing` mueve el devlog a `fallen-valkyrie/devlog/`: adaptarla antes de mergear (el devlog se queda en `gamedev.html`). No pushearla antes de la demo.
