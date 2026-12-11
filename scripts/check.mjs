#!/usr/bin/env node
// Comprobaciones del sitio sin dependencias: solo Node. Sale con codigo 1 si algo falla.
//   node scripts/check.mjs
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const html = read('index.html');
let failures = 0;
const results = [];
function check(name, fn) {
  try {
    const problems = fn();
    const list = Array.isArray(problems) ? problems : problems ? [problems] : [];
    if (list.length) { failures++; results.push(`FAIL ${name}`); list.slice(0, 8).forEach((p) => results.push(`     - ${p}`)); if (list.length > 8) results.push(`     ... y ${list.length - 8} mas`); }
    else results.push(`ok   ${name}`);
  } catch (e) { failures++; results.push(`FAIL ${name}: ${e.message}`); }
}
const run = (script, ...args) => {
  const r = spawnSync(process.execPath, [path.join(root, 'scripts', script), ...args], { encoding: 'utf8' });
  return r.status === 0 ? [] : (r.stderr || r.stdout || `salio con codigo ${r.status}`).trim().split('\n').slice(0, 3);
};

// --- Generados al dia -------------------------------------------------------------
check('css/bundle.css al dia con css/*.css', () => run('build-css.mjs', '--check'));
check('CSP de index.html al dia con los bloques en linea', () => run('update-csp.mjs', '--check'));

