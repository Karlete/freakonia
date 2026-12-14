/* Nostalgia TV · reproductor de GIFs para canvas
   Los navegadores no animan un <img> que no se ve (opacity 0 o fuera del DOM), y la tele
   pinta el GIF en un canvas para pasarlo por su paleta: así que decodificamos los fotogramas
   nosotros (ImageDecoder) y elegimos el que toca según el reloj.
   NTGif.get(src) → objeto con .frame() (lo que hay que pintar ahora, o null mientras carga).
   Sin ImageDecoder (navegadores viejos) se usa un <img> normal: se ve el primer fotograma. */
(function () {
  'use strict';
  var cache = {};
  function Player(src) {
    var self = this; this.frames = null; this.total = 0; this.t0 = performance.now();
    this.img = new Image();
    if (typeof ImageDecoder === 'undefined' || !window.fetch) { this.img.src = src; return; }
    fetch(src).then(function (r) { return r.arrayBuffer(); }).then(function (buf) {
      // una sola descarga: el mismo fichero sirve de <img> (primer fotograma mientras se decodifica) y para ImageDecoder
      try { self.img.src = URL.createObjectURL(new Blob([buf], { type: 'image/gif' })); } catch (e) { self.img.src = src; }
      var dec = new ImageDecoder({ data: buf, type: 'image/gif' });
      return dec.tracks.ready.then(function () {
        var n = dec.tracks.selectedTrack.frameCount, out = [], i = 0;
        function next() {
          if (i >= n) { dec.close(); return out; }
          return dec.decode({ frameIndex: i++ }).then(function (r) {
            var fr = r.image, dur = Math.max(20, (fr.duration || 100000) / 1000);
            return createImageBitmap(fr).then(function (bmp) { fr.close(); out.push({ bmp: bmp, dur: dur }); return next(); });
          });
        }
        return next();
      });
    }).then(function (out) {
      if (!out || !out.length) return;
      self.frames = out; self.total = out.reduce(function (s, f) { return s + f.dur; }, 0); self.t0 = performance.now();
    }).catch(function () { if (!self.img.src) self.img.src = src; /* se queda con el <img> */ });
  }
  Player.prototype.frame = function () {
    if (this.frames) {
      var t = (performance.now() - this.t0) % this.total;
      for (var i = 0; i < this.frames.length; i++) { t -= this.frames[i].dur; if (t < 0) return this.frames[i].bmp; }
      return this.frames[this.frames.length - 1].bmp;
    }
    return this.img.complete && this.img.naturalWidth ? this.img : null;
  };
  Player.prototype.size = function () {
    var f = this.frame(); if (!f) return null;
    return { w: f.naturalWidth || f.width, h: f.naturalHeight || f.height };
  };
  window.NTGif = { get: function (src) { return cache[src] || (cache[src] = new Player(src)); } };
})();
