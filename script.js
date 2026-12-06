(function () {
  var body = document.body;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Fondo de estrellas (se ve en la intro y a los costados en pantallas grandes) */
  var canvas = document.querySelector(".starfield");
  var ctx = canvas.getContext("2d");
  var stars = [];
  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    stars = [];
    var count = Math.round((innerWidth * innerHeight) / 3500);
    for (var i = 0; i < count; i++) {
      stars.push({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: Math.random() * 1.3 + 0.3, p: Math.random() * 6.28, s: Math.random() * 0.02 + 0.004 });
    }
  }
  function draw() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ctx.fillStyle = "#fff";
    for (var i = 0; i < stars.length; i++) {
      var st = stars[i];
      st.p += st.s;
      ctx.globalAlpha = 0.3 + Math.abs(Math.sin(st.p)) * 0.7;
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r, 0, 6.283);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (!reduceMotion) requestAnimationFrame(draw);
  }
  resize();
  addEventListener("resize", resize);
  draw();

  /* Destellos sobre las piezas (coordenadas en píxeles de 941×1672) */
  document.querySelectorAll("[data-twinkles]").forEach(function (panel) {
    var stage = panel.querySelector(".panel__stage");
    var img = stage.querySelector("img");
    var w = +img.getAttribute("width"), h = +img.getAttribute("height");
    panel.getAttribute("data-twinkles").trim().split(/\s+/).forEach(function (pair, i) {
      var xy = pair.split(",");
      var s = document.createElement("span");
      s.className = "twinkle";
      s.setAttribute("aria-hidden", "true");
      s.style.left = (xy[0] / w * 100) + "%";
      s.style.top = (xy[1] / h * 100) + "%";
      s.style.animationDelay = (i * 0.9 + Math.random() * 0.6).toFixed(2) + "s";
      stage.appendChild(s);
    });
  });

  /* Música */
  var audio = document.getElementById("backgroundMusic");
  var toggle = document.querySelector(".audio-toggle");
  function setPlaying(playing) {
    body.classList.toggle("is-playing", playing);
    toggle.setAttribute("aria-pressed", String(playing));
    toggle.setAttribute("aria-label", playing ? "Pausar música" : "Reproducir música");
  }
  function play() {
    var p = audio.play();
    if (p && p.then) p.then(function () { setPlaying(true); }, function () { setPlaying(false); });
  }
  function toggleMusic() {
    if (audio.paused) play(); else { audio.pause(); setPlaying(false); }
  }
  toggle.addEventListener("click", toggleMusic);
  document.querySelectorAll("[data-toggle-music]").forEach(function (el) { el.addEventListener("click", toggleMusic); });

  /* Intro */
  var intro = document.querySelector(".intro");
  function enter(withMusic) {
    if (withMusic) play();
    intro.classList.add("is-leaving");
    body.classList.remove("intro-open");
    window.scrollTo(0, 0);
  }
  document.querySelector("[data-enter-with-music]").addEventListener("click", function () { enter(true); });
  document.querySelector("[data-enter-without-music]").addEventListener("click", function () { enter(false); });

  /* Cuenta regresiva */
  var target = new Date(body.getAttribute("data-event-date")).getTime();
  var units = {};
  document.querySelectorAll("[data-unit]").forEach(function (el) { units[el.getAttribute("data-unit")] = el; });
  function pad(n) { return String(n).padStart(2, "0"); }
  function updateCountdown() {
    var s = Math.floor(Math.max(0, target - Date.now()) / 1000);
    units.days.textContent = pad(Math.floor(s / 86400));
    units.days.classList.toggle("is-long", units.days.textContent.length > 2);
    units.hours.textContent = pad(Math.floor((s % 86400) / 3600));
    units.minutes.textContent = pad(Math.floor((s % 3600) / 60));
    units.seconds.textContent = pad(s % 60);
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* Agregar al calendario: iPhone descarga .ics, el resto abre Google Calendar */
  var EVENT = {
    title: "Mis XV · Alma",
    start: "20270725T000000Z",
    end: "20270725T070000Z",
    location: "Alma Eventos, Blvd. Urquiza 1910, San Lorenzo, Santa Fe",
    details: "¡Te espero para celebrar mis XV! Se ruega puntualidad."
  };
  var calendarLink = document.querySelector("[data-calendar]");
  var isApple = /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent) && "ontouchend" in document;
  if (isApple) {
    var ics = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//BloomDate//XV Alma//ES", "BEGIN:VEVENT",
      "UID:xv-alma-20270724@bloomdate", "DTSTAMP:20261206T000000Z",
      "DTSTART:" + EVENT.start, "DTEND:" + EVENT.end,
      "SUMMARY:" + EVENT.title, "LOCATION:" + EVENT.location.replace(/,/g, "\\,"),
      "DESCRIPTION:" + EVENT.details.replace(/,/g, "\\,"),
      "END:VEVENT", "END:VCALENDAR"
    ].join("\r\n");
    calendarLink.href = "data:text/calendar;charset=utf-8," + encodeURIComponent(ics);
    calendarLink.setAttribute("download", "xv-alma.ics");
  } else {
    calendarLink.href = "https://calendar.google.com/calendar/render?action=TEMPLATE" +
      "&text=" + encodeURIComponent(EVENT.title) +
      "&dates=" + EVENT.start + "/" + EVENT.end +
      "&location=" + encodeURIComponent(EVENT.location) +
      "&details=" + encodeURIComponent(EVENT.details);
    calendarLink.target = "_blank";
    calendarLink.rel = "noopener noreferrer";
  }

  /* Modales */
  document.querySelectorAll("[data-open]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var dlg = document.getElementById(btn.getAttribute("data-open"));
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
    });
  });
  document.querySelectorAll(".img-modal").forEach(function (dlg) {
    function close() { if (dlg.close) dlg.close(); else dlg.removeAttribute("open"); }
    dlg.querySelectorAll("[data-close]").forEach(function (b) { b.addEventListener("click", close); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) close(); });
  });

  /* Copiar alias / ubicación */
  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var text = btn.getAttribute("data-copy");
      var toast = (btn.closest("dialog") || btn.parentNode).querySelector(".toast");
      function done() {
        if (!toast) return;
        toast.textContent = btn.getAttribute("data-msg") || "¡Copiado!";
        toast.classList.add("is-visible");
        clearTimeout(toast._t);
        toast._t = setTimeout(function () { toast.classList.remove("is-visible"); }, 2000);
      }
      function fallback() {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        btn.parentNode.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); done(); } catch (_e) {}
        ta.remove();
      }
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, fallback);
      else fallback();
    });
  });
})();

/* Nombres de invitados: el tamaño se ajusta a cuántos nombres trae el token */
(function () {
  var el = document.getElementById("nombres-invitados");
  if (!el) return;
  function fit() {
    var n = el.textContent.trim().length;
    el.classList.remove("names--m", "names--l", "names--xl");
    if (n > 56) el.classList.add("names--xl");
    else if (n > 36) el.classList.add("names--l");
    else if (n > 18) el.classList.add("names--m");
  }
  new MutationObserver(fit).observe(el, { childList: true, characterData: true, subtree: true });
  fit();
})();
