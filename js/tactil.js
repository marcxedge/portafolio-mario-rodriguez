/* Pantallas táctiles: que nada se quede "seleccionado" tras tocarlo.
   · En táctil el :hover se queda pegado al último elemento tocado, así que
     aquí se quitan de las hojas de estilo los selectores con :hover.
   · :focus pasa a :focus-visible (y :focus-within a :has(:focus-visible)):
     el anillo y los cambios de foco solo salen al navegar con teclado.
   El sombreado gris del navegador al tocar se quita en css/apps-tabs.css. */
(function () {
  const sinHover = window.matchMedia('(hover: none)').matches;

  // Separa una lista de selectores por comas de primer nivel (no las de :is(...))
  const partir = (txt) => {
    const out = []; let nivel = 0, ini = 0;
    for (let i = 0; i < txt.length; i++) {
      const c = txt[i];
      if (c === '(') nivel++;
      else if (c === ')') nivel--;
      else if (c === ',' && nivel === 0) { out.push(txt.slice(ini, i)); ini = i + 1; }
    }
    out.push(txt.slice(ini));
    return out.map(s => s.trim()).filter(Boolean);
  };

  const ajustar = (lista) => {
    for (let i = lista.cssRules.length - 1; i >= 0; i--) {
      const r = lista.cssRules[i];
      if (r.cssRules && !(r instanceof CSSStyleRule)) { ajustar(r); continue; }
      if (!(r instanceof CSSStyleRule)) continue;
      let sel = r.selectorText;
      if (!/:hover|:focus(?!-visible)/.test(sel)) continue;
      let partes = partir(sel);
      if (sinHover) partes = partes.filter(p => !p.includes(':hover'));
      if (!partes.length) { lista.deleteRule(i); continue; }
      sel = partes.join(', ')
        .replace(/:focus-within/g, ':has(:focus-visible)')
        .replace(/:focus(?![-\w])/g, ':focus-visible');
      if (sel !== r.selectorText) r.selectorText = sel;
    }
  };

  [...document.styleSheets].forEach(h => {
    try { ajustar(h); } catch { /* hojas de otro dominio (fuentes) */ }
  });
})();
