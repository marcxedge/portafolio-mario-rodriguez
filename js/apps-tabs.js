/* Pestañas de Proyectos (Apps móviles / Apps web) y, en móvil, de Trayectoria
   (Empleo / Academia / Social): cada grupo va por su cuenta (Material 3 en
   Android, control segmentado en Apple). Cada pestaña tiene su panel con su
   propio contenido. Además, el título de la portada alterna la
   palabra Móvil/Web con un barrido (Móvil se queda más tiempo). */
(function () {
  /* ---------- Pestañas ---------- */
  document.querySelectorAll('.apps-tabs').forEach((grupo) => {
    const tabs = [...grupo.querySelectorAll('.apps-tab')];
    const panel = (t) => document.getElementById(t.getAttribute('aria-controls'));

    const elegir = (tab, foco) => {
      tabs.forEach(t => {
        const on = t === tab;
        t.classList.toggle('is-on', on);
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        const p = panel(t);
        if (p) p.hidden = !on;
      });
      if (foco) tab.focus();
      // La línea de tiempo del panel recién visible recalcula su vista
      window.dispatchEvent(new Event('resize'));
      // Con las pestañas fijas arriba, el contenido nuevo se ve desde su principio
      const fija = grupo.closest('.tabs-fijas');
      const tapa = (document.querySelector('.device .appbar')?.offsetHeight || 0) + (fija?.offsetHeight || 0);
      const top = panel(tab).getBoundingClientRect().top - tapa;
      if (fija?.offsetHeight && top < 0) window.scrollBy({ top });
    };

    tabs.forEach((t, i) => {
      t.addEventListener('click', () => elegir(t));
      t.addEventListener('keydown', (e) => {
        const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (e.key === 'Home' || e.key === 'End') {
          e.preventDefault();
          elegir(tabs[e.key === 'Home' ? 0 : tabs.length - 1], true);
        } else if (d) {
          e.preventDefault();
          elegir(tabs[(i + d + tabs.length) % tabs.length], true);
        }
      });
    });
  });

  /* ---------- Título de la portada: Móvil / Web ---------- */
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  let gen = 0;

  const rotar = () => {
    const g = ++gen;
    const el = document.querySelector('.hero-role .role-word');
    if (!el || !window.I18N) return;
    const lang = document.documentElement.lang === 'en' ? 'en' : 'es';
    const words = window.I18N.get(lang, 'hero.roleWords') || [];
    if (words.length < 2) return;
    let i = 0;
    const TIEMPOS = [3600, 2200];                     // Móvil más tiempo que Web
    const paso = () => {
      if (g !== gen) return;
      const sig = (i + 1) % words.length;
      const cambiar = () => {
        if (g !== gen) return;
        el.textContent = words[sig]; i = sig;
        el.classList.remove('is-out');
        if (!reducido.matches) { el.classList.remove('is-in'); void el.offsetWidth; el.classList.add('is-in'); }
        setTimeout(paso, TIEMPOS[i] ?? 2200);
      };
      if (reducido.matches || document.hidden) { cambiar(); return; }
      el.classList.add('is-out');
      setTimeout(cambiar, 300);
    };
    setTimeout(paso, TIEMPOS[0]);
  };

  document.addEventListener('i18n:changed', () => requestAnimationFrame(rotar));
  rotar();
})();
