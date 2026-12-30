// ==========================================================================
// MOVIMIENTO DEL TELÉFONO (css/movimiento.css)
//   · ventana: una app crece desde su widget y al volver se encoge en él.
//   · cambio: la interfaz Android/Apple gira los widgets en ola; el tema (y la
//     interfaz fuera del escritorio) se extiende en círculo desde donde se pulsó.
//   · entrada: tras el arranque los widgets aparecen uno detrás de otro.
//   Usa View Transitions. Sin soporte, con "reducir movimiento" o si no lo pulsa
//   una persona (la guía abre apps por código), el cambio es directo.
// ==========================================================================
(() => {
  const root = document.documentElement;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const puede = () => !!document.startViewTransition && !quieto.matches && !document.hidden;
  const ios = () => root.dataset.platform === 'ios';
  const enInicio = () => !!document.querySelector('.device.is-home');
  const NUEVA = '::view-transition-new(root)', VIEJA = '::view-transition-old(root)';
  let vivas = [];   // se cancelan al acabar: con fill 'both' se quedarían en memoria
  const pseudo = (pseudoElement, cuadros, op) => vivas.push(root.animate(cuadros, { fill: 'both', ...op, pseudoElement }));

  // Donde se pulsó por última vez, que es de donde nace el círculo. Con teclado, el elemento con el foco
  let punto = null;
  document.addEventListener('pointerdown', (e) => { punto = { x: e.clientX, y: e.clientY }; }, true);
  document.addEventListener('keydown', () => { punto = null; }, true);
  const origen = () => {
    if (punto) return punto;
    const r = document.activeElement?.getBoundingClientRect?.();
    return r?.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: innerWidth / 2, y: innerHeight / 2 };
  };

  // Ejecuta el cambio dentro de una transición; la clase solo dura lo que dura la animación
  let turno = 0;
  const transicion = (clase, cambiar, animar, fin) => {
    const mio = ++turno;
    vivas.forEach((a) => a.cancel());
    vivas = [];
    root.classList.remove('mov-abrir', 'mov-cerrar', 'mov-circulo', 'mov-piel');
    root.classList.add('mov', clase);
    const vt = document.startViewTransition(cambiar);
    vt.ready.then(animar).catch(() => { /* otra transición la sustituyó: el cambio ya está hecho */ });
    vt.finished.catch(() => {}).then(() => {
      fin?.();
      if (mio !== turno) return;
      vivas.forEach((a) => a.cancel());
      vivas = [];
      root.classList.remove('mov', clase);
    });
    return vt.updateCallbackDone;
  };

  // ---------- Abrir y cerrar desde el widget ----------
  // En móvil las apps son iconos: la ventana sale del icono, no de su hueco
  const pieza = (clave) => {
    const b = document.querySelector(clave === 'portafolio' ? '.launcher [data-open-app]' : `.launcher [data-mock="${clave}"]`);
    if (!b) return null;
    const icono = b.querySelector('.lw-ico');
    return icono && getComputedStyle(b).flexDirection === 'column' ? icono : b;
  };
  // La captura de Chrome en Android incluye la barra de direcciones: desfase entre ella y la página
  const desfase = () => {
    if (!/Android/.test(navigator.userAgent)) return 0;
    return Math.max(0, (parseFloat(getComputedStyle(root, NUEVA).height) || innerHeight) - innerHeight);
  };
  // La pantalla entera, encogida y recortada hasta coincidir con el widget
  const miniatura = (r, dy) => {
    const W = innerWidth, H = innerHeight + dy;
    const s = Math.max(r.width / W, r.height / H);
    const lado = Math.max(0, (W - r.width / s) / 2), bajo = Math.max(0, H - r.height / s);
    return {
      transform: `translate(${r.left - lado * s}px, ${r.top + dy}px) scale(${s})`,
      clipPath: `inset(0px ${lado}px ${bajo}px ${lado}px round ${r.radio / s}px)`,
    };
  };
  const ENTERA = { transform: 'translate(0px, 0px) scale(1)', clipPath: 'inset(0px 0px 0px 0px round 0px)' };
  const medida = (el) => {
    const b = el.getBoundingClientRect();
    const esquina = getComputedStyle(el.matches('.lw-ico') ? el.querySelector('img') : el).borderTopLeftRadius;
    const radio = parseFloat(esquina) || 0;
    return { left: b.left, top: b.top, width: b.width, height: b.height, radio: esquina.includes('%') ? (b.width * radio) / 100 : radio };
  };
  const aLaVista = (r) => r.width > 0 && r.top < innerHeight && r.top + r.height > 0;

  let ultima = 'portafolio';
  const ventana = (e, abrir, clave, cambiar) => {
    if (clave) ultima = clave;
    const el = pieza(ultima);
    const desde = abrir && el ? medida(el) : null;
    if (!(e?.isTrusted || api.guiado) || !puede() || !el || (desde && !aLaVista(desde))) { cambiar(); return; }
    const easing = ios() ? 'cubic-bezier(.3, 1, .4, 1)' : 'cubic-bezier(.2, 0, 0, 1)';
    const duration = abrir ? 440 : 380;
    transicion(abrir ? 'mov-abrir' : 'mov-cerrar', cambiar, () => {
      const mini = miniatura(desde || medida(el), desfase());
      const FONDO = [{ transform: 'scale(.94)', opacity: .35 }, { transform: 'scale(1)', opacity: 1 }];
      if (abrir) {
        pseudo(NUEVA, [mini, ENTERA], { duration, easing });
        pseudo(NUEVA, { opacity: [0, 1] }, { duration: 110 });
        pseudo(VIEJA, [...FONDO].reverse(), { duration, easing });
      } else {
        pseudo(VIEJA, [ENTERA, mini], { duration, easing });
        pseudo(VIEJA, { opacity: [1, 0] }, { duration: 130, delay: duration - 170 });
        pseudo(NUEVA, FONDO, { duration, easing });
      }
    }, () => {
      // Al volver, el widget recibe la ventana: rebote en Apple, asentado en Android
      if (abrir) return;
      el.animate({ transform: ios() ? ['scale(.95)', 'scale(1.03)', 'scale(1)'] : ['scale(.97)', 'scale(1)'] }, { duration: ios() ? 300 : 180, easing: 'ease-out' });
    });
  };

  // ---------- Cambio de interfaz y de tema ----------
  const circulo = (cambiar) => {
    const { x, y } = origen();
    return transicion('mov-circulo', cambiar, () => {
      const cy = y + desfase();
      const radio = Math.hypot(Math.max(x, innerWidth - x), Math.max(cy, innerHeight - y));
      pseudo(NUEVA, { clipPath: [`circle(0px at ${x}px ${cy}px)`, `circle(${radio}px at ${x}px ${cy}px)`] }, { duration: 460, easing: 'cubic-bezier(.4, 0, .2, 1)' });
    });
  };
  const widgets = () => [...document.querySelectorAll('.launcher :is(.lw, .launcher-clock, .home-widget, .launcher-search)')].filter((w) => w.offsetWidth);
  const giro = (cambiar) => {
    const { x, y } = origen();
    const orden = widgets().map((w) => {
      const r = w.getBoundingClientRect();
      return { w, d: Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y) };
    }).sort((a, b) => a.d - b.d);
    orden.forEach(({ w }, i) => { w.style.viewTransitionName = `widget-${i}`; });
    const cara = (grados) => `perspective(900px) rotateY(${grados}deg)`;
    return transicion('mov-piel', cambiar, () => {
      pseudo(VIEJA, { opacity: [1, 0] }, { duration: 420 });
      pseudo(NUEVA, { opacity: [0, 1] }, { duration: 420 });
      orden.forEach((_, i) => {
        const delay = i * 24;
        pseudo(`::view-transition-old(widget-${i})`, [{ transform: cara(0), opacity: 1 }, { transform: cara(90), opacity: 1, offset: .999 }, { transform: cara(90), opacity: 0 }], { duration: 170, delay, easing: 'ease-in' });
        pseudo(`::view-transition-new(widget-${i})`, [{ transform: cara(-90), opacity: 0 }, { transform: cara(-90), opacity: 1, offset: .001 }, { transform: cara(0), opacity: 1 }], { duration: 230, delay: delay + 170, easing: 'cubic-bezier(.2, .8, .3, 1)' });
      });
    }, () => orden.forEach(({ w }) => { w.style.viewTransitionName = ''; }));
  };
  // claves: lo que cambia de verdad ('platform', 'theme', 'lang'). El idioma solo no se anima
  const cambio = (claves, cambiar) => {
    const piel = claves.includes('platform');
    if (!puede() || !(piel || claves.includes('theme'))) { cambiar(); return Promise.resolve(); }
    return piel && enInicio() ? giro(cambiar) : circulo(cambiar);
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
