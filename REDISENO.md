# Freakonia 2.0 · «El Cuarto»

El rediseño de Freakonia (diciembre de 2026): la web deja de ser una lista de secciones con fondo negro y verde matrix y pasa a ser **el cuarto de Karlete en pixel art**. Cada sección es un objeto del cuarto y su página es ese objeto «en grande», con su propio minijuego.

Este documento cuenta **qué ha cambiado** y, **página a página, qué se puede hacer y cómo funciona**. Las reglas para seguir construyendo están en `CLAUDE.md` (design system); la ficha técnica de cada página y el checklist para crear una, en los §5 y §6 de aquí.

---

## 1. Qué ha cambiado

| Antes | Ahora |
|---|---|
| Portada con menú, tarjetas y lluvia de píxeles | **El cuarto**: un point & click en pixel art (renderizado en Blender y cuantizado a paleta). Pasas el ratón y se iluminan los objetos; MIRAR / USAR como en una aventura gráfica |
| Menú de arriba igual en todas las páginas | **El inventario** al pie de cada página: los objetos del cuarto como enlaces, con su icono recortado del arte |
| Fondo negro, verde matrix, magenta y cian; Press Start 2P + VT323 | **Dos paletas según la hora real**: «sábado por la mañana» (papel, 8:00–20:00) y «las 3 de la madrugada» (oscuridad y flexo). El flexo las cambia a mano. Silkscreen + Pixelify Sans |
| Páginas de texto | **Cada página es un juego pequeño**: marcador arriba (HUD), cosas que tocar, logros, sonidos chiptune (apagados por defecto) y textos que trollean |
| Colores sueltos por todas partes | **Una sola fuente de colores**: `css/fk2/tokens.css`, con contraste AA comprobado de día y de noche. Los canvas también leen los tokens |
| Imágenes tal cual | Todas las fotos se **pixelan al vuelo** (canvas + tramado Bayer), como el arte del cuarto |
| Noticias con una página dinámica (`article.html?id=`) | 230 noticias como **recortes de periódico** estáticos, cada uno en su HTML |
| Universo (mapa interactivo) y quiz retro | El universo ahora está **por la ventana** del cuarto; el quiz pasa a ser **la ficha de friki** |
| — | La web de antes sigue viva: **la papelera** del cuarto lleva a `clasico.html` |

Cosas que no han cambiado: sin cookies de terceros (ni Google Fonts, ni GA4), fuentes autoalojadas, analítica opcional sin cookies, vídeos de YouTube con fachada (`youtube-nocookie` solo al pulsar), sin frameworks ni build. Lo que guardan las páginas (partidas, logros, lo leído) se queda en el navegador del visitante (`localStorage`, claves `fk_*`) y está explicado en `privacidad.html`.

---

## 2. Común a todas las páginas

- **Marcador (HUD)** fijo arriba: «◄ Cuarto» (vuelve con zoom al objeto del que vienes), lo que se cuente en esa página (puntos, maná, PV, cafés…), 🔈 sonido y ☀/☾ flexo.
- **Día y noche**: la página abre con la hora real; el flexo la cambia y se recuerda durante la visita (también en el cuarto).
- **Sonido**: todo sintetizado en el navegador (Web Audio), apagado por defecto y compartido con el cuarto.
- **Logros**: avisos de trofeo; se guardan en el navegador.
- **Inventario** al pie: todos los objetos del cuarto como enlaces. El de la página en la que estás sale marcado.
- **Movimiento reducido**: si el sistema lo pide (`prefers-reduced-motion`), no se anima nada.
- **Icono**: adiós a la F verde sobre negro. Ahora es un post-it amarillo del cuarto con su chincheta roja y la F en tinta.
- **Al compartir un enlace** (WhatsApp, X, Discord…): la portada sale con el cuarto entero; cada página, con su objeto del cuarto en grande y perfilado, su título y un post-it troll («Sopla el cartucho. Siempre funciona.»). Están en `assets/img/og/`.

---

## 3. Página a página

