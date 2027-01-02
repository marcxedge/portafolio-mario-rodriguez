// ==========================================================================
// Mario Rodríguez — App shell: bottom tabs and screen switching
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
  initBootScreen();
  initAppTabs();
  initLauncher();
  initLateral();
  initToTop();
  initStatusBar();
  initMockApps();
  initAsomos();
  initAppbarHeight();
});

/* Web: al pasar el ratón por el widget de una app asoma una captura suya, que se desliza despacio
   (css/escritorio.css, .lw-asomo). En porcentaje del alto de la imagen: desde dónde y hasta dónde.
   Las imágenes no se piden hasta que el ratón entra en el escritorio. */
const ASOMOS = {
  tramo: ['assets/img/tramo/inicio.webp', 0, 30],
  liftxto: ['assets/img/lift-xto/progreso_volumen.webp', 44, 53],
  amobile: ['assets/img/amobile/01-bandeja-mapa.webp', 13, 32],
  slassist: ['assets/img/project/01-inicio.webp', 46, 62],
};
function initAsomos() {
  const launcher = document.getElementById('launcher');
  if (!launcher || !matchMedia('(hover: hover)').matches) return;
  const poner = () => {
    if (innerWidth < 840) return;
    launcher.removeEventListener('pointerenter', poner);
    launcher.removeEventListener('focusin', poner);
    Object.entries(ASOMOS).forEach(([clave, [src, desde, hasta]]) => {
      const capa = document.createElement('span');
      capa.className = 'lw-asomo';
      capa.setAttribute('aria-hidden', 'true');
      capa.style.setProperty('--desde', `${-desde}%`);
      capa.style.setProperty('--hasta', `${-hasta}%`);
      const img = document.createElement('img');
      img.alt = '';
      img.decoding = 'async';
      img.addEventListener('load', () => capa.classList.add('es-lista'));
      img.src = src;
      capa.append(img);
      launcher.querySelector(`.lw-app[data-mock="${clave}"]`)?.append(capa);
    });
  };
  launcher.addEventListener('pointerenter', poner);
  launcher.addEventListener('focusin', poner);
}

/* Altura real de la barra superior fija, para lo que tiene que quedar debajo */
function initAppbarHeight() {
  const bar = document.querySelector('.device .appbar');
  if (!bar || !('ResizeObserver' in window)) return;
  new ResizeObserver(() => {
    document.documentElement.style.setProperty('--appbar-h', `${bar.offsetHeight}px`);
  }).observe(bar);
}

/* Boot screen: plays once on the initial page load, simulating the device powering on.
   The home-screen/auto-open sequence (initLauncher) waits for BOOT_DURATION so its own
   timings stay exactly as they were before, just shifted to start once the device is "on". */
// Encendido corto: el reclutador tiene que ver contenido en menos de un segundo y medio
const BOOT_ON_DELAY = 120;
const BOOT_OFF_DELAY = 750;
const BOOT_DURATION = 1200; // BOOT_OFF_DELAY + the 0.45s fade-out transition in css/app.css
function initBootScreen() {
  const boot = document.getElementById('bootScreen');
  if (!boot) return;
  setTimeout(() => boot.classList.add('is-on'), BOOT_ON_DELAY);
  setTimeout(() => { boot.classList.add('is-off'); document.documentElement.classList.remove('arranque'); }, BOOT_OFF_DELAY);
}

/* Status bar above the screens: time and battery, visible in the home screen and inside the app */
function initStatusBar() {
  const sbTime = document.getElementById('sbTime');
  if (!sbTime) return;
  const update = () => {
    const now = new Date();
    const en = document.documentElement.lang === 'en';
    const hours = now.getHours() % 12 || 12;
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const period = now.getHours() < 12 ? (en ? 'AM' : 'a. m.') : (en ? 'PM' : 'p. m.');
    sbTime.textContent = `${hours}:${minutes} ${period}`;
  };
  update();
  setInterval(update, 30000);
  document.addEventListener('i18n:changed', update);
}

