// Raspadita de la fecha (capa plateada que cubre toda la pieza) + lluvia de estrellitas al descubrirla
(function () {
  var wrap = document.querySelector(".scratch");
  if (!wrap) return;
  var canvas = wrap.querySelector(".scratch__canvas");
  var ctx = canvas.getContext("2d", { willReadFrequently: true });
  var w = 0, h = 0, dpr = 1;
  var started = false, revealed = false, drawing = false, last = null, moves = 0;
  var REVEAL_AT = 0.5; // proporción raspada para descubrir toda la pieza

  function roundRect(x, y, rw, rh, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + rw, y, x + rw, y + rh, r);
    ctx.arcTo(x + rw, y + rh, x, y + rh, r);
    ctx.arcTo(x, y + rh, x, y, r);
    ctx.arcTo(x, y, x + rw, y, r);
    ctx.closePath();
  }

  function star(x, y, s) {
    ctx.beginPath();
    ctx.moveTo(x, y - s);
    ctx.quadraticCurveTo(x, y, x + s, y);
    ctx.quadraticCurveTo(x, y, x, y + s);
    ctx.quadraticCurveTo(x, y, x - s, y);
    ctx.quadraticCurveTo(x, y, x, y - s);
    ctx.fill();
  }

  function paint() {
    var r = wrap.getBoundingClientRect();
    if (!r.width) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = r.width; h = r.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, w, h);

    var rad = w * 0.06;

    // plata cepillada con reflejos azulados (toda la pieza)
    var g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#eef1f7");
    g.addColorStop(0.2, "#aab3c6");
    g.addColorStop(0.38, "#f7f9fc");
    g.addColorStop(0.55, "#9aa6c2");
    g.addColorStop(0.72, "#e3e8f2");
    g.addColorStop(0.88, "#b3bdd3");
    g.addColorStop(1, "#f2f4f9");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // vetas del cepillado
    for (var y = 0; y < h; y += 2) {
      ctx.fillStyle = "rgba(255,255,255," + (Math.random() * 0.12).toFixed(3) + ")";
      ctx.fillRect(0, y, w, 1);
    }
    // brillitos
    for (var i = 0; i < w * h / 50; i++) {
      ctx.fillStyle = Math.random() < 0.6 ? "rgba(255,255,255,.7)" : "rgba(20,35,90,.18)";
      ctx.fillRect(Math.random() * w, Math.random() * h, 1, 1);
    }
    // estrellitas azul noche sueltas
    ctx.fillStyle = "rgba(13,22,64,.35)";
    for (var k = 0; k < 18; k++) star(Math.random() * w, Math.random() * h, w * (0.008 + Math.random() * 0.012));

    // marco
    var m = w * 0.05;
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = "rgba(255,255,255,.9)";
    roundRect(m, m, w - m * 2, h - m * 2, rad);
    ctx.stroke();
    ctx.strokeStyle = "rgba(13,22,64,.35)";
    roundRect(m + 5, m + 5, w - m * 2 - 10, h - m * 2 - 10, rad * 0.8);
    ctx.stroke();

    // textos, centrados en la pieza
    var cx = w / 2, cy = h * 0.47, s = Math.min(w, h * 0.62);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#0d1640";
    ctx.font = "500 " + Math.round(s * 0.04) + "px 'Montserrat', sans-serif";
    if ("letterSpacing" in ctx) ctx.letterSpacing = Math.round(s * 0.02) + "px";
    ctx.fillText("MIS XV · ALMA", cx, cy - s * 0.27);
    if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
    star(cx, cy - s * 0.17, s * 0.028);
    star(cx - s * 0.09, cy - s * 0.17, s * 0.016);
    star(cx + s * 0.09, cy - s * 0.17, s * 0.016);
    ctx.font = "500 " + Math.round(s * 0.095) + "px 'Cinzel', serif";
    if ("letterSpacing" in ctx) ctx.letterSpacing = Math.round(s * 0.02) + "px";
    ctx.fillText("RASPÁ ACÁ", cx, cy - s * 0.04);
    if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
    ctx.font = "400 " + Math.round(s * 0.115) + "px 'Great Vibes', cursive";
    ctx.fillText("y descubrí la fecha", cx, cy + s * 0.1);
  }

  /* ---------- Raspar ---------- */
  function point(e) {
    var r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (w / r.width), y: (e.clientY - r.top) * (h / r.height) };
  }

  function scratch(p) {
    ctx.globalCompositeOperation = "destination-out";
    ctx.strokeStyle = "#000";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = w * 0.2;
    ctx.beginPath();
    ctx.moveTo(last ? last.x : p.x, last ? last.y : p.y);
    ctx.lineTo(p.x + 0.01, p.y);
    ctx.stroke();
    last = p;
  }

  function clearedRatio() {
    var data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    var step = 16 * 4, clear = 0, total = 0;
    for (var i = 3; i < data.length; i += step) { total++; if (data[i] < 40) clear++; }
    return clear / total;
  }

  function reveal() {
    if (revealed) return;
    revealed = true;
    wrap.classList.add("is-revealed");
    document.body.classList.remove("date-locked"); // recién ahora se puede seguir bajando
    launchStars();
  }

  canvas.addEventListener("pointerdown", function (e) {
    if (revealed) return;
    drawing = true;
    last = null;
    started = true;
    try { canvas.setPointerCapture(e.pointerId); } catch (_e) {}
    scratch(point(e));
  });
  canvas.addEventListener("pointermove", function (e) {
    if (!drawing || revealed) return;
    scratch(point(e));
    if (++moves % 12 === 0 && clearedRatio() > REVEAL_AT) reveal();
  });
  function stop() {
    if (!drawing) return;
    drawing = false;
    last = null;
    if (!revealed && clearedRatio() > REVEAL_AT) reveal();
  }
  canvas.addEventListener("pointerup", stop);
  canvas.addEventListener("pointercancel", stop);

  // pintar cuando hay tamaño y las fuentes están listas; repintar solo si todavía no rasparon
  var lastWidth = 0;
  function refresh() {
    var cw = wrap.getBoundingClientRect().width;
    if (started || Math.abs(cw - lastWidth) < 2) return;
    lastWidth = cw;
    paint();
  }
  refresh();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { lastWidth = 0; refresh(); });
  window.addEventListener("resize", refresh);
  window.addEventListener("load", function () { lastWidth = 0; refresh(); });

  /* ---------- Lluvia de estrellitas plateadas y azuladas ---------- */
  function launchStars() {
    var c = document.createElement("canvas");
    c.className = "confetti";
    c.setAttribute("aria-hidden", "true");
    document.body.appendChild(c);
    var cx = c.getContext("2d");
    var vw = window.innerWidth, vh = window.innerHeight, pr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = vw * pr; c.height = vh * pr;
    cx.setTransform(pr, 0, 0, pr, 0, 0);

    var COLORES = ["#ffffff", "#ffffff", "#e8ecf3", "#d4d9e3", "#cfe0ff", "#a9c1ff"];
    var stars = [];
    for (var i = 0; i < 110; i++) {
      stars.push({
        x: Math.random() * vw,
        y: -20 - Math.random() * vh * 1.1,          // van entrando de a poco desde arriba
        vy: 70 + Math.random() * 110,                // caen despacio
        sway: Math.random() * Math.PI * 2, swaySpeed: 0.8 + Math.random() * 1.6, swayAmp: 10 + Math.random() * 25,
        size: 1.4 + Math.random() * 2.6,
        rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 1.6,
        tw: Math.random() * Math.PI * 2, twSpeed: 3 + Math.random() * 5,
        color: COLORES[Math.floor(Math.random() * COLORES.length)]
      });
    }

    // estrella de cuatro puntas con brillo
    function drawStar(s) {
      var r = s.size;
      cx.beginPath();
      cx.moveTo(0, -r * 1.6);
      cx.quadraticCurveTo(r * 0.18, -r * 0.18, r * 1.6, 0);
      cx.quadraticCurveTo(r * 0.18, r * 0.18, 0, r * 1.6);
      cx.quadraticCurveTo(-r * 0.18, r * 0.18, -r * 1.6, 0);
      cx.quadraticCurveTo(-r * 0.18, -r * 0.18, 0, -r * 1.6);
      cx.closePath();
      cx.fill();
    }

    var prev = performance.now(), t0 = prev;
    function frame(now) {
      var dt = Math.min((now - prev) / 1000, 0.05);
      prev = now;
      var t = (now - t0) / 1000;
      cx.clearRect(0, 0, vw, vh);
      var alive = 0;
      var fade = Math.max(0, Math.min(1, (8 - t) / 1.5));
      for (var k = 0; k < stars.length; k++) {
        var s = stars[k];
        s.y += s.vy * dt;
        s.sway += s.swaySpeed * dt;
        s.rot += s.vr * dt;
        s.tw += s.twSpeed * dt;
        if (s.y > vh + 30) continue;
        alive++;
        var twinkle = 0.55 + 0.45 * Math.abs(Math.sin(s.tw));
        cx.save();
        cx.globalAlpha = fade * twinkle;
        cx.translate(s.x + Math.sin(s.sway) * s.swayAmp, s.y);
        cx.rotate(s.rot);
        cx.shadowColor = "rgba(160,190,255,.9)";
        cx.shadowBlur = s.size * 2.2;
        cx.fillStyle = s.color;
        drawStar(s);
        cx.restore();
      }
      if (alive && fade > 0) requestAnimationFrame(frame);
      else c.remove();
    }
    requestAnimationFrame(frame);
  }
})();
