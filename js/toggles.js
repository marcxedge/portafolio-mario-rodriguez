// ==========================================================================
// Interruptores de interfaz, idioma y tema
// La interfaz es un control de dos posiciones con el estilo de la plataforma: botón
// segmentado de Material 3 en Android y control segmentado en iOS. En las barras,
// idioma y tema son un botón redondo cada uno.
// En web van en la barra superior (y en la de las apps del escritorio); en
// el escritorio y en móvil, dentro de la ventana de preferencias (js/ajustes.js). Los botones originales siguen
// siendo la fuente de verdad: el control solo los pulsa y refleja su estado.
// ==========================================================================
(() => {
  const root = document.documentElement;
  const lang = () => (root.lang === 'en' ? 'en' : 'es');
  const t = (k) => (window.I18N ? window.I18N.get(lang(), k) : '');
  const SOL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
  const LUNA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

  const AJUSTES = {
    platform: {
      src: 'platformToggle',
      titulo: 'cc.platform',
      valor: () => (root.dataset.platform === 'ios' ? 'ios' : 'android'),
      opciones: [
        { v: 'android', html: '<img src="assets/img/stack/android.svg" width="128" height="128" alt="">', nombre: () => 'Android' },
        { v: 'ios', html: '<img class="seg-apple" src="assets/img/store/apple.webp" width="128" height="128" alt="">', nombre: () => 'Apple' },
      ],
    },
    lang: {
      src: 'langToggle',
      titulo: 'cc.lang',
      valor: lang,
      opciones: [
        { v: 'es', html: 'ES', nombre: () => 'Español' },
        { v: 'en', html: 'EN', nombre: () => 'English' },
      ],
    },
    theme: {
      src: 'themeToggle',
      titulo: 'cc.theme',
      valor: () => (root.getAttribute('data-theme') === 'light' ? 'light' : 'dark'),
      opciones: [
        { v: 'light', html: SOL, nombre: () => t('cc.light') },
        { v: 'dark', html: LUNA, nombre: () => t('cc.dark') },
      ],
    },
  };

  // Se pulsa el botón original con un clic que no sube por el documento, para
  // que el menú de más opciones no lo tome como un clic fuera y se cierre
  const directo = (id) => document.getElementById(id)?.dispatchEvent(new MouseEvent('click', { bubbles: false, cancelable: true }));
  // El cambio de interfaz o de tema se anima (js/movimiento.js). Devuelve una promesa: resuelta, ya está aplicado
  const pulsar = (id) => {
    const clave = Object.keys(AJUSTES).find((k) => AJUSTES[k].src === id);
    if (window.MOVIMIENTO) return window.MOVIMIENTO.cambio([clave], () => directo(id));
    directo(id);
    return Promise.resolve();
  };

  const crear = (clave) => {
    const a = AJUSTES[clave];
    const seg = document.createElement('div');
    seg.className = 'seg';
    seg.dataset.seg = clave;
    seg.setAttribute('role', 'radiogroup');
    a.opciones.forEach((o) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'seg-opt';
      b.dataset.v = o.v;
      b.setAttribute('role', 'radio');
      b.innerHTML = o.html;
      b.addEventListener('click', (e) => {
        e.stopPropagation();          // el menú de más opciones sigue abierto
        if (a.valor() !== o.v) pulsar(a.src);
      });
      seg.appendChild(b);
    });
    // flechas para moverse entre las dos opciones, como en un grupo de radio
    seg.addEventListener('keydown', (e) => {
      if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      e.stopPropagation();
      pulsar(a.src).then(() => requestAnimationFrame(() => seg.querySelector('[aria-checked="true"]')?.focus()));
    });
    return seg;
  };

  const sincronizar = () => {
    sincronizarBotones();
    document.querySelectorAll('.seg[data-seg]').forEach((seg) => {
      const a = AJUSTES[seg.dataset.seg];
      const actual = a.valor();
      seg.setAttribute('aria-label', t(a.titulo));
      seg.querySelectorAll('.seg-opt').forEach((b) => {
        const o = a.opciones.find((x) => x.v === b.dataset.v);
        const on = o.v === actual;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-checked', String(on));
        b.tabIndex = on ? 0 : -1;
        b.setAttribute('aria-label', o.nombre());
        b.title = o.nombre();
      });
    });
  };

  // Idioma y tema, en la barra: un solo botón con el valor actual que cambia al otro con un clic
  const ACCION = {
    lang: () => (lang() === 'en' ? 'Switch to Spanish' : 'Cambiar a inglés'),
    theme: () => {
      const claro = AJUSTES.theme.valor() === 'light';
      if (lang() === 'en') return claro ? 'Dark theme' : 'Light theme';
      return claro ? 'Tema oscuro' : 'Tema claro';
    },
  };
  const crearBoton = (clave) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'seg-uno';
    b.dataset.uno = clave;
    b.addEventListener('click', (e) => { e.stopPropagation(); pulsar(AJUSTES[clave].src); });
    return b;
  };
  const sincronizarBotones = () => {
    document.querySelectorAll('.seg-uno').forEach((b) => {
      const clave = b.dataset.uno;
      const a = AJUSTES[clave];
      const o = a.opciones.find((x) => x.v === a.valor());
      const accion = ACCION[clave]();
      b.dataset.globo = accion;
      b.setAttribute('aria-label', clave === 'lang' ? `${o.html}: ${accion}` : accion);
      if (b.dataset.v === o.v) return;
      const cambia = !!b.dataset.v;       // al cargar no se anima
      b.dataset.v = o.v;
      b.innerHTML = `<span${cambia ? ' class="entra"' : ''}>${o.html}</span>`;
    });
  };

  const grupo = () => {
    const g = document.createElement('div');
    g.className = 'seg-group';
    // La interfaz enseña sus dos opciones: es lo que invita a probarla
    g.append(crear('platform'), crearBoton('lang'), crearBoton('theme'));
    return g;
  };

  // La ventana de preferencias del escritorio (js/ajustes.js) reutiliza las opciones
  window.TOGGLES = { AJUSTES, directo, t };

  document.addEventListener('DOMContentLoaded', () => {
    // Barra superior del portafolio (web): Mi CV, chat y después los interruptores
    const acciones = document.querySelector('.appbar .appbar-actions');
    if (acciones) acciones.insertBefore(grupo(), acciones.querySelector('.appbar-more-wrap'));

    // Barra de las apps del escritorio (web)
    const mock = document.querySelector('.mock-bar .mock-actions');
    if (mock) mock.insertBefore(grupo(), mock.querySelector('.appbar-more-wrap'));

    sincronizar();
    new MutationObserver(sincronizar).observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-platform', 'lang'] });
    document.addEventListener('i18n:changed', sincronizar);
  });
})();
