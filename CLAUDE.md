# CLAUDE.md — Freakonia

Web personal friki con estética pixel art CRT. Dueño: **Karlete** (hombre: los textos en primera persona, en masculino).
Stack: HTML5 + CSS3 + Vanilla JS, sin frameworks ni build. Hosting: GitHub Pages (rama `main`, raíz `/`) → https://freakonia.com

Este fichero tiene las reglas de siempre. Lo que solo hace falta a veces vive aparte: `NOTICIAS.md` y `REDISENO.md`.

## Ficheros de trabajo

| Fichero | Para qué | ¿Público? |
|---|---|---|
| `CLAUDE.md` | Reglas, convenciones y flujos (este fichero) | sí |
| `commit.md` | Registro de sesiones (la más reciente arriba) | sí |
| `task.md` | Tarea/noticias de la sesión; se vacía al terminar | no (gitignored) |
| `NOTICIAS.md` | Flujo de noticias completo. Lo lee también la tarea programada en la nube | sí |
| `news_source.md` | Fuentes recomendadas por topic | sí |
| `article-template.html` | Plantilla de los artículos de noticias | sí |
| `REDISENO.md` | El rediseño 2.0 «El Cuarto»: qué cambió y, página a página, qué se puede hacer, cómo funciona y su ficha técnica (§5) | sí |
| `WEB_LANDING_FREAKONIA.md`, `freakonia_plan_actuacion.md`, `docs/` | Documentos privados de Fallen Valkyrie | no (gitignored) |

**Privacidad:** el repo es público. Nunca subir datos personales ni documentos/info no publicada de Fallen Valkyrie.
Nada de terceros que pongan cookies (ni Google Fonts, ni GA4): ver `privacidad.html`. La analítica opcional sin cookies está en `js/analytics.js`.

## Inicio y cierre de sesión

- **Si el prompt menciona `task.md` o noticias:** seguir `NOTICIAS.md` (no hace falta leer nada más).
- **Si la tarea toca HTML/CSS/JS:** leer el código existente equivalente antes de escribir. No inferir, no inventar: copiar el patrón existente y aplicar los datos nuevos.
- **Al cerrar:** `node _gen_presence.js` (el aviso «conectado / ha ido a por pizza» de la portada), entrada nueva arriba en `commit.md` (`## Sesión N — YYYY-MM-DD`), y resumen con lo que hay que probar en local. Commit y push a `main`, con el OK de Karlete: lo que se sube queda publicado.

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
| 10 | el calendario | efemérides del día y, desde ahí, `2026.html` (el resumen del año) |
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
| 30 | el póster de Kawaii BI (encima del corcho) | `https://kawaiibi.es/` en otra pestaña (`ext: true`: el único que sale de Freakonia). En los textos, «mi compañera de vida»; sin su nombre |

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

### Página nueva
El esqueleto HTML, el icono y las tarjetas para compartir, y el checklist completo están en `REDISENO.md` §6: leerlo antes de crear una. **Al añadir o cambiar logros de cualquier página:** `node _gen_logros.js`.

### Textos
Primera persona, en masculino, con humor y **trolleo** (Karlete es así). Los textos de MIRAR escalan al repetir. Ningún texto genérico: errores, botones y avisos hablan el idioma del cuarto. No inventar datos personales de Karlete ni de Kinder.

### La papelera: `clasico.html` (diseño antiguo)
La web de antes (fondo negro, verde matrix, Press Start 2P + VT323, `css/main.css` + `css/components.css` + `css/animations.css` + `js/main.js`). Se conserva **tal cual** como recuerdo: sale al pulsar la papelera del cuarto y en el pie. No se le añaden secciones ni se copia nada de ella a las páginas 2.0; esos CSS/JS (y sus imágenes en `assets/img/`) solo los usa ella, así que **no se borran**.

---

## Mapa del sitio

La ficha técnica de cada página (qué guarda, de dónde salen sus datos, qué se genera) está en `REDISENO.md` §5. **Antes de tocar una página, leer su fila** (`grep -n '^| .gaming.html' REDISENO.md`), no el fichero entero.

| Página | Qué es | Ficheros |
|---|---|---|
| `index.html` | El Cuarto | `css/room.css`, `js/room*.js`, `assets/room/` |
| `gamedev.html` | Freakonia OS (el PC) y el devlog | `gamedev`, `gamedev-os` |
| `gaming.html` | La tele y la consola | `gaming-tv` |
| `esports.html` | La partida | `esports-rift` |
| `nba.html` | La pista | `nba-court` |
| `magic.html` | La carpeta | `magic-binder` |
| `warhammer.html` | La mesa de pintar | `warhammer-bench` |
| `got.html` | La estantería | `got-shelf` |
| `rol.html` | La mesa de rol | `rol-table` |
| `social.html` | La minicadena | `social-hifi` |
| `nostalgia.html` | La tele culona | `nostalgia-tv`, `nostalgia-data`, `nostalgia-gif` |
| `java.html` | El tocho | `java-bible` + datos generados |
| `news.html` · `articles/` | El corcho y sus recortes | `news-board` · `article-clip` |
| `quiz.html` | La ficha de friki | `ficha` |
| `2026.html` | El calendario de 2026 (resumen del año) | `2026` |
| `desvan.html` | Secreto (noindex) | `desvan`, `js/room-desvan.js` |
| `wololol/` | La app Wololol | `wololol` |
| `clasico.html` | La web de antes | no se toca |

