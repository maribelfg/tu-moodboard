// «Mejóralo tú»: al final, el asistente ofrece una vez proponer una mejora, y sabe cómo acompañar el pull request.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { logica as L } from '../src/build.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8').replace(/\r\n/g, '\n');
const plano = (t) => t.replace(/^> ?/gm, '').replace(/\s+/g, ' ');
const PREGUNTA = 'Tu moodboard es de código abierto. Si al usarlo has echado algo en falta, puedo ayudarte a proponer el cambio en GitHub: lo preparo contigo, te enseño exactamente qué se envía y no mando nada sin tu OK. Necesitas una cuenta de GitHub. ¿Quieres hacerlo o lo dejamos aquí?';
const PEGADA = 'Quiero proponer una mejora a Tu moodboard';

test('la pregunta va una vez, después de entregar el moodboard y antes de las líneas del temario y del calendario', () => {
  const a = plano(rd('AGENTS.md'));
  assert.equal(a.split(PREGUNTA).length - 1, 1, 'la pregunta, tal cual y una sola vez');
  const pregunta = a.indexOf(PREGUNTA);
  assert.ok(a.indexOf('Último mensaje') < pregunta, 'después de entregar lo suyo');
  assert.ok(pregunta < a.indexOf('Y al final de ese mensaje, dos líneas'), 'antes de las dos líneas');
  assert.ok(pregunta < a.indexOf('Este moodboard lo ha hecho tu asistente.'), 'antes del texto del temario');
  assert.ok(pregunta < a.indexOf(`es el día ${L.DIA} del calendario de adviento`), 'antes del texto de la línea');
  for (const t of ['Si dice que no, no vuelvas a sacarlo.', 'Va solo en el final de su primer moodboard', 'no la repitas',
    'si en la conversación apareció malestar fuerte', 'no la hagas']) assert.ok(a.includes(t), `falta «${t}»`);
});

test('la frase «Quiero proponer una mejora…» se reconoce arriba, junto a la de arranque', () => {
  const a = plano(rd('AGENTS.md'));
  const entrada = a.indexOf(`«${PEGADA}», ve directo a «Proponer una mejora»`);
  assert.ok(entrada > 0 && entrada < a.indexOf('## 1. Lo que vale siempre'));
});

test('privacidad: copia aparte, nada de lo suyo en el cambio ni en el PR, y la excepción en «Lo que no debes hacer»', () => {
  const md = rd('AGENTS.md');
  const s = plano(md.slice(md.indexOf('## Proponer una mejora')));
  for (const t of ['Lo suyo no viaja.', 'copia del repo aparte, nunca en la carpeta de su moodboard',
    'entra en el cambio ni en el texto del *pull request*', 'compruébalo y díselo', 'no le pidas que lo instale'])
    assert.ok(s.includes(t), `falta «${t}»`);
  const noDebes = plano(md.slice(md.indexOf('## Lo que no debes hacer'), md.indexOf('## Proponer una mejora')));
  assert.ok(noDebes.includes('La única excepción es «Proponer una mejora»: la copia del repo y su *fork*, siempre con su OK.'));
});

test('la sección «Proponer una mejora» está al final, con sus cinco puntos', () => {
  const md = rd('AGENTS.md');
  const titulos = [...md.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
  assert.equal(titulos.at(-1), 'Proponer una mejora');
  const s = plano(md.slice(md.indexOf('## Proponer una mejora')));
  for (const t of [`«${PEGADA}»`, 'Qué quiere cambiar, en una frase.', 'Si es un fallo, cómo pasó', '(*fork*)', 'Una rama',
    'Antes de guardarlo, se lo enseñas entero', '(*pull request*)', 'los escribís juntos', 'Si tiene `gh` instalado y con su sesión iniciada',
    'los pasos en la web de GitHub', 'Nunca pidas ni guardes claves, contraseñas ni tokens', 'Si no puedes ejecutar nada',
    'Si dice que no, o que lo deja, no lo vuelvas a sacar.', '`CONTRIBUTING.md`']) assert.ok(s.includes(t), `falta «${t}»`);
  // El temario del curso de Git, una vez, con la etiqueta del asistente y su ancla
  const temario = L.conUtm(`${L.WEB_ES}/full-path-landing#temario`, 'asistente');
  assert.equal(s.split(`«Git, GitHub y Second Brain»: [temario](${temario})`).length - 1, 1);
  assert.ok(s.includes('sin el enlace si ya diste el del temario al final de su moodboard'), 'no repite el enlace si ya lo dio');
  assert.equal(md.split(`(${temario})`).length - 1, 2, 'el temario, con su enlace, al final del moodboard y en «Proponer una mejora»');
});

test('CONTRIBUTING.md dice qué se acepta, qué no y quién lo revisa, y el README lo enlaza', () => {
  const c = plano(rd('CONTRIBUTING.md'));
  for (const t of ['Arreglos', 'Textos más claros', 'Casos que faltan', 'Cambios que rompan el formato', 'Dependencias',
    'Los revisa Cardan School', `«${PEGADA}»`, '`SECURITY.md`']) assert.ok(c.includes(t), `CONTRIBUTING.md: falta «${t}»`);
  assert.ok(rd('README.md').includes('[`CONTRIBUTING.md`](CONTRIBUTING.md)'));
  assert.ok(plano(rd('README.md')).includes(`«${PEGADA}»`));
});

test('su nombre y su correo viajan en el commit: se le enseñan antes; copia en carpeta temporal; pruebas con su OK', () => {
  const md = rd('AGENTS.md');
  const s = plano(md.slice(md.indexOf('## Proponer una mejora')));
  for (const t of ['Su nombre, su correo y las pruebas.', 'La copia del repo va en una carpeta temporal nueva',
    'Un commit lleva el nombre y el correo de su configuración de git', 'el repo de la propuesta es público',
    'Antes de guardar el cambio, enséñale los dos', 'su correo privado de GitHub (el que acaba en `users.noreply.github.com`',
    'antes de pasarlas, díselo y espera su OK', 'Si no tiene Node, no instales nada: la propuesta dice que no se pasaron las pruebas.'])
    assert.ok(s.includes(t), `falta «${t}»`);
  // Va antes de que se guarde nada: entre «Lo suyo no viaja» y el temario, y los pasos siguen numerados
  assert.ok(s.indexOf('Lo suyo no viaja') < s.indexOf('Su nombre, su correo') && s.indexOf('Su nombre, su correo') < s.indexOf('Una vez, en pequeño'));
  assert.deepEqual([...md.slice(md.indexOf('## Proponer una mejora')).matchAll(/^(\d)\. /gm)].map((m) => Number(m[1])), [1, 2, 3, 4, 5, 6, 7]);
});
