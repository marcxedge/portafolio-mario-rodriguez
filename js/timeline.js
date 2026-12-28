/* Timelines como lista tipo "historial de versiones" con vista lista-detalle
   (Play Console / App Store Connect).
   · Pantallas anchas (≥ 840 px): lista a la izquierda y detalle a la derecha;
     el proyecto más reciente aparece abierto. Empleos y estudios van en una tira
     de tarjetas, plegada al entrar, con el detalle debajo.
   · Pantallas estrechas (móvil): acordeón; el detalle se despliega bajo su fila
     y al entrar todo está plegado.
   Se construye a partir de la barra original (.projects-timeline-nav), que queda
   oculta y sigue mandando sobre qué entrada está activa. */
(function () {
  const MES = { ene: 0, jan: 0, feb: 1, mar: 2, abr: 3, apr: 3, may: 4, jun: 5, jul: 6, ago: 7, aug: 7, sep: 8, oct: 9, nov: 10, dic: 11, dec: 11 };
  const ANCHO = 840;
  const now = new Date();
  const nowM = now.getFullYear() * 12 + now.getMonth();
  const esEn = () => document.documentElement.lang === 'en';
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

  /* ---------- Empleos y estudios agrupados por empresa o institución ---------- */
  // Los puestos seguidos en la misma empresa (un ascenso) comparten cabecera
  const porEmpresa = (filas) => filas.reduce((gs, f) => {
    const ult = gs[gs.length - 1];
    if (f.empresa && ult?.[0].empresa === f.empresa) ult.push(f);
    else gs.push([f]);
    return gs;
  }, []);
  // La cabecera es solo visual: cada fila conserva el nombre de su empresa para el lector de pantalla
  // En la tira basta la ciudad y la modalidad (o el país); el detalle lleva la ubicación completa
  const sitioCorto = (s) => {
    const [lugar, modalidad] = s.split(' · ');
    const partes = lugar.split(', ');
    return [partes[0], modalidad || partes[partes.length - 1]].join(' · ');
  };
  const tarjeta = (g, en) => {
    const total = g.length > 1 ? duracion(rango(`${g[g.length - 1].fecha.split(' – ')[0]} – ${g[0].fecha.split(' – ')[1]}`), en) : '';
    return `
          <div class="tl-empresa" role="presentation">
            <div class="tl-emp" aria-hidden="true">
              <img class="tl-icon is-padded" src="${g[0].img}" width="200" height="200" alt="">
              <span class="tl-txt">
                <strong>${esc(g[0].empresa)}${total ? `<span class="tl-total">${total}</span>` : ''}</strong>
                <small><span class="tl-date tl-sitio">${esc(g[0].sitio)}</span><span class="tl-date tl-corto">${esc(sitioCorto(g[0].sitio))}</span></small>
              </span>
            </div>${g.map(f => f.html).join('')}
          </div>`;
  };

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
    let cerrado = true;                                     // acordeón y tira de tarjetas: arrancan plegados
    const ctrl = {
      orden: thumbs.map((_, i) => i).reverse(),           // lo más reciente primero
      titulo: (i) => thumbs[i].querySelector('.thumb-title').textContent.trim(),
      fila: (i) => list.querySelector(`.tl-row[data-i="${i}"]`),
      activar: (i) => { interno = true; thumbs[i].click(); interno = false; sync(); },
      devolver: () => entradas.forEach((e, i) => { if (e.parentNode !== casa[i].padre) casa[i].padre.insertBefore(e, casa[i].sig); }),
    };
    const activo = () => thumbs.findIndex(t => t.classList.contains('is-active'));
    const ancha = () => ancho() >= ANCHO;
    // El detalle se puede plegar en móvil y en la tira; la lista de proyectos en ancho siempre muestra uno
    const plegable = () => !ancha() || list.classList.contains('por-empresa');

    // Ancha: el detalle de la entrada activa vive en el panel derecho.
    // Estrecha: se despliega justo debajo de su fila, dentro de la lista.
    const colocar = () => {
      const i = activo();
      const e = entradas[i];
      list.classList.toggle('is-accordion', !ancha());
      list.classList.toggle('is-closed', !ancha() && cerrado);
      if (i < 0 || !e) return;
      if (ancha() && plegable() && cerrado) {
        if (pane.firstChild) { ctrl.devolver(); pane.replaceChildren(); }
      } else if (ancha()) {
        if (pane.firstChild !== e) { ctrl.devolver(); pane.replaceChildren(e); }
      } else {
        const row = ctrl.fila(i);
        if (pane.firstChild) pane.replaceChildren();
        if (row && row.nextElementSibling !== e) { ctrl.devolver(); row.after(e); }
      }
    };

    // Lleva la fila al borde superior de la pantalla tras abrirla
    const verFila = (i) => {
      const row = ctrl.fila(i);
      if (!row) return;
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      requestAnimationFrame(() => {
        // el documento es el que desplaza; la barra superior fija tapa su altura
        const bar = document.querySelector('.device .appbar')?.offsetHeight || 0;
        const top = row.getBoundingClientRect().top - bar - 12;
        if (top < 0 || top > (window.innerHeight - bar) * 0.4) window.scrollBy({ top, behavior: reduce ? 'auto' : 'smooth' });
      });
    };

    const pintar = () => {
      const en = esEn();
      ctrl.devolver();
      list.setAttribute('aria-label', nav.getAttribute('aria-label') || '');
      const filas = ctrl.orden.map((i) => {
        const t = thumbs[i];
        const panel = entradas[i];
        const fecha = (panel?.querySelector('.timeline-date, .edu-date')?.textContent || t.querySelector('.thumb-date')?.textContent || '')
          .replace(/\s*\(.*\)/, '').replace(/\s*·.*$/, '').trim();
        // Empresa o institución, sin la ciudad (los proyectos no la llevan)
        const empresa = panel?.querySelector('.timeline-company, .edu-body > p:not(.edu-note)');
        const lugar = (empresa?.textContent || '').split(' · ')[0].trim();
        const chip = panel?.querySelector('.status-chip');
        const img = t.querySelector('img');
        const dur = duracion(rango(fecha), en);
        const html = `
          <button type="button" class="tl-row" role="tab" data-i="${i}" aria-controls="${t.dataset.target}">
            <span class="tl-rail" aria-hidden="true"><span class="tl-node"></span></span>
            <img class="tl-icon${img.classList.contains('thumb-icon--padded') ? ' is-padded' : ''}" src="${img.getAttribute('src')}"${img.getAttribute('width') ? ` width="${img.getAttribute('width')}" height="${img.getAttribute('height')}"` : ''} alt="">
            <span class="tl-txt">
              <strong>${esc(ctrl.titulo(i))}</strong>
              ${lugar ? `<span class="tl-org">${esc(lugar)}</span>` : ''}
              <small><span class="tl-date">${esc(fecha).replace(/([A-Za-zé]{3,}\.?) (\d{4})/g, '$1\u00a0$2')}</span>${dur ? `<span class="tl-dur">${dur}</span>` : ''}</small>
            </span>
            ${chip ? `<span class="status-chip" data-state="${chip.dataset.state}">${esc(chip.textContent.trim())}</span>` : ''}
            <span class="tl-go material-symbols-rounded" aria-hidden="true"></span>
          </button>`;
        return { html, fecha, img: img.getAttribute('src'), empresa: empresa ? lugar : '', sitio: empresa ? empresa.textContent.split(' · ').slice(1).join(' · ') : '' };
      });
      list.classList.toggle('por-empresa', filas.some(f => f.empresa));
      list.innerHTML = porEmpresa(filas).map(g => (g[0].empresa ? tarjeta(g, en) : g.map(f => f.html).join(''))).join('');
      sync();
    };

    const sync = () => {
      const a = activo();
      const acordeon = !ancha();
      const pliega = plegable();
      list.setAttribute('role', pliega ? 'list' : 'tablist');
      if (pliega) list.removeAttribute('aria-orientation');
      else list.setAttribute('aria-orientation', 'vertical');
      list.querySelectorAll('.tl-row').forEach(r => {
        const on = +r.dataset.i === a;
        r.classList.toggle('is-on', on && (acordeon || !pliega || !cerrado));
        r.setAttribute('role', pliega ? 'button' : 'tab');
        if (pliega) { r.removeAttribute('aria-selected'); r.setAttribute('aria-expanded', String(on && !cerrado)); }
        else { r.removeAttribute('aria-expanded'); r.setAttribute('aria-selected', String(on)); }
        r.tabIndex = on || (a < 0 && r === list.querySelector('.tl-row')) ? 0 : -1;
        r.querySelector('.tl-go').textContent = pliega ? 'expand_more' : 'chevron_right';
      });
      colocar();
    };

    // Tira de tarjetas (ancho): flechas para deslizarla cuando no caben todas
    const flechas = [-1, 1].map((s) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `tira-nav ${s < 0 ? 'is-prev' : 'is-next'}`;
      b.innerHTML = '<span class="material-symbols-rounded" aria-hidden="true">chevron_right</span>';
      const suave = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
      b.addEventListener('click', () => list.scrollBy({ left: s * list.clientWidth * 0.7, behavior: suave }));
      return b;
    });
    split.append(...flechas);
    const medirTira = () => {
      const resto = list.scrollWidth - list.clientWidth;
      split.classList.toggle('hay-mas', ancha() && list.classList.contains('por-empresa') && resto > 4);
      split.style.setProperty('--tira-mitad', `${list.offsetHeight / 2}px`);
      flechas[0].hidden = list.scrollLeft < 4;
      flechas[1].hidden = list.scrollLeft > resto - 4;
      flechas[0].setAttribute('aria-label', esEn() ? 'Show more recent' : 'Ver más recientes');
      flechas[1].setAttribute('aria-label', esEn() ? 'Show earlier' : 'Ver anteriores');
    };
    list.addEventListener('scroll', medirTira, { passive: true });
    // La tarjeta elegida queda entera a la vista
    const verTarjeta = (i) => {
      const c = ctrl.fila(i)?.closest('.tl-empresa');
      if (!c) return;
      const l = list.getBoundingClientRect(), r = c.getBoundingClientRect();
      if (r.left < l.left) list.scrollLeft -= l.left - r.left;
      else if (r.right > l.right) list.scrollLeft += r.right - l.right;
    };

    const elegir = (i) => {
      // Tocar la fila abierta la pliega; tocar otra la abre
      cerrado = plegable() && i === activo() ? !cerrado : false;
      ctrl.activar(i);
      if (cerrado) return;
      if (ancha()) verTarjeta(i); else verFila(i);
    };
    list.addEventListener('click', (e) => {
      const row = e.target.closest('.tl-row');
      if (row) elegir(+row.dataset.i);
    });

    // Flechas, Inicio y Fin, como pide un tablist
    list.addEventListener('keydown', (e) => {
      const rows = [...list.querySelectorAll('.tl-row')];
      const k = rows.indexOf(document.activeElement);
      const map = { ArrowUp: k - 1, ArrowDown: k + 1, ArrowLeft: k - 1, ArrowRight: k + 1, Home: 0, End: rows.length - 1 };
      if (!(e.key in map) || k < 0) return;
      e.preventDefault();
      const next = rows[Math.max(0, Math.min(rows.length - 1, map[e.key]))];
      next.focus();
      if (!ancha()) return;
      if (!plegable()) ctrl.activar(+next.dataset.i);
      verTarjeta(+next.dataset.i);
    });

    // Enlaces externos que eligen una entrada (p. ej. la guía):
    // la dejan abierta y, en móvil, la llevan a la vista
    thumbs.forEach((t, i) => t.addEventListener('click', () => {
      if (interno) return;
      cerrado = false;
      requestAnimationFrame(() => { sync(); if (!ancha() && list.closest('.screen.is-active')) verFila(i); });
    }));

    new MutationObserver(sync).observe(nav, { subtree: true, attributes: true, attributeFilter: ['class'] });
    document.addEventListener('i18n:changed', pintar);
    const ro = new ResizeObserver(() => { sync(); medirTira(); });
    ro.observe(list);
    ro.observe(document.querySelector('.device') || document.documentElement);
    pintar();
  };

  const init = () => {
    document.querySelectorAll('.projects-timeline-nav').forEach(montar);
  };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
})();
