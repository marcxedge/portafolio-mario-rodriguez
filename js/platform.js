// ==========================================================================
// Mario Rodríguez — Interfaz Android / iOS y color dinámico
//  · data-platform="android" | "ios" en <html> cambia la piel del dispositivo
//    (Material 3 o Cupertino); se guarda en localStorage.
//  · Al abrir una app del escritorio, el acento del tema se calcula a partir
//    de los colores de su icono, como el color dinámico de Material You.
// ==========================================================================

(() => {
  const root = document.documentElement;
  const KEY = 'mr-platform';

  const safeGet = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const safeSet = (k, v) => { try { localStorage.setItem(k, v); } catch { /* modo privado */ } };
  const lang = () => (root.lang === 'en' ? 'en' : 'es');
  const t = (k) => (window.I18N ? window.I18N.get(lang(), k) : '');

  /* ---------- Plataforma ---------- */
  const detect = () => (/iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent) ? 'ios' : 'android');
  const stored = safeGet(KEY);
  root.dataset.platform = stored === 'ios' || stored === 'android' ? stored : detect();

  let toastTimer;
  const toast = (text) => {
    const el = document.getElementById('platformToast');
    if (!el) return;
    el.textContent = text;
    el.classList.remove('is-visible');
    void el.offsetWidth;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2200);
  };

  const togglePlatform = () => {
    const next = root.dataset.platform === 'ios' ? 'android' : 'ios';
    root.dataset.platform = next;
    safeSet(KEY, next);
    toast(t(`platform.${next}`));
  };

  /* ---------- Ripple de Material (solo en Android) ---------- */
  const RIPPLE_SEL = [
    '.btn', '.tab', '.icon-btn', '.launcher-chip', '.app-ico', '.widget',
    '.contact-copy', '.contact-card', '.cert-link', '.project-thumb', '.hero-featured',
    '.gallery-nav', '.store-btn', '.push-note-body',
  ].join(',');

  const ripple = (e) => {
    if (root.dataset.platform !== 'android') return;
    const host = e.target.closest(RIPPLE_SEL);
    if (!host || !host.closest('.device')) return;
    const target = host.matches('.app-icon') ? host.querySelector('.app-ico') : host;
    const r = target.getBoundingClientRect();
    const size = Math.max(r.width, r.height) * 2.2;
    const wave = document.createElement('span');
    wave.className = 'm3-ripple';
    wave.style.width = wave.style.height = `${size}px`;
    wave.style.left = `${e.clientX - r.left - size / 2}px`;
    wave.style.top = `${e.clientY - r.top - size / 2}px`;
    target.classList.add('has-ripple');
    target.appendChild(wave);
    wave.addEventListener('animationend', () => wave.remove(), { once: true });
  };

  /* ---------- Color dinámico ---------- */
  const rgbToHsl = (r, g, b) => {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l = (max + min) / 2;
    if (max === min) return [0, 0, l];
    const d = max - min;
    const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    let h;
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    return [h * 60, s, l];
  };

  // Tono dominante del icono: se agrupan los píxeles con color por tono y gana
  // el grupo con más peso (saturación × cercanía a un brillo medio).
  const seedFromImage = (img) => {
    try {
      const n = 48;
      const c = document.createElement('canvas');
      c.width = c.height = n;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, n, n);
      const data = ctx.getImageData(0, 0, n, n).data;
      const buckets = Array.from({ length: 36 }, () => ({ w: 0, h: 0, s: 0 }));
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 200) continue;
        const [h, s, l] = rgbToHsl(data[i], data[i + 1], data[i + 2]);
        if (s < 0.25 || l < 0.12 || l > 0.9) continue;
        const w = s * (1 - Math.abs(l - 0.5));
        const b = buckets[Math.floor(h / 10) % 36];
        b.w += w; b.h += h * w; b.s += s * w;
      }
      const best = buckets.reduce((a, b) => (b.w > a.w ? b : a));
      if (best.w < 2) return null;
      return { h: best.h / best.w, s: best.s / best.w };
    } catch { return null; }
  };

  const seedFromCss = (el) => {
    if (!el) return null;
    const m = getComputedStyle(el).backgroundColor.match(/\d+(\.\d+)?/g);
    if (!m || (m[3] !== undefined && Number(m[3]) === 0)) return null;
    const [h, s] = rgbToHsl(+m[0], +m[1], +m[2]);
    return s < 0.2 ? null : { h, s };
  };

  let seed = null;
  const paint = () => {
    if (!seed) {
      ['--accent', '--accent-2', '--accent-soft'].forEach((p) => root.style.removeProperty(p));
      return;
    }
    const light = root.getAttribute('data-theme') === 'light';
    const s = Math.round(Math.min(0.85, Math.max(0.5, seed.s)) * 100);
    const h = Math.round(seed.h);
    const l = light ? 44 : 66;
    root.style.setProperty('--accent', `hsl(${h} ${s}% ${l}%)`);
    root.style.setProperty('--accent-2', `hsl(${h} ${s}% ${l}%)`);
    root.style.setProperty('--accent-soft', `hsl(${h} ${s}% ${l}% / ${light ? 0.12 : 0.16})`);
  };

  const applyFromIcon = (img) => {
    if (!img) { seed = null; paint(); return; }
    const run = () => {
      seed = seedFromImage(img) || seedFromCss(img.closest('.app-ico'));
      paint();
    };
    if (img.complete && img.naturalWidth) run();
    else img.addEventListener('load', run, { once: true });
  };

  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('platformToggle')?.addEventListener('click', togglePlatform);
    document.addEventListener('pointerdown', ripple);

    document.addEventListener('mockapp:open', (e) => applyFromIcon(e.detail?.icon));
    document.addEventListener('mockapp:close', () => { seed = null; paint(); });
    document.querySelectorAll('[data-open-app]').forEach((b) => b.addEventListener('click', () => { seed = null; paint(); }));
    // al cambiar de tema se recalcula el tono para que siga siendo legible
    new MutationObserver(paint).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  });
})();