/* Floating button: scrolls the active screen back to its top */
function initToTop() {
  const btn = document.getElementById('toTop');
  if (!btn) return;
  const activeScroll = () => document.scrollingElement;

  const update = () => {
    const el = activeScroll();
    btn.classList.toggle('is-visible', !!el && el.scrollTop > 300);
  };

  btn.addEventListener('click', () => {
    activeScroll()?.scrollTo({ top: 0, behavior: 'smooth' });
  });
  // scroll events don't bubble, so listen in the capture phase to catch every app screen
  document.addEventListener('scroll', update, { passive: true, capture: true });
  document.addEventListener('app:screenchange', update);
  update();
}

/* Device home screen: the side button shows it, the portfolio icon brings the app back */
function initLauncher() {
  const device = document.querySelector('.device');
  const launcher = document.getElementById('launcher');
  const homeBtn = document.getElementById('homeBtn');
  const clock = document.getElementById('launcherTime');
  if (!device || !launcher || !homeBtn) return;

  const DAYS = {
    es: ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'],
    en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  };
  const MONTHS = {
    es: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
    en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  };
  const dateEl = document.getElementById('launcherDate');

  const updateClock = () => {
    if (!clock) return;
    const lang = document.documentElement.lang === 'en' ? 'en' : 'es';
    const now = new Date();
    // 12-hour time with a small AM/PM marker: Spanish "a. m." / "p. m.", English "AM" / "PM"
    const hours = now.getHours() % 12 || 12;
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const period = now.getHours() < 12
      ? (lang === 'en' ? 'AM' : 'a. m.')
      : (lang === 'en' ? 'PM' : 'p. m.');
    clock.innerHTML = `<span class="launcher-hm">${hours}:${minutes}</span><span class="launcher-ampm">${period}</span>`;
    if (dateEl) {
      const day = String(now.getDate()).padStart(2, '0');
      // Spanish: "Lun, 05 Oct" · English: "Mon, Oct 05"
      dateEl.textContent = lang === 'en'
        ? `${DAYS.en[now.getDay()]}, ${MONTHS.en[now.getMonth()]} ${day}`
        : `${DAYS.es[now.getDay()]}, ${day} ${MONTHS.es[now.getMonth()]}`;
    }
  };

  const setHome = (on) => {
    device.classList.toggle('is-home', on);
    launcher.setAttribute('aria-hidden', String(!on));
    homeBtn.setAttribute('aria-pressed', String(on));
    if (on) updateClock();
  };

  homeBtn.addEventListener('click', () => setHome(!device.classList.contains('is-home')));
  // Abrir el portafolio: solo el pulso del icono, la app entra sin pantalla de carga
  let openTimer;
  // Con un toque real la ventana crece desde su widget (js/movimiento.js); por código, el cambio es directo
  const ventana = (e, abrir, clave, cambiar) => (window.MOVIMIENTO ? window.MOVIMIENTO.ventana(e, abrir, clave, cambiar) : cambiar());
  const openPortfolio = (e) => {
    if (openTimer) return;
    const icon = document.querySelector('[data-open-app]');
    icon?.classList.remove('is-tapped');
    void icon?.offsetWidth;
    icon?.classList.add('is-tapped');
    ventana(e, true, 'portafolio', () => setHome(false));
    openTimer = setTimeout(() => {
      icon?.classList.remove('is-tapped');
      openTimer = null;
    }, 450);
  };
  document.querySelectorAll('[data-open-app]').forEach((btn) => {
    btn.addEventListener('click', openPortfolio);
  });
  document.getElementById('appbarBack')?.addEventListener('click', (e) => ventana(e, false, 'portafolio', () => setHome(true)));
  document.getElementById('railBack')?.addEventListener('click', (e) => ventana(e, false, 'portafolio', () => setHome(true)));
  document.addEventListener('i18n:changed', updateClock);

  // Real battery level when the browser exposes it (Chromium on laptops and Android); otherwise the static 100%
  const batTexts = document.querySelectorAll('.bat-text');
  const batFills = document.querySelectorAll('.bat-fill');
  if (batTexts.length && batFills.length && 'getBattery' in navigator) {
    navigator.getBattery().then((battery) => {
      const update = () => {
        const pct = Math.round(battery.level * 100);
        batTexts.forEach((el) => { el.textContent = `${battery.charging ? '⚡ ' : ''}${pct}%`; });
        batFills.forEach((el) => el.setAttribute('width', String(Math.max(1, 16 * battery.level))));
      };
      update();
      battery.addEventListener('levelchange', update);
      battery.addEventListener('chargingchange', update);
    }).catch(() => { /* keep the static 100% */ });
  }

  // Desktop app icons: same tap animation as the portfolio icon
  document.querySelectorAll('[data-mock]').forEach((btn) => {
    btn.addEventListener('click', () => {
      btn.classList.remove('is-tapped');
      void btn.offsetWidth;
      btn.classList.add('is-tapped');
      setTimeout(() => btn.classList.remove('is-tapped'), 450);
    });
  });

  // Chips of the sample apps bar (hidden, toggles.js shows the switches) reuse the header buttons' handlers
  const proxies = Array.from(document.querySelectorAll('[data-proxy]'));
  const syncProxies = () => {
    proxies.forEach((p) => {
      const src = document.getElementById(p.dataset.proxy);
      if (!src) return;
      p.innerHTML = src.innerHTML.replace(/ id="[^"]*"/g, '');
      p.setAttribute('aria-label', src.getAttribute('aria-label') || '');
      p.title = src.getAttribute('title') || '';
    });
  };
  proxies.forEach((p) => {
    p.addEventListener('click', () => {
      document.getElementById(p.dataset.proxy)?.click();
      setTimeout(syncProxies, 0);
    });
  });
  document.addEventListener('i18n:changed', syncProxies);
  syncProxies();

  // Al cargar se entra en el escritorio, como al desbloquear un móvil.
  // En la primera visita llega la notificación de la guía (js/guia.js), que se
  // queda hasta que se responde o se entra en una app. Con ?tour=1 se recupera
  // la guía antigua de cuatro pasos.
  setHome(true);
  if (guiaForzada()) {
    setTimeout(() => initTour(), BOOT_DURATION);
  } else if (window.GUIA?.pendiente()) {
    setTimeout(() => window.GUIA.start(), BOOT_DURATION + 300);
  } else {
    setTimeout(() => initPushNote(), BOOT_DURATION + 3200);
  }

  // Elementos que llevan a una pestaña del portafolio (notificación):
  // si se está en el escritorio, primero se abre la app
  document.querySelectorAll('[data-goto]').forEach((el) => {
    el.addEventListener('click', () => {
      if (device.classList.contains('is-home')) openPortfolio();
      document.querySelector(`.tab[data-tab="${el.dataset.goto}"]`)?.click();
      // data-proyecto: abre además la ficha de ese proyecto y la deja a la vista
      const ficha = el.dataset.proyecto && document.getElementById(el.dataset.proyecto);
      if (!ficha) return;
      document.querySelector(`.apps-tab[aria-controls="${ficha.closest('.apps-panel')?.id}"]`)?.click();
      document.querySelector(`[data-target="${el.dataset.proyecto}"]`)?.click();
      const mostrar = () => {
        const fila = document.querySelector(`.tl-row[aria-controls="${el.dataset.proyecto}"]`);
        const barra = (document.querySelector('.device .appbar')?.offsetHeight || 0) + (ficha.closest('.screen')?.querySelector('.tabs-fijas')?.offsetHeight || 0);
        // En web, hasta el título de su bloque (la fila es una tira y hay que verla entera); en móvil, hasta la fila.
        // Se suma offsetTop porque la pantalla está entrando con una animación y sus coordenadas aún se mueven.
        let destino = fila?.closest('.is-accordion') ? fila : ficha.closest('.apps-panel') || fila;
        if (!destino) return;
        let top = 0;
        for (; destino; destino = destino.offsetParent) top += destino.offsetTop;
        window.scrollTo({ top: top - barra - 12 });
      };
      requestAnimationFrame(mostrar);
      // En móvil la ficha crece al abrirse: hasta que termina, la página puede no dar para llegar
      setTimeout(mostrar, 380);
    });
  });
}

