# Freakonia 2.0 · «El Cuarto»

El rediseño de Freakonia (diciembre de 2026): la web deja de ser una lista de secciones con fondo negro y verde matrix y pasa a ser **el cuarto de Karlete en pixel art**. Cada sección es un objeto del cuarto y su página es ese objeto «en grande», con su propio minijuego.

Este documento cuenta **qué ha cambiado** y, **página a página, qué se puede hacer y cómo funciona**. Las reglas para seguir construyendo están en `CLAUDE.md` (design system, esqueleto de página, checklist).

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
| Reglas | `CLAUDE.md` |
