/* ════════════════════════════════════════════════════════════════════
   LA WEB VIVA — lo que Karlete pregunta sobre lo último del corcho.
   Se rellena en cada tanda de noticias (FLUJO DE NOTICIAS → operación 4 de NOTICIAS.md).
   Lo más reciente, arriba. Las respuestas se guardan solo en el navegador del visitante.

   tipo 'opinion'  → Karlete lo pregunta al entrar en el cuarto (una por visita).
                     opts: [{ t: botón, r: lo que contesta Karlete }]. tema: para acordarse luego.
   tipo 'quiniela' → se vota en el cuarto; cuando se sepa, poner resultado: índice de la opción
                     ganadora (null = aún abierta). cierra: último día para votar.
   tipo 'quiz'     → el test «¿Te has enterado?» del teletexto de la tele (gaming.html, pág. 300).
                     ok: índice de la respuesta buena. Salen los de la tanda más reciente.
   fecha: la de la tanda (DD/MM/AAAA). art: id del recorte del que sale (opcional).
   ════════════════════════════════════════════════════════════════════ */
var FK_PREGUNTAS = [
  { id: 'op-2026-12-21-ea-savvy', tipo: 'opinion', fecha: '21/12/2026', art: 'noticia-ea-savvy-entertainment-fusion-andrew-wilson-2026',
    tema: 'la fusión de EA con Savvy',
    ask: 'EA acaba en el mismo saco que ESL FACEIT y Scopely, todo del fondo saudí. ¿Cómo lo ves?',
    opts: [
      { t: 'Me huele raro', r: 'A mí también. Pero el día que saquen un Ultimate Team de torneos con gachas, yo no he dicho nada.' },
      { t: 'Mientras haya juegos', r: 'Pragmático. Tú eres de los que compran el FIFA cada año aunque ya no se llame FIFA.' },
      { t: '¿Savvy qué?', r: 'La empresa de videojuegos del fondo saudí. Ahora es la que manda en EA. Sí, en los Sims también.' }
    ] },
  { id: 'op-2026-12-21-celtics-cup', tipo: 'opinion', fecha: '21/12/2026', art: 'noticia-nba-cup-2026-celtics-campeones-spurs-tatum-mvp',
    tema: 'la NBA Cup de los Celtics',
    ask: 'Los Celtics ganan la NBA Cup y Wembanyama se queda sin ella otra vez. ¿Te importa la Cup?',
    opts: [
      { t: 'Un trofeo es un trofeo', r: 'Eso dicen todos los que lo ganan. En Boston ya le han hecho hueco al lado de todas las banderas.' },
      { t: 'Es un torneo de verano en invierno', r: 'Hombre, el parqué de colorines no ayuda a tomárselo en serio. Parece mi mesa de pintar.' }
    ] },
  { id: 'qz-2026-12-21-ea', tipo: 'quiz', fecha: '21/12/2026', art: 'noticia-ea-savvy-entertainment-fusion-andrew-wilson-2026',
    ask: '¿Quién dirigirá Savvy Entertainment?', opts: ['Andrew Wilson', 'Phil Spencer', 'Bobby Kotick'], ok: 0 },
  { id: 'qz-2026-12-21-gamemaker', tipo: 'quiz', fecha: '21/12/2026', art: 'noticia-gamemaker-despidos-reestructuracion-diciembre-2026',
    ask: '¿Cuántos despidos ha confirmado GameMaker?', opts: ['Cinco', 'La mitad de la plantilla', 'No ha dado la cifra'], ok: 2 },
  { id: 'qz-2026-12-21-norsca', tipo: 'quiz', fecha: '21/12/2026', art: 'noticia-old-world-wolves-of-norsca-gav-thorpe-extracto',
    ask: '¿Quién firma la novela Wolves of Norsca?', opts: ['Dan Abnett', 'Gav Thorpe', 'Graham McNeill'], ok: 1 },
  { id: 'qz-2026-12-21-cup', tipo: 'quiz', fecha: '21/12/2026', art: 'noticia-nba-cup-2026-celtics-campeones-spurs-tatum-mvp',
    ask: '¿Cuántos puntos metió Paul George en el último cuarto de la final de la Cup?', opts: ['9', '15', '22'], ok: 1 },
  { id: 'op-2026-12-14-magic-star-wars', tipo: 'opinion', fecha: '14/12/2026', art: 'noticia-magic-star-wars-universes-beyond-2027',
    tema: 'Star Wars en Magic',
    ask: 'Oye, ¿has visto que Star Wars llega a Magic en 2027? ¿Te vas a comprar sobres?',
    opts: [
      { t: 'De cabeza', r: 'Lo sabía. Te veo abriendo 40 sobres buscando un Darth Vader foil y sacando 39 tierras. Yo te acompaño en el sentimiento.' },
      { t: 'Ni de broma', r: 'Eso mismo dije yo con El Señor de los Anillos. Ahora tengo un Anillo Único en una funda doble. Ya hablaremos.' },
      { t: '¿Magic qué?', r: 'Cartas de magos que se zurran. Tienes mi carpeta en el cuarto: ábrela, que no muerde. Bueno, alguna carta sí.' }
    ] },
  { id: 'op-2026-12-14-critical-role-peli', tipo: 'opinion', fecha: '14/12/2026', art: 'noticia-critical-role-pelicula-accion-real-exandria-fox',
    tema: 'la peli de Critical Role',
    ask: 'Critical Role va a hacer una peli de acción real en Exandria. ¿Cómo lo ves?',
    opts: [
      { t: 'Con su reparto o nada', r: 'Hombre, claro. Si no sale Matt Mercer haciendo de todos los villanos a la vez, no la quiero.' },
      { t: 'Mejor en dibujos', r: 'Las series animadas les quedan de lujo, eso es verdad. En carne y hueso los goblins dan más miedo. O más risa.' },
      { t: '¿Critical qué?', r: 'Unos actores de doblaje que juegan a rol en directo desde 2015. Y yo aquí, con mi d20 maldito, sin que nadie me grabe.' }
    ] },
  { id: 'qn-2026-12-14-armies-ravening-hordes', tipo: 'quiniela', fecha: '14/12/2026', cierra: '27/12/2026', resultado: 0, art: 'noticia-old-world-armies-of-infamy-gratis-battle-march-dic-2026',
    tema: 'las Armies of Infamy de las Ravening Hordes',
    ask: 'Quiniela friki: Games Workshop dice que las Armies of Infamy de las Ravening Hordes salen «pronto». ¿Antes de Nochevieja?',
    opts: [
      { t: 'Sí, en la cuenta atrás', r: 'Optimista. Me gusta. Apuntado.' },
      { t: 'No, en 2027', r: '«Pronto», en idioma Games Workshop, es una unidad de tiempo muy elástica. Apuntado.' }
    ] },
  { id: 'qz-2026-12-14-wemby', tipo: 'quiz', fecha: '14/12/2026', art: 'noticia-nba-wembanyama-46-puntos-spurs-remontada-clippers',
    ask: '¿Cuántos puntos metió Wembanyama en la remontada ante los Clippers?', opts: ['32', '46', '51'], ok: 1 },
  { id: 'qz-2026-12-14-magic', tipo: 'quiz', fecha: '14/12/2026', art: 'noticia-magic-star-wars-universes-beyond-2027',
    ask: '¿Qué saga llega a Magic: The Gathering en 2027?', opts: ['Star Trek', 'Star Wars', 'Stargate'], ok: 1 },
  { id: 'qz-2026-12-14-riot', tipo: 'quiz', fecha: '14/12/2026', art: 'noticia-riot-prohibe-mercados-prediccion-codigo-conducta-2027',
    ask: '¿Qué prohíbe Riot a sus profesionales en su código de 2027?', opts: ['Los mercados de predicción', 'Jugar partidas igualadas', 'Comprar skins'], ok: 0 },
  { id: 'qz-2026-12-14-old-world', tipo: 'quiz', fecha: '14/12/2026', art: 'noticia-old-world-armies-of-infamy-gratis-battle-march-dic-2026',
    ask: '¿Qué ejército NO estrena Army of Infamy gratis para Battle March?', opts: ['Los Enanos', 'Los Elfos Silvanos', 'Los Condes Vampiro'], ok: 2 }
];