/* Menú lateral en web (barra de Apple, riel de Android): se contrae a iconos. Siempre empieza contraído (data-lateral en index.html) */
function initLateral() {
  // Hay uno en la barra lateral de Apple y otro en la barra superior de Android; comparten estado
  const botones = document.querySelectorAll('.lateral-btn');
  const root = document.documentElement;
  const corta = () => root.dataset.lateral === 'corta';
  const rotular = () => {
    const en = root.lang === 'en';
    const texto = corta() ? (en ? 'Expand menu' : 'Expandir menú') : (en ? 'Collapse menu' : 'Contraer menú');
    botones.forEach((btn) => {
      btn.setAttribute('aria-expanded', String(!corta()));
      btn.setAttribute('aria-label', texto);
      btn.title = texto;
    });
  };
  botones.forEach((btn) => btn.addEventListener('click', () => {
    if (corta()) delete root.dataset.lateral; else root.dataset.lateral = 'corta';
    rotular();
  }));
  document.addEventListener('i18n:changed', rotular);
  rotular();
}

/* Notificación simulada al entrar: una por sesión, se va sola o al cerrarla */
const PUSH_STORAGE_KEY = 'mr-push-seen';
function initPushNote() {
  const note = document.getElementById('pushNote');
  if (!note) return;
  try { if (sessionStorage.getItem(PUSH_STORAGE_KEY) === '1') return; } catch { /* modo privado */ }
  if (document.getElementById('tour')?.classList.contains('is-open')) return;
  if (document.querySelector('.guia-chat')) return;   // la guía está abierta

  let timer;
  const cerrar = () => {
    clearTimeout(timer);
    note.classList.remove('is-visible');
    note.setAttribute('aria-hidden', 'true');
  };
  try { sessionStorage.setItem(PUSH_STORAGE_KEY, '1'); } catch { /* modo privado */ }
  note.classList.add('is-visible');
  note.setAttribute('aria-hidden', 'false');
  timer = setTimeout(cerrar, 9000);
  document.getElementById('pushNoteClose')?.addEventListener('click', cerrar, { once: true });
  document.getElementById('pushNoteOpen')?.addEventListener('click', cerrar, { once: true });
}

