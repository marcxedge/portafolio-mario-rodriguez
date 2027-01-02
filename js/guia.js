// ==========================================================================
// Mario Rodríguez — Guía del escritorio
// En la primera visita llega una notificación de Marc que ofrece el recorrido de
// 30 segundos (js/recorrido.js). Se queda en pantalla hasta que se responde ("Sí,
// empezar" lo inicia, "Ahora no" la quita) o se entra por cuenta propia en una app.
// Desde ese momento se guarda en localStorage y no vuelve a salir en ese
// navegador. Para verla otra vez: ?guia=c (o ?guia=a / ?guia=b, las otras
// dos opciones que se probaron: conversación directa y consejos por icono).
// ==========================================================================

(() => {
  let forzada = null;
  try {
    const v = new URLSearchParams(location.search).get('guia');
    if (v === 'a' || v === 'b' || v === 'c') forzada = v;
  } catch { /* sin parámetro */ }

  const STORAGE_KEY = 'mr-guia-vista';
  const marcarVista = () => { try { localStorage.setItem(STORAGE_KEY, '1'); } catch { /* modo privado */ } };
  const yaVista = () => { try { return localStorage.getItem(STORAGE_KEY) === '1'; } catch { return false; } };
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const en = () => document.documentElement.lang === 'en';

  const TXT = {
    es: {
      nombre: 'Marc',
      sub: 'Te guío por el portafolio',
      ahora: 'ahora',
      cerrar: 'Cerrar guía',
      abrirGuia: 'Abrir guía',
      app: 'Guía',
      buscar: 'Pregúntale a Marc',
      saludo: 'Soy Marc, tu asistente',
      saludoSub: 'Te guío por el portafolio',
      hola: 'Hola, soy Marc, el asistente de Mario. Te ayudo a recorrer su portafolio.',
      pregunta: '¿Qué quieres conocer?',
      otra: '¿Te cuento algo más?',
      explorar: 'Lo exploro yo',
      fin: 'Perfecto. Dentro de cada app me tienes abajo a la derecha, y el icono de salida te devuelve al inicio.',
      abrir: 'Abrir',
      saltar: 'Saltar',
      siguiente: 'Siguiente',
      entendido: 'Entendido',
      de: 'de',
      tour: 'Conoce a Mario en 30 segundos',
      notaMsg: 'Hola, soy Marc. ¿Te presento a Mario en 30 segundos?',
      notaSi: 'Sí, empezar',
      notaNo: 'Ahora no',
      introTitulo: 'Mi escritorio',
      finTitulo: 'Volver aquí',
      apps: {
        portafolio: { q: '¿Qué hay en Mi Portafolio?', a: 'El perfil de Mario, su trayectoria, sus proyectos, sus aptitudes y su contacto. Abre un puesto o un proyecto para ver el detalle: la barra te dice cuándo fue cada puesto y hasta dónde llegó cada app.' },
        cv: { q: '¿Y Mi CV?', a: 'Su currículum en PDF, en español o en inglés. Puedes verlo aquí mismo o descargarlo.' },
        slassist: { q: '¿Qué es SL Assist?', a: 'Su proyecto de grado: un prototipo para Android que convierte texto y voz a lenguaje de señas en tiempo real.' },
        amobile: { q: '¿Qué es AMobile 7?', a: 'La app para equipos en campo en la que trabajó en Altura S.A. Funciona sin cobertura y sincroniza sola al volver la señal. Está en Google Play y App Store.' },
        liftxto: { q: '¿Qué es Lift.xto?', a: 'Su app personal de gimnasio, hecha en Flutter, que funciona sin internet. Está en pruebas cerradas, y puedes unirte desde su ficha.' },
        tramo: { q: '¿Qué es Tramo?', a: 'Una herramienta web que recorta las ventanas de medición de CO₂ y N₂O de un analizador de gases. Se usa en un proyecto predoctoral de la Estación Experimental del Zaidín (Granada). Es un prototipo en pruebas, no está en producción.' },
      },
    },
    en: {
      nombre: 'Marc',
      sub: 'Your guide to the portfolio',
      ahora: 'now',
      cerrar: 'Close guide',
      abrirGuia: 'Open guide',
      app: 'Guide',
      buscar: 'Ask Marc',
      saludo: 'I am Marc, your assistant',
      saludoSub: 'Your guide to the portfolio',
      hola: 'Hi, I am Marc, Mario\'s assistant. I will help you explore his portfolio.',
      pregunta: 'What would you like to see?',
      otra: 'Want to hear about something else?',
      explorar: 'I will explore',
      fin: 'Great. Inside every app you will find me at the bottom right, and the exit icon takes you back to the home screen.',
      abrir: 'Open',
      saltar: 'Skip',
      siguiente: 'Next',
      entendido: 'Got it',
      de: 'of',
      tour: 'Meet Mario in 30 seconds',
      notaMsg: 'Hi, I am Marc. Shall I introduce Mario in 30 seconds?',
      notaSi: 'Yes, start',
      notaNo: 'Not now',
      introTitulo: 'My home screen',
      finTitulo: 'Coming back here',
      apps: {
        portafolio: { q: 'What is in My Portfolio?', a: 'Mario\'s profile, background, projects, skills and contact details. Open a role or a project to see more: the bar shows when each role took place and how far each app got.' },
        cv: { q: 'And My CV?', a: 'His resume as a PDF, in Spanish or English. You can view it right here or download it.' },
        slassist: { q: 'What is SL Assist?', a: 'His degree project: an Android prototype that turns text and speech into sign language in real time.' },
        amobile: { q: 'What is AMobile 7?', a: 'The field team app he worked on at Altura S.A. It works without coverage and syncs on its own when the signal returns. It is on Google Play and the App Store.' },
        liftxto: { q: 'What is Lift.xto?', a: 'His personal gym app, built in Flutter, that works offline. It is in closed testing, and you can join from its page.' },
        tramo: { q: 'What is Tramo?', a: 'A web tool that cuts the CO₂ and N₂O measurement windows of a gas analyzer. It is used in a pre-doctoral project at the Estación Experimental del Zaidín (Granada). It is a prototype in testing, not in production.' },
      },
    },
  };
  const T = () => TXT[en() ? 'en' : 'es'];

  // Cada app con su icono real del escritorio
  const APPS = [
    { key: 'portafolio', sel: '[data-open-app]', img: 'assets/img/icon-portafolio.svg', nombre: () => (en() ? 'My Portfolio' : 'Mi Portafolio') },
    { key: 'cv', sel: '[data-mock="cv"]', nombre: () => (en() ? 'My CV' : 'Mi CV') },
    { key: 'tramo', sel: '[data-mock="tramo"]', nombre: () => 'Tramo' },
    { key: 'liftxto', sel: '[data-mock="liftxto"]', nombre: () => 'Lift.xto' },
    { key: 'amobile', sel: '[data-mock="amobile"]', nombre: () => 'AMobile 7' },
    { key: 'slassist', sel: '[data-mock="slassist"]', nombre: () => 'SL Assist' },
  ];
  const icono = (app) => document.querySelector(app.sel);
  const imgDe = (app) => app.img || icono(app)?.querySelector('img')?.getAttribute('src') || '';
  // El icono de asistente del botón flotante, también en el chat y en la notificación
  const retrato = (cls) => { const s = el('span', cls); s.append(document.querySelector('#chatFab svg').cloneNode(true)); return s; };

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const icon = (name) => {
    const s = el('span', 'material-symbols-rounded', name);
    s.setAttribute('aria-hidden', 'true');
    return s;
  };
  const wait = (ms) => new Promise((r) => setTimeout(r, reduce.matches ? 0 : ms));

  const marcarIcono = (app) => {
    document.querySelectorAll('.guia-foco').forEach((n) => n.classList.remove('guia-foco'));
    if (app) icono(app)?.classList.add('guia-foco');
  };

  /* ---------- Opciones A y C: conversación ---------- */
  let chatAbierto = null;

  /* El botón flotante se transforma en el chat, y al cerrar el chat vuelve al botón.
     Se recorta el panel desde el hueco del botón; una capa del mismo color se desvanece. */
  const visible = (b) => !!b && b.getBoundingClientRect().width > 0;
  function transformar(chat, boton, abrir) {
    chat.classList.add('is-morph');
    const p = chat.getBoundingClientRect(), b = boton.getBoundingClientRect();
    const radio = Math.min(b.width / 2, parseFloat(getComputedStyle(boton).borderRadius) * (getComputedStyle(boton).borderRadius.endsWith('%') ? b.width / 100 : 1));
    const cerrado = `inset(${b.top - p.top}px ${p.right - b.right}px ${p.bottom - b.bottom}px ${b.left - p.left}px round ${radio}px)`;
    const abierto = `inset(0px 0px 0px 0px round ${getComputedStyle(chat).borderRadius})`;
    const capa = el('div', 'guia-morph');
    const ico = el('span');
    ico.style.cssText = `right:${p.right - b.right}px;bottom:${p.bottom - b.bottom}px;width:${b.height}px;height:${b.height}px`;
    ico.append(boton.querySelector('svg').cloneNode(true));
    capa.append(ico);
    chat.append(capa);
    boton.classList.add('is-abierto');
    boton.classList.remove('is-saludo');
    const orden = (a, z) => (abrir ? [a, z] : [z, a]);
    const t = { duration: abrir ? 460 : 320, easing: 'cubic-bezier(.2, 0, 0, 1)', fill: 'both' };
    capa.animate(orden({ opacity: 1 }, { opacity: 0 }), { ...t, duration: t.duration * 0.6, delay: abrir ? 0 : t.duration * 0.4, easing: 'linear' });
    const anim = chat.animate(orden({ clipPath: cerrado }, { clipPath: abierto }), t);
    return anim.finished.then(() => {
      if (abrir) { capa.remove(); anim.cancel(); } else boton.classList.remove('is-abierto');
    }, () => {});
  }

  function abrirChat(boton) {
    if (chatAbierto) return;
    const device = document.querySelector('.device');
    const t = T();
    const chat = el('section', 'guia-chat');
    chat.setAttribute('role', 'dialog');
    chat.setAttribute('aria-label', t.sub);

    const head = el('header', 'guia-chat-head');
    const av = retrato('guia-chat-av');
    const who = el('div', 'guia-chat-who');
    who.append(el('strong', null, t.nombre), el('span', null, t.sub));
    const x = el('button', 'guia-x'); x.type = 'button'; x.setAttribute('aria-label', t.cerrar); x.append(icon('close'));
    head.append(av, who, x);

    const log = el('div', 'guia-chat-log');
    log.setAttribute('aria-live', 'polite');
    const replies = el('div', 'guia-chat-replies');
    chat.append(head, log, replies);
    // Capa oscura detrás (scrim): la atención va al chat; tocarla lo cierra
    const scrim = el('div', 'guia-scrim');
    scrim.setAttribute('aria-hidden', 'true');
    device.append(scrim, chat);
    chat.setAttribute('aria-modal', 'true');
    chatAbierto = chat;
    // la notificación de contacto no compite con la conversación
    document.getElementById('pushNoteClose')?.click();
    const desdeBoton = visible(boton) && !reduce.matches;
    let abriendo = Promise.resolve();
    requestAnimationFrame(() => {
      if (desdeBoton) abriendo = transformar(chat, boton, true);
      chat.classList.add('is-open');
      scrim.classList.add('is-open');
    });

    const preguntadas = new Set();
    const oyentes = new AbortController();   // los que cuelgan de fuera del chat se van con él
    let cerrado = false;
    const cerrar = () => {
      if (cerrado) return;
      cerrado = true;
      oyentes.abort();
      marcarVista();
      marcarIcono(null);
      chatAbierto = null;
      scrim.classList.remove('is-open');
      const quitar = () => { chat.remove(); scrim.remove(); boton?.classList.remove('is-abierto'); };
      const devolverFoco = chat.contains(document.activeElement);
      if (desdeBoton && visible(boton)) {
        abriendo.then(() => transformar(chat, boton, false)).then(() => { quitar(); if (devolverFoco) boton.focus({ preventScroll: true }); });
      } else {
        chat.classList.remove('is-open', 'is-morph');
        setTimeout(quitar, 400);
      }
    };
    x.addEventListener('click', cerrar);
    scrim.addEventListener('click', cerrar);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrar(); }, { signal: oyentes.signal });
    // abrir cualquier app desde el escritorio también cierra la guía
    device.querySelectorAll('[data-open-app], [data-mock], [data-goto]').forEach((b) => {
      b.addEventListener('click', () => { if (!chat.contains(b)) cerrar(); }, { signal: oyentes.signal });
    });

    const bajar = () => { log.scrollTop = log.scrollHeight; };
    const escribe = async () => {
      const dots = el('div', 'guia-msg guia-msg--in guia-typing');
      dots.append(el('span'), el('span'), el('span'));
      dots.setAttribute('aria-hidden', 'true');
      log.append(dots); bajar();
      await wait(700);
      dots.remove();
    };
    const dice = async (texto, extra) => {
      await escribe();
      if (cerrado) return;
      const m = el('div', 'guia-msg guia-msg--in', texto);
      log.append(m);
      if (extra) log.append(extra);
      bajar();
    };
    const tarjetaApp = (app) => {
      const card = el('div', 'guia-appcard');
      const img = el('img'); img.src = imgDe(app); img.alt = '';
      const ico = el('span', `app-ico guia-appcard-ico${icono(app)?.querySelector('.app-ico-shot') ? ' app-ico-shot' : ''}`);
      const logo = icono(app)?.querySelector('.app-ico')?.dataset.logo;
      if (logo) ico.dataset.logo = logo;
      ico.append(img);
      const name = el('strong', null, app.nombre());
      const open = el('button', 'guia-appcard-open', T().abrir); open.type = 'button';
      open.addEventListener('click', () => { cerrar(); icono(app)?.click(); });
      card.append(ico, name, open);
      return card;
    };
    const ponerRespuestas = () => {
      replies.textContent = '';
      if (window.RECORRIDO) {
        const tour = el('button', 'guia-chip guia-chip--tour', T().tour); tour.type = 'button';
        tour.addEventListener('click', () => { cerrar(); setTimeout(window.RECORRIDO.empezar, reduce.matches ? 0 : 420); });
        replies.append(tour);
      }
      APPS.filter((a) => !preguntadas.has(a.key)).forEach((app) => {
        const b = el('button', 'guia-chip', app.nombre()); b.type = 'button';
        b.addEventListener('click', () => preguntar(app));
        replies.append(b);
      });
      const fin = el('button', 'guia-chip guia-chip--fin', T().explorar); fin.type = 'button';
      fin.addEventListener('click', terminar);
      replies.append(fin);
      bajar();
    };
    const yo = (texto) => { log.append(el('div', 'guia-msg guia-msg--out', texto)); bajar(); };
    const preguntar = async (app) => {
      replies.textContent = '';
      preguntadas.add(app.key);
      yo(T().apps[app.key].q);
      marcarIcono(app);
      await dice(T().apps[app.key].a, tarjetaApp(app));
      if (cerrado) return;
      if (preguntadas.size < APPS.length) await dice(T().otra);
      ponerRespuestas();
    };
    const terminar = async () => {
      replies.textContent = '';
      yo(T().explorar);
      marcarIcono(null);
      await dice(T().fin);
      await wait(2400);
      cerrar();
    };

    (async () => {
      await wait(300);
      await dice(t.hola);
      await dice(t.pregunta);
      if (!cerrado) ponerRespuestas();
    })();
  }

  /* ---------- Opción C: notificación que inicia la conversación ---------- */
  function notificacion() {
    const device = document.querySelector('.device');
    const t = T();
    const n = el('div', 'guia-nota');
    n.setAttribute('role', 'status');
    const body = el('div', 'guia-nota-body');
    const av = retrato('guia-nota-av');
    const txt = el('div', 'guia-nota-txt');
    const h = el('div', 'guia-nota-head');
    h.append(el('strong', null, t.nombre), el('span', null, t.ahora));
    txt.append(h, el('p', null, t.notaMsg));
    body.append(av, txt);
    const acts = el('div', 'guia-nota-acts');
    const si = el('button', 'guia-nota-btn', t.notaSi); si.type = 'button';
    const no = el('button', 'guia-nota-btn', t.notaNo); no.type = 'button';
    acts.append(si, no);
    n.append(body, acts);
    device.append(n);
    requestAnimationFrame(() => n.classList.add('is-visible'));

    let quitada = false;
    const quitar = () => {
      if (quitada) return;
      quitada = true;
      n.classList.remove('is-visible');
      setTimeout(() => n.remove(), 400);
    };
    si.addEventListener('click', () => { quitar(); setTimeout(() => (window.RECORRIDO ? window.RECORRIDO.empezar() : abrirChat()), 250); });
    no.addEventListener('click', () => { marcarVista(); quitar(); });
    // No se cierra sola: se queda hasta que se responde o se entra en una app
    // por cuenta propia. Entonces se da por vista y no vuelve a salir.
    device.querySelectorAll('[data-open-app], [data-mock], [data-goto]').forEach((b) => {
      b.addEventListener('click', () => { if (quitada) return; marcarVista(); quitar(); });
    });
  }

  /* ---------- Opción B: consejos anclados a cada icono ---------- */
  function consejos() {
    const device = document.querySelector('.device');
    const t0 = T();
    const pasos = [
      { titulo: () => T().introTitulo, texto: () => `${T().hola} ${T().pregunta.split('.')[0]}.`, sel: null },
      ...APPS.map((app) => ({ titulo: app.nombre, texto: () => T().apps[app.key].a, sel: app.sel })),
      { titulo: () => T().finTitulo, texto: () => T().fin.replace(/^[^.]*\.\s*/, ''), sel: null },
    ];
    let i = 0;

    const capa = el('div', 'guia-coach');
    const spot = el('div', 'guia-coach-spot');
    const tip = el('div', 'guia-tip');
    tip.setAttribute('role', 'dialog');
    tip.setAttribute('aria-live', 'polite');
    const arrow = el('span', 'guia-tip-arrow');
    const cont = el('span', 'guia-tip-count');
    const titulo = el('strong', 'guia-tip-title');
    const texto = el('p', 'guia-tip-text');
    const x = el('button', 'guia-x guia-tip-x'); x.type = 'button'; x.setAttribute('aria-label', t0.cerrar); x.append(icon('close'));
    const acts = el('div', 'guia-tip-acts');
    const skip = el('button', 'guia-tip-btn guia-tip-skip'); skip.type = 'button';
    const next = el('button', 'guia-tip-btn guia-tip-next'); next.type = 'button';
    acts.append(skip, next);
    tip.append(arrow, x, cont, titulo, texto, acts);
    capa.append(spot, tip);
    device.append(capa);

    const render = () => {
      const p = pasos[i];
      cont.textContent = `${i + 1} ${T().de} ${pasos.length}`;
      titulo.textContent = p.titulo();
      texto.textContent = p.texto();
      skip.textContent = T().saltar;
      skip.hidden = i === pasos.length - 1;
      next.textContent = i === pasos.length - 1 ? T().entendido : T().siguiente;

      const target = p.sel && document.querySelector(p.sel);
      const r = target?.getBoundingClientRect();
      const W = window.innerWidth, H = window.innerHeight;
      tip.style.maxWidth = `${Math.min(320, W - 32)}px`;
      if (!r || !r.width) {
        capa.classList.remove('has-target');
        spot.style.cssText = `top:${H / 2}px;left:${W / 2}px;width:0;height:0;`;
        tip.style.left = `${(W - tip.offsetWidth) / 2}px`;
        tip.style.top = `${(H - tip.offsetHeight) / 2}px`;
        tip.dataset.side = 'none';
        return;
      }
      capa.classList.add('has-target');
      const pad = 8;
      spot.style.cssText = `top:${r.top - pad}px;left:${r.left - pad}px;width:${r.width + pad * 2}px;height:${r.height + pad * 2}px;`;
      const tw = tip.offsetWidth, th = tip.offsetHeight, gap = 18;
      const arriba = r.top - pad - gap - th > 12;
      const abajo = r.bottom + pad + gap + th < H - 12;
      const side = arriba && !(abajo && r.top < H / 2) ? 'top' : 'bottom';
      const cx = r.left + r.width / 2;
      const left = Math.max(16, Math.min(W - tw - 16, cx - tw / 2));
      tip.style.left = `${left}px`;
      tip.style.top = side === 'top' ? `${r.top - pad - gap - th}px` : `${r.bottom + pad + gap}px`;
      tip.dataset.side = side;
      arrow.style.left = `${Math.max(20, Math.min(tw - 20, cx - left))}px`;
    };

    const terminar = () => {
      marcarVista();
      capa.classList.remove('is-open');
      window.removeEventListener('resize', render);
      document.removeEventListener('i18n:changed', render);
      document.removeEventListener('keydown', onKey);
      setTimeout(() => capa.remove(), 400);
    };
    const avanzar = () => { if (i < pasos.length - 1) { i += 1; render(); } else terminar(); };
    const onKey = (e) => {
      if (e.key === 'Escape') terminar();
      else if (e.key === 'ArrowRight' || e.key === 'Enter') avanzar();
      else if (e.key === 'ArrowLeft' && i > 0) { i -= 1; render(); }
    };
    next.addEventListener('click', avanzar);
    skip.addEventListener('click', terminar);
    x.addEventListener('click', terminar);
    window.addEventListener('resize', render);
    document.addEventListener('i18n:changed', render);
    document.addEventListener('keydown', onKey);

    render();
    requestAnimationFrame(() => { render(); capa.classList.add('is-open'); });
  }

  /* Acceso permanente: icono en las barras y app "Guía" en el escritorio.
     Abre la conversación aunque la notificación ya se haya descartado. */
  const accesos = () => document.querySelectorAll('[data-guia-open]');
  // Ancho del botón desplegado: el texto más el hueco del avatar
  const medirSaludo = (fab) => fab.style.setProperty('--saludo', `${Math.ceil(fab.querySelector('.chat-fab-txt').offsetWidth)}px`);

  /* Cada vez que se abre el portafolio, el CV o una app, el botón se despliega hacia la izquierda,
     dice quién es y a los pocos segundos se pliega. */
  const initSaludo = () => {
    const device = document.querySelector('.device');
    const fab = document.getElementById('chatFab');
    if (!device || !fab) return;
    let vista = 'escritorio';
    let reloj = 0;
    const vistaActual = () => {
      if (device.classList.contains('is-home')) return 'escritorio';
      return device.querySelector('.mockapp.is-open .mock-title')?.textContent || 'portafolio';
    };
    const saludar = () => {
      if (!visible(fab) || chatAbierto) return;
      medirSaludo(fab);
      fab.classList.add('is-saludo');
      setTimeout(saludaConLaMano, reduce.matches ? 0 : 350);
      reloj = setTimeout(() => fab.classList.remove('is-saludo'), 5500);
    };
    // En web, con el ratón encima (o al llegar con el teclado) vuelve a presentarse: el mensaje se queda y
    // saluda de vez en cuando hasta que se aparta
    let mano = 0;
    const atiende = () => {
      if (chatAbierto || !visible(fab)) return;
      clearTimeout(reloj);
      clearInterval(mano);
      medirSaludo(fab);
      fab.classList.add('is-saludo');
      saludaConLaMano();
      mano = setInterval(saludaConLaMano, 2600);
    };
    const descansa = () => {
      clearInterval(mano);
      clearTimeout(reloj);
      reloj = setTimeout(() => fab.classList.remove('is-saludo'), 250);
    };
    fab.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') atiende(); });
    fab.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') descansa(); });
    fab.addEventListener('focus', () => { if (fab.matches(':focus-visible')) atiende(); });
    fab.addEventListener('blur', descansa);
    fab.addEventListener('click', () => clearInterval(mano));
    const mirar = () => {
      const v = vistaActual();
      if (v === vista) return;
      vista = v;
      clearTimeout(reloj);
      fab.classList.remove('is-saludo');
      if (v !== 'escritorio') reloj = setTimeout(saludar, 900);
    };
    new MutationObserver(mirar).observe(device, { attributes: true, attributeFilter: ['class'] });
    // de una app a otra (desde el chat) no se pasa por el escritorio
    document.addEventListener('mockapp:open', () => setTimeout(mirar));
    mirar();
  };

  /* Marc con vida: parpadea de vez en cuando, mira hacia el ratón y saluda con la mano al presentarse.
     Son gestos sueltos de décimas de segundo, no animaciones continuas: en reposo no gasta nada. */
  const caras = () => [...document.querySelectorAll('.marc-ojo')].filter((o) => o.getBoundingClientRect().width > 0);
  const parpadea = () => {
    if (!document.hidden && !reduce.matches) caras().forEach((o) => o.animate({ transform: ['scaleY(1)', 'scaleY(.08)', 'scaleY(1)'] }, { duration: 170, easing: 'ease-in-out' }));
    setTimeout(parpadea, 2600 + Math.random() * 3800);
  };
  const saludaConLaMano = () => {
    if (reduce.matches) return;
    document.querySelectorAll('.chat-fab .marc-brazo').forEach((b) => !b.getAnimations().length && b.animate({ transform: ['rotate(0deg)', 'rotate(-34deg)', 'rotate(6deg)', 'rotate(-34deg)', 'rotate(6deg)', 'rotate(0deg)'] }, { duration: 1300, easing: 'ease-in-out' }));
  };
  const initVida = () => {
    setTimeout(parpadea, 3000);
    if (!matchMedia('(hover: hover)').matches) return;
    let pedido = 0;
    document.addEventListener('pointermove', (e) => {
      if (pedido || reduce.matches || e.pointerType !== 'mouse') return;
      pedido = requestAnimationFrame(() => {
        pedido = 0;
        document.querySelectorAll('.chat-fab svg, .guia-chat-av svg, .guia-nota-av svg, .recorrido-av svg').forEach((s) => {
          const r = s.getBoundingClientRect();
          if (!r.width) return;
          const dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2, d = Math.hypot(dx, dy) || 1;
          const k = Math.min(1, d / 160) * 2.4;
          s.style.setProperty('--mira', `${((dx / d) * k).toFixed(2)}px ${((dy / d) * k).toFixed(2)}px`);
        });
      });
    }, { passive: true });
  };

  const rotular = () => {
    const fab = document.getElementById('chatFab');
    if (fab) {
      fab.querySelector('strong').textContent = T().saludo;
      fab.querySelector('small').textContent = T().saludoSub;
      fab.setAttribute('aria-label', `${T().saludo}. ${T().saludoSub}`);
      medirSaludo(fab);
    }
    accesos().forEach((b) => {
      if (b === fab) return;
      /* Los botones con texto visible (el buscador del escritorio) se nombran con ese texto: un aria-label
         distinto incumple "etiqueta en el nombre" (WCAG 2.5.3). Solo los que son un icono llevan aria-label. */
      if (!b.querySelector('[data-guia-search]')) b.setAttribute('aria-label', T().abrirGuia);
      b.title = T().abrirGuia;
    });
    document.querySelectorAll('[data-guia-label]').forEach((n) => { n.textContent = T().app; });
    document.querySelectorAll('[data-guia-search]').forEach((n) => { n.textContent = T().buscar; });
  };
  const initAccesos = () => {
    rotular();
    initSaludo();
    initVida();
    document.addEventListener('i18n:changed', rotular);
    accesos().forEach((b) => b.addEventListener('click', () => {
      // si la notificación sigue arriba, se retira: ya se ha elegido ver la guía
      document.querySelector('.guia-nota .guia-nota-btn')?.closest('.guia-nota')?.classList.remove('is-visible');
      marcarVista();
      if (b.classList.contains('app-icon')) {
        b.classList.remove('is-tapped'); void b.offsetWidth; b.classList.add('is-tapped');
        setTimeout(() => b.classList.remove('is-tapped'), 450);
      }
      abrirChat(b.classList.contains('chat-fab') ? b : null);
    }));
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initAccesos);
  else initAccesos();

  window.GUIA = {
    retrato,
    vista: marcarVista,
    pendiente: () => !!forzada || !!window.RECORRIDO?.pedido || !yaVista(),
    start() {
      if (window.RECORRIDO?.pedido) window.RECORRIDO.empezar();
      else if (forzada === 'a') abrirChat();
      else if (forzada === 'b') consejos();
      else notificacion();
    },
  };
})();
