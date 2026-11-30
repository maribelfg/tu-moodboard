// El ejemplo cumple el contrato de AGENTS.md (paso 3): un archivo sin red, sin fotos dentro, sus datos en un bloque al
// principio, texto como texto, los cuatro tamaños y el pie tal cual. Y el generador de QR es el mismo que en tu-porfolio.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { logica as L } from '../src/build.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8').replace(/\r\n/g, '\n');
const html = rd('ejemplo', 'moodboard.html');
const script = html.slice(html.indexOf('<script>') + 8, html.lastIndexOf('</script>'));
// El enlace del pie dice que la visita llega desde un moodboard (test/utm.test.mjs); en el HTML, con `&amp;`.
const ENLACE_PIE = L.conUtm(L.WEB_ES, 'moodboard').replace(/&/g, '&amp;');
const PIE = `Hecho con Tu moodboard · Cardan School · <a href="${ENLACE_PIE}">www.cardanschool.com</a>`;
const datos = () => { const i = script.indexOf('const MOODBOARD = {'), j = script.indexOf('\n};', i) + 3; return new Function(`${script.slice(i, j)}\nreturn MOODBOARD;`)(); };

test('un solo archivo que no carga nada ni envía nada', () => {
  assert.ok(/<!doctype html>/i.test(html) && html.includes('name="viewport"'));
  assert.doesNotMatch(html, /<(link|img|iframe|video|audio)\b|\ssrc="/i, 'no carga nada');
  const css = html.slice(html.indexOf('<style>'), html.indexOf('</style>'));
  assert.doesNotMatch(css, /@import|url\(/i);
  assert.doesNotMatch(script, /fetch\(|XMLHttpRequest|WebSocket|sendBeacon|FormData|localStorage|indexedDB|innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\(/, 'sin red, sin guardar y texto como texto');
  const urls = [...new Set(html.match(/https?:\/\/[^\s"'<>)`]+/g) || [])];
  assert.deepEqual(urls, [ENLACE_PIE], 'el único enlace es el del pie');
});

test('las fotos se eligen en la página y no van en el archivo', () => {
  assert.match(html, /<input type="file" id="fotos" accept="image\/\*" multiple/);
  assert.match(script, /URL\.createObjectURL\(f\)/, 'se leen en el navegador');
  assert.doesNotMatch(html, /data:image\/(png|jpe?g|webp|gif)/i, 'ninguna foto dentro');
  assert.ok(!('fotos' in datos()), 'el bloque MOODBOARD no lleva fotos');
});

test('sus datos van en el bloque MOODBOARD, al principio, con todos sus campos', () => {
  assert.ok(script.trimStart().startsWith('// ---') && script.indexOf('const MOODBOARD = {') < 700);
  const m = datos();
  for (const k of ['titulo', 'palabra', 'metas', 'colores', 'qr']) assert.ok(k in m, `falta ${k}`);
  assert.ok(m.metas.length >= 1 && m.metas.length <= 5);
  for (const meta of m.metas) assert.ok(meta.length <= 60, `meta larga: ${meta}`);
  assert.equal(m.colores.length, 4);
  assert.ok(new TextEncoder().encode(m.qr.contenido).length <= 213, 'el contenido cabe en el QR');
});

test('los cuatro formatos tienen su tamaño', () => {
  assert.match(script, /movil: \[1080, 1920\], escritorio: \[1920, 1080\], a4: \[2480, 3508\], etiqueta: \[1200, 1800\]/);
  for (const f of ['movil', 'escritorio', 'a4', 'etiqueta']) assert.ok(html.includes(`data-formato="${f}"`), `falta el botón de ${f}`);
});

test('el pie, igual en la página y en las imágenes', () => {
  assert.ok(html.includes(PIE));
  assert.ok(script.includes("const CREDITO = 'Hecho con Tu moodboard · Cardan School · www.cardanschool.com'"));
});

// Huella del bloque QR: el mismo generador que tu-porfolio. Si cambia, hay que cambiarlo en los dos repos y repetir la
// lectura con jsqr (herramientas/leer-qr.cjs de tu-porfolio); después, actualizar esta huella.
const HUELLA_QR = '717faddfaa919c688b27c37ea2c456a2e0c93f968c14e470a03e5c6b6e08abce';
test('el generador de QR es el mismo que el de tu-porfolio', () => {
  const bloque = html.slice(html.indexOf('// QR:inicio'), html.indexOf('// QR:fin'));
  assert.equal(crypto.createHash('sha256').update(bloque).digest('hex'), HUELLA_QR);
  const hermano = path.join(root, '..', 'tu-porfolio', 'ejemplo', 'porfolio.html');
  if (fs.existsSync(hermano)) {
    const h = fs.readFileSync(hermano, 'utf8').replace(/\r\n/g, '\n');
    assert.equal(h.slice(h.indexOf('// QR:inicio'), h.indexOf('// QR:fin')), bloque, 'distinto del de tu-porfolio');
  }
});