// --- CSP: ningun bloque en linea sin contabilizar (hallazgo R1-001 de la revision) ----
check('CSP cubre todos los <script> y <style> en linea', () => {
  const problems = [];
  const metaTag = (html.match(/<meta\b[^>]*\shttp-equiv\s*=\s*["']Content-Security-Policy["'][^>]*>/i) || [''])[0];
  const csp = (metaTag.match(/\scontent\s*=\s*(["'])(.*?)\1/i) || [])[2] || '';
  const directive = (n) => (csp.split(';').map((s) => s.trim()).find((s) => s.startsWith(n + ' ')) || '');
  const hashes = (d) => (directive(d).match(/'sha256-/g) || []).length;
  const scriptTags = [...html.matchAll(/<script\b([^>]*)>/g)].map((m) => m[1]);
  const inlineScripts = scriptTags.filter((a) => !/\bsrc=/.test(a) && !/ld\+json/.test(a)).length;
  const styleTags = (html.match(/<style\b/g) || []).length;
  if (!csp) problems.push('index.html no tiene meta Content-Security-Policy');
  if (hashes('script-src') !== inlineScripts) problems.push(`script en linea: ${inlineScripts}, hashes en script-src: ${hashes('script-src')}`);
  if (hashes('style-src') !== styleTags) problems.push(`style en linea: ${styleTags}, hashes en style-src: ${hashes('style-src')}`);
  if (/\sstyle\s*=/i.test(html)) problems.push('hay atributos style="..." que la CSP bloquearia (usa una clase o data-*)');
  if (/\son[a-z]+\s*=/i.test(html.replace(/data-[a-z-]+\s*=\s*(["'])[^"']*\1/gi, ''))) problems.push('hay manejadores en linea (onclick=...) que la CSP bloquearia');
  if (/(?:^|[^\w-])(?:innerHTML|insertAdjacentHTML)[^;\n]*style=/.test(fs.readdirSync(path.join(root, 'js')).filter((n) => n.endsWith('.js')).map((n) => read(`js/${n}`)).join('\n'))) problems.push('un JS crea HTML con style="..." (la CSP lo bloquearia)');
  return problems;
});

// --- Recursos --------------------------------------------------------------------------
const refs = [];
for (const m of html.matchAll(/\s(src|href|poster)\s*=\s*(["'])(.*?)\2/gi)) refs.push([m[1].toLowerCase(), m[3], m.index]);
for (const m of html.matchAll(/\ssrcset\s*=\s*(["'])(.*?)\1/gi)) m[2].split(',').forEach((c) => refs.push(['srcset', c.trim().split(/\s+/)[0]]));
const isLocal = (u) => !/^(https?:|mailto:|tel:|data:|javascript:|#|\/\/)/i.test(u);
check('los recursos locales de index.html existen', () =>
  refs.filter(([, u]) => isLocal(u)).map(([, u]) => u.split(/[?#]/)[0]).filter((u) => u && !fs.existsSync(path.join(root, u))).map((u) => `falta ${u}`));
check('no se cargan scripts, hojas, fuentes ni imagenes de otros dominios', () => {
  const problems = [];
  for (const m of html.matchAll(/<(script|link|img|source|video|audio|iframe)\b[^>]*>/gi)) {
    const url = (m[0].match(/\s(?:src|href)\s*=\s*(["'])((?:https?:)?\/\/.*?)\1/i) || [])[2];
    if (!url) continue;
    const rel = (m[0].match(/\srel\s*=\s*(["'])(.*?)\1/i) || [])[2] || '';
    if (m[1].toLowerCase() === 'link' && /canonical|alternate/i.test(rel)) continue; // no cargan nada
    problems.push(`${m[1]} -> ${url.slice(0, 60)}`);
  }
  return problems;
});
check('las fuentes y url() de css/*.css existen', () => {
  const problems = [];
  for (const f of fs.readdirSync(path.join(root, 'css')).filter((n) => n.endsWith('.css') && n !== 'bundle.css')) {
    for (const m of read(`css/${f}`).matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) {
      const u = m[1];
      if (/^(data:|https?:|#)/.test(u)) continue;
      if (!fs.existsSync(path.join(root, 'css', u.split(/[?#]/)[0]))) problems.push(`css/${f}: falta ${u}`);
    }
  }
  return problems;
});

// --- Imagenes, enlaces e ids -----------------------------------------------------------
const IMG_SIN_DIMENSIONES = new Set(['galleryModalImg']); // se rellena por JavaScript
check('toda <img> tiene alt, width y height', () => {
  const problems = [];
  for (const m of html.matchAll(/<img\b[^>]*>/gi)) {
    const t = m[0]; const id = (t.match(/\sid\s*=\s*(["'])(.*?)\1/i) || [])[2];
    const src = (t.match(/\ssrc\s*=\s*(["'])(.*?)\1/i) || [])[2] || '(sin src)';
    if (!/\salt\s*=/i.test(t)) problems.push(`sin alt: ${src}`);
    if (!(id && IMG_SIN_DIMENSIONES.has(id)) && !(/\swidth\s*=/i.test(t) && /\sheight\s*=/i.test(t))) problems.push(`sin width/height: ${src}`);
  }
  return problems;
});
check('los enlaces target="_blank" llevan rel="noopener"', () =>
  [...html.matchAll(/<a\b[^>]*\starget\s*=\s*["']_blank["'][^>]*>/gi)].filter((m) => !/\srel\s*=\s*(["'])[^"']*\bnoopener\b/i.test(m[0])).map((m) => m[0].slice(0, 80)));
check('no hay ids duplicados', () => {
  const seen = new Map();
  for (const m of html.matchAll(/\sid\s*=\s*(["'])(.*?)\1/gi)) seen.set(m[2], (seen.get(m[2]) || 0) + 1);
  return [...seen].filter(([, n]) => n > 1).map(([id, n]) => `${id} x${n}`);
});

// --- i18n ----------------------------------------------------------------------------------
check('i18n: ES y EN tienen las mismas claves y todas las claves usadas existen', () => {
  const src = read('js/i18n.js');
  const start = src.indexOf('const I18N_TRANSLATIONS');
  if (start === -1) throw new Error('no se encontro I18N_TRANSLATIONS');
  const open = src.indexOf('{', start);
  let depth = 0, end = open, q = null;
  for (let i = open; i < src.length; i++) {
    const c = src[i];
    if (q) { if (c === '\\') i++; else if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === '`') { q = c; continue; }
    if (c === '{') depth++;
    if (c === '}' && --depth === 0) { end = i; break; }
  }
  const tr = vm.runInNewContext(`(${src.slice(open, end + 1)})`);
  const flat = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' ? flat(v, `${p}${k}.`) : [`${p}${k}`]));
  const es = new Set(flat(tr.es)), en = new Set(flat(tr.en));
  const problems = [];
  es.forEach((k) => { if (!en.has(k)) problems.push(`falta en EN: ${k}`); });
  en.forEach((k) => { if (!es.has(k)) problems.push(`falta en ES: ${k}`); });
  const used = new Set();
  for (const m of html.matchAll(/data-i18n(?:-html)?="([^"]+)"/g)) used.add(m[1]);
  for (const m of html.matchAll(/data-i18n-attr="([^"]+)"/g)) m[1].split(';').forEach((p) => used.add(p.split(':').slice(1).join(':').trim()));
  used.forEach((k) => { if (k && !es.has(k)) problems.push(`clave usada sin definir: ${k}`); });
  return problems;
});

// --- Manifest, JSON-LD, sitemap y JS -----------------------------------------------------
check('site.webmanifest es valido y sus iconos existen', () => {
  const m = JSON.parse(read('site.webmanifest')); const problems = [];
  ['name', 'short_name', 'start_url', 'display', 'lang', 'description'].forEach((k) => { if (!m[k]) problems.push(`falta ${k}`); });
  (m.icons || []).forEach((i) => { if (!fs.existsSync(path.join(root, i.src))) problems.push(`falta icono ${i.src}`); });
  if (!(m.icons || []).some((i) => /maskable/.test(i.purpose || ''))) problems.push('falta un icono maskable');
  return problems;
});
check('JSON-LD valido (schema.org Person)', () => {
  const m = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  if (!m) return 'no hay JSON-LD';
  const d = JSON.parse(m[1]);
  return d['@type'] === 'Person' && d.name && d.url ? [] : ['faltan @type Person, name o url'];
});
check('sitemap.xml apunta a la URL canonica', () => {
  const canon = (html.match(/rel="canonical" href="([^"]+)"/) || [])[1];
  return read('sitemap.xml').includes(`<loc>${canon}</loc>`) ? [] : [`sitemap.xml no contiene ${canon}`];
});
check('la sintaxis de js/*.js es valida', () => {
  const problems = [];
  for (const f of fs.readdirSync(path.join(root, 'js')).filter((n) => n.endsWith('.js'))) {
    const r = spawnSync(process.execPath, ['--check', path.join(root, 'js', f)], { encoding: 'utf8' });
    if (r.status !== 0) problems.push(`js/${f}: ${(r.stderr || '').split('\n').find((l) => /Error/.test(l)) || 'error'}`);
  }
  return problems;
});

console.log(results.join('\n'));
console.log(failures ? `\n${failures} comprobacion(es) fallaron` : `\nTodo en orden (${results.length} comprobaciones)`);
process.exit(failures ? 1 : 0);
