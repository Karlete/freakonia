/* Freakonia 2.0 · inglés en las páginas interiores (el cuarto tiene el suyo: js/room-i18n.js).
   El español es la base y está en el HTML y en el JS de cada página. Si el idioma es inglés (localStorage
   'sp-lang' = 'en', el mismo botón que en el cuarto), esto carga los diccionarios y traduce lo que se ve:
   · js/i18n/en/common.js   lo común (HUD, inventario, pie, botones)
   · js/i18n/en/[página].js lo de cada página ([página] = nombre del .html; los recortes, 'article')
   Cada diccionario llama a FK_I18N({ 'texto exacto': 'text' }, [[/^patrón (\d+)$/, 'pattern $1']]).
   Las claves son el texto tal cual (espacios juntados). Si un elemento mezcla texto y etiquetas
   (<p>Pulsa <b>Start</b>…</p>), la clave es su innerHTML entero. Lo que el JS escribe después
   (diálogos, logros, marcadores) se traduce al aparecer (MutationObserver). Lo que esté dentro de
   [data-noi18n] (titulares de noticias, nombres propios…) no se toca.
   Para ver qué falta: ?i18n=missing en la URL → lista en la consola (window.FK_I18N_MISSING). */
(function () {
  'use strict';
  // <body data-own-lang>: la página lleva su propio español e inglés (Wololol, con sus políticas legales,
  // que no se pueden tocar): aquí no se traduce nada ni se pone el botón EN.
  if (document.body.hasAttribute('data-own-lang')) { window.FK = window.FK || {}; FK.t = function (s) { return s; }; return; }
  var EN = false; try { EN = localStorage.getItem('sp-lang') === 'en'; } catch (e) {}
  var me = document.currentScript, base = me ? me.src.replace(/js\/fk2\/i18n\.js.*$/, '') : '';
  var html = document.documentElement, body = document.body;
  window.FK = window.FK || {};
  FK.lang = EN ? 'en' : 'es';
  var T = {}, H = {}, P = [], missing = {}, quiet = 0, wantMissing = /[?&]i18n=missing/.test(location.search);
  function norm(s) { return String(s).replace(/\s+/g, ' ').trim(); }
  function tr(s) {
    var k = norm(s); if (!k || !/[A-Za-zÁÉÍÓÚáéíóúÑñ¿¡]/.test(k)) return null;
    if (Object.prototype.hasOwnProperty.call(T, k)) return T[k];
    for (var i = 0; i < P.length; i++) if (P[i][0].test(k)) return k.replace(P[i][0], P[i][1]);
    if (wantMissing && !quiet) missing[k] = 1;
    return null;
  }
  FK.t = function (s) { if (!EN) return s; var r = tr(s); return r == null ? s : r; };

  // ── El botón de idioma en el marcador (junto al flexo) ──
  function addButton() {
    var lamp = document.getElementById('lamp'); if (!lamp || document.getElementById('lang')) return;
    var b = document.createElement('button'); b.type = 'button'; b.id = 'lang'; b.className = lamp.className;
    b.textContent = EN ? 'ES' : 'EN'; b.setAttribute('lang', EN ? 'es' : 'en');
    b.title = EN ? 'Cambiar a español' : 'Switch to English'; b.setAttribute('data-noi18n', '');
    b.addEventListener('click', function () { try { localStorage.setItem('sp-lang', EN ? 'es' : 'en'); } catch (e) {} location.reload(); });
    lamp.parentNode.insertBefore(b, lamp);
  }
  addButton();
  if (!EN) return;

  // ── Traducir ──
  var ATTRS = ['title', 'aria-label', 'placeholder', 'alt', 'data-label'];
  var MIXED = /^(P|LI|H[1-6]|FIGCAPTION|TD|TH|DT|DD|LABEL|BUTTON|A|SPAN|SMALL|LEGEND|SUMMARY|BLOCKQUOTE|EM|STRONG|B|I|DIV|CAPTION|Q|CITE)$/;
  var SKIP = /^(SCRIPT|STYLE|NOSCRIPT|CANVAS|SVG|TEXTAREA|CODE|PRE|KBD)$/;
  var busy = false;
  function text(n) {
    var v = n.nodeValue, r = tr(v);
    if (r != null && r !== norm(v)) n.nodeValue = v.match(/^\s*/)[0] + r + v.match(/\s*$/)[0];
  }
  function attrs(el) {
    for (var i = 0; i < ATTRS.length; i++) { var a = el.getAttribute(ATTRS[i]); if (a) { var r = tr(a); if (r != null && r !== a) el.setAttribute(ATTRS[i], r); } }
    if (el.tagName === 'INPUT' && (el.type === 'button' || el.type === 'submit') && el.value) { var rv = tr(el.value); if (rv != null) el.value = rv; }
  }
  // ¿Mezcla texto y etiquetas? (texto propio con letras + hijos). Entonces la clave es su innerHTML entero.
  function isMixed(el) {
    if (!MIXED.test(el.tagName) || !el.children.length) return false;
    for (var c = el.firstChild; c; c = c.nextSibling) if (c.nodeType === 3 && /[A-Za-zÁÉÍÓÚáéíóúÑñ]/.test(c.nodeValue)) return el.innerHTML.length < 2000;
    return false;
  }
  function texts(root) { var out = [], w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); while (w.nextNode()) out.push(w.currentNode); return out; }
  function tags(root) { return Array.prototype.map.call(root.querySelectorAll('*'), function (e) { return e.tagName; }).join(','); }
  // Pone la traducción sin romper nada: si la estructura es la misma, cambia solo los textos (los elementos,
  // con sus eventos, se quedan); si no, innerHTML, pero solo si dentro no hay nada que el JS pueda tener cogido.
  function applyHtml(el, val) {
    var tpl = document.createElement('template'); tpl.innerHTML = val;
    var a = texts(el), b = texts(tpl.content);
    if (a.length === b.length && tags(el) === tags(tpl.content)) { for (var i = 0; i < a.length; i++) if (a[i].nodeValue !== b[i].nodeValue) a[i].nodeValue = b[i].nodeValue; return true; }
    if (el.querySelector('[id], button, input, select, textarea, canvas, [data-yt], [data-act]')) return false;
    el.innerHTML = val; return true;
  }
  function walk(el) {
    if (el.nodeType === 3) { if (!el.parentNode || !el.parentNode.closest || !el.parentNode.closest('[data-noi18n], body [lang="en"]')) text(el); return; }
    if (el.nodeType !== 1 || SKIP.test(el.tagName) || el.hasAttribute('data-noi18n') || (el !== body && el.getAttribute('lang') === 'en')) return;
    attrs(el);
    if (isMixed(el)) {
      var k = norm(el.innerHTML);
      if (Object.prototype.hasOwnProperty.call(H, k) && applyHtml(el, H[k])) { Array.prototype.forEach.call(el.querySelectorAll('*'), attrs); return; }
      if (wantMissing && !quiet && texts(el).some(function (n) { quiet++; var r = tr(n.nodeValue); quiet--; return r == null && /[A-Za-zÁÉÍÓÚáéíóúÑñ]/.test(n.nodeValue); })) { missing['<html> ' + k] = 1; quiet++; for (var q = el.firstChild; q; q = q.nextSibling) walk(q); quiet--; return; }
    }
    for (var c = el.firstChild; c; c = c.nextSibling) walk(c);
  }
  function run(root) {
    busy = true; walk(root);
    var t = tr(document.title); if (t) document.title = t;
    busy = false;
  }
  window.FK_I18N = function (dict, pats) {
    for (var k in dict) if (Object.prototype.hasOwnProperty.call(dict, k)) {
      var kk = k.replace(/^<html> /, '');   // así salen en ?i18n=missing
      if (/<\w/.test(kk)) H[norm(kk)] = dict[k]; else T[norm(kk)] = dict[k];
    }
    if (pats) P = P.concat(pats);
  };

  // Ocultar el español mientras llegan los diccionarios (como mucho 1,5 s)
  html.classList.add('fk-tr'); html.lang = 'en';
  var st = document.createElement('style'); st.textContent = '.fk-tr body { visibility: hidden; }'; document.head.appendChild(st);
  function reveal() { html.classList.remove('fk-tr'); }
  var safety = setTimeout(reveal, 1500);

  var page = /\/articles\//.test(location.pathname) ? 'article' : (location.pathname.split('/').pop().replace(/\.html$/, '') || 'index');
  var files = ['common', 'logros', page], left = files.length;
  files.forEach(function (f) {
    var s = document.createElement('script'); s.src = base + 'js/i18n/en/' + f + '.js';
    s.onload = s.onerror = function () { if (--left) return; start(); };
    document.head.appendChild(s);
  });
  function start() {
    run(body); clearTimeout(safety); reveal();
    document.dispatchEvent(new Event('fk:i18n'));   // para lo que se pinta en canvas (FK.t ya tiene el diccionario)
    new MutationObserver(function (ms) {
      if (busy) return; busy = true;
      ms.forEach(function (m) {
        if (m.type === 'childList') Array.prototype.forEach.call(m.addedNodes, walk);
        else if (m.type === 'characterData') { var p = m.target.parentNode; if (!p || !p.closest || !p.closest('[data-noi18n], body [lang="en"]')) text(m.target); }
        else if (m.type === 'attributes' && m.target.nodeType === 1 && !m.target.closest('[data-noi18n], body [lang="en"]')) attrs(m.target);
      });
      busy = false;
    }).observe(body, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ATTRS });
    if (wantMissing) setTimeout(function () { window.FK_I18N_MISSING = Object.keys(missing); console.log('[i18n] faltan ' + FK_I18N_MISSING.length + ' textos:', FK_I18N_MISSING); }, 4000);
  }
})();
