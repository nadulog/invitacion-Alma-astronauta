// "Un poquito de mí": tocar una foto la abre en grande; se pasa con flechas o deslizando
(function () {
  var items = Array.prototype.slice.call(document.querySelectorAll(".photo"));
  var box = document.querySelector(".lightbox");
  if (!items.length || !box) return;
  var img = box.querySelector(".lightbox__img");
  var count = box.querySelector(".lightbox__count");
  var index = 0;

  function show(i) {
    index = (i + items.length) % items.length;
    var src = items[index].querySelector("img");
    img.src = src.currentSrc || src.src;
    img.alt = src.alt;
    if (count) count.textContent = (index + 1) + " / " + items.length;
  }
  function close() { if (box.close) box.close(); else box.removeAttribute("open"); }

  items.forEach(function (el, i) {
    el.addEventListener("click", function () {
      show(i);
      if (box.showModal) box.showModal(); else box.setAttribute("open", "");
    });
  });
  box.querySelector("[data-close-lightbox]").addEventListener("click", close);
  box.querySelector("[data-prev-photo]").addEventListener("click", function () { show(index - 1); });
  box.querySelector("[data-next-photo]").addEventListener("click", function () { show(index + 1); });
  box.addEventListener("click", function (e) { if (e.target === box) close(); });
  box.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") show(index - 1);
    if (e.key === "ArrowRight") show(index + 1);
  });

  // deslizar con el dedo para pasar de foto
  var x0 = null;
  box.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  box.addEventListener("touchend", function (e) {
    if (x0 == null) return;
    var dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 45) show(index + (dx < 0 ? 1 : -1));
    x0 = null;
  });
})();
