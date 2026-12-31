// Oráculo Geomántico: the row of other columns deals its cards in when it comes into view,
// then moves one card to the side every few seconds until the visitor touches it.
(function () {
  var nav = document.querySelector('[data-carrusel]');
  if (!nav || !('IntersectionObserver' in window)) return;
  var fila = nav.querySelector('ul');
  var quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var reloj = null;
  nav.classList.add('anim');

  function paso() {
    var carta = fila.querySelector('li');
    if (!carta) return;
    var ancho = carta.getBoundingClientRect().width + parseFloat(getComputedStyle(fila).columnGap || 0);
    var fin = fila.scrollLeft + fila.clientWidth >= fila.scrollWidth - 4;
    fila.scrollTo({ left: fin ? 0 : fila.scrollLeft + ancho, behavior: 'smooth' });
  }
  function parar() { clearInterval(reloj); reloj = null; }
  function soltar() { parar(); paso = null; }

  new IntersectionObserver(function (entradas) {
    var dentro = entradas[0].isIntersecting;
    if (dentro) nav.classList.add('visible');
    if (quieto || !paso) return;
    if (dentro && !reloj) reloj = setInterval(function () { if (paso) paso(); }, 2800);
    if (!dentro) parar();
  }, { threshold: 0.35 }).observe(nav);

  // Once the visitor takes the row, it is theirs: no more automatic movement.
  ['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach(function (e) {
    fila.addEventListener(e, soltar, { passive: true, once: true });
  });
})();
