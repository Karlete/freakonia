/* Inglés: privacidad.html. La página ya trae su versión en inglés (#en): en modo inglés se enseña solo esa. */
(function () {
  var st = document.createElement('style');
  st.textContent = 'main.paper > .subtitle, main.paper > p:has(.privacy-lang-link), main.paper > div > :not(.privacy-en), .privacy-en > h2:first-child { display: none; }';
  document.head.appendChild(st);
})();
FK_I18N({
  'Privacidad y cookies': 'Privacy & cookies', 'Privacidad y cookies — Freakonia': 'Privacy & cookies — Freakonia',
  'Es de noche: encender la luz': 'It\'s night: turn the light on', 'Es de día: apagar la luz': 'It\'s daytime: turn the light off'
}, [
  [/^© (\d{4}) Freakonia — Karlete · ◄ Insert coin ►$/, '© $1 Freakonia — Karlete · ◄ Insert coin ►']
]);
