// La página publicada es la que sale de src/ y del README; no llama a nada de fuera; lleva la frase y el crédito; y
// el moodboard que se prueba en ella es, byte a byte, el de ejemplo/.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPage, ejemplo, formatos, logica as L } from '../src/build.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8').replace(/\r\n/g, '\n');

test('docs/index.html está al día con src/ y el README (si falla: npm run build)', () => {
  assert.equal(rd('docs', 'index.html'), buildPage());
});

test('el ejemplo que se prueba en la página es el de ejemplo/moodboard.html, sin tocar', () => {
  assert.equal(L.EJEMPLO, 'ejemplo.html');
  assert.equal(rd('docs', L.EJEMPLO), rd('ejemplo', 'moodboard.html'), 'docs/ejemplo.html: npm run build');
  assert.equal(ejemplo(), rd('ejemplo', 'moodboard.html'));
  const html = buildPage();
  assert.match(html, /<iframe class="ejemplo" src="ejemplo\.html" title="[^"]+"><\/iframe>/, 'se prueba dentro de la página');
  assert.ok(html.includes('<a href="ejemplo.html">Ábrelo a pantalla completa</a>'), 'y se puede abrir aparte');
  assert.ok(html.includes('Aquí tus fotos no salen de tu navegador.'), 'lo dice antes de pedir las fotos');
  assert.equal((html.match(/<iframe/g) || []).length, 1);
});

test('la página no carga nada de fuera: solo el ejemplo, que está a su lado, y enlaces a la escuela y a sus repos', () => {
  const html = buildPage();
  assert.ok(!/\b(fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|importScripts)\s*\(/.test(html), 'sin llamadas de red');
  assert.ok(!/<(script|link|img|iframe)[^>]+(src|href)="(https?:)?\/\//i.test(html.replace(/<link rel="canonical"[^>]*>/, '')), 'nada se carga desde fuera');
  assert.ok(!/url\(\s*["']?https?:/i.test(html), 'el CSS no carga nada de fuera');
  assert.ok(!/localStorage|sessionStorage|indexedDB|document\.cookie/.test(html), 'no guarda nada');
  // Lo único que carga la página es su ejemplo; el resto de `src` son datos dentro del propio archivo.
  const cargas = [...html.matchAll(/<(?:script|img|iframe|link)[^>]*?\s(?:src|href)="([^"]+)"/g)].map((m) => m[1]).filter((u) => !u.startsWith('data:'));
  assert.deepEqual(cargas, [L.PAGINA, L.EJEMPLO], 'el canonical (no se carga) y el ejemplo');
  // Además de la escuela y del repo: las otras dos herramientas abiertas y el vocabulario de los datos estructurados (no se carga).
  const permitidas = [L.PAGINA, L.REPO, L.WEB, L.BUILDER_RECAP, L.PLATON, 'https://schema.org'];
  for (const u of html.match(/https?:\/\/[^\s"'<>)`]+/g) || []) assert.ok(permitidas.some((p) => u.startsWith(p)), `dirección no prevista: ${u}`);
  for (const f of ['logica.js', 'pagina.js']) {
    assert.ok(!/innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\(|new Function/.test(rd('src', 'app', f)), `${f} no usa HTML ni evalúa texto`);
  }
});

test('la página lleva la frase tal cual, con su botón de copiar, y el crédito de la escuela', () => {
  const html = buildPage();
  for (const f of ['AGENTS.md', 'README.md']) assert.ok(rd(f).includes(L.FRASE), `${f} lleva la frase`);
  assert.ok(html.includes(`<code id="frase-empezar">${L.FRASE}</code>`) && html.includes('data-copiar="frase-empezar"'));
  const pie = html.slice(html.indexOf('<footer'), html.indexOf('</footer>'));
  // El mismo crédito que en el moodboard; cada enlace dice de dónde viene la visita (test/utm.test.mjs).
  const credito = (medio) => `Hecho con Tu moodboard · Cardan School · <a href="${L.conUtm(L.WEB_ES, medio).replace(/&/g, '&amp;')}">www.cardanschool.com</a>`;
  assert.ok(pie.includes(credito('pagina')) && rd('ejemplo', 'moodboard.html').includes(credito('moodboard')), 'el crédito, igual que en el moodboard');
  assert.ok(html.includes('alt="Cardan School · Your AI-native school"'), 'el lockup de la escuela en la cabecera');
  assert.ok(html.includes(`<a href="${L.REPO}">`), 'enlaza el repo');
});

test('los cuatro formatos de la página son los del ejemplo', () => {
  const F = formatos(), html = buildPage();
  assert.deepEqual(F, { movil: [1080, 1920], escritorio: [1920, 1080], a4: [2480, 3508], etiqueta: [1200, 1800] });
  for (const t of ['Fondo para el móvil</strong><span>1080 × 1920 px', 'Fondo para el ordenador</strong><span>1920 × 1080 px',
    'Para imprimir</strong><span>A4', 'Etiqueta para la mesa</strong><span>10 × 15 cm, para imprimir']) assert.ok(html.includes(t), `falta «${t}»`);
  assert.ok(rd('AGENTS.md').includes('la etiqueta sale a 10 × 15 cm'));
  assert.equal(F.etiqueta[0] / F.etiqueta[1], 10 / 15, 'la etiqueta guarda la proporción de 10 × 15');
});
