/* Timelines como lista tipo "historial de versiones" con vista lista-detalle
   (Play Console / App Store Connect).
   · Pantallas anchas (≥ 840 px): tira de tarjetas con el detalle debajo, unido a la elegida.
   · Pantallas estrechas (móvil): acordeón; el detalle se despliega bajo su fila
     Al entrar todo está plegado, en los dos casos.
   Se construye a partir de la barra original (.projects-timeline-nav), que queda
   oculta y sigue mandando sobre qué entrada está activa. */
(function () {
  const MES = { ene: 0, jan: 0, feb: 1, mar: 2, abr: 3, apr: 3, may: 4, jun: 5, jul: 6, ago: 7, aug: 7, sep: 8, oct: 9, nov: 10, dic: 11, dec: 11 };
  const ANCHO = 840;
  const now = new Date();
  const nowM = now.getFullYear() * 12 + now.getMonth();
  const esEn = () => document.documentElement.lang === 'en';
  const ancho = () => (document.querySelector('.device')?.clientWidth || innerWidth);

  // [inicio, fin] en meses desde el año 0
  const tramo = (txt) => {
    const m = [...txt.matchAll(/([A-Za-zé]{3})[a-zé]*\.? (\d{4})/g)].map(x => +x[2] * 12 + (MES[x[1].toLowerCase()] ?? 0));
    if (!m.length) return null;
    return [m[0], /presente|present|actualidad/i.test(txt) ? nowM : (m[1] ?? m[0])];
  };
  const rango = (txt) => {
    const t = tramo(txt);
    return t && Math.max(0, t[1] - t[0] + 1);   // 0: todavía no ha empezado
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

  /* ---------- Ficha abierta: el título y las fechas pasan al detalle y aquí quedan el tiempo y su lugar en la línea ---------- */
  const abierta = (fecha, dur, estudio, en) => {
    const inicio = fecha.split(' – ')[0].replace(' ', '\u00a0');
    const texto = dur ? dur.replace(/(\d+) /g, '$1\u00a0') : `${en ? 'Since' : 'Desde'} ${en ? inicio : inicio.toLowerCase()}`;
    const rotulo = estudio ? (en ? 'Duration' : 'Duración') : (en ? 'In the role' : 'En el cargo');
    return `<span class="tl-abierta" aria-hidden="true"><small>${rotulo}</small><b>${esc(texto)}</b><span class="tl-linea"><em></em><i></i><em></em></span></span>`;
  };
  // Proyectos: hasta qué etapa llegó cada app (data-etapa: 1 prototipo, 2 pruebas, 3 publicada)
  const etapas = (t, fecha, dur, estado, en) => {
    const n = +t.dataset.etapa;
    const web = !!t.closest('#apps-web');
    const nombres = en ? ['Prototype', 'Testing', web ? 'Production' : 'Stores'] : ['Prototipo', 'Pruebas', web ? 'Producción' : 'Tiendas'];
    const rotulo = (en ? ['Prototype', 'In testing', web ? 'In production' : 'On the stores'] : ['Prototipo', 'En pruebas', web ? 'En producción' : 'En tiendas'])[n - 1];
    const sigue = /presente|present/i.test(fecha);
    const nota = (k) => {
      if (k < n) return en ? 'Completed' : 'Superada';
      if (k === n) return `${sigue ? (en ? 'Current stage' : 'Etapa actual') : (en ? 'Last stage' : 'Última etapa')}: ${estado}`;
      return sigue ? (en ? 'Not yet' : 'Aún no') : (en ? 'Did not reach this stage' : 'No llegó a esta etapa');
    };
    const clase = (k) => (k === n ? 'es-este' : k < n ? 'es-previa' : '');
    return `<span class="tl-abierta" aria-hidden="true"><small>${rotulo}</small><b>${esc(dur.replace(/(\d+) /g, '$1\u00a0'))}</b><span class="tl-linea tl-etapas"><i>${nombres.map((e, k) => `<u class="${clase(k + 1)}" data-titulo="${esc(e)}" data-fecha="${esc(nota(k + 1))}"></u>`).join('')}</i>${nombres.map((e, k) => `<em class="${clase(k + 1)}">${e}</em>`).join('')}</span></span>`;
  };
  // La línea va del primer inicio al último fin; el tramo de cada ficha queda encendido en la suya.
  // Los estilos se ponen por propiedad: la CSP no deja estilos escritos en el HTML.
  const pintarLineas = (list, filas) => {
    const ts = filas.map(f => tramo(f.fecha)).map(t => t && [t[0], Math.max(t[1], t[0]) + 1]);
    if (ts.some(t => !t)) return;
    const a = Math.min(...ts.map(t => t[0])), z = Math.max(...ts.map(t => t[1]));
    list.querySelectorAll('.tl-linea').forEach((linea, yo) => {
      const [desde, hasta] = linea.querySelectorAll('em');
      desde.textContent = Math.floor(a / 12);
      hasta.textContent = Math.floor((z - 1) / 12);
      linea.querySelector('i').replaceChildren(...ts.map((t, k) => {
        const u = document.createElement('u');
        u.className = k === yo ? 'es-este' : '';
        u.dataset.titulo = filas[k].titulo;
        u.dataset.fecha = filas[k].fecha;
        u.style.left = `${(t[0] - a) / (z - a) * 100}%`;
        u.style.width = `${(t[1] - t[0]) / (z - a) * 100}%`;
        return u;
      }));
    });
  };
  // Globo con el puesto y sus años al pasar el ratón por un tramo
  const globo = document.createElement('div');
  globo.className = 'tl-globo';
  globo.setAttribute('aria-hidden', 'true');
  document.addEventListener('pointerover', (e) => {
    const u = e.pointerType === 'mouse' && e.target.closest?.('.tl-linea u');
    globo.classList.toggle('is-visible', !!u);
    if (!u) return;
    if (!globo.isConnected) document.querySelector('.device').append(globo);
    const titulo = document.createElement('strong');
    titulo.textContent = u.dataset.titulo;
    globo.replaceChildren(titulo, u.dataset.fecha);
    const r = u.getBoundingClientRect(), medio = globo.offsetWidth / 2;
    globo.style.left = `${Math.max(8 + medio, Math.min(innerWidth - 8 - medio, r.left + r.width / 2))}px`;
    globo.style.top = `${r.bottom + 2}px`;
  });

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
    list.setAttribute('role', 'group');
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

    // Ancha: el detalle de la entrada activa vive en el panel derecho.
    // Estrecha: se despliega justo debajo de su fila, dentro de la lista.
    const colocar = () => {
      const i = activo();
      const e = entradas[i];
      list.classList.toggle('is-accordion', !ancha());
      list.classList.toggle('is-closed', !ancha() && cerrado);
      if (i < 0 || !e) return;
      if (ancha() && cerrado) {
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
        // el documento es el que desplaza; la barra superior y las pestañas fijas tapan su altura
        const bar = (document.querySelector('.device .appbar')?.offsetHeight || 0) + (split.closest('.screen')?.querySelector('.tabs-fijas')?.offsetHeight || 0);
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
        // Proyectos: el nombre de la ficha viaja hasta el principio del título del detalle; el resto aparece a su lado
        const titulo = panel?.querySelector('.project-header h3');
        if (titulo && !titulo.firstElementChild && titulo.textContent.startsWith(ctrl.titulo(i))) {
          const nombre = document.createElement('span'), resto = document.createElement('span');
          nombre.className = 'tl-nombre';
          nombre.textContent = ctrl.titulo(i);
          resto.className = 'tl-resto';
          resto.textContent = titulo.textContent.slice(nombre.textContent.length);
          titulo.replaceChildren(nombre, resto);
        }
        const dur = duracion(rango(fecha), en);
        // El nombre de la empresa ya está arriba, junto al logo: en el detalle queda solo para el lector de pantalla
        if (empresa && !empresa.firstElementChild && lugar !== empresa.textContent) {
          const nombre = document.createElement('span');
          nombre.className = 'tl-ya-arriba';
          nombre.textContent = `${lugar} · `;
          empresa.replaceChildren(nombre, empresa.textContent.slice(nombre.textContent.length));
        }
        const html = `
          <button type="button" class="tl-row" data-i="${i}" aria-controls="${t.dataset.target}">
            <span class="tl-rail" aria-hidden="true"><span class="tl-node"></span></span>
            <img class="tl-icon${img.classList.contains('thumb-icon--padded') ? ' is-padded' : ''}" src="${img.getAttribute('src')}"${img.getAttribute('width') ? ` width="${img.getAttribute('width')}" height="${img.getAttribute('height')}"` : ''} alt="">
            <span class="tl-txt">
              <strong>${esc(ctrl.titulo(i))}</strong>
              ${lugar ? `<span class="tl-org">${esc(lugar)}</span>` : ''}
              <small><span class="tl-date">${esc(fecha).replace(/([A-Za-zé]{3,}\.?) (\d{4})/g, '$1\u00a0$2')}</span>${dur ? `<span class="tl-dur">${dur}</span>` : ''}</small>
            </span>${empresa ? abierta(fecha, dur, !!panel.querySelector('.edu-body'), en) : t.dataset.etapa ? etapas(t, fecha, dur, chip?.textContent.trim() || '', en) : ''}
            ${chip ? `<span class="status-chip" data-state="${chip.dataset.state}">${esc(chip.textContent.trim())}</span>` : ''}
            <span class="tl-go material-symbols-rounded" aria-hidden="true">expand_more</span>
          </button>`;
        return { html, fecha, titulo: ctrl.titulo(i), img: img.getAttribute('src'), empresa: empresa ? lugar : '', sitio: empresa ? empresa.textContent.split(' · ').slice(1).join(' · ') : '' };
      });
      list.classList.toggle('por-empresa', filas.some(f => f.empresa));
      list.innerHTML = porEmpresa(filas).map(g => (g[0].empresa ? tarjeta(g, en) : `<div class="tl-empresa" role="presentation">${g[0].html}</div>`)).join('');
      if (list.classList.contains('por-empresa')) pintarLineas(list, filas);
      sync();
    };

    const sync = () => {
      const a = activo();
      const acordeon = !ancha();
      list.querySelectorAll('.tl-row').forEach(r => {
        const on = +r.dataset.i === a;
        r.classList.toggle('is-on', on && (acordeon || !cerrado));
        r.setAttribute('aria-expanded', String(on && !cerrado));
        r.tabIndex = on || (a < 0 && r === list.querySelector('.tl-row')) ? 0 : -1;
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
      split.classList.toggle('hay-mas', ancha() && resto > 4);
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

    /* El título y las fechas viajan entre la ficha y el detalle. Se mueve una copia, colocada
       respecto al bloque, así que el desplazamiento de la página no la descoloca. */
    let vuelos = [];
    const extremos = (i) => {
      const fila = ctrl.fila(i), panel = entradas[i];
      return {
        ficha: [fila.querySelector('.tl-txt strong'), fila.querySelector('.tl-date')],
        detalle: [panel.querySelector('.tl-nombre') || panel.querySelector('h3'), panel.querySelector('.timeline-date, .edu-date')],
      };
    };
    const medir = (el) => {
      const r = el.getBoundingClientRect(), b = split.getBoundingClientRect(), c = getComputedStyle(el);
      const px = parseFloat(c.paddingLeft), py = parseFloat(c.paddingTop);
      return { x: r.left - b.left + px, y: r.top - b.top + py, ancho: r.width - 2 * px, tam: parseFloat(c.fontSize), color: c.color, c };
    };
    const volar = (de, el) => {
      const a = medir(el);
      if (a.ancho <= 0 || de.ancho <= 0) return;
      const copia = document.createElement('span');
      copia.className = 'tl-vuelo';
      copia.setAttribute('aria-hidden', 'true');
      copia.textContent = el.textContent.trim();
      Object.assign(copia.style, { width: `${Math.ceil(a.ancho) + 1}px`, font: a.c.font, letterSpacing: a.c.letterSpacing });
      split.append(copia);
      el.classList.add('is-volando');
      const anim = copia.animate(
        [{ transform: `translate(${de.x}px, ${de.y}px) scale(${de.tam / a.tam})`, color: de.color }, { transform: `translate(${a.x}px, ${a.y}px)`, color: a.color }],
        { duration: 380, easing: 'cubic-bezier(.3, 0, 0, 1)', fill: 'both' });
      const fin = () => { anim.onfinish = null; anim.cancel(); copia.remove(); el.classList.remove('is-volando'); };
      anim.onfinish = fin;
      vuelos.push(fin);
    };

    const elegir = (i) => {
      const cierra = i === activo() && !cerrado;
      const conVuelo = !matchMedia('(prefers-reduced-motion: reduce)').matches;
      vuelos.forEach(parar => parar());
      vuelos = [];
      const origen = conVuelo && extremos(i)[cierra ? 'detalle' : 'ficha'].map(medir);
      // Tocar la fila abierta la pliega; tocar otra la abre
      cerrado = cierra;
      ctrl.activar(i);
      if (origen) extremos(i)[cierra ? 'ficha' : 'detalle'].forEach((el, k) => volar(origen[k], el));
      if (cerrado) return;
      if (ancha()) verTarjeta(i); else verFila(i);
    };
    list.addEventListener('click', (e) => {
      const row = e.target.closest('.tl-row');
      if (row) elegir(+row.dataset.i);
    });

    // Flechas, Inicio y Fin mueven el foco entre filas
    list.addEventListener('keydown', (e) => {
      const rows = [...list.querySelectorAll('.tl-row')];
      const k = rows.indexOf(document.activeElement);
      const map = { ArrowUp: k - 1, ArrowDown: k + 1, ArrowLeft: k - 1, ArrowRight: k + 1, Home: 0, End: rows.length - 1 };
      if (!(e.key in map) || k < 0) return;
      e.preventDefault();
      const next = rows[Math.max(0, Math.min(rows.length - 1, map[e.key]))];
      next.focus();
      if (ancha()) verTarjeta(+next.dataset.i);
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
