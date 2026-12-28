/* the teacher's form: writes the answers into one WhatsApp message. Nothing is stored or sent anywhere else. */
(function () {
  var f = document.getElementById('tf'), out = document.getElementById('msg'), go = document.getElementById('send'), err = document.getElementById('err');
  function val(b) {
    var t = [].map.call(b.querySelectorAll('input:checked'), function (i) { return i.value; }).join(', ');
    var w = [].map.call(b.querySelectorAll('input[type=text],textarea'), function (i) { return i.value.trim(); }).filter(Boolean).join(', ');
    return [t, w].filter(Boolean).join(b.dataset.need === 'any' ? ', ' : '. ');
  }
  function lacks(b) { return b.dataset.need && !(b.dataset.need !== 'any' && b.querySelector('input[type=radio],input[type=checkbox]') ? b.querySelector('input:checked') : val(b)); }
  var blocks = [].slice.call(f.querySelectorAll('[data-k]')), tried = false;
  function draw() {
    var lines = blocks.map(function (b) { return [b.dataset.k, val(b)]; }), full = f.dataset.hi + '\n\n' + lines.filter(function (l) { return l[1]; }).map(function (l) { return l[0] + ': ' + l[1]; }).join('\n');
    out.textContent = f.dataset.hi;
    lines.forEach(function (l) { var p = document.createElement('p'), b = document.createElement('b'); b.textContent = l[0] + ': '; p.append(b, l[1] || '…'); if (!l[1]) p.className = 'no'; out.append(p); });
    go.href = 'https://wa.me/46790744097?text=' + encodeURIComponent(full);
    if (tried) check();
  }
  function check() {
    var bad = blocks.filter(lacks);
    blocks.forEach(function (b) { b.classList.toggle('bad', bad.indexOf(b) >= 0); });
    err.textContent = bad.length ? f.dataset.err + ' ' + bad.map(function (b) { return b.dataset.k.toLowerCase(); }).join(', ') : '';
    return bad[0];
  }
  f.addEventListener('input', draw); f.addEventListener('submit', function (e) { e.preventDefault(); });
  go.addEventListener('click', function (e) { tried = true; draw(); var b = check(); if (!b) return; e.preventDefault(); b.scrollIntoView({ block: 'center' }); var i = b.querySelector('input,textarea'); if (i) i.focus({ preventScroll: true }); });
  // coming from a vacancy card: the language is already chosen
  var l = { en: 'lang-0', ar: 'lang-1' }[new URLSearchParams(location.search).get('l')];
  if (l && !f.querySelector('[name=lang]:checked')) document.getElementById(l).checked = true;
  draw();
})();
