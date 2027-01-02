// ==========================================================================
// CONSTRUCCIÓN DE LA INTERFAZ AL DESPLAZARSE
//   Al bajar, cada pieza llega y encaja en su sitio; al subir, se desmonta por donde
//   vino y en orden inverso. Al entrar en una sección se monta lo que ya se ve.
//   · Los títulos llegan desde la izquierda, las tarjetas desde el lado que les toca
//     y los iconos y etiquetas brotan cuando su tarjeta ya ha llegado.
//   · Cada pieza tiene una sola animación que va y vuelve: si se cambia de sentido a
//     mitad, da la vuelta desde donde está.
//   Solo mueve translate, scale, rotate y opacity (tarjeta gráfica). Con "reducir
//   movimiento" o sin JavaScript, todo está en su sitio desde el principio.
// ==========================================================================
(() => {
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  if (quieto.matches || !Element.prototype.animate) return;

  const TITULOS = '.section-title, .apps-titulo, .timeline-intro, .contact-desc';
  const PIEZAS = [
    TITULOS, '.about-text', '.stat-card', '.value-card', '.hobbies-intro', '.hobby-chip', '.cert-card', '.skill-card', '.soft-skills', '.languages',
    '.contact-card', '.tl-empresa', '.project-card > .project-footer', '.con-vitrina', '.project-body > *', '.project-card > .store-extra',
    '.timeline-card > :not(.timeline-head)', '.edu-card > *', '.mock-jump', '.footer',
  ].join(', ');
  const DETALLES = '.tag, .cert-icon, .value-icon, .contact-icon, .stat-num, .tl-logo';
  const LLEGA = 'cubic-bezier(.2, .9, .25, 1)', SE_VA = 'cubic-bezier(.5, 0, .8, .5)';
  const root = document.documentElement;

  const estados = new Map();   // pieza -> { puesta, anims }
  let zona = null, ultimoY = 0, pedido = 0;

  const device = () => document.querySelector('.device');
  const zonaActiva = () => {
    const d = device();
    if (!d || d.classList.contains('is-home')) return null;
    return d.querySelector('.mockapp.is-open .mock-body') || d.querySelector('.screen.is-active');
  };
  // Las apps se desplazan en su propio cuerpo; el portafolio, en la página
  const carril = () => (zona?.matches('.mock-body') && zona.scrollHeight > zona.clientHeight + 4 ? zona : document.scrollingElement);
  const piezas = () => {
    const todas = [...zona.querySelectorAll(PIEZAS)];
    const lista = new Set(todas);
    return todas.filter((p) => { for (let a = p.parentElement; a && a !== zona; a = a.parentElement) if (lista.has(a)) return false; return true; });
  };

  // De dónde viene cada pieza: del lado de la pantalla que le queda más cerca
  const origen = (p, r) => {
    if (p.matches(TITULOS)) return { opacity: 0, translate: '-34px 0px', scale: '1', rotate: '0deg' };
    if (p.closest('.cert-timeline') || r.width > innerWidth * .7) return { opacity: 0, translate: '0px 42px', scale: '.96', rotate: '0deg' };
    const lado = (r.left + r.width / 2) / innerWidth - .5;   // -0,5 izquierda, 0,5 derecha
    return { opacity: 0, translate: `${Math.round(lado * 84)}px 38px`, scale: '.9', rotate: `${(lado * 5).toFixed(1)}deg` };
  };
  const PUESTA = { opacity: 1, translate: '0px 0px', scale: '1', rotate: '0deg' };
  const BROTE = { opacity: 0, scale: '.4' }, BROTADA = { opacity: 1, scale: '1' };

  const estado = (p) => estados.get(p);
  const acabada = (p, e) => {
    p.classList.toggle('por-montar', !e.puesta);
    e.anims.forEach((a) => a.cancel());
    e.anims = [];
    const obra = p.parentElement;
    if (obra && ![...obra.children].some((h) => h.classList.contains('por-montar') || estados.get(h)?.anims.length)) obra.classList.remove('en-obras');
  };
  // Termina cuando acaba la última; si entretanto cambió de sentido, este final ya no cuenta
  const vigilar = (p, e) => {
    const vez = (e.vez = (e.vez || 0) + 1);
    Promise.all(e.anims.map((x) => x.finished)).then(() => { if (estado(p) === e && e.vez === vez) acabada(p, e); }, () => {});
  };
  const mover = (p, r, puesta, delay) => {
    const e = estado(p);
    e.puesta = puesta;
    if (e.anims.length) { e.anims.forEach((a) => a.reverse()); vigilar(p, e); return; }   // a mitad: da la vuelta
    const fuera = origen(p, r);
    const op = puesta ? { duration: 560, delay, easing: LLEGA, fill: 'both' } : { duration: 300, delay, easing: SE_VA, fill: 'both' };
    e.anims = [p.animate(puesta ? [fuera, PUESTA] : [PUESTA, fuera], op)];
    [...p.querySelectorAll(DETALLES)].slice(0, 12).forEach((d, i) => {
      e.anims.push(d.animate(puesta ? [BROTE, BROTADA] : [BROTADA, BROTE], puesta
        ? { duration: 340, delay: delay + 200 + i * 28, easing: 'cubic-bezier(.3, 1.5, .5, 1)', fill: 'both' }
        : { duration: 160, delay, easing: 'ease-in', fill: 'both' }));
    });
    p.classList.remove('por-montar');
    p.parentElement.classList.add('en-obras');   // su contenedor aún no enseña el fondo (css/anim.css)
    vigilar(p, e);
  };
  // En el orden en que se leen; al desmontar, al revés
  const enCadena = (lista, puesta, base = 0) => {
    lista.sort((a, b) => (Math.abs(a.r.top - b.r.top) > 12 ? a.r.top - b.r.top : a.r.left - b.r.left));
    if (!puesta) lista.reverse();
    const paso = puesta ? 55 : 30, tope = puesta ? 440 : 150;
    lista.forEach(({ p, r }, i) => mover(p, r, puesta, base + Math.min(i * paso, tope)));
  };

  // Alto de la ventana que se ve de verdad, sin la barra inferior del móvil
  const altoUtil = () => innerHeight - (zona.matches('.screen') && innerWidth < 840 ? document.querySelector('.device .tabbar')?.offsetHeight || 0 : 0);
  // Bajando, se monta algo por encima del borde, para que se vea ocurrir. Cerca del principio y del final de
  // la página la línea baja hasta el borde: ahí tiene que estar todo puesto
  const lineaBajar = (alto, c) => alto - Math.max(0, Math.min(alto * .12, c.scrollTop * .6, (c.scrollHeight - c.clientHeight - c.scrollTop) * .6));
  const SUBIR = .28;   // subiendo, se desmonta esta parte de abajo de la pantalla

  // modo: 'baja', 'sube' o 'quieta' (se ha dejado de desplazar: todo lo que se ve, en su sitio)
  const revisar = (modo) => {
    if (!zona || !zona.isConnected) return;
    const c = carril(), alto = altoUtil(), y = c.scrollTop, sube = modo === 'sube';
    const L = sube ? alto * (1 - SUBIR) : modo === 'quieta' ? alto : lineaBajar(alto, c);
    const monta = [], desmonta = [];
    piezas().map((p) => ({ p, r: p.getBoundingClientRect() })).forEach(({ p, r }) => {
      if (!r.height) { if (estados.has(p)) { estado(p).anims.forEach((a) => a.cancel()); p.classList.remove('por-montar'); estados.delete(p); } return; }
      const e = estado(p);
      // lo que acaba de aparecer (un detalle que se abre) ya está puesto si se ve
      if (!e) { const puesta = r.top < innerHeight; estados.set(p, { puesta, anims: [] }); p.classList.toggle('por-montar', !puesta); return; }
      const arriba = r.top + y < alto;   // se verá al llegar al principio: no se quita para volver a ponerla
      if (!e.puesta && (r.top < L || (sube && arriba))) monta.push({ p, r });
      else if (e.puesta && sube && !arriba && r.top > L) {
        if (r.top < innerHeight + 60) desmonta.push({ p, r });
        else { e.puesta = false; acabada(p, e); }
      }
    });
    enCadena(monta, true);
    enCadena(desmonta, false);
  };

  const limpiar = () => {
    estados.forEach((e, p) => { e.anims.forEach((a) => a.cancel()); p.classList.remove('por-montar'); p.parentElement?.classList.remove('en-obras'); });
    estados.clear();
  };
  // Al entrar en una sección o en una app: se monta lo que se ve y lo demás espera abajo
  const entrar = () => {
    const nueva = zonaActiva();
    limpiar();
    zona = nueva;
    if (!zona) return;
    ultimoY = carril().scrollTop;
    const visibles = [];
    piezas().map((p) => ({ p, r: p.getBoundingClientRect() })).forEach(({ p, r }) => {
      if (!r.height) return;
      estados.set(p, { puesta: false, anims: [] });
      p.classList.add('por-montar');
      if (r.top < innerHeight) visibles.push({ p, r });
    });
    // si la ventana está creciendo desde su widget (js/movimiento.js), espera a que se aclare
    enCadena(visibles, true, root.classList.contains('mov-abrir') || root.classList.contains('mov-foto') ? 260 : 40);
  };

  document.addEventListener('DOMContentLoaded', () => {
    const d = device();
    if (!d) return;
    let subido = 0, pausa = 0;
    document.addEventListener('scroll', (e) => {
      if (!zona || (e.target !== document && e.target !== zona)) return;
      clearTimeout(pausa);
      pausa = setTimeout(() => { subido = 0; revisar('quieta'); }, 900);
      if (pedido) return;
      pedido = requestAnimationFrame(() => {
        pedido = 0;
        if (!zona) return;
        const y = carril().scrollTop;
        subido = y < ultimoY ? subido + ultimoY - y : y > ultimoY ? 0 : subido;
        ultimoY = y;
        revisar(subido > 3 ? 'sube' : 'baja');   // unos píxeles de margen para el temblor del dedo
      });
    }, { passive: true, capture: true });
    document.addEventListener('app:screenchange', () => { if (!d.classList.contains('is-home')) entrar(); });
    document.addEventListener('mockapp:open', () => queueMicrotask(entrar));
    let enInicio = d.classList.contains('is-home');
    new MutationObserver(() => {
      const ahora = d.classList.contains('is-home');
      if (ahora === enInicio) return;
      enInicio = ahora;
      if (ahora) { limpiar(); zona = null; } else if (!d.querySelector('.mockapp.is-open')) entrar();
    }).observe(d, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('resize', () => requestAnimationFrame(() => revisar('quieta')));
    document.addEventListener('click', () => setTimeout(() => revisar('baja'), 60));   // pestañas y detalles que se abren
    // con el teclado, lo que recibe el foco tiene que estar puesto
    document.addEventListener('focusin', (e) => {
      const p = e.target.closest?.('.por-montar');
      if (p && estados.has(p)) mover(p, p.getBoundingClientRect(), true, 0);
    });
  });
  window.CONSTRUCCION = true;
})();
