/* the film: plays round and round without sound (browsers allow only that), a button turns the sound on */
(function () {
  var b = document.getElementById('film'), v = b.querySelector('video'), s = b.querySelector('.v-snd'), p = b.querySelector('.v-play'), held = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var w = document.documentElement.lang === 'sv' ? ['Slå på ljudet', 'Stäng av ljudet', 'Spela', 'Pausa'] : ['Включить звук', 'Выключить звук', 'Смотреть', 'Пауза'];
  function play() { var r = v.play(); if (r) r.catch(draw); }
  function draw() {
    s.textContent = v.muted ? w[0] : w[1]; s.classList.toggle('on', !v.muted);
    p.classList.toggle('off', v.paused); p.setAttribute('aria-label', v.paused ? w[2] : w[3]);
  }
  s.addEventListener('click', function () { v.muted = !v.muted; if (!v.muted) { v.currentTime = 0; held = false; play(); } draw(); });
  p.addEventListener('click', function () { held = !v.paused; if (held) v.pause(); else play(); });
  ['play', 'pause', 'volumechange'].forEach(function (e) { v.addEventListener(e, draw); });
  // plays only while it is on the screen
  new IntersectionObserver(function (e) { if (!e[e.length - 1].isIntersecting) v.pause(); else if (!held) play(); }, { threshold: .25 }).observe(b);
  draw();
})();