function guiaForzada() {
  try { return new URLSearchParams(window.location.search).get('tour') === '1'; } catch { return false; }
}

/* Guía inicial: presenta el escritorio y cada app antes de abrir el portafolio.
   El foco se coloca sobre el elemento real de cada paso, así que sigue al
   diseño aunque cambien los iconos o el orden de la rejilla. */
const TOUR_STORAGE_KEY = 'mr-tour-seen';

/* La guía es para la primera visita. Con ?tour=1 se fuerza, para poder verla
   de nuevo sin tener que borrar el almacenamiento del navegador. */
function tourYaVista() {
  try {
    if (new URLSearchParams(window.location.search).get('tour') === '1') return false;
    return localStorage.getItem(TOUR_STORAGE_KEY) === '1';
  } catch { return false; }
}
function marcarTourVista() {
  try { localStorage.setItem(TOUR_STORAGE_KEY, '1'); } catch { /* modo privado */ }
}

function initTour(onFinish = () => {}) {
  const tour = document.getElementById('tour');
  const device = document.querySelector('.device');
  if (!tour || !device || tourYaVista()) { onFinish(); return; }

  const spot = document.getElementById('tourSpot');
  const card = document.getElementById('tourCard');
  const dots = document.getElementById('tourDots');
  const kicker = document.getElementById('tourKicker');
  const titleEl = document.getElementById('tourTitle');
  const textEl = document.getElementById('tourText');
  const skip = document.getElementById('tourSkip');
  const next = document.getElementById('tourNext');
  const en = () => document.documentElement.lang === 'en';
  const t = (key) => (window.I18N ? window.I18N.get(en() ? 'en' : 'es', key) : '');

  const steps = [
    { key: 'welcome', targets: [] },
    { key: 'portfolio', targets: ['[data-open-app]'] },
    { key: 'apps', targets: ['[data-mock="amobile"]', '[data-mock="liftxto"]', '[data-mock="slassist"]'] },
    { key: 'home', targets: ['#homeBtn'] },
  ];
  let i = 0;

  // Rectángulo que engloba todos los elementos del paso, en coordenadas del marco
  const union = (sels) => {
    const rects = sels
      .map((sel) => document.querySelector(sel))
      .filter(Boolean)
      .map((n) => n.getBoundingClientRect())
      .filter((r) => r.width && r.height);
    if (!rects.length) return null;
    const d = device.getBoundingClientRect();
    const box = {
      top: Math.min(...rects.map((r) => r.top)),
      left: Math.min(...rects.map((r) => r.left)),
      right: Math.max(...rects.map((r) => r.right)),
      bottom: Math.max(...rects.map((r) => r.bottom)),
    };
    const pad = 10;
    return {
      top: box.top - d.top - device.clientTop - pad,
      left: box.left - d.left - device.clientLeft - pad,
      width: box.right - box.left + pad * 2,
      height: box.bottom - box.top + pad * 2,
    };
  };

  const render = () => {
    const step = steps[i];
    kicker.textContent = `${i + 1} / ${steps.length}`;
    titleEl.textContent = t(`tour.${step.key}Title`);
    textEl.textContent = t(`tour.${step.key}Text`);
    next.textContent = i === steps.length - 1 ? t('tour.done') : t('tour.next');
    skip.textContent = t('tour.skip');
    dots.innerHTML = steps.map((_, n) => `<span class="${n === i ? 'is-on' : ''}"></span>`).join('');

    const r = union(step.targets);
    if (!r) {
      spot.classList.remove('has-target');
      spot.style.cssText = 'top:50%;left:50%;width:0;height:0;';
      card.style.top = '50%';
      card.style.transform = 'translate(-50%, -50%)';
      return;
    }
    spot.classList.add('has-target');
    spot.style.cssText = `top:${r.top}px;left:${r.left}px;width:${r.width}px;height:${r.height}px;`;

    // La tarjeta se coloca donde quepa: debajo del foco o, si no, encima
    const alto = card.offsetHeight || 190;
    const libreAbajo = device.clientHeight - (r.top + r.height);
    if (libreAbajo > alto + 28) {
      card.style.top = `${r.top + r.height + 18}px`;
      card.style.transform = 'translate(-50%, 0)';
    } else {
      card.style.top = `${Math.max(16, r.top - alto - 18)}px`;
      card.style.transform = 'translate(-50%, 0)';
    }
  };

  // El foco entra en la tarjeta al abrir y vuelve donde estaba al cerrar
  const previo = document.activeElement;
  const end = () => {
    marcarTourVista();
    tour.classList.remove('is-open');
    tour.setAttribute('aria-hidden', 'true');
    window.removeEventListener('resize', render);
    document.removeEventListener('i18n:changed', render);
    document.removeEventListener('keydown', onKey);
    if (tour.contains(document.activeElement)) {
      if (previo && previo !== document.body && previo.isConnected) previo.focus({ preventScroll: true });
      else document.activeElement.blur();
    }
    onFinish();
  };
  const avanzar = () => { if (i < steps.length - 1) { i += 1; render(); } else end(); };
  const onKey = (e) => {
    // Enter sobre un botón de la tarjeta ya lo resuelve su propio clic
    const enBoton = tour.contains(e.target) && e.target.closest('button');
    if (e.key === 'Escape') end();
    else if (e.key === 'ArrowRight' || (e.key === 'Enter' && !enBoton)) avanzar();
    else if (e.key === 'ArrowLeft' && i > 0) { i -= 1; render(); }
  };

  next.addEventListener('click', avanzar);
  skip.addEventListener('click', end);
  // tocar el fondo también avanza, como en los tutoriales de las apps
  tour.addEventListener('click', (e) => { if (e.target === tour || e.target === spot) avanzar(); });
  window.addEventListener('resize', render);
  document.addEventListener('i18n:changed', render);
  document.addEventListener('keydown', onKey);

  tour.classList.add('is-open');
  tour.setAttribute('aria-hidden', 'false');
  render();
  next.focus({ preventScroll: true });
  requestAnimationFrame(render);   // segunda pasada: ya con la altura real de la tarjeta
}

