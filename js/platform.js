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
  // El script del <head> ya fijó la interfaz (elección guardada o dispositivo).
  // Esto queda como respaldo por si no se ejecutó.
  const detect = () => (/iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent) ? 'ios' : 'android');
  if (root.dataset.platform !== 'ios' && root.dataset.platform !== 'android') {
    const stored = safeGet(KEY);
    root.dataset.platform = stored === 'ios' || stored === 'android' ? stored : detect();
  }

  let toastTimer;
  const toast = (title, sub) => {
    const el = document.getElementById('platformToast');
    if (!el) return;
    el.textContent = '';
    const strong = document.createElement('strong');
    strong.className = 'platform-toast-title';
    strong.textContent = title;
    el.append(strong);
    if (sub) {
      const small = document.createElement('span');
      small.className = 'platform-toast-sub';
      small.textContent = sub;
      el.append(small);
    }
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
    toast(t(`platform.${next}`), t(`platform.${next}Sub`));
  };

  /* ---------- Ripple de Material (solo en Android) ---------- */
  const RIPPLE_SEL = [
    '.btn', '.tab', '.icon-btn', '.appbar-menu-item', '.launcher-chip', '.app-ico', '.widget',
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
    if (getComputedStyle(target).position === 'static') target.style.position = 'relative';
    target.classList.add('has-ripple');
    target.appendChild(wave);
    wave.addEventListener('animationend', () => wave.remove(), { once: true });
    // respuesta háptica corta, como en Android (solo donde el navegador la ofrece)
    if (e.pointerType !== 'mouse' && navigator.vibrate) {
      try { navigator.vibrate(8); } catch { /* sin permiso */ }
    }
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

  const hslToRgb = (h, s, l) => {
    const k = (n) => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return [f(0), f(8), f(4)];
  };
  const relLuminance = (rgb) => {
    const [r, g, b] = rgb.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };

  let seed = null;
  const paint = () => {
    if (!seed) {
      // sin app abierta vuelve el acento propio de la piel (css/platform.css)
      ['--accent', '--accent-2', '--accent-soft', '--accent-ink', '--on-accent'].forEach((p) => root.style.removeProperty(p));
      return;
    }
    const light = root.getAttribute('data-theme') === 'light';
    const s = Math.round(Math.min(0.85, Math.max(0.5, seed.s)) * 100);
    const h = Math.round(seed.h);
    const l = light ? 44 : 66;
    root.style.setProperty('--accent', `hsl(${h} ${s}% ${l}%)`);
    root.style.setProperty('--accent-2', `hsl(${h} ${s}% ${l}%)`);
    root.style.setProperty('--accent-soft', `hsl(${h} ${s}% ${l}% / ${light ? 0.12 : 0.16})`);
    // en claro el acento como texto va más oscuro para que se lea sobre el fondo
    root.style.setProperty('--accent-ink', `hsl(${h} ${s}% ${light ? 34 : l}%)`);
    // texto sobre el acento: blanco o un tono muy oscuro del mismo color, el que contraste más
    const lum = relLuminance(hslToRgb(h, s / 100, l / 100));
    const onDark = (lum + 0.05) / 0.05 >= 1.05 / (lum + 0.05);
    root.style.setProperty('--on-accent', onDark ? `hsl(${h} 60% 10%)` : '#fff');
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


  /* ---------- Paneles inferiores (bottom sheets) arrastrables ---------- */
  // La galería y Tecnologías se abren desde abajo; se cierran arrastrando hacia
  // abajo desde el asa o desde la parte superior del panel.
  const initSheets = () => {
    document.querySelectorAll('.gallery-modal').forEach((modal) => {
      const sheet = modal.querySelector('.gallery-modal-dialog');
      const closeBtn = modal.querySelector('.gallery-modal-close');
      if (!sheet || !closeBtn) return;
      modal.classList.add('is-sheet');
      const grip = document.createElement('span');
      grip.className = 'sheet-grip';
      grip.setAttribute('aria-hidden', 'true');
      sheet.prepend(grip);

      let y0 = null, dy = 0, t0 = 0, id = null;
      sheet.addEventListener('pointerdown', (e) => {
        const r = sheet.getBoundingClientRect();
        const onTop = e.clientY - r.top < 56 || e.target === grip;
        if (!onTop || sheet.scrollTop > 0 || e.target.closest('button, a')) return;
        y0 = e.clientY; dy = 0; t0 = performance.now(); id = e.pointerId;
        sheet.classList.add('is-dragging');
      });
      sheet.addEventListener('pointermove', (e) => {
        if (y0 === null || e.pointerId !== id) return;
        dy = Math.max(0, e.clientY - y0);
        if (dy > 4) { try { sheet.setPointerCapture(id); } catch { /* ignore */ } }
        sheet.style.transform = `translateY(${dy}px)`;
      });
      const end = () => {
        if (y0 === null) return;
        const fast = dy / Math.max(1, performance.now() - t0) > 0.6;
        sheet.classList.remove('is-dragging');
        sheet.style.transform = '';
        if (dy > 110 || (fast && dy > 30)) closeBtn.click();
        y0 = null; id = null;
      };
      sheet.addEventListener('pointerup', end);
      sheet.addEventListener('pointercancel', end);
    });
  };

  /* ---------- Título grande que se encoge al hacer scroll ---------- */
  const initLargeTitle = () => {
    const device = document.querySelector('.device');
    if (!device) return;
    const set = (top) => device.style.setProperty('--collapse', Math.min(1, Math.max(0, top / 72)).toFixed(3));
    document.querySelectorAll('.screen-scroll').forEach((sc) => {
      sc.addEventListener('scroll', () => set(sc.scrollTop), { passive: true });
    });
    document.addEventListener('app:screenchange', () => {
      const sc = document.querySelector('.screen.is-active .screen-scroll');
      set(sc ? sc.scrollTop : 0);
    });
    set(0);
  };

  /* ---------- Menú de desbordamiento de la barra superior (solo móvil) ---------- */
  const initOverflowMenu = () => {
    const btn = document.getElementById('appbarMore');
    const menu = document.getElementById('appbarMenu');
    if (!btn || !menu) return;
    const refresh = () => {
      const dark = root.getAttribute('data-theme') !== 'light';
      const ios = root.dataset.platform === 'ios';
      menu.querySelector('[data-menu-state="platform"]').textContent = ios ? 'iOS' : 'Android';
      menu.querySelector('[data-menu-icon="platform"]').textContent = ios ? 'phone_iphone' : 'phone_android';
      menu.querySelector('[data-menu-state="lang"]').textContent = t('cc.langValue');
      menu.querySelector('[data-menu-state="theme"]').textContent = t(dark ? 'cc.dark' : 'cc.light');
      menu.querySelector('[data-menu-icon="theme"]').textContent = dark ? 'dark_mode' : 'light_mode';
    };
    const isOpen = () => !menu.hidden;
    const open = () => {
      refresh();
      menu.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
      requestAnimationFrame(() => menu.classList.add('is-open'));
      menu.querySelector('.appbar-menu-item')?.focus({ preventScroll: true });
    };
    const close = (focusBtn) => {
      if (!isOpen()) return;
      menu.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
      menu.hidden = true;
      if (focusBtn) btn.focus({ preventScroll: true });
    };
    btn.addEventListener('click', (e) => { e.stopPropagation(); isOpen() ? close() : open(); });
    menu.querySelectorAll('[data-menu-target]').forEach((item) => {
      item.addEventListener('click', () => {
        close();
        document.getElementById(item.dataset.menuTarget)?.click();
      });
    });
    document.addEventListener('click', (e) => { if (isOpen() && !menu.contains(e.target)) close(); });
    document.addEventListener('keydown', (e) => {
      if (!isOpen()) return;
      const items = [...menu.querySelectorAll('.appbar-menu-item')];
      const i = items.indexOf(document.activeElement);
      if (e.key === 'Escape') { e.preventDefault(); close(true); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
    });
    document.addEventListener('i18n:changed', refresh);
    document.addEventListener('app:screenchange', () => close());
    new MutationObserver(refresh).observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-platform'] });
  };

  /* ---------- Centro de control ---------- */
  const initControlCenter = () => {
    const device = document.querySelector('.device');
    const cc = document.getElementById('controlCenter');
    if (!device || !cc) return;
    const panel = cc.querySelector('.cc-panel');

    const refresh = () => {
      const dark = root.getAttribute('data-theme') !== 'light';
      const ios = root.dataset.platform === 'ios';
      cc.querySelector('[data-cc-state="theme"]').textContent = t(dark ? 'cc.dark' : 'cc.light');
      cc.querySelector('[data-cc-icon="theme"]').textContent = dark ? 'dark_mode' : 'light_mode';
      cc.querySelector('[data-cc-state="lang"]').textContent = t('cc.langValue');
      cc.querySelector('[data-cc-state="platform"]').textContent = ios ? 'iOS' : 'Android';
      cc.querySelector('[data-cc-icon="platform"]').textContent = ios ? 'phone_iphone' : 'phone_android';
    };
    const open = () => { refresh(); cc.classList.add('is-open'); cc.setAttribute('aria-hidden', 'false'); };
    const close = () => { cc.classList.remove('is-open'); cc.setAttribute('aria-hidden', 'true'); panel.style.transform = ''; };

    cc.querySelectorAll('[data-cc]').forEach((tile) => {
      tile.addEventListener('click', () => {
        document.getElementById(tile.dataset.cc)?.click();
        requestAnimationFrame(refresh);
      });
    });
    cc.querySelectorAll('[data-cc-close]').forEach((el) => el.addEventListener('click', close));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && cc.classList.contains('is-open')) close(); });
    document.addEventListener('i18n:changed', refresh);

    // Un toque en la barra de estado también lo abre (con ratón no hay gesto)
    document.querySelectorAll('.statusbar, .launcher-battery').forEach((bar) => {
      bar.classList.add('cc-handle');
      bar.setAttribute('title', t('cc.open'));
      bar.addEventListener('click', open);
    });

    // Deslizar hacia abajo desde el borde superior de la pantalla
    let y0 = null, dy = 0;
    device.addEventListener('pointerdown', (e) => {
      if (cc.classList.contains('is-open')) return;
      const r = device.getBoundingClientRect();
      if (e.clientY - r.top - device.clientTop > 40) return;
      y0 = e.clientY; dy = 0;
    });
    device.addEventListener('pointermove', (e) => {
      if (y0 === null) return;
      dy = e.clientY - y0;
      if (dy > 12 && !cc.classList.contains('is-dragging')) {
        cc.classList.add('is-dragging', 'is-open');
        refresh();
      }
      if (cc.classList.contains('is-dragging')) {
        const h = panel.offsetHeight || 200;
        panel.style.transform = `translateY(${Math.min(0, dy - h)}px)`;
      }
    });
    const end = () => {
      if (y0 === null) return;
      const dragged = cc.classList.contains('is-dragging');
      cc.classList.remove('is-dragging');
      panel.style.transform = '';
      if (dragged) { if (dy > 70) open(); else close(); }
      y0 = null;
    };
    device.addEventListener('pointerup', end);
    device.addEventListener('pointercancel', end);
    // Arrastrar el panel hacia arriba lo cierra
    let py = null;
    panel.addEventListener('pointerdown', (e) => { py = e.clientY; });
    panel.addEventListener('pointerup', (e) => { if (py !== null && py - e.clientY > 40) close(); py = null; });
    new MutationObserver(refresh).observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-platform'] });
  };

  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('platformToggle')?.addEventListener('click', togglePlatform);
    document.addEventListener('pointerdown', ripple);

    document.addEventListener('mockapp:open', (e) => applyFromIcon(e.detail?.icon));
    document.addEventListener('mockapp:close', () => { seed = null; paint(); });
    document.querySelectorAll('[data-open-app]').forEach((b) => b.addEventListener('click', () => { seed = null; paint(); }));
    // al cambiar de tema se recalcula el tono para que siga siendo legible
    new MutationObserver(paint).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

    initSheets();
    initLargeTitle();
    initControlCenter();
    initOverflowMenu();
  });
})();
