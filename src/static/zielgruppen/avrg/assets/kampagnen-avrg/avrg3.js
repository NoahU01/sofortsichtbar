/* AVRG · Black Week 3.0 (Noah, 22.11.2026) – Verhalten der Seite /zielgruppen/avrg-3 */

/* Sichtbarkeit: Abschnitte bekommen .ist-sichtbar, sobald sie ins Bild kommen (Animationen starten erst dann) */
(function () {
  var ziele = document.querySelectorAll('[data-n3-pl], [data-n3-schritte]');
  if (!('IntersectionObserver' in window)) { ziele.forEach(function (z) { z.classList.add('ist-sichtbar'); }); return; }
  var io = new IntersectionObserver(function (e) { e.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('ist-sichtbar'); io.unobserve(x.target); } }); }, { threshold: .25 });
  ziele.forEach(function (z) { io.observe(z); });
})();

/* Konfigurator: echte Landingpage live im MacBook und im iPhone, sie läuft langsam von oben nach unten durch (Daniel, 09.12.2026).
   Farbe per Hex-Code oder Farbfeld. */
(function () {
  var k = document.querySelector('[data-n3-konfig]'); if (!k) return;
  var feld = k.querySelector('[data-n3-feld]'), punkt = k.querySelector('[data-n3-punkt]'), hexFeld = k.querySelector('[data-n3-hex]');
  var LP = '/zielgruppen/avrg/vorschau/landingpage-', stil = '3';
  var farbe;                                         /* { h, s, l, hex? } – hex bleibt exakt, wenn er eingegeben oder gewählt wurde */
  var L_OBEN = 82, L_UNTEN = 14, S_FELD = 78;       /* Farbfeld: x = Farbton, y = Helligkeit */

  function begrenzen(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function hslZuRgb(h, s, l) { s /= 100; l /= 100; var f = function (n) { var k2 = (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return l - a * Math.max(-1, Math.min(k2 - 3, 9 - k2, 1)); }; return [f(0), f(8), f(4)]; }
  function rgbZuHex(rgb) { return rgb.map(function (v) { var x = Math.round(v * 255).toString(16); return x.length < 2 ? '0' + x : x; }).join('').toUpperCase(); }
  function hexZuHsl(hex) {
    var r = parseInt(hex.slice(0, 2), 16) / 255, g = parseInt(hex.slice(2, 4), 16) / 255, b = parseInt(hex.slice(4, 6), 16) / 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, h = 0, s = 0, d = max - min;
    if (d) { s = d / (1 - Math.abs(2 * l - 1)); h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360; }
    return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100), hex: hex.toUpperCase() };
  }
  function lum(rgb) { var c = rgb.map(function (v) { return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }
  function hsl(h, s, l) { return 'hsl(' + h + ' ' + s + '% ' + begrenzen(l, 0, 100) + '%)'; }

  farbe = hexZuHsl('11708A');
  function vars() {
    var h = farbe.h, s = farbe.s, l = farbe.l, rgb = hslZuRgb(h, s, l), hellGrund = lum(rgb) > .42;
    var rgbT = rgb.map(function (v) { return Math.round(v * 255); }).join(',');
    return { '--rot': hsl(h, s, l), '--rot-dunkel': hsl(h, s, l - 8), '--rot-text': hellGrund ? hsl(h, s, Math.min(l, 34)) : hsl(h, s, l),
      '--rot-hell': hsl(h, s, Math.max(l, 62)), '--rot-betont': hellGrund ? hsl(h, s, 20) : hsl(h, s, 86), '--rot-glut': 'rgba(' + rgbT + ',.38)',
      '--rot-schatten': 'rgba(' + rgbT + ',.45)', '--auf-rot': hellGrund ? '#111' : '#fff', '--auf-rot-leise': hellGrund ? 'rgba(17,17,17,.78)' : 'rgba(255,255,255,.86)',
      '--auf-rot-rand': hellGrund ? 'rgba(17,17,17,.4)' : 'rgba(255,255,255,.55)', '--auf-rot-linie': hellGrund ? 'rgba(17,17,17,.2)' : 'rgba(255,255,255,.3)',
      farbe: farbe.hex ? '#' + farbe.hex : hsl(h, s, l), auf: hellGrund ? '#111' : '#fff', hex: farbe.hex || rgbZuHex(rgb) };
  }

  function faerben(fr) {
    try { var d = fr.contentDocument; if (!d || !d.documentElement) return; var v = vars(); Object.keys(v).forEach(function (n) { if (n.indexOf('--') === 0) d.documentElement.style.setProperty(n, v[n]); }); } catch (e) {}
  }
  function vorbereiten(fr) {
    try {
      var d = fr.contentDocument;
      d.querySelectorAll('img[src*="logo-platzhalter"]').forEach(function (i) { i.src = '/zielgruppen/avrg/assets/kampagnen-avrg/black-week/dein-logo.svg'; });
      var w = d.createTreeWalker(d.body, NodeFilter.SHOW_TEXT), n; while ((n = w.nextNode())) n.nodeValue = n.nodeValue.replace(/15(\s| )Minuten/g, '30$1Minuten');
      var st = d.createElement('style'); st.textContent = 'html,body{overflow:hidden!important}*{scroll-behavior:auto!important}'; d.head.appendChild(st);
    } catch (e) {}
    faerben(fr); hoehe(fr); setTimeout(function () { hoehe(fr); }, 1500); fr.classList.add('ist-geladen'); if (boxen.some(function (b) { return b.frames[stil] === fr; }) && start) vonVorn(); sichtbar();
  }
  /* Alle drei Designs werden je Gerät einmal geladen und liegen übereinander. Ein Klick schaltet nur um – ohne Nachladen.
     Bis eine Seite geladen ist, steht das Standbild im Bildschirm. Geladen wird erst, wenn der Abschnitt in die Nähe kommt. */
  var rahmen = [], boxen = [], NR = ['1', '2', '3'];
  /* Jede Vorschau bekommt ihre volle Inhaltshöhe und wird im Gerät nach oben geschoben (statt in ihr zu scrollen).
     So zeigen Safari auf dem iPhone, Chrome und Firefox dasselbe – Safari zieht eingebettete Seiten sonst selbst auf volle Höhe. */
  function hoehe(fr) { try { var h = fr.contentDocument.documentElement.scrollHeight; if (h > 0) fr.style.height = h + 'px'; } catch (e) {} }
  document.querySelectorAll('#n3 [data-b2-live]').forEach(function (box) {
    var breite = +(box.getAttribute('data-b2-breite') || 1440);
    var b = { box: box, breite: breite, sicht: breite < 800 ? 844 : 900, sk: 1, img: box.querySelector('img'), frames: {}, tempo: breite < 800 ? .22 : .3, versatz: 0 };   /* tempo: Bildschirmhöhen pro Sekunde */
    NR.forEach(function (nr) {
      var fr = document.createElement('iframe');
      fr.setAttribute('title', 'Vorschau der Landingpage'); fr.setAttribute('aria-hidden', 'true'); fr.setAttribute('tabindex', '-1'); fr.setAttribute('scrolling', 'no');
      fr.style.width = breite + 'px'; fr.style.height = (breite < 800 ? 844 : 900) + 'px';
      fr.addEventListener('load', function () { if (fr.getAttribute('src')) vorbereiten(fr); });
      box.appendChild(fr); rahmen.push(fr); b.frames[nr] = fr;
    });
    var passen = function () { b.sk = box.clientWidth / breite; NR.forEach(function (nr) { b.frames[nr].style.transform = 'scale(' + b.sk + ') translateY(' + (-(b.frames[nr].y || 0)) + 'px)'; }); };
    if (window.ResizeObserver) new ResizeObserver(passen).observe(box); passen();
    boxen.push(b);
  });
  function sichtbar() {
    boxen.forEach(function (b) {
      if (b.img) { var bild = b.img.getAttribute('src').replace(/lp\d-sofort/, 'lp' + stil + '-sofort'); if (b.img.getAttribute('src') !== bild) b.img.setAttribute('src', bild); }
      NR.forEach(function (nr) { var fr = b.frames[nr]; fr.classList.toggle('ist-an', nr === stil && fr.classList.contains('ist-geladen')); });
    });
  }
  /* Gewähltes Design zuerst (MacBook und iPhone), die anderen beiden direkt danach */
  var geladen = false;
  function laden() {
    if (geladen) return; geladen = true;
    var reihe = [stil].concat(NR.filter(function (nr) { return nr !== stil; }));
    boxen.forEach(function (b) { reihe.forEach(function (nr, i) {
      var fr = b.frames[nr];
      var los = function () { fr.src = LP + nr + '/?farbe=sofort&vorschau'; };
      if (i === 0) los(); else b.frames[reihe[0]].addEventListener('load', los, { once: true });
    }); });
    sichtbar();
  }
  /* Durchlauf: die sichtbare Seite rollt langsam nach unten und wieder hoch, oben und unten kurz Pause */
  var laeuft = false, start = 0;
  /* Neues Design: Durchlauf beginnt oben, damit man sieht, dass eine andere Seite da ist (Daniel, 09.12.2026) */
  function vonVorn() {
    start = performance.now();
    boxen.forEach(function (b) { NR.forEach(function (nr) { var fr = b.frames[nr]; fr.y = 0; fr.style.transform = 'scale(' + b.sk + ') translateY(0px)'; }); });
  }
  function lage(t, dauer) {
    var p = (t % (2 * dauer)) / dauer, halt = .08;              /* 0–1 runter, 1–2 hoch */
    var x = p <= 1 ? p : 2 - p;
    x = Math.max(0, Math.min(1, (x - halt) / (1 - 2 * halt)));
    return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  }
  function schritt(jetzt) {
    if (!laeuft) return;
    boxen.forEach(function (b) {
      var fr = b.frames[stil];
      if (!fr.classList.contains('ist-geladen')) return;
      var max = fr.offsetHeight - b.sicht; if (max <= 0) return;
      var dauer = Math.max(8000, max / b.sicht / b.tempo * 1000);   /* gleich ruhig, egal wie lang die Seite ist */
      fr.y = Math.round(max * lage(jetzt - start + b.versatz, dauer));
      fr.style.transform = 'scale(' + b.sk + ') translateY(' + (-fr.y) + 'px)';
    });
    requestAnimationFrame(schritt);
  }
  var reduziert = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { e.forEach(function (x) { if (x.isIntersecting) laden(); }); }, { rootMargin: '900px 0px' }).observe(k);
    new IntersectionObserver(function (e) { e.forEach(function (x) {
      if (x.isIntersecting && !laeuft && !reduziert) { laeuft = true; if (!start) start = performance.now(); requestAnimationFrame(schritt); }
      else if (!x.isIntersecting) laeuft = false;
    }); }).observe(k);
  } else { laden(); }

  function zeige(quelle) {
    var v = vars();
    document.getElementById('n3').style.setProperty('--n3-farbe', v.farbe);
    document.getElementById('n3').style.setProperty('--n3-auf-farbe', v.auf);
    document.querySelectorAll('#n3 [data-n3-farbpunkt]').forEach(function (i) { i.style.background = v.farbe; });
    /* Punkt im Feld */
    var x = farbe.h / 359, y = begrenzen((L_OBEN - farbe.l) / (L_OBEN - L_UNTEN), 0, 1);
    punkt.style.left = (x * 100) + '%'; punkt.style.top = (y * 100) + '%'; punkt.style.background = v.farbe;
    feld.setAttribute('aria-valuetext', '#' + v.hex);
    if (quelle !== 'hex') { hexFeld.value = v.hex; hexFeld.classList.remove('ist-falsch'); }
    k.querySelectorAll('[data-b2-stil]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-b2-stil') === stil ? 'true' : 'false'); });
    document.querySelectorAll('#n3 [data-b2-schritt-stil]').forEach(function (sp) { sp.classList.toggle('an', sp.getAttribute('data-b2-schritt-stil') === stil); });
    rahmen.forEach(faerben);
  }

  /* Farbfeld: ziehen mit Maus oder Finger, Pfeiltasten */
  function ausFeld(e) {
    var r = feld.getBoundingClientRect();
    var x = begrenzen((e.clientX - r.left) / r.width, 0, 1), y = begrenzen((e.clientY - r.top) / r.height, 0, 1);
    farbe = { h: Math.round(x * 359), s: S_FELD, l: Math.round(L_OBEN - y * (L_OBEN - L_UNTEN)) };
    zeige('feld');
  }
  feld.addEventListener('pointerdown', function (e) { feld.setPointerCapture(e.pointerId); feld.classList.add('ist-aktiv'); ausFeld(e); });
  feld.addEventListener('pointermove', function (e) { if (feld.hasPointerCapture(e.pointerId)) ausFeld(e); });
  feld.addEventListener('pointerup', function () { feld.classList.remove('ist-aktiv'); });
  feld.addEventListener('keydown', function (e) {
    var d = e.shiftKey ? 10 : 2, f = { h: farbe.h, s: farbe.s, l: farbe.l };
    if (e.key === 'ArrowLeft') f.h = (f.h - d + 360) % 360; else if (e.key === 'ArrowRight') f.h = (f.h + d) % 360;
    else if (e.key === 'ArrowUp') f.l = begrenzen(f.l + d, L_UNTEN, L_OBEN); else if (e.key === 'ArrowDown') f.l = begrenzen(f.l - d, L_UNTEN, L_OBEN); else return;
    e.preventDefault(); farbe = f; zeige('feld');
  });

  /* Hex-Code: übernimmt, sobald sechs gültige Zeichen dastehen */
  hexFeld.addEventListener('input', function () {
    var w = hexFeld.value.replace(/[^0-9a-f]/gi, '').slice(0, 6);
    if (hexFeld.value !== w) hexFeld.value = w;
    if (w.length === 3) w = w.split('').map(function (c) { return c + c; }).join('');
    var ok = w.length === 6; hexFeld.classList.toggle('ist-falsch', !ok && hexFeld.value.length > 0);
    if (ok) { farbe = hexZuHsl(w); zeige('hex'); }
  });
  hexFeld.addEventListener('blur', function () { hexFeld.value = vars().hex; hexFeld.classList.remove('ist-falsch'); });

  k.querySelectorAll('[data-b2-stil]').forEach(function (b) { b.addEventListener('click', function () { stil = b.getAttribute('data-b2-stil'); vonVorn(); sichtbar(); zeige(); }); });
  zeige();
})();