function initAppTabs() {
  const screens = Array.from(document.querySelectorAll('.screen'));
  const tabs = Array.from(document.querySelectorAll('.tab[data-tab]'));
  if (!screens.length) return;

  // Show one screen, sync the tab bar and (optionally) the URL hash
  const showScreen = (id, { reset = false, updateHash = true } = {}) => {
    const target = document.getElementById(id);
    if (!target || !target.classList.contains('screen')) return false;

    screens.forEach((s) => {
      const active = s === target;
      s.classList.toggle('is-active', active);
      s.setAttribute('aria-hidden', String(!active));
    });
    tabs.forEach((t) => {
      const active = t.dataset.tab === id;
      t.classList.toggle('is-active', active);
      // la barra es navegación entre pantallas, no un tablist: se marca la actual
      if (active) t.setAttribute('aria-current', 'page');
      else t.removeAttribute('aria-current');
    });

    document.querySelector('.device')?.classList.toggle('fondo-consola', ['experiencia', 'habilidades', 'contacto'].includes(id));
    if (reset) window.scrollTo(0, 0);
    if (updateHash) {
      try { history.replaceState(history.state, '', `#${id}`); } catch { /* ignore */ }
    }
    document.dispatchEvent(new Event('app:screenchange'));
    return true;
  };

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => showScreen(tab.dataset.tab, { reset: true }));
  });

  // In-app links (e.g. hero buttons) that point to a screen switch tabs instead of scrolling
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href').slice(1);
      if (!id || !document.getElementById(id)?.classList.contains('screen')) return;
      e.preventDefault();
      showScreen(id, { reset: true });
    });
  });

  // Always open on the home screen: drop any #section left in the URL from a previous visit
  if (location.hash) history.replaceState(history.state, '', location.pathname + location.search);
  showScreen(screens[0].id, { updateHash: false });
}

