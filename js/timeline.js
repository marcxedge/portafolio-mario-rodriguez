/* Timelines como lista tipo "historial de versiones" (Play Console / App Store Connect).
   Se construye a partir de la barra original (.projects-timeline-nav), que queda oculta
   y sigue mandando: al tocar una fila se activa su entrada y se baja hasta ella. */
(function () {
  const MES = { ene: 0, jan: 0, feb: 1, mar: 2, abr: 3, apr: 3, may: 4, jun: 5, jul: 6, ago: 7, aug: 7, sep: 8, oct: 9, nov: 10, dic: 11, dec: 11 };
  const now = new Date();
  const nowM = now.getFullYear() * 12 + now.getMonth();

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

  const montar = (nav) => {
    const thumbs = [...nav.querySelectorAll('.project-thumb')];
    if (!thumbs.length) return;
    const list = document.createElement('div');
    list.className = 'tl-list';
    list.setAttribute('role', 'tablist');
    list.setAttribute('aria-orientation', 'vertical');
    nav.after(list);

    const pintar = () => {
      const en = document.documentElement.lang === 'en';
      list.setAttribute('aria-label', nav.getAttribute('aria-label') || '');
      // Lo más reciente arriba, como un historial de versiones
      list.innerHTML = thumbs.map((t, i) => {
        const panel = document.getElementById(t.dataset.target);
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
              <strong>${esc(t.querySelector('.thumb-title').textContent.trim())}</strong>
              <small><span class="tl-date">${esc(fecha)}</span>${dur ? `<span class="tl-dur">${dur}</span>` : ''}</small>
            </span>
            ${chip ? `<span class="status-chip" data-state="${chip.dataset.state}">${esc(chip.textContent.trim())}</span>` : ''}
            <span class="tl-go material-symbols-rounded" aria-hidden="true">expand_more</span>
          </button>`;
      }).reverse().join('');
      sync();
    };

    const sync = () => {
      const a = thumbs.findIndex(t => t.classList.contains('is-active'));
      list.querySelectorAll('.tl-row').forEach(r => {
        const on = +r.dataset.i === a;
        r.classList.toggle('is-on', on);
        r.setAttribute('aria-selected', String(on));
        r.tabIndex = on || (a < 0 && r === list.firstElementChild) ? 0 : -1;
      });
    };

    const bajar = (panel) => {
      if (!panel) return;
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      // Se desplaza solo el contenedor de la pantalla: scrollIntoView también movería
      // el marco del dispositivo (overflow: hidden) y descuadraría la barra superior.
      requestAnimationFrame(() => {
        const sc = panel.closest('.screen-scroll');
        const top = panel.getBoundingClientRect().top - (sc ? sc.getBoundingClientRect().top : 0) - 16;
        (sc || window).scrollBy({ top, behavior: reduce ? 'auto' : 'smooth' });
      });
    };

    list.addEventListener('click', (e) => {
      const row = e.target.closest('.tl-row');
      if (!row) return;
      const t = thumbs[+row.dataset.i];
      t.click();
      sync();
      bajar(document.getElementById(t.dataset.target));
    });

    // Flechas arriba/abajo, Inicio y Fin, como pide un tablist vertical
    list.addEventListener('keydown', (e) => {
      const rows = [...list.querySelectorAll('.tl-row')];
      const i = rows.indexOf(document.activeElement);
      const map = { ArrowUp: i - 1, ArrowDown: i + 1, Home: 0, End: rows.length - 1 };
      if (!(e.key in map) || i < 0) return;
      e.preventDefault();
      const next = rows[Math.max(0, Math.min(rows.length - 1, map[e.key]))];
      thumbs[+next.dataset.i].click();
      sync();
      next.focus();
    });

    new MutationObserver(sync).observe(nav, { subtree: true, attributes: true, attributeFilter: ['class'] });
    document.addEventListener('i18n:changed', pintar);
    pintar();
  };

  const init = () => document.querySelectorAll('.projects-timeline-nav').forEach(montar);
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
})();