### El cuarto · `index.html`
La portada: el cuarto de Karlete, con Kinder durmiendo.
- **Mirar y usar** cada objeto: los textos de MIRAR cambian (y trollean más) cuando repites. USAR te lleva a su sección con un zoom.
- **Objetos con acción**: el flexo (día/noche), el calendario (efemérides del día), la ventana (al asomarte pasa un dragón, un ovni o una estrella fugaz), la papelera (la web de antes), Kinder (acariciarlo), las plantas (regar), el acuario (dar de comer), Karlete (qué hay de nuevo) y los dados (un d20, críticos incluidos, y luego a la mesa de rol).
- **Vivo**: los objetos enseñan la última noticia de su sección y marcan «¡nuevo!». Un aviso dice si Karlete está conectado o «ha ido a por pizza» (`presence.json`).
- **Secretos** (sin spoilers): un código de los de antes hace algo que no te esperas, también en el móvil; y mirando hacia arriba hay una forma de subir a donde no llega ningún menú. Lleva papel y boli. Desde el 15/12/2026, el póster de la pared es de Godzilla.
- Debajo: los últimos recortes, «sobre mí» y el pie. Inventario accesible con teclado. Español e inglés.

### Gaming · `gaming.html` — «La tele y la consola»
- Marcador arcade con puntos, récord y créditos.
- **La tele**: canal 1 = *Kinder Run* (minijuego: Kinder salta dados y coge monedas), canal 2 = teletexto con las últimas de gaming, canal 3 = efemérides. Teclea páginas (100, 150, 888…) como en un teletexto de verdad.
- **Mapa del mundo**: Kinder camina hasta la fase que estás leyendo. Cada consola es una fase con la pantalla de su época (Master System, Game Boy en cuatro verdes, menú de RPG en la SNES, tarjeta de memoria de PlayStation, MS-DOS).
- **Videoclub**: los vídeos, con fachada (YouTube solo al pulsar).

### Esports · `esports.html` — «La partida»
- Pantalla de carga 5 contra 5 y perfil del invocador; notas del parche.
- **El Tribunal**, jugable: juzga reportes (los Teemos no se perdonan).
- El chat de Twitch se va llenando al bajar; mesa de casters animada.
- **La Grieta**: cada temporada (S1–S16) es una torre que cae al llegar a ella (anunciador, oro, minimapa en pantallas anchas). La última es el nexo: ¡Victoria!

### NBA · `nba.html` — «La pista»
- Parqué de fondo y marcador del pabellón: Karlete contra Babylon, su némesis del Fantasy, que siempre va uno por delante. Cada parte de la página es un cuarto (y hay prórroga).
- **Tiros libres** de 24 s con física de verdad (aro, tablero y suelo): mantén para cargar, suelta para tirar.
- Mates de 2016 pixelados en directo en el videomarcador, jueces que sacan el 10, la madrugada del All-Star, la máquina de trades y el álbum de cromos.

### Juego de Tronos · `got.html` — «La estantería»
- Marcador: **días sin *The Winds of Winter*** (en vivo desde el 12/07/2011), bajas y cuervos enviados a GRRM (con excusas).
- Los lomos de los cinco libros se sacan; el hueco de TWoW suelta polvo cada vez que miras si ha salido. La caja de DVD de las ocho temporadas.
- **Libro de armas**: nueve blasones en pixel art, un folio por casa, y jurar lealtad. Test «¿De qué casa eres?», tres huevos de dragón, R + L = ?, la lista de bajas que se tacha sola (Jon se destacha) y la nieve que aumenta con las bajas.
- **Mapa de Poniente** propio en pixel art: zoom, arrastre, 38 lugares con ficha, buscador y cuatro grandes viajes animados. La ruta del caballero en el borde izquierdo lleva de sección en sección.

### Warhammer · `warhammer.html` — «La mesa de pintar»
- Alfombrilla de corte de fondo y 2D6 en el marcador.
- **Pinta tu caballero bretoniano**: 8 botes, 10 partes; el primer pincel es uno de maquillaje y te sales. Al terminar, «lavado y luces» y pincel bueno. Se guarda.
- Los 16 ejércitos llegan en gris imprimación y se pintan a brochazos. El cambio de cajas de 1996, la regla de medir con las ediciones, el Fin de los Tiempos que quema el mapa del Viejo Mundo y The Old World que lo levanta. «¡Por la Dama!» = carga con *tu* caballero.
- Solo Warhammer Fantasy / The Old World.

### Magic · `magic.html` — «La carpeta»
- **Reserva de maná** en el marcador: se gana girando cartas, eligiendo color y «jugando una tierra» en cada hoja.
- **Sobres de 8 cartas** (nombres reales de la era clásica, ilustraciones generadas en píxel); el primero gratis, los demás a 3 de maná. Lo que sale va a «tu archivador».
- El ciber de Cánovas animado y las ediciones como páginas de fundas con línea del tiempo.

