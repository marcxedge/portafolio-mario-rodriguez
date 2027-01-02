// ==========================================================================
// MOVIMIENTO DEL TELÉFONO (css/movimiento.css)
//   · ventana: una app crece desde su widget y al volver se encoge en él. El
//     icono (o el retrato) viaja hasta su sitio dentro de la app.
//   · cambio: en el inicio, la interfaz Android/Apple gira los widgets en ola.
//     El tema, y la interfaz fuera del inicio, se extienden en círculo.
//   · entrada: tras el arranque los widgets aparecen uno detrás de otro.
//   Fluidez: la animación arranca ANTES del trabajo pesado (montar la app o
//   recalcular los colores) y solo mueve transform y opacity, que van en la
//   tarjeta gráfica: aunque el móvil sea lento, no se congela.
//   Con "reducir movimiento", o si no lo pulsa una persona (la guía abre apps
//   por código), el cambio es directo.
// ==========================================================================
(() => {
  const root = document.documentElement;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const amplio = matchMedia('(min-width: 840px) and (pointer: fine)');
  const puede = () => !quieto.matches && !document.hidden && !!Element.prototype.animate;
  const ios = () => root.dataset.platform === 'ios';
  const enInicio = () => !!document.querySelector('.device.is-home');
  // Muelles: Apple con un punto de rebote, Android con la frenada larga de Material
  const conLinear = window.CSS?.supports?.('transition-timing-function', 'linear(0, 1)');
  const MUELLE = conLinear ? 'linear(0, .009, .037, .14, .278, .43, .573, .697, .796, .871, .925, .961, .985, .998, 1.005, 1.008, 1.007, 1.004, 1)' : 'cubic-bezier(.3, 1, .4, 1)';
  const frenada = () => (ios() ? MUELLE : 'cubic-bezier(.05, .7, .1, 1)');
  const fin = (a) => a.finished.catch(() => {});
  // Espera a que lo ya animado se haya pintado: lo que venga después no lo frena
  const pintado = () => new Promise((r) => { requestAnimationFrame(() => setTimeout(r, 0)); });
  const capa = (cls) => { const n = document.createElement('div'); n.className = cls; n.setAttribute('aria-hidden', 'true'); document.body.append(n); return n; };

  // Donde se pulsó por última vez, que es de donde nace el círculo. Con teclado, el elemento con el foco
  let punto = null;
  document.addEventListener('pointerdown', (e) => { punto = { x: e.clientX, y: e.clientY }; }, true);
  document.addEventListener('keydown', () => { punto = null; }, true);
  const origen = () => {
    if (punto) return punto;
    const r = document.activeElement?.getBoundingClientRect?.();
    return r?.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: innerWidth / 2, y: innerHeight / 2 };
  };

  // ---------- Abrir y cerrar desde el widget ----------
  const boton = (clave) => document.querySelector(clave === 'portafolio' ? '.launcher [data-open-app]' : `.launcher [data-mock="${clave}"]`);
  // En móvil las apps son iconos: la ventana sale del icono, no de su hueco
  const pieza = (b) => {
    const icono = b.querySelector('.lw-ico');
    return icono && getComputedStyle(b).flexDirection === 'column' ? icono : b;
  };
  // En web el retrato lleva un marco con su fondo: viaja el marco entero
  const imagen = (b) => {
    const marco = b.querySelector('.lw-retrato');
    return marco && getComputedStyle(marco).display !== 'contents' ? marco : b.querySelector('img');
  };
  const medida = (n) => {
    const b = n.getBoundingClientRect();
    const esquina = getComputedStyle(n.matches('.lw-ico') ? n.querySelector('img') : n).borderTopLeftRadius;
    const radio = parseFloat(esquina) || 0;
    return { left: b.left, top: b.top, width: b.width, height: b.height, radio: esquina.includes('%') ? (b.width * radio) / 100 : radio };
  };
  const aLaVista = (r) => r.width > 0 && r.height > 0 && r.top < innerHeight && r.top + r.height > 0;
  // La capa ocupa toda la pantalla; se encoge hasta el hueco del widget. El radio compensa la escala
  const encogida = (r) => {
    const sx = r.width / innerWidth, sy = r.height / innerHeight;
    return { transform: `translate(${r.left}px, ${r.top}px) scale(${sx}, ${sy})`, radio: `${r.radio / sx}px / ${r.radio / sy}px` };
  };
  const PLENA = 'translate(0px, 0px) scale(1, 1)';
  // La misma imagen dentro de la app: el retrato de la portada o el icono de la ficha del proyecto
  const destino = (clave) => {
    const n = clave === 'portafolio' ? document.querySelector('.screen.is-active .photo-frame > img, .screen.is-active img[src*="profile"]')
      : clave === 'cv' ? null : document.querySelector('.mockapp.is-open .mock-body img');
    return n && aLaVista(n.getBoundingClientRect()) ? n : null;
  };
  // Lo que se ve de la imagen: con "contain" el dibujo ocupa solo una parte de su hueco (el retrato del móvil)
  const dibujo = (img) => {
    const r = img.getBoundingClientRect(), c = getComputedStyle(img);
    if (!img.matches('img')) return r;
    if (c.objectFit !== 'contain' || c.paddingLeft !== '0px' || !img.naturalWidth) return r;
    const k = Math.min(r.width / img.naturalWidth, r.height / img.naturalHeight);
    const width = img.naturalWidth * k, height = img.naturalHeight * k;
    const [px, py] = c.objectPosition.split(' ').map((v) => parseFloat(v) / 100);
    return { left: r.left + (r.width - width) * px, top: r.top + (r.height - height) * py, width, height };
  };
  // Copia de la imagen que viaja entre los dos sitios
  const viajera = (pieza) => {
    const img = pieza.matches('img') ? pieza : pieza.querySelector('img');
    const r = dibujo(pieza), c = getComputedStyle(pieza), ci = getComputedStyle(img);
    const n = img.cloneNode();
    n.removeAttribute('loading');
    n.className = 'mov-icono';
    n.alt = '';
    n.setAttribute('aria-hidden', 'true');
    Object.assign(n.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, padding: c.padding, borderRadius: c.borderRadius, background: c.backgroundColor, objectFit: ci.objectFit, objectPosition: ci.objectPosition, maskImage: ci.maskImage, maskComposite: ci.maskComposite });
    document.body.append(n);
    n.base = r;
    return n;
  };
  const hacia = (n, r) => {
    const b = n.base, s = Math.min(r.width / b.width, r.height / b.height);
    return `translate(${r.left + r.width / 2 - b.left - (b.width * s) / 2}px, ${r.top + r.height / 2 - b.top - (b.height * s) / 2}px) scale(${s})`;
  };
  const centro = (lado) => ({ left: (innerWidth - lado) / 2, top: innerHeight * .42 - lado / 2, width: lado, height: lado });

  let ultima = 'portafolio';
  let enCurso = null;   // si se pulsa otra cosa a mitad, lo anterior termina de golpe y no estorba
  const ventana = (e, abrir, clave, cambiar) => {
    if (clave) ultima = clave;
    enCurso?.();
    const b = boton(ultima);
    const el = b && pieza(b);
    if (!(e?.isTrusted || api.guiado) || !puede() || !el || (abrir && !aLaVista(medida(el)))) { cambiar(); return; }
    (abrir ? abrirDesde : cerrarHacia)(el, imagen(b), ultima, cambiar);
  };

  // Prepara la limpieza y el "terminar ya" de una animación de ventana
  const sesion = (cambiar) => {
    let hecho = false, viva = true;
    const piezas = [], alAcabar = [];
    const s = {
      viva: () => viva,
      pon: (n) => { piezas.push(n); return n; },
      alAcabar: (f) => alAcabar.push(f),
      aplicar: () => { if (!hecho) { hecho = true; cambiar(); } },
      acabar: () => {
        if (!viva) return;
        viva = false;
        s.aplicar();
        alAcabar.forEach((f) => f());
        piezas.forEach((n) => n.remove());
        root.classList.remove('mov-abrir', 'mov-cerrar');
        if (enCurso === s.acabar) enCurso = null;
      },
    };
    enCurso = s.acabar;
    return s;
  };

  // La imagen de verdad se esconde mientras viaja su copia, para que no se vea dos veces
  const esconde = (s, img) => {
    const ver = () => { img.style.opacity = ''; };
    img.style.opacity = '0';
    s.alAcabar(ver);
    return ver;
  };

  const abrirDesde = async (el, img, clave, cambiar) => {
    const s = sesion(cambiar);
    const r = medida(el), mini = encogida(r);
    const D = ios() ? 460 : 400;
    const caja = s.pon(capa('mov-caja'));
    const icono = s.pon(viajera(img));
    esconde(s, img);
    root.classList.add('mov-abrir');   // el inicio sigue a la vista hasta que la ventana lo tapa
    const crece = caja.animate({ transform: [mini.transform, PLENA] }, { duration: D, easing: frenada(), fill: 'both' });
    caja.animate({ borderRadius: [mini.radio, ios() ? '40px' : '28px', '0px'] }, { duration: D * .8, easing: 'ease-out', fill: 'both' });
    caja.animate({ opacity: [0, 1] }, { duration: 90, fill: 'both' });
    document.querySelector('.launcher').animate({ transform: ['scale(1)', 'scale(.94)'] }, { duration: D, easing: frenada() });
    let vuelo = icono.animate({ transform: ['none', hacia(icono, centro(Math.max(96, icono.base.width)))] }, { duration: D, easing: frenada(), fill: 'both' });
    await pintado();
    if (!s.viva()) return;
    s.aplicar();
    // Montada la app, el icono corrige el rumbo hacia su sitio de verdad
    const meta = destino(clave);
    let verMeta = null;
    let rumbo = '';
    const apunta = (duration) => {
      const nuevo = hacia(icono, dibujo(meta));
      if (nuevo === rumbo) return;
      rumbo = nuevo;
      const ahora = getComputedStyle(icono).transform;
      vuelo.cancel();
      vuelo = icono.animate({ transform: [ahora, nuevo] }, { duration, easing: frenada(), fill: 'both' });
    };
    if (meta) { verMeta = esconde(s, meta); apunta(D); }
    // En cuanto la ventana cubre casi todo, el inicio se retira y el contenido se aclara
    await Promise.race([fin(crece), new Promise((ok) => { setTimeout(ok, D * (ios() ? .42 : .34)); })]);
    if (!s.viva()) return;
    root.classList.remove('mov-abrir');
    root.classList.add('mov-cerrar');
    await pintado();
    if (!s.viva()) return;
    if (meta) apunta(D * .7);   // por si la página se ha recolocado al terminar de montarse
    else icono.animate({ opacity: 0 }, { duration: 140, fill: 'both' });
    await Promise.all([fin(caja.animate({ opacity: 0 }, { duration: 220, easing: 'ease-out', fill: 'both' })), meta && fin(vuelo)]);
    if (!s.viva()) return;
    if (meta) { verMeta(); await fin(icono.animate({ opacity: 0 }, { duration: 90, fill: 'both' })); }
    s.acabar();
  };

  const cerrarHacia = async (el, img, clave, cambiar) => {
    const s = sesion(cambiar);
    const D = ios() ? 440 : 360;
    const salida = destino(clave);
    const caja = s.pon(capa('mov-caja'));
    const icono = s.pon(viajera(salida || img));
    let verImg = null;
    if (salida) { esconde(s, salida); verImg = esconde(s, img); } else icono.style.opacity = '0';
    // La app se funde en su propio color; debajo, sin que se note, vuelve el inicio
    await fin(caja.animate({ opacity: [0, 1] }, { duration: 90, fill: 'both' }));
    if (!s.viva()) return;
    root.classList.add('mov-cerrar');
    s.aplicar();
    const r = medida(el), mini = encogida(r);
    const encoge = caja.animate({ transform: [PLENA, mini.transform] }, { duration: D, easing: frenada(), fill: 'both' });
    caja.animate({ borderRadius: ['0px', ios() ? '40px' : '28px', mini.radio] }, { duration: D, easing: 'ease-in', fill: 'both' });
    caja.animate({ opacity: [1, 0] }, { duration: D * .4, delay: D * .4, easing: 'linear', fill: 'forwards' });
    document.querySelector('.launcher').animate({ transform: ['scale(.94)', 'scale(1)'] }, { duration: D, easing: frenada() });
    if (salida) {
      icono.animate({ transform: ['none', hacia(icono, dibujo(img))] }, { duration: D, easing: frenada(), fill: 'both' });
    }
    // Al volver, el widget recibe la ventana con un pequeño asentamiento
    el.animate({ transform: ios() ? ['scale(.92)', 'scale(1.03)', 'scale(1)'] : ['scale(.96)', 'scale(1)'] }, { duration: D * .7, delay: D * .35, easing: 'ease-out', fill: 'backwards' });
    await fin(encoge);
    if (!s.viva()) return;
    if (salida) { verImg(); await fin(icono.animate({ opacity: 0 }, { duration: 90, fill: 'both' })); }
    s.acabar();
  };

  // ---------- Cambio de interfaz y de tema ----------
  // Mientras se aplican los colores no corre ninguna transición propia: el cambio cuesta un fotograma, no treinta
  const deGolpe = (cambiar) => { root.classList.add('mov-golpe'); cambiar(); };
  const suelta = () => root.classList.remove('mov-golpe');

  // Web: la interfaz nueva se descubre bajo un círculo (View Transitions)
  const circulo = (cambiar) => {
    const { x, y } = origen();
    const radio = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.classList.add('mov-circulo');
    const vt = document.startViewTransition(() => deGolpe(cambiar));
    let a = null;
    vt.ready.then(() => {
      a = root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radio}px at ${x}px ${y}px)`] }, { duration: 460, easing: 'cubic-bezier(.4, 0, .2, 1)', fill: 'both', pseudoElement: '::view-transition-new(root)' });
    }).catch(() => { /* otra transición la sustituyó: el cambio ya está hecho */ });
    fin(vt).then(() => { a?.cancel(); suelta(); root.classList.remove('mov-circulo'); });
    return vt.updateCallbackDone;
  };
  // Móvil: una gota del color nuevo cubre la pantalla, debajo se aplica el cambio y la gota se aclara
  const FONDO = { android: { light: '#F0F4F9', dark: '#131314' }, ios: { light: '#F5F5F7', dark: '#000000' } };
  const gota = async (claves, cambiar) => {
    const { x, y } = origen();
    const otro = (v, a, b) => (v === a ? b : a);
    const piel = claves.includes('platform') ? otro(root.dataset.platform, 'ios', 'android') : root.dataset.platform;
    const tema = root.dataset.theme === 'light' ? 'light' : 'dark';
    const n = capa('mov-gota');
    const radio = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    n.style.background = FONDO[piel === 'ios' ? 'ios' : 'android'][claves.includes('theme') ? otro(tema, 'light', 'dark') : tema];
    n.style.left = `${x - 100}px`;
    n.style.top = `${y - 100}px`;
    await fin(n.animate({ transform: ['scale(0)', `scale(${radio / 98})`] }, { duration: 340, easing: 'cubic-bezier(.4, 0, .3, 1)', fill: 'both' }));
    deGolpe(cambiar);
    await pintado();
    suelta();
    await fin(n.animate({ opacity: 0 }, { duration: 240, easing: 'ease-out', fill: 'both' }));
    n.remove();
  };
  const widgets = () => [...document.querySelectorAll('.launcher :is(.lw, .launcher-clock, .home-widget, .launcher-search)')].filter((w) => w.offsetWidth);
  // Inicio: los widgets se ponen de canto en ola, cambian de piel cuando no se ven y terminan el giro
  const cara = (g) => `perspective(900px) rotateY(${g}deg)`;
  const giro = async (cambiar) => {
    const { x, y } = origen();
    const orden = widgets().map((w) => {
      const r = w.getBoundingClientRect();
      return { w, d: Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y) };
    }).sort((a, b) => a.d - b.d).map((o) => o.w);
    const ida = orden.map((w, i) => w.animate({ transform: [cara(0), cara(90)] }, { duration: 160, delay: i * 8, easing: 'cubic-bezier(.5, 0, .9, .6)', fill: 'both' }));
    await Promise.all(ida.map(fin));
    deGolpe(cambiar);
    const vuelta = orden.map((w, i) => w.animate({ transform: [cara(-90), cara(0)] }, { duration: 380, delay: i * 14, easing: frenada(), fill: 'both' }));
    ida.forEach((a) => a.cancel());
    await pintado();
    suelta();
    Promise.all(vuelta.map(fin)).then(() => vuelta.forEach((a) => a.cancel()));
  };
  // claves: lo que cambia de verdad ('platform', 'theme', 'lang'). El idioma solo no se anima
  let cambiando = false;
  const cambio = (claves, cambiar) => {
    const piel = claves.includes('platform');
    if (cambiando || !puede() || !(piel || claves.includes('theme'))) { cambiar(); return Promise.resolve(); }
    cambiando = true;
    const libre = (p) => { p.catch(() => {}).then(() => { cambiando = false; }); return p; };
    if (piel && enInicio()) return libre(giro(cambiar));
    return libre(amplio.matches && document.startViewTransition ? circulo(cambiar) : gota(claves, cambiar));
  };

  // guiado: el recorrido de Marc (js/recorrido.js) lo activa para que sus clics también se animen
  const api = { ventana, cambio, guiado: false };

  // ---------- Entrada tras el arranque ----------
  const entrada = () => {
    if (quieto.matches || !enInicio()) return;
    widgets().forEach((w, i) => {
      w.animate([{ opacity: 0, transform: 'translateY(22px) scale(.94)' }, { opacity: 1, transform: 'none' }],
        { duration: 420, delay: i * 45, easing: 'cubic-bezier(.05, .7, .1, 1)', fill: 'backwards' });
      w.querySelectorAll('.lw-etapas i[class]').forEach((b, k) => {
        b.animate({ transform: ['scaleX(0)', 'scaleX(1)'] }, { duration: 260, delay: i * 45 + 260 + k * 150, easing: 'ease-out', fill: 'backwards' });
      });
    });
  };
  document.addEventListener('DOMContentLoaded', () => {
    const boot = document.getElementById('bootScreen');
    if (!boot) return;
    const mo = new MutationObserver(() => {
      if (!boot.classList.contains('is-off')) return;
      mo.disconnect();
      entrada();
    });
    mo.observe(boot, { attributes: true, attributeFilter: ['class'] });
  });
  // Lo que abra la guía por código también cuenta para saber a qué widget se vuelve
  document.addEventListener('mockapp:open', ({ detail }) => { ultima = detail.key; });

  window.MOVIMIENTO = api;
})();
