// ==========================================================================
// VITRINA DE CAPTURAS (css/vitrina.css)
//   Las pantallas de cada app se ven dentro de un teléfono, Android o iPhone
//   según la interfaz, y pasan solas mientras están a la vista. Se pueden pasar
//   con el dedo, con los títulos o con las flechas del teclado; en cuanto alguien
//   lo hace, dejan de avanzar solas. Al tocar el teléfono, crece desde su sitio
//   a pantalla completa (visor).
//   Los datos salen de los .gallery-item del HTML, que quedan ocultos: sin
//   JavaScript se ve la tira de capturas de siempre.
// ==========================================================================
(() => {
  const TXT = {
    es: { grupo: 'Capturas de la app', ampliar: 'Ampliar', cerrar: 'Cerrar', pausa: 'Pausar', seguir: 'Pasar solas', ver: 'Ver' },
    en: { grupo: 'App screenshots', ampliar: 'Enlarge', cerrar: 'Close', pausa: 'Pause', seguir: 'Play', ver: 'View' },
  };
  const T = () => TXT[document.documentElement.lang === 'en' ? 'en' : 'es'];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const DURACION = 4500;
  const el = (tag, cls) => { const n = document.createElement(tag); if (cls) n.className = cls; if (tag === 'button') n.type = 'button'; return n; };
  const SVG = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const PAUSA = SVG('M9 6v12M15 6v12'), SEGUIR = SVG('M8 5.5v13l10.5-6.5z'), CERRAR = SVG('M6 6l12 12M18 6L6 18');

  // Las vitrinas en uso. Un solo juego de oyentes para todas: las fichas se copian cada vez que se abre una
  // app, y con oyentes propios cada copia se quedaba en memoria para siempre
  const vivas = new Set();
  const podar = () => vivas.forEach((v) => { if (!v.raiz.isConnected) { v.fin(); vivas.delete(v); } });
  const revisar = () => { podar(); vivas.forEach((v) => v.marchar()); };
  ['visibilitychange', 'app:screenchange', 'mockapp:open', 'mockapp:close'].forEach((t) => document.addEventListener(t, () => setTimeout(revisar)));
  document.addEventListener('i18n:changed', () => { podar(); vivas.forEach((v) => v.textos()); });

  // items: los .gallery-item. op.grande: es la del visor (no avanza sola y se cierra arrastrando hacia abajo)
  function crear(items, op = {}) {
    const datos = items.map((n) => ({ img: n.querySelector('img'), h: n.querySelector('h4'), p: n.querySelector('p') }));
    const N = datos.length;
    const raiz = el('div', `vitrina${op.grande ? ' vitrina--grande' : ''}`);
    raiz.setAttribute('role', 'group');
    raiz.setAttribute('aria-roledescription', 'carousel');
    const escena = el('div', 'vitrina-escena');
    const tels = datos.map(({ img }, i) => {
      const b = el('button', 'vitrina-tel');
      const marco = el('span', 'vitrina-marco');
      const foto = el('img');
      foto.width = img.getAttribute('width'); foto.height = img.getAttribute('height'); foto.alt = img.alt; foto.decoding = 'async'; foto.draggable = false;
      marco.append(foto);
      // sin barra de estado en la captura, la cámara taparía el título de la app
      if (foto.width / foto.height < .47) marco.append(el('span', 'vitrina-camara'));
      b.append(marco);
      b.addEventListener('click', () => {
        if (arrastrado) return;
        if (i !== actual) { aMano(); ir(i); } else op.alTocar?.(api);
      });
      escena.append(b);
      return b;
    });
    const info = el('div', 'vitrina-info');
    const lista = el('ol', 'vitrina-lista');
    const filas = datos.map((_, i) => {
      const li = el('li');
      const b = el('button', 'vitrina-fila');
      const t = el('strong'), d = el('span', 'vitrina-desc'), av = el('span', 'vitrina-avance');
      av.append(el('i'));
      b.append(t, d, av);
      b.addEventListener('click', () => { aMano(); ir(i); });
      li.append(b);
      lista.append(li);
      return { li, b, t, d, barra: av.firstChild };
    });
    const pausa = el('button', 'vitrina-pausa');
    info.append(lista);
    raiz.append(escena, info);
    if (!op.grande && !quieto.matches) raiz.append(pausa);

    let actual = op.inicio || 0, reloj = null, manual = !!op.grande || quieto.matches, visible = false, encima = false;
    const mostrarPausa = () => {
      pausa.innerHTML = manual ? SEGUIR : PAUSA;
      pausa.setAttribute('aria-label', manual ? T().seguir : T().pausa);
      pausa.title = manual ? T().seguir : T().pausa;
    };
    // Por las clases y no por la visibilidad real: mientras una app se abre, aún consta como oculta
    const enPantalla = () => !document.querySelector('.device.is-home') && !!raiz.closest('.mockapp') === !!document.querySelector('.mockapp.is-open')
      && (!!raiz.closest('.mockapp') || !!raiz.closest('.screen.is-active'));
    const marchar = () => {
      const debe = !manual && visible && !encima && !document.hidden && raiz.isConnected && enPantalla();
      if (!debe) { reloj?.pause(); return; }
      if (reloj) { reloj.play(); return; }
      reloj = filas[actual].barra.animate({ transform: ['scaleX(0)', 'scaleX(1)'] }, { duration: DURACION, fill: 'both' });
      reloj.onfinish = () => ir(actual + 1);
    };
    const parar = () => { reloj?.cancel(); reloj = null; };
    const aMano = () => { if (manual) return; manual = true; parar(); mostrarPausa(); };
    const textos = () => {
      raiz.setAttribute('aria-label', T().grupo);
      datos.forEach(({ h, p }, i) => {
        filas[i].t.textContent = h.textContent;
        filas[i].d.textContent = p.textContent;
        tels[i].setAttribute('aria-label', `${i === actual && !op.grande ? T().ampliar : T().ver}: ${h.textContent}`);
      });
      mostrarPausa();
    };
    // Las capturas se piden cuando la vitrina está cerca de verse, y solo la actual y sus vecinas
    let cerca = !!op.grande;
    const cargar = () => {
      if (!cerca) return;
      tels.forEach((b, k) => {
        const foto = b.querySelector('img');
        if (+b.style.getPropertyValue('--lejos') <= 2 && !foto.getAttribute('src')) foto.src = datos[k].img.getAttribute('src');
      });
    };
    const ir = (i) => {
      parar();
      actual = (i + N) % N;
      tels.forEach((b, k) => {
        // carrusel circular: cada teléfono va por el lado más corto
        let d = k - actual;
        if (d > N / 2) d -= N; else if (d < -N / 2) d += N;
        const lejos = Math.abs(d);
        b.style.setProperty('--d', d);
        b.style.setProperty('--lejos', lejos);
        b.classList.toggle('es-actual', !d);
        b.classList.toggle('es-oculta', lejos > 2);
        b.tabIndex = d ? -1 : 0;
        b.setAttribute('aria-hidden', String(lejos > 0));
      });
      cargar();
      filas.forEach(({ li, b }, k) => {
        li.classList.toggle('es-actual', k === actual);
        if (k === actual) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
      });
      // la lista se desplaza sola, sin mover la página
      const li = filas[actual].li;
      if (lista.scrollHeight > lista.clientHeight + 4) lista.scrollTo({ top: li.offsetTop - lista.clientHeight / 2 + li.offsetHeight / 2, behavior: quieto.matches ? 'auto' : 'smooth' });
      textos();
      marchar();
    };

    // Pasar con el dedo o arrastrando con el ratón
    let toque = null, arrastrado = false;
    escena.addEventListener('pointerdown', (e) => { if (e.button) return; toque = { x: e.clientX, y: e.clientY, id: e.pointerId }; arrastrado = false; });
    escena.addEventListener('pointermove', (e) => {
      if (!toque || e.pointerId !== toque.id) return;
      const dx = e.clientX - toque.x, dy = e.clientY - toque.y;
      if (!arrastrado && Math.hypot(dx, dy) > 8) {
        arrastrado = true;
        escena.setPointerCapture(e.pointerId);
        raiz.classList.add('se-arrastra');
        toque.vertical = Math.abs(dy) > Math.abs(dx);
      }
      if (!arrastrado) return;
      if (toque.vertical) { if (op.grande) escena.style.setProperty('--baja', `${Math.max(0, dy)}px`); } else escena.style.setProperty('--mueve', `${dx}px`);
    });
    const soltar = (e) => {
      if (!toque || e.pointerId !== toque.id) return;
      const dx = e.clientX - toque.x, dy = e.clientY - toque.y, vertical = toque.vertical;
      toque = null;
      if (!arrastrado) return;
      raiz.classList.remove('se-arrastra');
      escena.style.removeProperty('--mueve');
      setTimeout(() => { arrastrado = false; }, 0);   // el clic que sigue al arrastre no cuenta
      if (vertical && op.grande && dy > 90 && e.type === 'pointerup') { op.alBajar?.(); return; }
      escena.style.removeProperty('--baja');
      if (!vertical && Math.abs(dx) > 40 && e.type === 'pointerup') { aMano(); ir(actual + (dx < 0 ? 1 : -1)); }
    };
    escena.addEventListener('pointerup', soltar);
    escena.addEventListener('pointercancel', soltar);
    raiz.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      e.stopPropagation();
      aMano();
      const enTel = document.activeElement?.classList.contains('vitrina-tel');
      ir(actual + (e.key === 'ArrowRight' ? 1 : -1));
      (enTel ? tels[actual] : filas[actual].b).focus({ preventScroll: true });
    });

    // Solo avanza si se ve, y espera mientras el ratón está encima
    raiz.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { encima = true; marchar(); } });
    raiz.addEventListener('pointerleave', () => { encima = false; marchar(); });
    pausa.addEventListener('click', () => {
      manual = !manual;
      if (manual) reloj?.pause();
      encima = false;
      mostrarPausa();
      marchar();
    });
    const io = op.grande ? null : new IntersectionObserver((l) => { visible = l.at(-1).isIntersecting; marchar(); }, { threshold: .45 });
    io?.observe(escena);
    const ioCerca = op.grande ? null : new IntersectionObserver((l) => { if (!l.some((x) => x.isIntersecting)) return; cerca = true; cargar(); ioCerca.disconnect(); }, { rootMargin: '400px 0px' });
    ioCerca?.observe(escena);
    vivas.add({ raiz, marchar, textos, fin: () => { parar(); io?.disconnect(); ioCerca?.disconnect(); } });

    const api = { raiz, items, ir, aMano, actual: () => actual, marco: () => tels[actual].firstChild, tel: () => tels[actual] };
    ir(actual);
    return api;
  }

  // ---------- Visor: el teléfono crece desde su sitio ----------
  const CURVA = 'cubic-bezier(.2, .9, .25, 1)';
  const desdeHasta = (a, b) => `translate(${a.left + a.width / 2 - b.left - b.width / 2}px, ${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${a.width / b.width})`;
  function ampliar(origen) {
    origen.aMano();
    const caja = el('dialog', 'visor');
    caja.setAttribute('aria-label', T().grupo);
    const fondo = el('div', 'visor-fondo');
    const x = el('button', 'visor-x');
    x.innerHTML = CERRAR;
    x.setAttribute('aria-label', T().cerrar);
    let cerrando = false;
    const cerrar = () => {
      if (cerrando) return;
      cerrando = true;
      // se vuelve a la captura que se estaba viendo, ya colocada: el vuelo necesita saber dónde acaba
      origen.raiz.classList.add('se-arrastra');
      origen.ir(grande.actual());
      origen.raiz.getBoundingClientRect();
      requestAnimationFrame(() => origen.raiz.classList.remove('se-arrastra'));
      const fin = () => { origen.marco().style.visibility = ''; caja.close(); caja.remove(); origen.tel().focus({ preventScroll: true }); };
      if (quieto.matches) { fin(); return; }
      const m = grande.marco(), aqui = m.getBoundingClientRect(), alli = origen.marco().getBoundingClientRect();
      origen.marco().style.visibility = 'hidden';
      caja.classList.add('sale');
      const base = { left: aqui.left, top: aqui.top, width: aqui.width, height: aqui.height };
      m.animate({ transform: ['none', desdeHasta(alli, base)] }, { duration: 300, easing: CURVA, fill: 'both' }).finished.then(fin, fin);
    };
    const grande = crear(origen.items, { grande: true, inicio: origen.actual(), alBajar: cerrar });
    caja.append(fondo, grande.raiz, x);
    document.body.append(caja);
    const a = origen.marco().getBoundingClientRect();
    caja.showModal();
    x.addEventListener('click', cerrar);
    caja.addEventListener('cancel', (e) => { e.preventDefault(); cerrar(); });
    caja.addEventListener('click', (e) => { if (e.target === fondo || e.target === caja || e.target.matches('.vitrina-escena, .vitrina--grande')) cerrar(); });
    caja.addEventListener('wheel', (e) => e.preventDefault(), { passive: false });
    grande.tel().focus({ preventScroll: true });
    if (quieto.matches) return;
    const m = grande.marco();
    origen.marco().style.visibility = 'hidden';
    m.animate({ transform: [desdeHasta(a, m.getBoundingClientRect()), 'none'] }, { duration: 420, easing: CURVA })
      .finished.then(() => { if (!cerrando) origen.marco().style.visibility = ''; }, () => {});
  }

  // Las fichas se copian para las apps del escritorio (js/app.js): en la copia hay que montarla de nuevo
  const montar = (raiz) => raiz.querySelectorAll('.project-gallery-wrap').forEach((wrap) => {
    wrap.querySelector('.vitrina')?.remove();
    const items = [...wrap.querySelectorAll('.gallery-item')];
    if (!items.length) return;
    wrap.classList.add('con-vitrina');
    wrap.append(crear(items, { alTocar: ampliar }).raiz);
  });
  window.VITRINA = { montar };
  document.addEventListener('DOMContentLoaded', () => {
    montar(document);
    const device = document.querySelector('.device');
    if (device) new MutationObserver(() => setTimeout(revisar)).observe(device, { attributes: true, attributeFilter: ['class'] });
  });
})();
