// ==========================================================================
// Mario Rodríguez — Interfaz Android / iOS
//  · data-platform="android" | "ios" en <html> cambia la piel del dispositivo
//    (Material 3 o Cupertino); se guarda en localStorage.
//  · Las apps del escritorio usan los mismos colores del portafolio.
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
  const initOverflowMenu = (btnId, menuId) => {
    const btn = document.getElementById(btnId);
    const menu = document.getElementById(menuId);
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
    document.addEventListener('mockapp:close', () => close());
    new MutationObserver(refresh).observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-platform'] });
  };

  /* ---------- Color de la barra del navegador ---------- */
  // El meta theme-color sigue el fondo de la barra superior según la piel y el tema,
  // así la barra del navegador en móvil se funde con la app.
  const syncThemeColor = () => {
    const meta = document.querySelector('meta[name="theme-color"]');
    const dev = document.querySelector('.device');
    if (!meta || !dev) return;
    // mientras se ve la animación de encendido, la barra del navegador va en su negro
    const boot = document.getElementById('bootScreen');
    if (boot && !boot.classList.contains('is-off')) {
      meta.setAttribute('content', '#000000');
      document.documentElement.style.backgroundColor = '#000';
      document.body.style.backgroundColor = '#000';
      return;
    }
    const c = getComputedStyle(dev).backgroundColor;
    const m = c.match(/[\d.]+/g);
    if (!m) return;
    const k = c.startsWith('color(') ? 255 : 1;
    const [r, g, b] = m.slice(0, 3).map((v) => Math.round(Number(v) * k));
    meta.setAttribute('content', `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`);
    syncPageBg(dev);
  };

  // El fondo de la página es lo que el navegador pinta bajo la zona de gestos del
  // sistema: toma el color de lo que está abajo del todo (barra inferior opaca,
  // escritorio o app abierta) para que no quede una franja de otro color.
  const solid = (el) => {
    if (!el) return null;
    const c = getComputedStyle(el).backgroundColor;
    const m = c.match(/[\d.]+/g);
    if (!m || (m.length > 3 && Number(m[3]) < 1)) return null;
    return c;
  };
  const syncPageBg = (dev) => {
    const shown = (sel) => {
      const el = dev.querySelector(sel);
      return el && getComputedStyle(el).display !== 'none' && getComputedStyle(el).visibility !== 'hidden' ? el : null;
    };
    const mock = dev.querySelector('.mockapp.is-open');
    const home = dev.classList.contains('is-home') ? dev.querySelector('.launcher') : null;
    const c = solid(mock && (mock.querySelector('.mock-body') || mock))
      || solid(mock)
      || solid(home)
      || (!mock && !home && solid(shown('.tabbar')))
      || getComputedStyle(dev).backgroundColor;
    document.documentElement.style.backgroundColor = c;
    document.body.style.backgroundColor = c;
  };

  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('platformToggle')?.addEventListener('click', togglePlatform);

    initSheets();
    initLargeTitle();
    initOverflowMenu('appbarMore', 'appbarMenu');
    initOverflowMenu('mockMore', 'mockMenu');
    syncThemeColor();
    new MutationObserver(() => requestAnimationFrame(syncThemeColor)).observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-platform'] });
    document.addEventListener('app:screenchange', () => requestAnimationFrame(syncThemeColor));
    const dev = document.querySelector('.device');
    if (dev) new MutationObserver(() => requestAnimationFrame(syncThemeColor)).observe(dev, { attributes: true, attributeFilter: ['class'] });
    const bootEl = document.getElementById('bootScreen');
    if (bootEl) new MutationObserver(() => requestAnimationFrame(syncThemeColor)).observe(bootEl, { attributes: true, attributeFilter: ['class'] });
    document.addEventListener('mockapp:open', () => requestAnimationFrame(syncThemeColor));
    document.addEventListener('mockapp:close', () => requestAnimationFrame(syncThemeColor));
  });
})();
