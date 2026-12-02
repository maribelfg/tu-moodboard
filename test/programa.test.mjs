// El programa que ejecuta un chat con las imágenes adjuntas (src/moodboard.py): va tal cual dentro de AGENTS.md, no usa
// internet y dibuja los mismos cuatro formatos, con el mismo pie, que el ejemplo. Si hay Python con Pillow (o la
// variable PYTHON apunta a uno), además se ejecuta y se comprueban las cuatro imágenes.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { programa, agentesConPrograma, formatos } from '../src/build.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8').replace(/\r\n/g, '\n');
const py = programa();
const medidas = (f) => { const b = fs.readFileSync(f); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };

test('AGENTS.md lleva el programa entero, tal cual (si falla: npm run build)', () => {
  const a = rd('AGENTS.md');
  assert.equal(a, agentesConPrograma(a));
  assert.ok(a.includes(`\`\`\`python\n${py.trimEnd()}\n\`\`\``));
  assert.ok(a.indexOf('<!--PROGRAMA-->') > a.indexOf('## 3. El programa'));
});

test('el programa no usa internet ni nada aparte de Pillow, y sus datos van en el bloque MOODBOARD, al principio', () => {
  const imports = [...py.matchAll(/^(?:import|from) ([\w., ]+?)(?: import .*)?$/gm)].flatMap((m) => m[1].split(',').map((s) => s.trim()));
  assert.deepEqual([...new Set(imports)].sort(), ['PIL', 'glob', 'math', 'os']);
  assert.doesNotMatch(py, /urllib|requests|socket|http|subprocess|eval\(|exec\(/);
  assert.ok(py.indexOf('MOODBOARD = {') < 400, 'el bloque, arriba');
  for (const k of ['titulo', 'palabra', 'metas', 'fotos', 'composicion', 'salida']) assert.match(py, new RegExp(`^    '${k}': `, 'm'), `falta ${k}`);
});

test('los mismos cuatro formatos, el mismo pie y las mismas doce imágenes que el ejemplo', () => {
  const F = formatos();
  assert.ok(py.includes(`FORMATOS = {'fondo-movil': (${F.movil.join(', ')}), 'fondo-escritorio': (${F.escritorio.join(', ')}), 'moodboard-a4': (${F.a4.join(', ')}), 'etiqueta-mesa': (${F.etiqueta.join(', ')})}`));
  assert.ok(py.includes("CREDITO = 'Hecho con Tu moodboard · Cardan School · www.cardanschool.com'"));
  assert.ok(py.includes('MAX, LADO = 12, 1600') && rd('ejemplo', 'moodboard.html').includes('const MAX = 12, LADO = 1600;'));
  assert.doesNotMatch(py, /\bqr/i);
});

// Python con Pillow: el de la variable PYTHON o el del sistema.
const python = [process.env.PYTHON, 'python3', 'python'].filter(Boolean)
  .find((p) => spawnSync(p, ['-c', 'import PIL'], { stdio: 'ignore' }).status === 0);

test('se ejecuta con fotos y sin ellas, y deja las cuatro imágenes a su tamaño', { skip: !python && 'sin Python con Pillow' }, () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'moodboard-'));
  // Unas fotos de prueba, hechas con Pillow; una de ellas no es una imagen.
  spawnSync(python, ['-c', `from PIL import Image
for i, c in enumerate(['#C4693A', '#2B4C7E', '#5E7D5A']): Image.new('RGB', (800 + 300 * i, 600), c).save('${dir}/f%d.jpg' % i)`]);
  fs.writeFileSync(path.join(dir, 'rota.jpg'), 'no soy una imagen');
  for (const [caso, fotos, comp] of [['con-fotos', ['f0.jpg', 'f1.jpg', 'f2.jpg', 'rota.jpg'], 'collage'], ['sin-fotos', [], 'cuadricula']]) {
    const salida = path.join(dir, caso);
    const codigo = py.replace("'fotos': [],", `'fotos': ${JSON.stringify(fotos.map((f) => path.join(dir, f)))},`)
      .replace("'salida': '.',", `'salida': ${JSON.stringify(salida)},`).replace("'composicion': 'collage',", `'composicion': '${comp}',`);
    const r = spawnSync(python, ['-c', codigo], { encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    for (const [nombre, tam] of [['fondo-movil', [1080, 1920]], ['fondo-escritorio', [1920, 1080]], ['moodboard-a4', [2480, 3508]], ['etiqueta-mesa', [1200, 1800]]]) {
      assert.deepEqual(medidas(path.join(salida, `${nombre}.png`)), tam, `${caso}: ${nombre}`);
    }
    if (caso === 'con-fotos') assert.match(r.stdout, /No se han podido abrir: rota\.jpg/);
  }
  fs.rmSync(dir, { recursive: true, force: true });
});
