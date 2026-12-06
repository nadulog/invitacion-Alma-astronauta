// Efectos al hacer scroll: estrellas fugaces + astronauta que salta de lado a lado por la invitación
(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var body = document.body;

  /* ---------- Estrellas fugaces ---------- */
  var sky = document.createElement("div");
  sky.className = "shooting-sky";
  sky.setAttribute("aria-hidden", "true");
  body.appendChild(sky);

  var lastY = window.scrollY, travelled = 0, lastShot = 0;
  var NEXT_AFTER = 260; // px scrolleados entre una estrella fugaz y la siguiente (aprox.)
  var nextAt = NEXT_AFTER;

  function pageBox() {
    var main = document.querySelector(".invitation");
    var r = main.getBoundingClientRect();
    return { left: r.left, width: r.width };
  }

  function shoot() {
    var box = pageBox(), vh = window.innerHeight;
    var toRight = Math.random() < 0.5;
    var angle = (18 + Math.random() * 22) * Math.PI / 180;       // inclinación hacia abajo
    var len = box.width * (0.18 + Math.random() * 0.14);         // largo de la estela
    var dist = box.width * (0.45 + Math.random() * 0.3);         // recorrido
    var x = box.left + box.width * (toRight ? 0.05 + Math.random() * 0.45 : 0.5 + Math.random() * 0.45);
    var y = vh * (0.06 + Math.random() * 0.45);
    var dx = Math.cos(angle) * dist * (toRight ? 1 : -1), dy = Math.sin(angle) * dist;
    var deg = (toRight ? angle : Math.PI - angle) * 180 / Math.PI;

    var s = document.createElement("span");
    s.className = "shooting-star";
    s.style.width = len + "px";
    s.style.left = (x - len) + "px";
    s.style.top = y + "px";
    sky.appendChild(s);
    var dur = 900 + Math.random() * 500;
    var anim = s.animate([
      { transform: "translate(0,0) rotate(" + deg + "deg) scaleX(.2)", opacity: 0 },
      { opacity: 1, offset: 0.15 },
      { transform: "translate(" + dx * 0.7 + "px," + dy * 0.7 + "px) rotate(" + deg + "deg) scaleX(1)", opacity: 1, offset: 0.7 },
      { transform: "translate(" + dx + "px," + dy + "px) rotate(" + deg + "deg) scaleX(.6)", opacity: 0 }
    ], { duration: dur, easing: "cubic-bezier(.3,.6,.4,1)" });
    anim.onfinish = function () { s.remove(); };
  }

  window.addEventListener("scroll", function () {
    var y = window.scrollY;
    travelled += Math.abs(y - lastY);
    lastY = y;
    if (body.classList.contains("intro-open")) return;
    var now = performance.now();
    if (travelled >= nextAt && now - lastShot > 650) {
      shoot();
      lastShot = now;
      travelled = 0;
      nextAt = NEXT_AFTER * (0.7 + Math.random() * 0.8);
    }
  }, { passive: true });

  /* ---------- Astronauta saltarina ---------- */
  var astro = document.createElement("div");
  astro.className = "astro-buddy";
  astro.setAttribute("aria-hidden", "true");
  astro.innerHTML =
    '<div class="astro-buddy__body">' +
    '<svg viewBox="0 0 64 80">' +
      '<defs>' +
        '<linearGradient id="ab-suit" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#a9b2c6"/></linearGradient>' +
        '<linearGradient id="ab-visor" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7fa2ff"/><stop offset=".5" stop-color="#1d2a6b"/><stop offset="1" stop-color="#070a24"/></linearGradient>' +
      '</defs>' +
      // pelo suelto que flota
      '<path d="M18 22 C 6 26, 4 40, 10 50 C 12 42, 14 36, 20 32 Z" fill="#5a3b2a"/>' +
      // mochila
      '<rect x="40" y="34" width="12" height="20" rx="4" fill="#8f99ae"/>' +
      // brazos
      '<rect x="8" y="36" width="9" height="20" rx="4.5" fill="url(#ab-suit)" transform="rotate(35 12 40)"/>' +
      '<rect x="45" y="34" width="9" height="20" rx="4.5" fill="url(#ab-suit)" transform="rotate(-40 49 38)"/>' +
      '<circle cx="5" cy="52" r="4" fill="#8f99ae"/><circle cx="59" cy="48" r="4" fill="#8f99ae"/>' +
      // cuerpo
      '<rect x="18" y="32" width="28" height="30" rx="11" fill="url(#ab-suit)"/>' +
      '<rect x="25" y="40" width="14" height="9" rx="2.5" fill="#d6dbe6"/>' +
      '<circle cx="29" cy="44.5" r="1.8" fill="#3b5bc4"/><circle cx="35" cy="44.5" r="1.8" fill="#a9c1ff"/>' +
      // piernas
      '<rect x="20" y="56" width="10" height="16" rx="5" fill="url(#ab-suit)" transform="rotate(10 25 60)"/>' +
      '<rect x="34" y="56" width="10" height="16" rx="5" fill="url(#ab-suit)" transform="rotate(-14 39 60)"/>' +
      '<rect x="17" y="68" width="12" height="7" rx="3.5" fill="#8f99ae" transform="rotate(10 23 71)"/>' +
      '<rect x="36" y="67" width="12" height="7" rx="3.5" fill="#8f99ae" transform="rotate(-14 42 70)"/>' +
      // casco
      '<circle cx="32" cy="20" r="17" fill="url(#ab-suit)"/>' +
      '<ellipse cx="33" cy="21" rx="12" ry="10" fill="url(#ab-visor)"/>' +
      '<ellipse cx="28" cy="17" rx="4" ry="2.2" fill="#fff" opacity=".6" transform="rotate(-25 28 17)"/>' +
      '<circle cx="38" cy="25" r="1" fill="#fff" opacity=".8"/>' +
    '</svg>' +
    '</div>';
  body.appendChild(astro);

  // Saltos "lunares": el scroll decide hacia dónde va, pero cada salto dura lo suyo
  // (sube despacio, queda suspendida arriba y baja flotando), sin importar lo rápido que se deslice.
  var STEP = 0.8;          // un aterrizaje nuevo cada 0,8 pantallas scrolleadas
  var HOP = 0.13;          // altura del salto (proporción de la pantalla)
  var JUMP_MS = 2800;      // duración de cada salto
  var CROUCH_MS = 350;     // se agacha antes de despegar
  function landingX(i) {
    var r = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1; // pseudoaleatorio fijo
    return i % 2 === 0 ? 0.08 + r * 0.16 : 0.76 + r * 0.16;
  }
  function landingY(i) {
    var r = Math.abs(Math.sin(i * 78.233) * 12345.678) % 1;
    return 0.6 + r * 0.16;
  }

  var at = 0;              // aterrizaje donde está parada
  var jump = null;         // salto en curso: { from, to, start }
  var landedAt = -9999;    // momento del último aterrizaje (para el polvito)
  var t0 = performance.now();

  function dust(x, y, size) {
    for (var i = 0; i < 7; i++) {
      var d = document.createElement("span");
      d.className = "moon-dust";
      d.style.left = (x + size / 2) + "px";
      d.style.top = (y + size * 0.98) + "px";
      sky.appendChild(d);
      var dx = (Math.random() - 0.5) * size * 1.4, dy = -Math.random() * size * 0.35;
      var a = d.animate([
        { transform: "translate(-50%,-50%) scale(.4)", opacity: 0.9 },
        { transform: "translate(calc(-50% + " + dx + "px), calc(-50% + " + dy + "px)) scale(1.3)", opacity: 0 }
      ], { duration: 1400 + Math.random() * 600, easing: "cubic-bezier(.2,.7,.4,1)" });
      a.onfinish = function () { this.effect.target.remove(); };
    }
  }

  function frame(now) {
    var vh = window.innerHeight;
    var target = Math.max(0, Math.round(window.scrollY / (vh * STEP)));
    var box = pageBox();
    var size = Math.min(box.width * 0.13, 62);
    var t = (now - t0) / 1000;

    // si está quieta y el scroll la "llama" a otro lado, salta (de a un aterrizaje por vez,
    // o directo si quedó muy atrás)
    if (!jump && target !== at && now - landedAt > 500) {
      var to = Math.abs(target - at) > 2 ? target : at + (target > at ? 1 : -1);
      jump = { from: at, to: to, start: now };
    }

    var x, y, tilt, squash = 1, dir;
    if (jump) {
      var el = now - jump.start;
      var x0 = landingX(jump.from), x1 = landingX(jump.to);
      var y0 = landingY(jump.from), y1 = landingY(jump.to);
      dir = x1 > x0 ? 1 : -1;
      if (el < CROUCH_MS) {
        // se agacha despacito antes de despegar
        var c = el / CROUCH_MS;
        squash = 1 - Math.sin(c * Math.PI / 2) * 0.12;
        x = x0; y = vh * y0;
        tilt = dir * c * 6;
      } else {
        var f = Math.min(1, (el - CROUCH_MS) / JUMP_MS);
        // avance horizontal suave y parábola de baja gravedad (más tiempo arriba)
        var ex = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
        var lift = Math.pow(Math.sin(Math.PI * f), 0.75);
        x = x0 + (x1 - x0) * ex;
        y = vh * (y0 + (y1 - y0) * ex) - lift * HOP * vh;
        tilt = dir * (6 + Math.sin(Math.PI * f) * 8) * (1 - f) + Math.sin(t * 0.9) * 3;
        squash = f < 0.1 ? 0.88 + f * 1.2 : 1;
        if (f >= 1) {
          at = jump.to;
          jump = null;
          landedAt = now;
          dust(box.left + box.width * x1 - size / 2, vh * y1 - size, size);
        }
      }
      x = box.left + box.width * x - size / 2;
      y = y - size;
    } else {
      // parada: flota apenas, como en gravedad baja
      dir = landingX(at + 1) > landingX(at) ? 1 : -1;
      var sinceLand = (now - landedAt) / 1000;
      squash = sinceLand < 0.4 ? 0.9 + sinceLand * 0.25 : 1;   // amortigua el aterrizaje
      x = box.left + box.width * landingX(at) - size / 2;
      y = vh * landingY(at) - size + Math.sin(t * 1.2) * 3;
      tilt = Math.sin(t * 0.9) * 4;
    }

    astro.style.width = size + "px";
    astro.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)";
    astro.firstChild.style.transform =
      "rotate(" + tilt.toFixed(1) + "deg) scale(" + dir + "," + squash.toFixed(3) + ")";
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