/* Desktop app views: the project apps clone their portfolio entry and Mi CV shows the PDF */
function initMockApps() {
  const wrap = document.getElementById('mockApp');
  const body = document.getElementById('mockBody');
  const title = document.getElementById('mockTitle');
  const back = document.getElementById('mockBack');
  if (!wrap || !body || !title || !back) return;

  const en = () => document.documentElement.lang === 'en';
  let cleanup = null;

  /* Apps propias del escritorio: cada una abre la misma ficha que muestra el
     timeline del portafolio. Se clona el DOM de la entrada real en lugar de
     reescribir el contenido, así la réplica no se desincroniza al cambiar
     textos o idioma. */
  const PROJECT_APPS = {
    amobile: { entry: 'project-amobile', thumb: 'project-amobile' },
    liftxto: { entry: 'project-liftxto', thumb: 'project-liftxto' },
    slassist: { entry: 'project-tesis', thumb: 'project-tesis' },
    tramo: { entry: 'project-tramo', thumb: 'project-tramo' },
  };

  const projectView = (key) => (el) => {
    const { entry, thumb } = PROJECT_APPS[key];
    const src = document.querySelector(`#${entry} .project-card`);
    if (!src) return null;

    const copy = src.cloneNode(true);
    copy.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
    // controles atados por JS al cargar la página: en el clon no responderían
    copy.querySelectorAll('.gallery-nav, .btn-ver-mas').forEach((n) => n.remove());
    copy.querySelectorAll('.project-desc-wrap').forEach((n) => n.classList.add('is-expanded'));
    copy.querySelectorAll('[data-reveal]').forEach((n) => n.removeAttribute('data-reveal'));

    el.classList.add('mock-project');
    el.appendChild(copy);
    window.VITRINA?.montar(copy);

    // Pie: saltar a la ficha dentro del portafolio
    const jump = document.createElement('button');
    jump.type = 'button';
    jump.className = 'mock-jump';
    jump.textContent = en() ? 'Open in the portfolio' : 'Ver en el portafolio';
    jump.addEventListener('click', () => {
      close();
      document.querySelector('[data-open-app]')?.click();
      setTimeout(() => {
        document.querySelector('[data-tab="proyecto"]')?.click();
        document.querySelector(`[data-target="${thumb}"]`)?.click();
      }, 60);
    });
    el.appendChild(jump);
    return null;
  };


  /* "Mi CV": visor al estilo Drive con barrita propia de idioma, zoom y descarga. Enseña
     la vista previa en imagen: no incrusta el PDF ni lo descarga solo; el PDF solo se
     baja cuando se pulsa "Descargar". */
  const cvView = (el) => {
    const en = () => document.documentElement.lang === 'en';
    const t = (k) => (window.I18N ? window.I18N.get(en() ? 'en' : 'es', k) : '');
    const rutas = { es: 'assets/CV_Mario_Rodriguez_ES.pdf', en: 'assets/CV_Mario_Rodriguez_EN.pdf' };
    // Vista previa a 1800 px y versión HD (3600 px) que se carga al acercar, para que el texto siga nítido
    const vistas = { es: 'assets/img/cv-es.webp?v=19', en: 'assets/img/cv-en.webp?v=19' };
    const vistasHd = { es: 'assets/img/cv-es-hd.webp?v=19', en: 'assets/img/cv-en-hd.webp?v=19' };

    el.classList.add('mock-drive');
    el.innerHTML = `
      <div class="cv-bar">
        <div class="cv-langs seg" role="group">
          <button type="button" class="cv-lang seg-opt" data-cv-lang="es">ES</button>
          <button type="button" class="cv-lang seg-opt" data-cv-lang="en">EN</button>
        </div>
        <div class="cv-tools">
          <a class="cv-dl" data-cv-dl download>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M12 3v12"/><path d="m7 11 5 5 5-5"/><path d="M5 21h14"/>
            </svg><span></span>
          </a>
        </div>
      </div>
      <div class="cv-doc">
        <img data-cv-img alt="" width="1000" height="1415">
      </div>
      <div class="cv-zoom" role="group">
        <button type="button" class="cv-zbtn" data-cv-zoom="out">&minus;</button>
        <button type="button" class="cv-zval" data-cv-zoom="fit">100%</button>
        <button type="button" class="cv-zbtn" data-cv-zoom="in">+</button>
      </div>
`;

    // el idioma se elige en la barrita del visor, así que el chip de la barra
    // de la app sobra mientras Mi CV está abierta
    const chipIdioma = document.querySelector('.mock-bar .seg-uno[data-uno="lang"]');
    if (chipIdioma) chipIdioma.style.display = 'none';

    let lang = en() ? 'en' : 'es';
    // Zoom: la imagen crece sobre su ancho base y el visor se desplaza en los dos ejes
    const BASE = 760, PASOS = [0.5, 0.75, 1, 1.25, 1.5, 2, 3];
    let zi = PASOS.indexOf(1);
    const img = el.querySelector('[data-cv-img]');
    const valor = el.querySelector('.cv-zval');
    const zoom = () => {
      const z = PASOS[zi];
      img.style.width = z === 1 ? '' : `${Math.round(BASE * z)}px`;
      img.style.maxWidth = z <= 1 ? '' : 'none';
      el.querySelector('.cv-doc').classList.toggle('is-zoomed', z > 1);
      const fuente = (z >= 1.5 ? vistasHd : vistas)[lang];
      if (img.getAttribute('src') !== fuente) img.src = fuente;
      valor.textContent = `${Math.round(z * 100)}%`;
      el.querySelector('[data-cv-zoom="out"]').disabled = zi === 0;
      el.querySelector('[data-cv-zoom="in"]').disabled = zi === PASOS.length - 1;
    };
    el.querySelectorAll('[data-cv-zoom]').forEach((b) =>
      b.addEventListener('click', () => {
        const a = b.dataset.cvZoom;
        zi = a === 'in' ? Math.min(zi + 1, PASOS.length - 1) : a === 'out' ? Math.max(zi - 1, 0) : PASOS.indexOf(1);
        zoom();
      }));
    const pintar = () => {
      img.src = (PASOS[zi] >= 1.5 ? vistasHd : vistas)[lang];
      const dl = el.querySelector('[data-cv-dl]');
      dl.href = rutas[lang];       // solo se descarga si la persona pulsa el botón
      dl.querySelector('span').textContent = t('cv.download');
      el.querySelector('[data-cv-zoom="out"]').setAttribute('aria-label', t('cv.zoomOut'));
      el.querySelector('[data-cv-zoom="in"]').setAttribute('aria-label', t('cv.zoomIn'));
      valor.setAttribute('aria-label', t('cv.zoomFit'));
      el.querySelectorAll('[data-cv-lang]').forEach((b) =>
        b.classList.toggle('is-active', b.dataset.cvLang === lang));
    };
    pintar();
    zoom();

    // el interruptor cambia el idioma de todo el portafolio, no solo del visor
    el.querySelectorAll('[data-cv-lang]').forEach((b) =>
      b.addEventListener('click', () => {
        lang = b.dataset.cvLang;
        if (window.I18N) window.I18N.apply(lang);   // dispara i18n:changed y repinta
        else pintar();
      }));

    // si se cambia el idioma del portafolio, el visor lo sigue
    const seguir = () => { lang = en() ? 'en' : 'es'; pintar(); };
    document.addEventListener('i18n:changed', seguir);
    return () => {
      document.removeEventListener('i18n:changed', seguir);
      if (chipIdioma) chipIdioma.style.display = '';
    };
  };

  const views = {};
  views.cv = cvView;
  Object.keys(PROJECT_APPS).forEach((k) => { views[k] = projectView(k); });

  const close = () => {
    if (cleanup) cleanup();
    cleanup = null;
    wrap.classList.remove('is-open');
    document.querySelector('.device')?.classList.remove('con-app');
    wrap.setAttribute('aria-hidden', 'true');
    // back button returns to the home screen
    document.querySelector('.device')?.classList.add('is-home');
    document.getElementById('homeBtn')?.setAttribute('aria-pressed', 'true');
    document.dispatchEvent(new CustomEvent('mockapp:close'));
  };

  const open = (key) => {
    // Clave sin vista propia: nada que abrir
    if (!views[key]) return;
    const btn = document.querySelector(`[data-mock="${key}"]`);
    const name = btn?.querySelector('.app-name, .lw-txt strong');
    if (!name) return;
    if (cleanup) cleanup();
    cleanup = null;
    title.textContent = name.textContent;
    const i18nKey = name.getAttribute('data-i18n');
    if (i18nKey) title.setAttribute('data-i18n', i18nKey);
    else title.removeAttribute('data-i18n');
    body.className = 'mock-body';
    body.innerHTML = '';
    cleanup = views[key](body) || null;
    document.dispatchEvent(new CustomEvent('mockapp:open', { detail: { key } }));
    wrap.classList.add('is-open');
    document.querySelector('.device')?.classList.add('con-app');
    wrap.setAttribute('aria-hidden', 'false');
    // the sample app takes over the screen, so the home screen is hidden under it
    document.querySelector('.device')?.classList.remove('is-home');
    document.getElementById('homeBtn')?.setAttribute('aria-pressed', 'false');
  };

  document.querySelectorAll('[data-mock]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const abrir = () => open(btn.dataset.mock);
      if (window.MOVIMIENTO) window.MOVIMIENTO.ventana(e, true, btn.dataset.mock, abrir);
      else abrir();
    });
  });
  back.addEventListener('click', (e) => (window.MOVIMIENTO ? window.MOVIMIENTO.ventana(e, false, null, close) : close()));
  // the side home button also leaves a sample app and goes to the home screen
  document.getElementById('homeBtn')?.addEventListener('click', () => {
    if (wrap.classList.contains('is-open')) close();
  });
}
