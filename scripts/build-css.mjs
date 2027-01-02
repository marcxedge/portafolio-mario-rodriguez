#!/usr/bin/env node
// Une las hojas de css/ en css/bundle.css (un solo archivo que bloquea el render en vez de 16)
// y actualiza el ?v= del enlace en index.html con el hash del contenido.
// Sin dependencias: solo Node. Las hojas de css/*.css siguen siendo la fuente que se edita.
//
//   node scripts/build-css.mjs          escribe css/bundle.css y el enlace de index.html
//   node scripts/build-css.mjs --check  falla si css/bundle.css o el enlace estan desactualizados
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCES = [ // el orden es el de la cascada: no cambiarlo sin comprobar el resultado
  'fuentes', 'style', 'app', 'platform', 'tiendas', 'hibrido', 'responsive', 'timeline',
  'apps-tabs', 'toggles', 'anim', 'claro', 'scroll', 'guia', 'ajustes', 'escritorio', 'textos', 'movimiento', 'recorrido', 'vitrina', 'luz',
];
const check = process.argv.includes('--check');

// Minificado conservador: quita comentarios y espacios sobrantes sin tocar cadenas ni los
// espacios que importan (calc(), selectores descendientes, combinadores).
function minify(css) {
  let out = '';
  for (let i = 0; i < css.length; i++) {
    const c = css[i];
    if (c === '"' || c === "'") { // cadena: se copia tal cual
      let j = i + 1;
      while (j < css.length && css[j] !== c) j += css[j] === '\\' ? 2 : 1;
      out += css.slice(i, j + 1); i = j; continue;
    }
    if (c === '/' && css[i + 1] === '*') { // comentario
      const end = css.indexOf('*/', i + 2);
      i = end === -1 ? css.length : end + 1; continue;
    }
    out += c;
  }
  return out
    .replace(/\s+/g, ' ')
    .replace(/ ?([{};]) ?/g, '$1')
    .replace(/;}/g, '}')
    .trim();
}

const parts = SOURCES.map((n) => {
  const file = path.join(root, 'css', `${n}.css`);
  if (!fs.existsSync(file)) throw new Error(`Falta css/${n}.css`);
  return minify(fs.readFileSync(file, 'utf8'));
});
const bundle = `/* Generado por scripts/build-css.mjs: no editar. La fuente esta en css/*.css */\n${parts.join('\n')}\n`;
const hash = crypto.createHash('sha1').update(bundle).digest('hex').slice(0, 8);

const bundlePath = path.join(root, 'css', 'bundle.css');
const htmlPath = path.join(root, 'index.html');
const html = fs.readFileSync(htmlPath, 'utf8');
const linkRe = /<link rel="stylesheet" href="css\/bundle\.css\?v=[^"]*">/;
if (!linkRe.test(html)) throw new Error('index.html no tiene el enlace css/bundle.css');
const newHtml = html.replace(linkRe, `<link rel="stylesheet" href="css/bundle.css?v=${hash}">`);

const current = fs.existsSync(bundlePath) ? fs.readFileSync(bundlePath, 'utf8') : '';
const stale = current !== bundle || newHtml !== html;
if (check) {
  if (stale) { console.error('css/bundle.css o su enlace estan desactualizados: ejecuta node scripts/build-css.mjs'); process.exit(1); }
  console.log(`bundle al dia (${hash})`); process.exit(0);
}
fs.writeFileSync(bundlePath, bundle);
if (newHtml !== html) fs.writeFileSync(htmlPath, newHtml);
const raw = SOURCES.reduce((s, n) => s + fs.statSync(path.join(root, 'css', `${n}.css`)).size, 0);
console.log(`css/bundle.css ${bundle.length} bytes (fuentes ${raw} bytes, ${SOURCES.length} hojas), v=${hash}`);
