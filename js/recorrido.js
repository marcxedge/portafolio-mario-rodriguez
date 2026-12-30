// ==========================================================================
// RECORRIDO GUIADO: "Conoce a Mario en 30 segundos" (css/recorrido.css)
//   Marc abre solo cinco pantallas clave y las cuenta en una tarjeta con
//   progreso, pausa, siguiente y cerrar. Se empieza desde la notificación de la
//   primera visita, desde el chat de Marc o con ?recorrido=1 en la dirección.
//   Si la persona toca cualquier otra cosa, termina y la deja donde está.
//   Con "reducir movimiento" no avanza solo: se pasa con Siguiente.
// ==========================================================================
(() => {
  const TXT = {
    es: {
      aria: 'Recorrido con Marc', pausa: 'Pausar', seguir: 'Continuar', siguiente: 'Siguiente', cerrar: 'Cerrar recorrido', fin: 'Terminar', de: 'de',
      pasos: [
        ['Este es Mario', 'Desarrolla apps para Android e iOS, y también frontend web. En 4 años ha puesto 3 en producción.'],
        ['Su trayectoria', 'Aquí ves en qué empresas ha trabajado y cuándo. En Altura S.A. lideró al equipo móvil.'],
        ['Una app en tiendas', 'AMobile 7 es para equipos en campo: funciona sin cobertura y está en Google Play y App Store.'],
        ['Domina las dos plataformas', 'Mira cómo cambia todo entre Android y Apple. Puedes hacerlo tú desde Preferencias.'],
        ['¿Hablamos?', 'Aquí tienes cómo contactar con él. Si quieres saber más, pregúntame cuando quieras.'],
      ],
    },
    en: {
      aria: 'Tour with Marc', pausa: 'Pause', seguir: 'Resume', siguiente: 'Next', cerrar: 'Close tour', fin: 'Finish', de: 'of',
      pasos: [
        ['Meet Mario', 'He builds apps for Android and iOS, and web frontends too. In 4 years he has shipped 3 to production.'],
        ['His background', 'Here you can see where he has worked and when. At Altura S.A. he led the mobile team.'],
        ['An app on the stores', 'AMobile 7 is for field teams: it works without coverage and is on Google Play and the App Store.'],
        ['At home on both platforms', 'Watch everything switch between Android and Apple. You can do it yourself from Preferences.'],
        ['Shall we talk?', 'Here is how to reach him. If you want to know more, just ask me.'],
      ],
    },
  };
  const DURACION = 6000;
  const root = document.documentElement;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const T = () => TXT[root.lang === 'en' ? 'en' : 'es'];
  const $ = (s) => document.querySelector(s);
  const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const SVG = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const ICONO = { pausa: SVG('M9 6v12M15 6v12'), seguir: SVG('M8 5.5v13l10.5-6.5z'), siguiente: SVG('M9 5l7 7-7 7'), cerrar: SVG('M6 6l12 12M18 6L6 18') };

  // ---------- Adónde va cada paso ----------
  const enInicio = () => $('.device').classList.contains('is-home');
  const aInicio = async () => {
    if (enInicio()) return;
    $($('.mockapp.is-open') ? '#mockBack' : '#appbarBack').click();
    await wait(quieto.matches ? 0 : 520);
  };
  const aSeccion = async (tab) => {
    if ($('.mockapp.is-open')) await aInicio();
    if (enInicio()) $('.launcher [data-open-app]').click();
    $(`.tab[data-tab="${tab}"]`).click();
  };
  const interfaz = () => window.TOGGLES?.AJUSTES.platform;
  // "sigue" se vuelve a mirar al aplicar: el giro tarda, y a mitad se puede haber pasado de paso
  const cambiarInterfaz = (sigue) => {
    const directo = () => { if (sigue()) window.TOGGLES.directo(interfaz().src); };
    if (window.MOVIMIENTO) window.MOVIMIENTO.cambio(['platform'], directo);
    else directo();
  };
  // Cada paso recibe "sigue", que dice si aún es el paso en curso, y puede devolver cómo deshacer lo suyo
  const PASOS = [
    async () => { await aInicio(); await aSeccion('inicio'); },
    async (sigue) => {
      await aSeccion('experiencia');
      await wait(1100);
      const fila = $('.tl-row[aria-controls="exp-job1"]');
      if (sigue() && fila && fila.getAttribute('aria-expanded') !== 'true') fila.click();
    },
    async (sigue) => { await aInicio(); if (sigue()) $('.launcher [data-mock="amobile"]').click(); },
    async (sigue) => {
      await aInicio();
      if (!interfaz()) return null;
      const suya = interfaz().valor();
      (async () => {
        await wait(1300);
        if (sigue()) cambiarInterfaz(sigue);
        await wait(2400);
        if (sigue() && interfaz().valor() !== suya) cambiarInterfaz(sigue);
      })();
      // si se pasa de paso a mitad, se queda como la tenía
      return () => { if (interfaz().valor() !== suya) window.TOGGLES.directo(interfaz().src); };
    },
    () => aSeccion('contacto'),
  ];

  let activo = null;
  function empezar() {
    if (activo) return;
    const device = $('.device');
    const t = T();
    window.GUIA?.vista();
    $('#pushNoteClose')?.click();
    if (window.MOVIMIENTO) window.MOVIMIENTO.guiado = true;   // las apps que abre Marc también crecen desde su widget

    const caja = el('section', 'recorrido');
    caja.setAttribute('role', 'dialog');
    caja.setAttribute('aria-label', t.aria);
    caja.tabIndex = -1;
    const barra = el('div', 'recorrido-barra');
    barra.setAttribute('aria-hidden', 'true');
    const tramos = PASOS.map(() => { const s = el('span'); s.append(el('i')); barra.append(s); return s.firstChild; });
    const cuerpo = el('div', 'recorrido-cuerpo');
    const texto = el('div', 'recorrido-txt');
    texto.setAttribute('aria-live', 'polite');
    const titulo = el('strong'), frase = el('p');
    texto.append(titulo, frase);
    cuerpo.append(window.GUIA.retrato('recorrido-av'), texto);
    const boton = (cls, icono, nombre) => {
      const b = el('button', cls); b.type = 'button'; b.innerHTML = icono; b.setAttribute('aria-label', nombre); b.title = nombre;
      return b;
    };
    const acciones = el('div', 'recorrido-acciones');
    const cuenta = el('span', 'recorrido-cuenta');
    const pausa = boton('recorrido-btn', ICONO.pausa, t.pausa);
    const sig = el('button', 'recorrido-sig'); sig.type = 'button';
    const cerrar = boton('recorrido-btn recorrido-x', ICONO.cerrar, t.cerrar);
    acciones.append(cuenta, pausa, sig);
    caja.append(barra, cuerpo, acciones, cerrar);
    device.append(caja);
    root.classList.add('con-recorrido');

    let i = -1, reloj = null, deshacer = null, parado = false;
    const limpiar = () => { reloj?.cancel(); reloj = null; deshacer?.(); deshacer = null; };
    const ir = async (n) => {
      limpiar();
      i = n;
      const [tit, fra] = T().pasos[n];
      titulo.textContent = tit;
      frase.textContent = fra;
      cuenta.textContent = `${n + 1} ${t.de} ${PASOS.length}`;
      sig.textContent = n === PASOS.length - 1 ? t.fin : t.siguiente;
      tramos.forEach((s, k) => s.classList.toggle('es-hecho', k < n || quieto.matches && k === n));
      texto.animate?.({ opacity: [0, 1] }, { duration: quieto.matches ? 0 : 260 });
      const sigue = () => activo === caja && i === n;
      // El tramo de progreso es también el reloj del paso: pausarlo lo detiene todo
      if (!quieto.matches) {
        reloj = tramos[n].animate({ transform: ['scaleX(0)', 'scaleX(1)'] }, { duration: DURACION, fill: 'forwards' });
        if (parado) reloj.pause();
        reloj.onfinish = () => { if (sigue()) avanzar(); };
      }
      const vuelta = await PASOS[n](sigue);
      if (typeof vuelta !== 'function') return;
      if (sigue()) deshacer = vuelta; else vuelta();
    };
    const terminar = () => {
      if (activo !== caja) return;
      activo = null;
      limpiar();
      if (window.MOVIMIENTO) window.MOVIMIENTO.guiado = false;
      root.classList.remove('con-recorrido');
      document.removeEventListener('click', fuera, true);
      document.removeEventListener('keydown', tecla);
      document.removeEventListener('visibilitychange', oculta);
      const foco = caja.contains(document.activeElement);
      caja.classList.remove('is-visible');
      setTimeout(() => caja.remove(), 350);
      if (foco) $('#chatFab')?.focus({ preventScroll: true });
    };
    const avanzar = () => { if (i < PASOS.length - 1) ir(i + 1); else if (quieto.matches || reloj?.playState !== 'finished') terminar(); };
    const pausar = (si) => {
      parado = si;
      if (reloj && reloj.playState !== 'finished') { if (si) reloj.pause(); else reloj.play(); }
      pausa.innerHTML = si ? ICONO.seguir : ICONO.pausa;
      pausa.setAttribute('aria-label', si ? t.seguir : t.pausa);
      pausa.title = si ? t.seguir : t.pausa;
    };
    // Solo cuentan los toques de la persona: los de Marc también son clics, pero por código
    // Durante una transición el navegador no reconoce la tarjeta bajo el dedo: se comprueba por posición
    const dentro = (n, e) => { const r = n.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; };
    const fuera = (e) => {
      if (!e.isTrusted || caja.contains(e.target)) return;
      if (e.detail === 0 || !dentro(caja, e)) { terminar(); return; }
      e.stopPropagation();
      [...caja.querySelectorAll('button')].find((b) => dentro(b, e))?.click();
    };
    const tecla = (e) => { if (e.key === 'Escape') terminar(); };
    const oculta = () => { if (document.hidden) pausar(true); };

    pausa.hidden = quieto.matches;
    pausa.addEventListener('click', () => pausar(!parado));
    sig.addEventListener('click', () => { if (i < PASOS.length - 1) ir(i + 1); else terminar(); });
    cerrar.addEventListener('click', terminar);
    document.addEventListener('click', fuera, true);
    document.addEventListener('keydown', tecla);
    document.addEventListener('visibilitychange', oculta);
    activo = caja;
    requestAnimationFrame(() => { caja.classList.add('is-visible'); caja.focus({ preventScroll: true }); });
    ir(0);
  }

  let pedido = false;
  try { pedido = new URLSearchParams(location.search).get('recorrido') === '1'; } catch { /* sin parámetro */ }
  window.RECORRIDO = { empezar, pedido };
})();