### Rol · `rol.html` — «La mesa de rol» (en el cuarto, los dados)
- Fieltro verde con la cuadrícula del mapa de batalla. El marcador es tu **hoja de personaje**: PV, Cordura, PX, nivel y tiradas.
- **Bandeja de dados** d4–d100 que ruedan, con críticos y pifias (tecla R = d20).
- La pantalla del máster con ojos (espiar cuesta 1 PV), el recorte de 1994 que se sella como bulo, JOC y sus sobres sin vender, el cofre de la colección.
- **Cuatro mundos con minijuego**: críticos de MERP, Ley y Caos de Tormentosa, Cordura de Cthulhu y el dado salvaje del D6. Crea tu personaje (imprimible) y siéntate en la mesa de Colins.

### Social · `social.html` — «La minicadena»
- La minicadena de tres pisos: «darle al play», dial de FM con ruido entre emisoras, Seek y volumen hasta el 11 (el vecino golpea la pared).
- **Emisoras**: cinco oficiales (X, YouTube, itch.io, Twitch en pruebas y el correo) y **ocho piratas** fuera de la guía, que se quedan enlazadas al encontrarlas.
- **Los 40 Frikis (97.7)**: programa de radio con la voz de Karlete sobre un colchón chiptune, cuñas, señal horaria y los mensajes del contestador.
- Doble pletina (Twitch → YouTube, con boli cuando se come la cinta), el cargador de tres CD (con el CD rayado «Grandes éxitos» de todas las secciones), dedicatorias y el **contestador** (grabas hasta 1 minuto en tu navegador y lo mandas tú por correo; no se sube nada).
- **El disco de oro**: los socios, cada uno con su emisora en el dial.

### GameDev · `gamedev.html` — «Freakonia OS» (en el cuarto, el PC)
- El PC por dentro: arranque de BIOS (una vez por visita) y un escritorio con ventanas.
- `FALLEN_VALKYRIE.EXE`: la partida en curso y el registro de hitos del juego. `C:\FREAKONIA\DEVLOG`: el devlog «save points» (los post-its del cuarto llevan aquí). `C:\JUEGOS`: las demos de itch.io, jugables en la página. `MI_HISTORIA.TXT`.

### Java · `java.html` — «El tocho»
- La JavaDev Bible como un libraco de programación de los 90 sobre la mesa de madera, gratis y en la web.
- Taza de café (cada sorbo cuenta; con demasiados, tiemblas), rangos de Becario a Gosling.
- **Índice** con los temas reales de la biblia: buscador, filtros, esquina doblada en los ya abiertos y «abrir por cualquier página».
- Los diez mandamientos y el confesionario, **la entrevista** (preguntas junior y senior de verdad, cinco por ronda), el CD-ROM (el servidor MCP, con instalador), la fe de erratas (`verify.sh` animado) y el Génesis: el mismo programa de Java 1.2 a Java 25.
- Los datos se generan desde el repositorio de la biblia (`node _gen_javabible.js`).

### Noticias · `news.html` — «El corcho en grande»
- Todas las noticias como recortes clavados en el corcho, por capas de 12 (las viejas quedan debajo).
- **Caja de chinchetas** = filtro por sección (también con `#gaming`, `#nba`… en la URL). **Lupa** = búsqueda (tecla «/»). **Hilo rojo** = une recortes que comparten tag.
- Lo leído lleva marca a lápiz; lo nuevo desde tu última visita, sello rojo.

### Cada noticia · `articles/*.html` — «El recorte en grande»
- El recorte despinchado del corcho: chincheta y banda del color de la sección, foto pixelada (o el emoji de la sección), entradilla y la fuente como sello.
- **Para leer cómodo**: una sola columna, la frase clave de cada párrafo subrayada con rotulador al llegar, una cita destacada en los textos largos, minutos de lectura, **lupa** (A− / A+, se recuerda) y **Kinder corriendo por la barra de progreso** (se sienta al terminar).
- Al lado: el recorte anterior, el siguiente y lo último del corcho (con «✓ leído»).
- **Freakochapas** (opinión de Karlete): página de revista con post-it de opinión. Las de listas de juegos llevan **la tabla de Freakcoins** (ordenable, con media, el mejor y la «cuchara de palo») y una ficha por juego con su carátula pixelada y su nota en monedas.

