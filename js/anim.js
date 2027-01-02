// ==========================================================================
// ANIMACIONES (css/anim.css)
//   · Al abrir cada pantalla: transición nativa y entrada escalonada de los
//     bloques visibles; también al terminar la pantalla de carga y al abrir
//     el portafolio desde el escritorio.
//   · Barras que se llenan y selector deslizante del control segmentado iOS.
//   No añade gestos: solo reacciona a toques y clics.
// ==========================================================================

(() => {
  const root = document.documentElement;
  root.dataset.anim = '';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  // Bloques que entran escalonados al abrir una pantalla
  const STAGGER = [
    '[data-reveal]:not(.hero-text)', '.hero-text > *', '.stat-card', '.skill-card', '.contact-card', '.cert-card',
    '.tl-list', '.app-block > .container > .container > :is(h2, p, .hero-cta)',
  ].join(',');

  const restart = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

  const boot = document.getElementById('bootScreen');
  const device = document.querySelector('.device');
  // Mientras la pantalla de carga o el escritorio tapan la app no se anima:
  // la entrada se reserva para cuando el portafolio se ve de verdad.
  const covered = () => (boot && !boot.classList.contains('is-off')) || device?.classList.contains('is-home');

  // De una sección a otra: un solo deslizamiento en el sentido del menú (css/anim.css). Mover la pantalla
  // entera es una capa; escalonar cada bloque eran decenas, y se notaba en móviles lentos
  const orden = [...document.querySelectorAll('.tab[data-tab]')].map((t) => t.dataset.tab);
  let anterior = null;
  const cambiaPantalla = () => {
    const screen = document.querySelector('.screen.is-active');
    const antes = anterior;
    anterior = screen?.id || null;
    if (reduce.matches || covered() || root.classList.contains('mov-abrir') || !screen || !antes || antes === screen.id) return;
    screen.style.setProperty('--dir', orden.indexOf(screen.id) < orden.indexOf(antes) ? -1 : 1);
    screen.classList.remove('anim-in');
    screen.querySelectorAll('.anim-stagger').forEach((n) => n.classList.remove('anim-stagger'));
    if (!window.CONSTRUCCION) restart(screen, 'anim-desliza');   // si no, la sección se monta pieza a pieza (js/construccion.js)
    llenaBarras(screen);
  };
  const llenaBarras = (screen) => screen.querySelectorAll('.lang-fill').forEach((bar, k) => {
    bar.style.setProperty('--i', k);
    restart(bar, 'anim-fill');
  });

  const enterScreen = () => {
    // si la app entra creciendo desde su widget (js/movimiento.js), el contenido ya va dentro
    if (reduce.matches || covered() || root.classList.contains('mov-abrir')) return;
    const screen = document.querySelector('.screen.is-active');
    if (!screen) return;
    screen.classList.remove('anim-desliza');
    if (window.CONSTRUCCION) { llenaBarras(screen); return; }
    restart(screen, 'anim-in');

    // Solo los bloques de primer nivel visibles sin hacer scroll
    const all = [...screen.querySelectorAll(STAGGER)].filter((el) => el.offsetParent !== null);
    const items = all.filter((el) => !all.some((p) => p !== el && p.contains(el)));
    // En el orden en que se ven (en móvil la foto va encima del texto)
    const pos = new Map(items.map((el) => [el, el.getBoundingClientRect()]));
    items.sort((a, b) => (pos.get(a).top - pos.get(b).top) || (pos.get(a).left - pos.get(b).left));
    let i = 0;
    items.forEach((el) => {
      el.classList.remove('anim-stagger');
      if (el.getBoundingClientRect().top < innerHeight || el.closest('.cert-timeline, .project-gallery')) {
        el.style.setProperty('--i', Math.min(i++, 10));
        restart(el, 'anim-stagger');
      }
    });

    // Barras (idiomas y tecnologías por área)
    llenaBarras(screen);
  };

  // ---- iOS: selector deslizante del control segmentado ----
  const placeThumb = (seg, animate = true) => {
    const on = seg.querySelector('.seg-opt.is-on, .seg-opt.is-active');
    let th = seg.querySelector(':scope > .seg-thumb');
    if (!th) {
      th = document.createElement('span');
      th.className = 'seg-thumb';
      th.setAttribute('aria-hidden', 'true');
      seg.prepend(th);
      seg.classList.add('has-thumb');
      animate = false;
    }
    if (!on || !on.offsetWidth) return;
    th.classList.toggle('no-anim', !animate);
    th.style.width = `${on.offsetWidth}px`;
    th.style.translate = `${on.offsetLeft}px 0`;
  };
  const syncThumbs = (animate) => document.querySelectorAll('.seg').forEach((s) => placeThumb(s, animate));

  // Mientras dura la pantalla de carga la pantalla activa espera oculta, para
  // que no se vea un instante y luego vuelva a entrar
  if (boot && !boot.classList.contains('is-off') && !reduce.matches) root.classList.add('anim-pre');

  // Lo que se mueve siempre en la portada (insignias, punto verde, texto que se escribe) para si no se ve
  const vigilarPortada = () => {
    const frame = document.querySelector('.photo-frame'), badge = document.querySelector('.hero-badge');
    if (!frame || !device || !('IntersectionObserver' in window)) return;
    const vistas = new Set();
    const decidir = () => root.classList.toggle('portada-quieta', !vistas.size || document.hidden || device.classList.contains('is-home')
      || !!device.querySelector('.mockapp.is-open') || !document.getElementById('inicio')?.classList.contains('is-active'));
    const io = new IntersectionObserver((l) => { l.forEach((e) => vistas[e.isIntersecting ? 'add' : 'delete'](e.target)); decidir(); });
    [frame, badge].forEach((n) => n && io.observe(n));
    new MutationObserver(decidir).observe(device, { attributes: true, attributeFilter: ['class'] });
    ['app:screenchange', 'mockapp:open', 'mockapp:close', 'visibilitychange'].forEach((t) => document.addEventListener(t, () => setTimeout(decidir)));
    decidir();
  };

  const init = () => {
    vigilarPortada();
    document.addEventListener('app:screenchange', () => requestAnimationFrame(cambiaPantalla));
    anterior = document.querySelector('.screen.is-active')?.id || null;
    requestAnimationFrame(enterScreen);

    // Al apagarse la pantalla de carga y al salir del escritorio, el Inicio
    // (o la pantalla abierta) entra con la misma animación
    let wasCovered = covered();
    const onCover = () => {
      const now = covered();
      if (wasCovered && !now) {
        root.classList.remove('anim-pre');
        enterScreen();
      }
      wasCovered = now;
    };
    const mo = new MutationObserver(onCover);
    if (boot) mo.observe(boot, { attributes: true, attributeFilter: ['class'] });
    if (device) mo.observe(device, { attributes: true, attributeFilter: ['class'] });

    syncThumbs(false);
    document.addEventListener('click', (e) => {
      if (e.target.closest('.seg-opt')) requestAnimationFrame(() => syncThumbs(true));
    });
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(() => syncThumbs(false));
      document.querySelectorAll('.seg').forEach((s) => ro.observe(s));
    }
    new MutationObserver(() => syncThumbs(true))
      .observe(root, { attributes: true, attributeFilter: ['data-platform', 'data-theme', 'lang'] });
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(init, 0));
  else setTimeout(init, 0);
})();
