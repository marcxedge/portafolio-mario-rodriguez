// ==========================================================================
// LUZ Y PROFUNDIDAD (css/luz.css)
//   · Luz: en web, el borde de los widgets y las tarjetas se ilumina cerca del ratón.
//   · Profundidad: el retrato se separa de su fondo siguiendo al ratón; en la portada
//     se inclina con sus insignias en otro plano.
//   Solo con ratón: un único oyente, una pasada por fotograma y solo sobre la pantalla
//   que se ve. Con "reducir movimiento" la luz se queda y el retrato no se mueve.
// ==========================================================================
(() => {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const TARJETAS = '.lw, .home-widget, .launcher-search, .stat-card, .value-card, .skill-card, .cert-card, .contact-card, .tl-list';
  const ALCANCE = 170;   // a cuántos píxeles del borde empieza a notarse
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');

  document.addEventListener('DOMContentLoaded', () => {
    const device = document.querySelector('.device');
    if (!device) return;
    const pantalla = () => (device.classList.contains('is-home') ? device.querySelector('.launcher')
      : device.querySelector('.mockapp.is-open') || device.querySelector('.screen.is-active'));
    device.querySelectorAll(TARJETAS).forEach((t) => {
      t.classList.add('con-luz');
      if (getComputedStyle(t).position === 'static') t.classList.add('con-luz--ancla');
    });

    let encendidas = new Set(), pedido = 0, x = 0, y = 0;
    const iluminar = (zona) => {
      const ahora = new Set();
      zona?.querySelectorAll('.con-luz').forEach((t) => {
        const r = t.getBoundingClientRect();
        if (!r.width) return;
        const lejos = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
        if (lejos > ALCANCE) return;
        t.style.setProperty('--lx', `${Math.round(x - r.left)}px`);
        t.style.setProperty('--ly', `${Math.round(y - r.top)}px`);
        t.style.setProperty('--luz', (1 - lejos / ALCANCE).toFixed(2));
        ahora.add(t);
      });
      encendidas.forEach((t) => { if (!ahora.has(t)) t.style.setProperty('--luz', '0'); });
      encendidas = ahora;
    };
    // De -1 a 1 según dónde está el ratón respecto al retrato
    const limite = (v) => Math.max(-1, Math.min(1, v)).toFixed(3);
    const inclinar = (zona) => {
      if (quieto.matches) return;
      zona?.querySelectorAll('.lw-retrato > img, .photo-frame').forEach((n) => {
        const r = n.getBoundingClientRect();
        if (!r.width || r.bottom < 0) return;
        n.style.setProperty('--px', limite((x - r.left - r.width / 2) / (innerWidth * .45)));
        n.style.setProperty('--py', limite((y - r.top - r.height / 2) / (innerHeight * .6)));
      });
    };
    device.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      x = e.clientX; y = e.clientY;
      if (!pedido) pedido = requestAnimationFrame(() => { pedido = 0; const zona = pantalla(); iluminar(zona); inclinar(zona); });
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => {
      iluminar(null);
      device.querySelectorAll('.lw-retrato > img, .photo-frame').forEach((n) => { n.style.removeProperty('--px'); n.style.removeProperty('--py'); });
    });
  });
})();