### La ficha de friki · `quiz.html` (en el cuarto, el póster de Godzilla)
- Godzilla, el del póster (hasta el 15/12/2026 era un caballero), ya no hace tests: «aquí la clase de friki te la curras tú», y comenta todo lo que haces.
- **El fotomatón**: tu cara en pixel art (piel, pelo, barba, gafas, cuernos vikingos, corona…), al azar si quieres, y la foto con cuenta atrás y flash.
- **La hoja de personaje**: nick, el/la, seis stats con 12 puntos para repartir → tu clase sale de ahí («El RPG Addict de los que todo era mejor antes»), hasta tres sellos de fandom, plataforma, el juego de tu vida y tu lema.
- **El carnet**: Godzilla lo sella («APTO», con la pata) y lo plastifica. Se descarga en PNG o se comparte (con el menú del móvil o con un enlace que abre tu ficha a quien lo reciba). No se sube nada.
- Los enlaces del test antiguo siguen funcionando.

### Privacidad · `privacidad.html` y error · `404.html`
- Privacidad: un papel pinchado en la pared, con lo que se guarda en el navegador al día.
- 404: «GAME OVER · CONTINUE?» con cuenta atrás (y un mensaje propio si lo que falla es una noticia).

### La papelera · `clasico.html`
La web de antes, tal cual, como recuerdo. Sale al pulsar la papelera del cuarto y en el pie.

---

## 4. Ficheros principales

| Qué | Dónde |
|---|---|
| Design system (tokens y componentes) | `css/fk2/tokens.css`, `css/fk2/components.css` |
| Común a las páginas interiores | `js/fk2/page.js`, `js/fk2/inventory.js` |
| El cuarto | `index.html`, `css/room.css`, `js/room.js`, `js/room-anim.js`, `js/room-i18n.js`, `assets/room/` |
| Cada página | `css/[objeto].css` + `js/[objeto].js` (p. ej. `gaming-tv`, `got-shelf`, `java-bible`, `ficha`) |
| Noticias | `js/articles-index.js`, `article-template.html`, `articles/`, `css/article-clip.css`, `js/article-clip.js` |
| Generadores | `_gen_presence.js`, `_gen_javabible.js`, `_gen_sitemap.js`, `_gen_social.py` (favicon y tarjetas para compartir), `_migrate_articles.js` (pasó las noticias al 2.0) |
| Reglas | `CLAUDE.md` · noticias: `NOTICIAS.md` |

---

## 5. Mapa del sitio: ficha técnica de cada página

| Página | Notas |
|---|---|
| `index.html` | **El Cuarto** (2.0): point & click en pixel art; cada objeto es una sección. Lee `ARTICLES_INDEX` (titulares y novedades en los objetos), `GAMING_HISTORY` (el calendario) y `presence.json` (Karlete conectado o «ha ido a por pizza»). Objetos con acción: flexo, calendario, ventana, papelera, Kinder, plantas, acuario, Karlete y los dados (d20). **La web viva**: si hay una freakochapa de menos de 7 días sin leer, Karlete la enseña al entrar (3 visitas como mucho, `freshChapa`); si no, pregunta por lo último del corcho o una quiniela (`js/preguntas-data.js`, respuestas en `fk_room`), se acuerda de lo que contestaste, de lo que te queda por leer y de cuántos días has venido; avisa los martes y sábados («día de corcho»); temporadas (`window.FK_SEASON`: nieve en Navidad, Halloween, confeti el 25 de mayo; `?temporada=` para probar) y frases de fechas señaladas. Debajo: últimos recortes, sobre mí (`#sobre-mi`) y pie. i18n ES/EN (`js/room-i18n.js`) |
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
| `2026.html` | **El calendario de 2026** (objeto 10; `css/2026.css` + `js/2026.js`, tokens `--yr-*`): doce hojas escritas en el HTML (tres titulares y una nota a boli por mes; sin JS se ven seguidas) que se arrancan de una en una; `#m-06` abre junio. Los días con chincheta y las cuentas salen de `ARTICLES_INDEX` (solo lo fechado en 2026). Las notas salen de lo que cuenta Karlete, el devlog y `commit.md`: no inventar. Se entra al arrancar la hoja del calendario del cuarto, que lleva «!» hasta el 15/01/2027 (`YEAR_NEW` en `room.js`). Guarda `fk_2026` (logros y reversos leídos). |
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

## 6. Crear una página nueva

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
10. Fila nueva en «Mapa del sitio» (corta en `CLAUDE.md`; la ficha, en el §5 de aquí) + URL en `sitemap.xml`.
