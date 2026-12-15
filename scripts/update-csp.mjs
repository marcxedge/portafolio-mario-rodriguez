#!/usr/bin/env node
// Calcula los hashes del <script> y del <style> (dentro de <noscript>) en linea de index.html
// y escribe la Content-Security-Policy de la <meta>. GitHub Pages no permite cabeceras, asi que
// la politica va en una meta; frame-ancestors no funciona en una meta y por eso no se incluye.
//
//   node scripts/update-csp.mjs          reescribe la meta con los hashes actuales
//   node scripts/update-csp.mjs --check  falla si la meta esta desactualizada
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const htmlPath = path.join(root, 'index.html');
const html = fs.readFileSync(htmlPath, 'utf8');
const check = process.argv.includes('--check');

// El navegador normaliza CRLF y CR a LF al parsear antes de calcular el hash de la CSP: hacemos lo mismo
// para que un checkout con finales de linea de Windows no invalide los hashes.
const sha = (text) => `'sha256-${crypto.createHash('sha256').update(text.replace(/\r\n?/g, '\n'), 'utf8').digest('base64')}'`;

// Bloques en linea que la politica debe permitir: scripts ejecutables sin src y <style>.
const scripts = [...html.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*type="application\/ld\+json")[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
const styles = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]);

const policy = [
  "default-src 'none'",
  `script-src 'self' ${scripts.map(sha).join(' ')}`.trim(),
  `style-src 'self' ${styles.map(sha).join(' ')}`.trim(),
  "img-src 'self' data:",
  "font-src 'self'",
  "frame-src 'self'",
  "manifest-src 'self'",
  "connect-src 'self'",
  "base-uri 'self'",
  "form-action 'none'",
  "object-src 'none'",
].join('; ');

const metaRe = /<meta\b[^>]*\shttp-equiv\s*=\s*["']Content-Security-Policy["'][^>]*>/i; // atributos en cualquier orden; se reescribe en el orden canonico
if (!metaRe.test(html)) throw new Error('index.html no tiene la meta Content-Security-Policy');
const next = html.replace(metaRe, `<meta http-equiv="Content-Security-Policy" content="${policy}">`);

if (check) {
  if (next !== html) { console.error('La CSP de index.html esta desactualizada: ejecuta node scripts/update-csp.mjs'); process.exit(1); }
  console.log(`CSP al dia (${scripts.length} script y ${styles.length} style en linea)`); process.exit(0);
}
if (next !== html) fs.writeFileSync(htmlPath, next);
console.log(`CSP escrita: ${scripts.length} script y ${styles.length} style en linea con hash`);
console.log(policy);
