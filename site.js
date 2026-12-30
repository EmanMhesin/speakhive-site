(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // fade sections in as they scroll into view
  var els = document.querySelectorAll('.rv, .phone, .phases, .topics');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.15 });
    els.forEach(function (el) { io.observe(el); });
  } else els.forEach(function (el) { el.classList.add('in'); });

  // the WhatsApp button in the header appears once the reader has come to "how to start"
  var late = document.querySelector('.btn.late'), how = document.getElementById('how');
  if (late && how) {
    var show = function () { if (how.getBoundingClientRect().top < innerHeight * .8) { late.classList.add('in'); removeEventListener('scroll', show); } };
    addEventListener('scroll', show, { passive: true }); show();
  }

  // one or two lessons a week: the chosen card opens its own explanation below (without scripts both are shown)
  var picks = document.querySelectorAll('.tbtn');
  // nothing is chosen at first; a card opens its explanation, a second click closes it
  function choose(b) {
    picks.forEach(function (p) {
      var on = p === b; p.closest('.pace').classList.toggle('on', on); p.setAttribute('aria-expanded', on);
      document.getElementById(p.getAttribute('aria-controls')).classList.toggle('open', on);
    });
  }
  picks.forEach(function (b) {
    b.addEventListener('click', function () {
      if (b.getAttribute('aria-expanded') === 'true') return choose(null);
      choose(b); document.getElementById(b.getAttribute('aria-controls')).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  // hero: greetings take turns in the big hexagon
  var gs = document.querySelectorAll('.greet .g'), gi = 0;
  if (gs.length) {
    gs[0].classList.add('on');
    if (!reduce) setInterval(function () { gs[gi].classList.remove('on'); gi = (gi + 1) % gs.length; gs[gi].classList.add('on'); }, 2200);
  }

  // hard grammar: a word (or a sentence) opens its explanation
  document.querySelectorAll('[data-hard]').forEach(function (c) {
    var bs = c.querySelectorAll('.hw');
    bs.forEach(function (b) { b.addEventListener('click', function () {
      bs.forEach(function (o) { o.setAttribute('aria-pressed', o === b); });
      c.querySelectorAll('[data-p]').forEach(function (p) { p.hidden = p.dataset.p !== b.dataset.x; });
    }); });
  });

  // real lesson screens: both laptops change slides together; a click on a caption jumps
  document.querySelectorAll('.lv').forEach(function (lv) {
    var sl = lv.querySelectorAll('.slide'), cp = lv.querySelectorAll('.caps li'), prog = lv.querySelector('.prog i'), cur = +lv.dataset.start || 0, STEP = 3800, timer = null;
    function show(i) {
      cur = i;
      sl.forEach(function (s, j) { s.classList.toggle('on', j === i); });
      cp.forEach(function (c, j) { c.classList.toggle('on', j === i); });
      if (prog && !reduce) { prog.style.transition = 'none'; prog.style.width = '0'; void prog.offsetWidth; prog.style.transition = 'width ' + STEP + 'ms linear'; prog.style.width = '100%'; }
    }
    function play() { stop(); if (!reduce) timer = setInterval(function () { show((cur + 1) % sl.length); }, STEP); }
    function stop() { if (timer) clearInterval(timer); timer = null; }
    cp.forEach(function (c, j) { c.addEventListener('click', function () { show(j); play(); }); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { show(cur); play(); } else stop(); }); }, { threshold: 0.3 }).observe(lv);
    else { show(0); play(); }
  });

  // homework phones: scroll exactly to the end of each page
  document.querySelectorAll('.phone2 img').forEach(function (img) {
    function set() { var box = img.parentNode.clientHeight, h = img.clientHeight; if (h > box) img.style.setProperty('--end', (box - h) + 'px'); }
    if (img.complete) set(); else img.addEventListener('load', set);
    window.addEventListener('resize', set);
  });

  // bees: flown by script so they can speed up; hover (or tap) the honeycomb and they rush, dropping pollen
  var comb = document.querySelector('.comb');
  if (comb && !reduce && CSS.supports && CSS.supports('offset-distance', '0%')) {
    var bees = [].slice.call(comb.querySelectorAll('.bee')).map(function (b, i) { return { el: b, d: i * 30, v: [6.2, 4.8, 8.5][i] || 6 }; });
    var boost = 1, target = 1, last = performance.now(), sinceDrop = 0;
    function frame(t) {
      var dt = Math.min(64, t - last) / 1000; last = t;
      boost += (target - boost) * Math.min(1, dt * 4);
      sinceDrop += dt;
      bees.forEach(function (b) {
        b.d = (b.d + b.v * boost * dt) % 100;
        b.el.style.offsetDistance = b.d + '%';
      });
      if (boost > 1.6 && sinceDrop > 0.09) { sinceDrop = 0; bees.forEach(drop); }
      requestAnimationFrame(frame);
    }
    function drop(b) {
      var cr = comb.getBoundingClientRect(), r = b.el.getBoundingClientRect(), p = document.createElement('span');
      p.className = 'pollen';
      p.style.left = (r.left - cr.left + r.width * 0.3) + 'px'; p.style.top = (r.top - cr.top + r.height * 0.7) + 'px';
      p.style.setProperty('--dx', (Math.random() * 40 - 20) + 'px'); p.style.setProperty('--dy', (20 + Math.random() * 40) + 'px');
      comb.appendChild(p); setTimeout(function () { p.remove(); }, 1300);
    }
    comb.addEventListener('mouseenter', function () { target = 3.2; comb.classList.add('turbo'); });
    comb.addEventListener('mouseleave', function () { target = 1; comb.classList.remove('turbo'); });
    comb.addEventListener('click', function () { target = 3.2; comb.classList.add('turbo'); setTimeout(function () { target = 1; comb.classList.remove('turbo'); }, 2500); });
    requestAnimationFrame(frame);
  }

  // explanations: hover on a computer, tap on a phone
  document.querySelectorAll('.tip').forEach(function (b) {
    b.addEventListener('click', function (ev) {
      ev.stopPropagation();
      var was = b.classList.contains('open');
      document.querySelectorAll('.tip.open').forEach(function (x) { x.classList.remove('open'); });
      if (!was) {
        b.classList.add('open');
        // keep the hint inside the screen on a phone
        var tt = b.querySelector('.tt');
        if (tt) {
          tt.style.translate = 'none';
          var r = tt.getBoundingClientRect(), w = document.documentElement.clientWidth, dx = 0;
          if (r.right > w - 8) dx = w - 8 - r.right;
          if (r.left + dx < 8) dx = 8 - r.left;
          tt.style.translate = dx + 'px 0';
        }
      }
    });
  });
  document.addEventListener('click', function () { document.querySelectorAll('.tip.open').forEach(function (x) { x.classList.remove('open'); }); });
})();

document.querySelectorAll('a.lang').forEach(function(a){a.addEventListener('click',function(){try{localStorage.setItem('sh_lang',a.getAttribute('lang'))}catch(e){}})});
