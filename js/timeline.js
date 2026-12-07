/* Timelines como lista tipo "historial de versiones" con vista lista-detalle
   (Play Console / App Store Connect).
   · Pantallas anchas (≥ 840 px): lista a la izquierda y detalle a la derecha.
   · Pantallas estrechas: al tocar una fila se abre una pantalla de detalle con
     botón Atrás y paso a la etapa anterior o siguiente.
   Se construye a partir de la barra original (.projects-timeline-nav), que queda
   oculta y sigue mandando sobre qué entrada está activa. */
(function () {
  const MES = { ene: 0, jan: 0, feb: 1, mar: 2, abr: 3, apr: 3, may: 4, jun: 5, jul: 6, ago: 7, aug: 7, sep: 8, oct: 9, nov: 10, dic: 11, dec: 11 };
  const ANCHO = 840;
  const now = new Date();
  const nowM = now.getFullYear() * 12 + now.getMonth();
  const esEn = () => document.documentElement.lang === 'en';
  const esIos = () => document.documentElement.dataset.platform === 'ios';
  const ancho = () => (document.querySelector('.device')?.clientWidth || innerWidth);

  const rango = (txt) => {
    const m = [...txt.matchAll(/([A-Za-zé]{3})[a-zé]*\.? (\d{4})/g)].map(x => +x[2] * 12 + (MES[x[1].toLowerCase()] ?? 0));
    if (!m.length) return null;
    const fin = /presente|present/i.test(txt) ? nowM : (m[1] ?? m[0]);
    return fin - m[0] + 1;
  };
  const duracion = (n, en) => {
    if (!n) return '';
    const a = Math.floor(n / 12), m = n % 12;
    const ya = en ? (a > 1 ? 'yrs' : 'yr') : (a > 1 ? 'años' : 'año');
    const ym = en ? (m > 1 ? 'mos' : 'mo') : (m > 1 ? 'meses' : 'mes');
    return [a ? `${a} ${ya}` : '', m ? `${m} ${ym}` : ''].filter(Boolean).join(' ');
  };
  const esc = (s) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- Pantalla de detalle (móvil), una para toda la página ---------- */
  const vista = document.createElement('div');
  vista.className = 'tl-detail';
  vista.hidden = true;
  vista.innerHTML = `
    <section class="tl-detail-panel" role="dialog" aria-modal="true" aria-labelledby="tlDetailTitle">
      <header class="tl-detail-bar">
        <button type="button" class="tl-detail-back"><span class="material-symbols-rounded" aria-hidden="true"></span><span class="tl-detail-backlbl"></span></button>
        <strong class="tl-detail-title" id="tlDetailTitle"></strong>
        <span class="tl-detail-pos"></span>
      </header>
      <div class="tl-detail-body"></div>
      <footer class="tl-detail-nav">
        <button type="button" class="tl-detail-prev"><span class="material-symbols-rounded" aria-hidden="true">chevron_left</span><span class="tl-detail-lbl"></span></button>
        <button type="button" class="tl-detail-next"><span class="tl-detail-lbl"></span><span class="material-symbols-rounded" aria-hidden="true">chevron_right</span></button>
      </footer>
    </section>`;
  const body = vista.querySelector('.tl-detail-body');
  let actual = null;           // { ctrl, i } de la entrada abierta en la vista
  let conHistorial = false;    // si abrir la vista añadió una entrada al historial

  const cerrarVista = ({ desdeHistorial = false } = {}) => {
    if (!actual) return;
    const { ctrl, i } = actual;
    actual = null;
    vista.classList.remove('is-open');
    setTimeout(() => { if (!actual) { vista.hidden = true; ctrl.devolver(); } }, 320);
    ctrl.fila(i)?.focus({ preventScroll: true });
    if (conHistorial && !desdeHistorial) { conHistorial = false; history.back(); }
    conHistorial = false;
  };

  const pintarVista = () => {
    if (!actual) return;
    const { ctrl, i } = actual;
    const en = esEn();
    const back = vista.querySelector('.tl-detail-back');
    back.querySelector('.material-symbols-rounded').textContent = esIos() ? 'chevron_left' : 'arrow_back';
    // iOS: el botón Atrás lleva el nombre de la pantalla anterior
    vista.querySelector('.tl-detail-backlbl').textContent = esIos() ? (document.querySelector('.tab.is-active .tab-label, .tab.is-active span:last-child')?.textContent.trim() || (en ? 'Back' : 'Atrás')) : '';
    back.setAttribute('aria-label', en ? 'Back' : 'Atrás');
    vista.querySelector('.tl-detail-title').textContent = ctrl.titulo(i);
    const k = ctrl.orden.indexOf(i);
    vista.querySelector('.tl-detail-pos').textContent = `${k + 1} / ${ctrl.orden.length}`;
    [['.tl-detail-prev', ctrl.orden[k - 1], en ? 'Previous' : 'Anterior'], ['.tl-detail-next', ctrl.orden[k + 1], en ? 'Next' : 'Siguiente']].forEach(([sel, j, aria]) => {
      const b = vista.querySelector(sel);
      b.hidden = j === undefined;
      if (j === undefined) return;
      b.dataset.i = j;
      b.querySelector('.tl-detail-lbl').textContent = ctrl.titulo(j);
      b.setAttribute('aria-label', `${aria}: ${ctrl.titulo(j)}`);
    });
  };

  const abrirVista = (ctrl, i) => {
    const yaAbierta = !!actual;
    if (actual) actual.ctrl.devolver();
    actual = { ctrl, i };
    ctrl.activar(i);
    body.replaceChildren(ctrl.entradas[i]);
    body.scrollTop = 0;
    pintarVista();
    vista.hidden = false;
    requestAnimationFrame(() => vista.classList.add('is-open'));
    if (!yaAbierta) {
      // El botón Atrás del sistema (Android) cierra el detalle en vez de salir del sitio
      try { history.pushState({ tlDetail: 1 }, ''); conHistorial = true; } catch { conHistorial = false; }
      vista.querySelector('.tl-detail-back').focus({ preventScroll: true });
    }
  };

  vista.querySelector('.tl-detail-back').addEventListener('click', () => cerrarVista());
  vista.querySelectorAll('.tl-detail-prev, .tl-detail-next').forEach(b =>
    b.addEventListener('click', () => actual && abrirVista(actual.ctrl, +b.dataset.i)));
  addEventListener('popstate', () => { if (actual) cerrarVista({ desdeHistorial: true }); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && actual) cerrarVista(); });
  document.addEventListener('app:screenchange', () => { if (actual) cerrarVista(); });

  /* ---------- Cada timeline ---------- */
  const montar = (nav) => {
    const thumbs = [...nav.querySelectorAll('.project-thumb')];
    if (!thumbs.length) return;
    const entradas = thumbs.map(t => document.getElementById(t.dataset.target));
    const casa = entradas.map(e => ({ padre: e.parentNode, sig: e.nextSibling }));

    const split = document.createElement('div');
    split.className = 'tl-split';
    const list = document.createElement('div');
    list.className = 'tl-list';
    list.setAttribute('role', 'tablist');
    list.setAttribute('aria-orientation', 'vertical');
    const pane = document.createElement('div');
    pane.className = 'tl-pane';
    pane.setAttribute('aria-live', 'polite');
    split.append(list, pane);
    nav.after(split);

    let interno = false;
    const ctrl = {
      entradas,
      orden: thumbs.map((_, i) => i).reverse(),           // lo más reciente primero
      titulo: (i) => thumbs[i].querySelector('.thumb-title').textContent.trim(),
      fila: (i) => list.querySelector(`.tl-row[data-i="${i}"]`),
      activar: (i) => { interno = true; thumbs[i].click(); interno = false; sync(); },
      devolver: () => entradas.forEach((e, i) => { if (e.parentNode !== casa[i].padre) casa[i].padre.insertBefore(e, casa[i].sig); }),
    };
    const activo = () => thumbs.findIndex(t => t.classList.contains('is-active'));
    const ancha = () => ancho() >= ANCHO;

    // En pantalla ancha el detalle de la entrada activa vive en el panel derecho
    const pintarPanel = () => {
      if (!ancha()) { if (pane.firstChild) { pane.replaceChildren(); ctrl.devolver(); } return; }
      if (actual?.ctrl === ctrl) cerrarVista();
      const i = activo();
      if (i < 0 || pane.firstChild === entradas[i]) return;
      ctrl.devolver();
      pane.replaceChildren(entradas[i]);
    };

    const pintar = () => {
      const en = esEn();
      list.setAttribute('aria-label', nav.getAttribute('aria-label') || '');
      list.innerHTML = ctrl.orden.map((i) => {
        const t = thumbs[i];
        const panel = entradas[i];
        const fecha = (panel?.querySelector('.timeline-date, .edu-date')?.textContent || t.querySelector('.thumb-date')?.textContent || '')
          .replace(/\s*\(.*\)/, '').replace(/\s*·.*$/, '').trim();
        const chip = panel?.querySelector('.status-chip');
        const img = t.querySelector('img');
        const dur = duracion(rango(fecha), en);
        return `
          <button type="button" class="tl-row" role="tab" data-i="${i}" aria-controls="${t.dataset.target}">
            <span class="tl-rail" aria-hidden="true"><span class="tl-node"></span></span>
            <img class="tl-icon${img.classList.contains('thumb-icon--padded') ? ' is-padded' : ''}" src="${img.getAttribute('src')}" alt="">
            <span class="tl-txt">
              <strong>${esc(ctrl.titulo(i))}</strong>
              <small><span class="tl-date">${esc(fecha)}</span>${dur ? `<span class="tl-dur">${dur}</span>` : ''}</small>
            </span>
            ${chip ? `<span class="status-chip" data-state="${chip.dataset.state}">${esc(chip.textContent.trim())}</span>` : ''}
            <span class="tl-go material-symbols-rounded" aria-hidden="true">chevron_right</span>
          </button>`;
      }).join('');
      sync();
      if (actual?.ctrl === ctrl) pintarVista();
    };

    const sync = () => {
      const a = activo();
      list.querySelectorAll('.tl-row').forEach(r => {
        const on = +r.dataset.i === a;
        r.classList.toggle('is-on', on);
        r.setAttribute('aria-selected', String(on));
        r.tabIndex = on || (a < 0 && r === list.firstElementChild) ? 0 : -1;
      });
      pintarPanel();
    };

    const elegir = (i) => {
      if (ancha()) ctrl.activar(i);
      else abrirVista(ctrl, i);
    };
    list.addEventListener('click', (e) => {
      const row = e.target.closest('.tl-row');
      if (row) elegir(+row.dataset.i);
    });

    // Flechas arriba/abajo, Inicio y Fin, como pide un tablist vertical
    list.addEventListener('keydown', (e) => {
      const rows = [...list.querySelectorAll('.tl-row')];
      const k = rows.indexOf(document.activeElement);
      const map = { ArrowUp: k - 1, ArrowDown: k + 1, Home: 0, End: rows.length - 1 };
      if (!(e.key in map) || k < 0) return;
      e.preventDefault();
      const next = rows[Math.max(0, Math.min(rows.length - 1, map[e.key]))];
      next.focus();
      if (ancha()) ctrl.activar(+next.dataset.i);
    });

    // Enlaces externos que eligen una entrada (p. ej. la tarjeta destacada de Inicio):
    // en móvil abren directamente su pantalla de detalle
    thumbs.forEach((t, i) => t.addEventListener('click', () => {
      if (interno) return;
      requestAnimationFrame(() => { sync(); if (!ancha() && document.getElementById(t.dataset.target)?.closest('.screen.is-active')) abrirVista(ctrl, i); });
    }));

    new MutationObserver(sync).observe(nav, { subtree: true, attributes: true, attributeFilter: ['class'] });
    document.addEventListener('i18n:changed', pintar);
    const ro = new ResizeObserver(() => pintarPanel());
    ro.observe(document.querySelector('.device') || document.documentElement);
    pintar();
  };

  const init = () => {
    document.body.appendChild(vista);
    document.querySelectorAll('.projects-timeline-nav').forEach(montar);
  };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
})();
