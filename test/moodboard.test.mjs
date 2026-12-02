// El ejemplo cumple el contrato de AGENTS.md (paso 3): un archivo sin red, sin fotos dentro, sus datos en un bloque al
// principio, texto como texto, los cuatro tamaños y el pie tal cual.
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
  assert.doesNotMatch(html, /<(link|iframe|video|audio)\b|\ssrc="/i, 'no carga nada');
  assert.deepEqual(html.match(/<img\b[^>]*>/gi), ['<img id="vista" alt="Vista previa del moodboard">'], 'la única imagen es la vista previa, sin nada de fuera');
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
  for (const k of ['titulo', 'palabra', 'metas']) assert.ok(k in m, `falta ${k}`);
  assert.ok(m.metas.length >= 1 && m.metas.length <= 3);
  for (const meta of m.metas) assert.ok(meta.length <= 30, `meta larga: ${meta}`);
  assert.ok(!('colores' in m), 'los colores salen de las imágenes');
});

test('los cuatro formatos tienen su tamaño', () => {
  assert.match(script, /movil: \[1080, 1920\], escritorio: \[1920, 1080\], a4: \[2480, 3508\], etiqueta: \[1200, 1800\]/);
  for (const f of ['movil', 'escritorio', 'a4', 'etiqueta']) assert.ok(html.includes(`data-formato="${f}"`), `falta el botón de ${f}`);
});

test('el pie, igual en la página y en las imágenes', () => {
  assert.ok(html.includes(PIE));
  assert.ok(script.includes("const CREDITO = 'Hecho con Tu moodboard · Cardan School · www.cardanschool.com'"));
});


test('la etiqueta y los fondos no llevan código QR', () => {
  assert.doesNotMatch(script, /\bqr/i);
});

test('hasta doce imágenes, reducidas al cargarlas, en collage o en cuadrícula, y la paleta sale de ellas', () => {
  assert.match(script, /const MAX = 12, LADO = 1600;/);
  assert.match(script, /\.slice\(0, MAX - fotos\.length\)/);
  for (const c of ['collage', 'cuadricula']) assert.ok(html.includes(`data-composicion="${c}"`), `falta ${c}`);
  assert.match(script, /function paleta\(\)/);
});

test('el archivo sigue siendo pequeño, para que un chat lo pueda escribir entero', () => {
  assert.ok(Buffer.byteLength(html) <= 16 * 1024, `pesa ${Buffer.byteLength(html)} bytes`);
});
