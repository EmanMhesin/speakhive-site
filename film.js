/* the films: each plays round and round without sound (browsers allow only that) while it is on the screen, a button turns the sound on */
(function () {
  var W = document.documentElement.lang === 'sv' ? ['Slå på ljudet', 'Stäng av ljudet', 'Spela', 'Pausa'] : ['Включить звук', 'Выключить звук', 'Смотреть', 'Пауза'];
  var calm = matchMedia('(prefers-reduced-motion:reduce)').matches, films = document.querySelectorAll('.v-film');
  films.forEach(function (b) {
    var v = b.querySelector('video'), s = b.querySelector('.v-snd'), p = b.querySelector('.v-play'), held = calm;
    function play() { var r = v.play(); if (r) r.catch(draw); }
    function draw() {
      s.textContent = v.muted ? W[0] : W[1]; s.classList.toggle('on', !v.muted);
      p.classList.toggle('off', v.paused); p.setAttribute('aria-label', v.paused ? W[2] : W[3]);
    }
    s.addEventListener('click', function () {
      v.muted = !v.muted;
      if (!v.muted) {
        films.forEach(function (o) { if (o !== b) o.querySelector('video').muted = true; });   // one voice at a time
        v.currentTime = 0; held = false; play();
      }
      draw();
    });
    p.addEventListener('click', function () { held = !v.paused; if (held) v.pause(); else play(); });
    ['play', 'pause', 'volumechange'].forEach(function (e) { v.addEventListener(e, draw); });
    new IntersectionObserver(function (e) { if (!e[e.length - 1].isIntersecting) v.pause(); else if (!held) play(); }, { threshold: .25 }).observe(b);
    draw();
  });
})();
