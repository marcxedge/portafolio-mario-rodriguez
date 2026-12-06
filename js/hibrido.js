// ==========================================================================
// Mario Rodríguez · Vista híbrida tienda + consola
//  · Competencias: tarjeta de estadísticas con barras, al estilo de los
//    paneles de las consolas de desarrollador. Los valores se cuentan a
//    partir de las propias tarjetas de competencias (no hay datos inventados).
// ==========================================================================

(() => {
  const lang = () => (document.documentElement.lang === 'en' ? 'en' : 'es');
  const t = (k) => (window.I18N ? window.I18N.get(lang(), k) : '');

  const esc = (v) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;');

  const buildStats = () => {
    const grid = document.querySelector('#habilidades .skills-grid');
    if (!grid) return;
    let card = document.getElementById('skillStats');
    if (!card) {
      card = document.createElement('section');
      card.id = 'skillStats';
      card.className = 'skill-stats';
      grid.parentNode.insertBefore(card, grid);
    }
    const rows = [...grid.querySelectorAll('.skill-card')]
      .map((c) => ({ name: (c.querySelector('h3 [data-i18n]') || c.querySelector('h3'))?.textContent.trim() || '', n: c.querySelectorAll('.tag').length }))
      .filter((r) => r.name && r.n);
    const max = Math.max(...rows.map((r) => r.n), 1);
    card.innerHTML = `
      <header><h3>${t('hybrid.statsTitle')}</h3><p>${t('hybrid.statsNote')}</p></header>
      <ul>${rows.map((r) => `
        <li><span class="ss-name">${esc(r.name)}</span>
          <span class="ss-bar"><span style="width:${(r.n / max) * 100}%"></span></span>
          <span class="ss-num">${r.n}</span></li>`).join('')}
      </ul>`;
  };

  document.addEventListener('DOMContentLoaded', buildStats);
  document.addEventListener('i18n:changed', buildStats);
})();
