// ==========================================================================
// CONSTRUCCIÓN DE LA INTERFAZ AL DESPLAZARSE
//   Lo que está en el centro de la pantalla está construido. Las piezas se montan y se
//   desmontan por los dos extremos: al bajar llegan por abajo y se van por arriba; al
//   subir, al revés. Al entrar en una sección se monta lo que ya se ve.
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
  const PORTADA = '.hero-text > *, .hero-visual';
  const PIEZAS = [
    PORTADA, TITULOS, '.about-text', '.stat-card', '.value-card', '.hobbies-intro', '.hobby-chip', '.cert-card', '.skill-card', '.soft-skills', '.languages',
    '.contact-card', '.tl-empresa', '.project-card > .project-footer', '.con-vitrina', '.project-body > *', '.project-card > .store-extra',
    '.timeline-card > :not(.timeline-head)', '.edu-card > *', '.mock-jump', '.footer',
  ].join(', ');
  const DETALLES = '.tag, .cert-icon, .value-icon, .contact-icon, .stat-num, .tl-logo';
  const LLEGA = 'cubic-bezier(.2, .9, .25, 1)', SE_VA = 'cubic-bezier(.5, 0, .8, .5)';
  const root = document.documentElement;

  const estados = new Map();   // pieza -> { puesta, anims, arriba: si se fue por arriba }
  let zona = null, ultimoY = 0, pedido = 0;

  const device = () => document.querySelector('.device');
  const zonaActiva = () => {
    const d = device();
    if (!d || d.classList.contains('is-home')) return null;
    return d.querySelector('.mockapp.is-open .mock-body') || d.querySelector('.screen.is-active');
  };
  // Las apps se desplazan en su propio cuerpo; el portafolio, en la página
  const carril = () => (zona?.matches('.mock-body') && zona.scrollHeight > zona.clientHeight + 4 ? zona : document.scrollingElement);
  // La lista de piezas y las barras no cambian al desplazarse: se buscan una vez y se guardan
  let lista = null, marco = null, sitios = null;
  const olvidar = () => { lista = null; marco = null; sitios = null; };
  const piezas = () => {
    if (lista) return lista;
    const todas = [...zona.querySelectorAll(PIEZAS)], son = new Set(todas);
    lista = todas.filter((p) => { for (let a = p.parentElement; a && a !== zona; a = a.parentElement) if (son.has(a)) return false; return true; });
    return lista;
  };

  // El sitio de cada pieza dentro del contenido, sin contar su animación. Preguntarlo en cada fotograma
  // obligaba a recalcular la página; así, al desplazarse solo hay que restar
  const medirSitio = (p) => {
    let t = 0, l = 0;
    for (let n = p; n; n = n.offsetParent) { t += n.offsetTop; l += n.offsetLeft; }
    return { p, t, l, w: p.offsetWidth, h: p.offsetHeight };
  };
  const medidas = (y) => {
    sitios ||= piezas().map(medirSitio);
    return sitios.map(({ p, t, l, w, h }) => ({ p, r: { top: t - y, bottom: t - y + h, left: l, right: l + w, width: w, height: h } }));
  };

  // De dónde viene (o adónde se va) cada pieza: por arriba o por abajo, y del lado que le queda más cerca
  const origen = (p, r, arriba) => {
    const y = arriba ? -1 : 1;
    if (p.matches(TITULOS)) return { opacity: 0, translate: `-34px ${arriba ? -14 : 0}px`, scale: '1', rotate: '0deg' };
    if (p.closest('.cert-timeline') || r.width > innerWidth * .7) return { opacity: 0, translate: `0px ${42 * y}px`, scale: '.96', rotate: '0deg' };
    const lado = (r.left + r.width / 2) / innerWidth - .5;   // -0,5 izquierda, 0,5 derecha
    return { opacity: 0, translate: `${Math.round(lado * 84)}px ${38 * y}px`, scale: '.9', rotate: `${(lado * 5 * y).toFixed(1)}deg` };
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
    const fuera = origen(p, r, e.arriba);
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
  // En cadena: empieza la pieza más cercana al extremo por el que pasa
  const enCadena = (lista, puesta, arriba, base = 0) => {
    lista.sort((a, b) => (Math.abs(a.r.top - b.r.top) > 12 ? a.r.top - b.r.top : a.r.left - b.r.left));
    if (puesta === arriba) lista.reverse();   // por abajo se montan de arriba abajo y se desmontan al revés; por arriba, lo contrario
    const paso = puesta ? 55 : 30, tope = puesta ? 440 : 150;
    lista.forEach(({ p, r }, i) => { estado(p).arriba = arriba; mover(p, r, puesta, base + Math.min(i * paso, tope)); });
  };

  // Lo que se ve de verdad: entre la barra superior (con sus pestañas fijas) y la inferior del móvil
  const ventana = () => marco || (marco = medirMarco());
  const medirMarco = () => {
    const app = zona.matches('.mock-body');
    const barra = document.querySelector(app ? '.mock-bar' : '.device .appbar')?.getBoundingClientRect().bottom || 0;
    const fijas = app ? 0 : [...zona.querySelectorAll('.tabs-fijas')].reduce((m, t) => Math.max(m, t.offsetHeight), 0);
    const pie = !app && innerWidth < 840 ? document.querySelector('.device .tabbar')?.offsetHeight || 0 : 0;
    return { techo: Math.max(0, barra) + fijas, suelo: innerHeight - pie };
  };
  const ABAJO = .28, ARRIBA = .2;   // parte de la pantalla en la que se desmonta, subiendo y bajando

  // modo: 'baja', 'sube', 'casi' (aún no se sabe hacia dónde) o 'quieta' (todo lo que se ve, en su sitio)
  const revisar = (modo) => {
    if (!zona || !zona.isConnected) return;
    const c = carril(), { techo, suelo } = ventana(), alto = suelo - techo;
    const y = c.scrollTop, queda = c.scrollHeight - c.clientHeight - y;
    const sube = modo === 'sube', baja = modo === 'baja';
    // Líneas de montaje, algo dentro de la pantalla para que se vea ocurrir. Cerca del principio y del final
    // de la página se pegan al borde: ahí tiene que estar todo puesto
    const pegado = (k) => Math.max(0, Math.min(alto * k, y * .6, queda * .6));
    const lineaAbajo = sube ? suelo - alto * ABAJO : modo === 'quieta' ? suelo : suelo - pegado(.12);
    const lineaArriba = baja ? techo + alto * ARRIBA : modo === 'quieta' ? techo : techo + pegado(.06);
    const entra = [[], []], sale = [[], []];   // por abajo, por arriba
    medidas(y).forEach(({ p, r }) => {
      if (!r.height) { if (estados.has(p)) { estado(p).anims.forEach((a) => a.cancel()); p.classList.remove('por-montar'); estados.delete(p); } return; }
      const e = estado(p);
      // lo que acaba de aparecer (un detalle que se abre) ya está puesto si se ve
      if (!e) { const puesta = r.top < innerHeight; estados.set(p, { puesta, anims: [], arriba: false }); p.classList.toggle('por-montar', !puesta); return; }
      // lo que se verá al llegar al principio o al final no se quita para volver a ponerlo
      const alPrincipio = r.top + y < suelo, alFinal = r.bottom - queda > techo;
      const cabeAbajo = r.top < lineaAbajo || (sube && alPrincipio), cabeArriba = r.bottom > lineaArriba || (baja && alFinal);
      if (!e.puesta) { if (cabeAbajo && cabeArriba) entra[+e.arriba].push({ p, r }); return; }
      const porArriba = baja && !cabeArriba;
      if (!porArriba && !(sube && !cabeAbajo)) return;
      if (r.bottom > -60 && r.top < innerHeight + 60) sale[+porArriba].push({ p, r });
      else { e.puesta = false; e.arriba = porArriba; acabada(p, e); }
    });
    [false, true].forEach((arriba) => { enCadena(entra[+arriba], true, arriba); enCadena(sale[+arriba], false, arriba); });
  };

  // Si algo crece o encoge (un detalle que se abre, una imagen que llega), se vuelve a medir
  const vigia = new ResizeObserver(() => { olvidar(); if (!pedido) pedido = requestAnimationFrame(() => { pedido = 0; revisar('casi'); }); });

  const limpiar = () => {
    estados.forEach((e, p) => { e.anims.forEach((a) => a.cancel()); p.classList.remove('por-montar'); p.parentElement?.classList.remove('en-obras'); });
    estados.clear();
  };
  // Al entrar en una sección o en una app: se monta lo que se ve y lo demás espera abajo
  const entrar = () => {
    const nueva = zonaActiva();
    limpiar();
    olvidar();
    zona = nueva;
    vigia.disconnect();
    if (!zona) return;
    [...zona.children].forEach((h) => vigia.observe(h));
    ultimoY = carril().scrollTop;
    const visibles = [], desdeWidget = root.classList.contains('mov-abrir') || root.classList.contains('mov-foto');
    medidas(ultimoY).forEach(({ p, r }) => {
      if (!r.height) return;
      // la portada ya llega montada con la foto cuando se abre desde su widget (js/movimiento.js)
      const puesta = desdeWidget && p.matches(PORTADA);
      estados.set(p, { puesta, anims: [], arriba: false });
      if (puesta) return;
      p.classList.add('por-montar');
      if (r.top < innerHeight) visibles.push({ p, r });
    });
    // si la ventana está creciendo desde su widget (js/movimiento.js), espera a que se aclare
    enCadena(visibles, true, false, desdeWidget ? 260 : 40);
  };

  document.addEventListener('DOMContentLoaded', () => {
    const d = device();
    if (!d) return;
    let tramo = 0, pausa = 0;   // píxeles seguidos en el mismo sentido: positivo, bajando
    document.addEventListener('scroll', (e) => {
      if (!zona || (e.target !== document && e.target !== zona)) return;
      clearTimeout(pausa);
      pausa = setTimeout(() => { tramo = 0; revisar('quieta'); }, 900);
      if (pedido) return;
      pedido = requestAnimationFrame(() => {
        pedido = 0;
        if (!zona) return;
        const y = carril().scrollTop, paso = y - ultimoY;
        ultimoY = y;
        if (paso) tramo = Math.sign(paso) === Math.sign(tramo) ? tramo + paso : paso;
        revisar(tramo > 3 ? 'baja' : tramo < -3 ? 'sube' : 'casi');   // unos píxeles de margen para el temblor del dedo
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
    window.addEventListener('resize', () => requestAnimationFrame(() => { olvidar(); revisar('quieta'); }));
    document.addEventListener('click', () => setTimeout(() => { olvidar(); revisar('casi'); }, 60));   // pestañas y detalles que se abren
    // con el teclado, lo que recibe el foco tiene que estar puesto
    document.addEventListener('focusin', (e) => {
      const p = e.target.closest?.('.por-montar');
      if (p && estados.has(p)) mover(p, p.getBoundingClientRect(), true, 0);
    });
  });
  window.CONSTRUCCION = true;
})();
