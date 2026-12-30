// ==========================================================================
// Preferencias del escritorio
// El botón de preferencias (icono tune) del escritorio, y en móvil el de la
// barra superior del portafolio y de las apps, abre una ventana con los interruptores de
// interfaz, idioma y tema. Lo que se elige solo se aplica al pulsar Guardar;
// Cancelar, Esc o tocar fuera la cierran sin cambiar nada.
// Android: diálogo de Material 3. Apple: alerta con botones en dos columnas.
// ==========================================================================
(() => {
  document.addEventListener('DOMContentLoaded', () => {
    const botones = document.querySelectorAll('[data-preferencias]');
    const T = window.TOGGLES;
    if (!botones.length || !T) return;
    let boton = null;   // el que abrió la ventana: recupera el foco al cerrar
    const CLAVES = ['platform', 'lang', 'theme'];
    let elegido = {};

    const dlg = document.createElement('dialog');
    dlg.className = 'ajustes';
    dlg.setAttribute('aria-labelledby', 'ajustesTitulo');
    dlg.innerHTML = `
      <form method="dialog" class="ajustes-caja">
        <h2 class="ajustes-titulo" id="ajustesTitulo"></h2>
        <div class="ajustes-filas"></div>
        <div class="ajustes-botones">
          <button type="button" class="ajustes-btn" data-ajustes="cancelar"></button>
          <button type="submit" class="ajustes-btn ajustes-btn--guardar" data-ajustes="guardar"></button>
        </div>
      </form>`;
    document.body.appendChild(dlg);
    const filas = dlg.querySelector('.ajustes-filas');

    CLAVES.forEach((clave) => {
      const a = T.AJUSTES[clave];
      const fila = document.createElement('div');
      fila.className = 'ajustes-fila';
      const nombre = document.createElement('span');
      nombre.className = 'ajustes-nombre';
      nombre.id = `ajustes-${clave}`;
      const seg = document.createElement('div');
      seg.className = 'seg';
      seg.dataset.ajuste = clave;
      seg.setAttribute('role', 'radiogroup');
      seg.setAttribute('aria-labelledby', nombre.id);
      a.opciones.forEach((o) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'seg-opt';
        b.dataset.v = o.v;
        b.setAttribute('role', 'radio');
        b.innerHTML = o.html;
        b.addEventListener('click', () => { elegido[clave] = o.v; pintar(); });
        seg.appendChild(b);
      });
      seg.addEventListener('keydown', (e) => {
        if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
        e.preventDefault();
        const otra = a.opciones.find((o) => o.v !== elegido[clave]);
        elegido[clave] = otra.v;
        pintar();
        seg.querySelector('[aria-checked="true"]')?.focus();
      });
      fila.append(nombre, seg);
      filas.appendChild(fila);
    });

    // Refleja lo elegido (aún sin aplicar) y los textos en el idioma actual
    const pintar = () => {
      dlg.querySelector('.ajustes-titulo').textContent = T.t('ajustes.title');
      dlg.querySelector('[data-ajustes="cancelar"]').textContent = T.t('ajustes.cancel');
      dlg.querySelector('[data-ajustes="guardar"]').textContent = T.t('ajustes.save');
      CLAVES.forEach((clave) => {
        const a = T.AJUSTES[clave];
        document.getElementById(`ajustes-${clave}`).textContent = T.t(a.titulo);
        dlg.querySelectorAll(`[data-ajuste="${clave}"] .seg-opt`).forEach((b) => {
          const o = a.opciones.find((x) => x.v === b.dataset.v);
          const on = elegido[clave] === o.v;
          b.classList.toggle('is-on', on);
          b.setAttribute('aria-checked', String(on));
          b.tabIndex = on ? 0 : -1;
          b.setAttribute('aria-label', o.nombre());
          b.title = o.nombre();
        });
      });
    };

    // El widget del escritorio dice lo que está puesto: "Android · Español · Oscuro"
    const estado = document.getElementById('prefEstado');
    const NOMBRES = { android: 'Android', ios: 'Apple', es: 'Español', en: 'English' };
    const pintarEstado = () => {
      if (!estado) return;
      const texto = CLAVES.map((k) => { const v = T.AJUSTES[k].valor(); return NOMBRES[v] || T.t(`ajustes.${v}`); }).join(' · ');
      if (estado.textContent !== texto) estado.textContent = texto;
    };
    pintarEstado();
    new MutationObserver(pintarEstado).observe(document.documentElement, { attributes: true, attributeFilter: ['data-platform', 'data-theme', 'lang'] });
    document.addEventListener('i18n:changed', pintarEstado);

    const abrir = () => {
      CLAVES.forEach((k) => { elegido[k] = T.AJUSTES[k].valor(); });
      pintar();
      dlg.showModal();
      dlg.querySelector('.seg-opt.is-on')?.focus();
    };
    const cerrar = () => { dlg.close(); boton?.focus({ preventScroll: true }); };
    // Todo lo elegido se aplica de una vez, en una sola animación (js/movimiento.js)
    const guardar = () => {
      const cambian = CLAVES.filter((k) => T.AJUSTES[k].valor() !== elegido[k]);
      const aplicar = () => cambian.forEach((k) => T.directo(T.AJUSTES[k].src));
      cerrar();   // antes de animar, para que el velo de la ventana no salga en la captura
      if (window.MOVIMIENTO) window.MOVIMIENTO.cambio(cambian, aplicar);
      else aplicar();
    };

    botones.forEach((b) => b.addEventListener('click', () => { boton = b; abrir(); }));
    dlg.querySelector('[data-ajustes="cancelar"]').addEventListener('click', cerrar);
    dlg.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); guardar(); });
    // Esc cierra sin guardar (el navegador ya lo hace; se devuelve el foco)
    dlg.addEventListener('cancel', (e) => { e.preventDefault(); cerrar(); });
    // Tocar fuera de la caja también cancela
    dlg.addEventListener('click', (e) => { if (e.target === dlg) cerrar(); });
    document.addEventListener('i18n:changed', () => { if (dlg.open) pintar(); });
  });
})();