**Reglas de páginas concretas:**
- **Wololol:** solo se llega por la URL; no enlazarla desde el cuarto ni otras páginas. Ninguna referencia a videojuegos de terceros. El texto de sus políticas de privacidad no se toca sin que lo pase Karlete (las revisa Google Play).
- **Desván:** no escribir en ningún fichero de documentación la llave ni dónde están las pistas. Si se mueve una pista, cambiar también la cabecera de `js/room-desvan.js`.
- **`article.html`, `fallen-valkyrie.html` y `quiz-*.html`** son redirecciones de enlaces antiguos: no borrar.
- **Si cambia el arte del cuarto,** seguir la lista «Si cambia el cuarto, se cambia todo lo que depende de él» de `REDISENO.md` §5.
- **Contenido generado:** los scripts `_gen_*` y qué produce cada uno, también en `REDISENO.md` §5. No editar a mano lo que generan.

---

## Noticias

El flujo completo (calendario, operaciones, topics, freakochapas) está en `NOTICIAS.md`.

---

## Otros flujos

### Entrada nueva del devlog de Fallen Valkyrie (`gamedev.html`)
1. Copiar un `<article class="save" id="save-NN">` justo debajo de `<div class="savelog" id="savelog">` (la más reciente arriba).
2. Darle la clase `latest`; a la anterior quitársela y cambiar su «★ ÚLTIMO GUARDADO» por «💾 SAVE POINT».
3. Actualizar `.fv-save-time` y el botón «Última sesión» (`#save-NN`). La portada lo lee sola vía `presence.json` (post-it azul del cuarto).
4. **La fecha nunca puede ser anterior a la de la última entrada.**

Datos fijos de FV: **juego 2D de acción y plataformas inspirado en Ghouls 'n Ghosts** (ni «metroidvania» ni «RPG»: lo dice su GDD), protagonista Kirsa, en Unity. El progreso se muestra con el registro de hitos `.quest-track` (`.done` / `.current`), no con barras de porcentaje.

### El disco de oro (antes Pixel Patron; socios de Freakonia FM en `social.html#oro`)
El socio paga 5 € por PayPal con su nick en el concepto → añadir un objeto a `PIXEL_DONORS` en `js/pixels-data.js` (arriba del todo) → push. Con eso ya sale en los créditos del disco, Los 40 Frikis (97.7) lo leen en antena y tiene **emisora propia en el dial** («Radio NICK», frecuencia fija sacada del nick). `clasico.html` sigue leyendo el mismo fichero.
- **Su canción dedicada** (la compone y la canta Karlete): grabarla, dejarla en `assets/audio/k40/socio-NICK.m4a` y añadir `dedicatoria: 'assets/audio/k40/socio-NICK.m4a'` a su objeto. Sin ese campo, su emisora pone una sintonía y avisa de que la canción está «en el estudio».
- **Mensajes del contestador** (`social.html#contestador`): los oyentes graban hasta 1 min en su navegador (nada se sube) y me lo mandan por correo o con el menú de compartir del móvil. Para emitir uno (solo con permiso; los de socios, siempre): audio recortado en `assets/audio/k40/msg-NICK-N.m4a` + objeto arriba en `FM_MENSAJES` (`js/fm-data.js`). Suena en Los 40 Frikis con filtro de teléfono. Si piden quitarlo: borrar línea y audio. Explicado en `privacidad.html#contestador`.
- Las voces de Los 40 Frikis son grabaciones de Karlete (`assets/audio/k40/*.m4a`, guion en `docs/guion-40-frikis.md`); los nicks los lee la voz local del sistema.

---

## Pendientes
- **Plan de acción** con todo lo pendiente (qué hace Karlete, qué hace Claude, ideas vivas, bloqueado): `docs/PLAN_ACCION.md` (privado). Manda sobre `freakonia_plan_actuacion.md` (abril 2026, histórico).
- i18n ES/EN hecho en toda la web; falta que Karlete diga si le gusta el tono del inglés. Lo que se pinta en canvas o se compone a trozos se traduce en el JS de la página con `FK.t` (el evento `fk:i18n` avisa cuando llega el diccionario, para repintar).
- Wololol: cuando salga en Google Play, `PLAY_URL` + insignia oficial; cuando exista el Monje Clandestino, páginas de condiciones (`/wololol/condiciones/`, `/wololol/terms/`) y aviso legal con los textos de Karlete. Fase 2 (`/wololol/beta/` y `/wololol/prensa/`), en otra rama.
- Probar el layout en móviles reales.
- La rama `feat/fallen-valkyrie-landing` mueve el devlog a `fallen-valkyrie/devlog/`: adaptarla antes de mergear (el devlog se queda en `gamedev.html`). No pushearla antes de la demo.
