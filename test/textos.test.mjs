// Los textos que ve alguien de fuera: la frase y el repo, la voz de la marca y lo que no se sube.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8').replace(/\r\n/g, '\n');
const REPO = 'https://github.com/CardanSchool/tu-moodboard';
const FRASE = 'Haz mi moodboard 2027 siguiendo github.com/CardanSchool/tu-moodboard';
const PUBLICOS = ['README.md', 'AGENTS.md', 'SECURITY.md', 'CONTRIBUTING.md', 'LICENSE','ejemplo/moodboard.html', 'docs/llms.txt', 'docs/index.html',
  'src/app/shell.html', 'src/app/pagina.js', 'src/og-image.mjs'];
// De la página se mira el texto: las tipografías y los logos van dentro en base64 y no son palabras.
const sinDatos = (txt) => txt.replace(/data:[\w/+.-]+;base64,[A-Za-z0-9+/=]+/g, '');
const publicos = () => Object.fromEntries(PUBLICOS.map((f) => [f, sinDatos(rd(...f.split('/')))]));

function archivos(dir = root, rel = '') {
  const ignorados = rd('.gitignore').split('\n').map((l) => l.trim().replace(/\/$/, '')).filter(Boolean);
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const r = rel ? `${rel}/${e.name}` : e.name;
    if (e.name === '.git' || ignorados.includes(r) || ignorados.includes(e.name)) return [];
    return e.isDirectory() ? archivos(path.join(dir, e.name), r) : [r];
  });
}

test('la frase es la misma en el README y en AGENTS.md, y los repos son los de la escuela', () => {
  assert.ok(rd('README.md').includes(FRASE)); assert.ok(rd('AGENTS.md').includes(`«${FRASE}»`));
  // Solo repos que ya son públicos: el de Platón (su hoja de ruta) y Builder Recap («Más herramientas»).
  const permitidos = [REPO, 'https://github.com/CardanSchool/platon', 'https://github.com/CardanSchool/builder-recap'];
  for (const f of [...PUBLICOS, 'package.json']) for (const r of rd(...f.split('/')).match(/github\.com\/[\w.-]+\/[\w.-]+/g) || []) {
    assert.ok(permitidos.includes(`https://${r.replace(/\.git$/, '')}`), `${f}: ${r}`);
  }
  assert.equal(JSON.parse(rd('package.json')).repository.url, `git+${REPO}.git`);
});

test('lo interno no se sube, la licencia es MIT y el único código es el que monta la página (src/) y los tests', () => {
  assert.ok(rd('.gitignore').split('\n').map((l) => l.trim()).includes('CLAUDE.md'));
  assert.equal(JSON.parse(rd('package.json')).license, 'MIT');
  assert.match(rd('LICENSE'), /^MIT License\n\nCopyright \(c\) 2026 Cardan School/);
  // Nada se ejecuta en el equipo de quien usa la herramienta: ni órdenes ni scripts fuera de src/ y test/. El programa
  // de src/moodboard.py lo ejecuta un chat en su propio entorno, y va copiado dentro de AGENTS.md.
  assert.deepEqual(archivos().filter((f) => !/^(test|src)\//.test(f) && /\.(m?js|cjs|ts|sh|ps1|py|bat|cmd)$/.test(f)), []);
  assert.ok(!archivos().some((f) => f.startsWith('.github/workflows/')), 'los tests se pasan en local, no en GitHub');
  assert.doesNotMatch(rd('AGENTS.md'), /\bnpm |\bnode |src\/|docs\//, 'las instrucciones no mandan ejecutar nada del repo');
  const pkg = JSON.parse(rd('package.json'));
  assert.equal(pkg.dependencies, undefined); assert.equal(pkg.devDependencies, undefined);
});

test('las fotos solo para su moodboard, con la opción de que no salgan del navegador; sin generar imágenes y leyendo la hoja sin repreguntar', () => {
  const a = rd('AGENTS.md').replace(/\s+/g, ' ');
  for (const t of ['Sus imágenes, solo para su moodboard.', 'Antes de que las adjunte, dile que pasan por el chat', 'sin que salgan de ahí (la vía de `moodboard.html`)',
    'No las describes, no las comentas y no las usas para nada más.', 'no salen de su navegador', 'no generas ni buscas imágenes', 'las metas salen de ahí y no se las vuelves a preguntar',
    'La hoja no se modifica', 'No uses sus imágenes para nada que no sea su moodboard', 'No generes ni busques imágenes', 'Una pregunta cada vez']) assert.ok(a.includes(t), `AGENTS.md: falta «${t}»`);
});

const VETADAS = /(?<![\p{L}])(fácil(es|mente)?|facilísim[oa]s?|trucos?|hacks?|secretos?|democratiz\p{L}*|disruptiv[oa]s?|revolucionari[oa]s?|atelier|oficios?)(?![\p{L}])/giu;
test('ningún texto público usa las palabras vetadas por la marca', () => {
  for (const [f, txt] of Object.entries(publicos())) { const m = txt.match(VETADAS); assert.equal(m, null, `${f}: ${m && [...new Set(m)].join(', ')}`); }
});

const NO_SE_NOMBRAN = ['Y2FyZGFuIGhvdXNl', 'Zm91bmRpbmdwcm9kdWN0ZW5naW5lZXI='].map((b) => Buffer.from(b, 'base64').toString());
test('se ve de quién es: Cardan School y su web, y ninguna otra marca ni dominio antiguo', () => {
  assert.ok(rd('README.md').includes('www.cardanschool.com') && rd('README.md').includes('YOUR AI-NATIVE SCHOOL'));
  for (const [f, txt] of Object.entries(publicos())) for (const n of NO_SE_NOMBRAN) assert.ok(!txt.toLowerCase().includes(n), `${f}: nombra algo que la marca no nombra`);
});
