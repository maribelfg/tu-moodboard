// Los enlaces que se pulsan hacia la web de la escuela dicen de dónde vienen (utm_source, utm_medium y
// utm_campaign); los identificadores que leen buscadores y redes, no. Y la web nunca va a secas: acaba en inglés.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPage, jsonLd, llmsTxt, logica as L } from '../src/build.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8').replace(/\r\n/g, '\n');
const WEB = /https?:\/\/(?:www\.)?cardanschool\.com[^\s"'<>)\]»`]*/g;
const sinAmp = (u) => u.replace(/&amp;/g, '&');
// Un enlace a la web está bien si va a /es o a /adviento y lleva las tres etiquetas, con un medio de los previstos.
function revisar(url, medios, donde) {
  const u = new URL(url);
  assert.equal(u.origin, L.WEB, `${donde}: la web, con https y www: ${url}`);
  assert.ok(/^\/(es|adviento)(\/|$)/.test(u.pathname), `${donde}: la web a secas acaba en inglés; usa /es o /adviento: ${url}`);
  assert.equal(u.searchParams.get('utm_source'), L.UTM_ORIGEN, `${donde}: falta utm_source en ${url}`);
  assert.equal(u.searchParams.get('utm_campaign'), L.UTM_CAMPANA, `${donde}: falta utm_campaign en ${url}`);
  assert.ok(medios.includes(u.searchParams.get('utm_medium')), `${donde}: utm_medium tiene que ser ${medios.join(' o ')} en ${url}`);
}
// Los enlaces que se pulsan en un HTML hacia la web (no la página de la herramienta, que vive en github.io).
const enlacesWeb = (html) => [...html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)].map((m) => sinAmp(m[1])).filter((u) => /cardanschool\.com/.test(u));

test('conUtm añade las tres etiquetas, respeta lo que ya lleve la dirección y no admite medios nuevos sin querer', () => {
  assert.equal(L.conUtm('https://www.cardanschool.com/es', 'readme'), 'https://www.cardanschool.com/es?utm_source=tu-moodboard&utm_medium=readme&utm_campaign=adviento-2026');
  assert.equal(L.conUtm('https://www.cardanschool.com/adviento?x=1#dia-4', 'pagina'), 'https://www.cardanschool.com/adviento?x=1&utm_source=tu-moodboard&utm_medium=pagina&utm_campaign=adviento-2026#dia-4');
  assert.deepEqual(L.UTM_MEDIOS, ['readme', 'pagina', 'asistente', 'moodboard']);
  assert.throws(() => L.conUtm(L.WEB_ES, 'correo'));
  assert.equal(L.WEB_ES, 'https://www.cardanschool.com/es');
});

test('en el README, en AGENTS.md y en SECURITY.md, cada enlace a la web lleva su etiqueta', () => {
  const medios = { 'README.md': ['readme'], 'AGENTS.md': ['asistente', 'moodboard'], 'SECURITY.md': ['readme'] };
  for (const [f, m] of Object.entries(medios)) for (const u of rd(f).match(WEB) || []) revisar(u, m, f);
  assert.equal((rd('README.md').match(WEB) || []).length, 6, 'el README enlaza la web seis veces: cabecera, el temario (botón y pregunta frecuente), créditos y el calendario (su nombre y su dirección)');
  // Lo que escribe el asistente: la línea del último mensaje (medio «asistente») y el pie del moodboard (medio «moodboard»)
  const a = rd('AGENTS.md');
  assert.equal(a.split(`[${L.ADVIENTO_VISIBLE}](${L.conUtm(L.ADVIENTO, 'asistente')})`).length - 1, 2, 'la línea del último mensaje, con su enlace en las dos fechas');
  assert.equal(a.split(`\`${L.conUtm(L.WEB_ES, 'moodboard')}\``).length - 1, 1, 'el contrato dice a dónde enlaza el pie del moodboard');
  assert.ok(a.replace(/\s+/g, ' ').includes('Escribe los enlaces enteros, con lo que llevan detrás de `?`'), 'y pide escribir los enlaces enteros');
});

test('en los Markdown, la dirección escrita sin https no se queda como enlace suelto: GitHub la enlazaría sin etiqueta', () => {
  // GitHub convierte en enlace cualquier «www.…» suelto. Vale como texto de un enlace con etiqueta, o dentro de código.
  for (const f of ['README.md', 'AGENTS.md', 'SECURITY.md']) {
    const sinCodigo = rd(f).replace(/```[\s\S]*?```/g, '').replace(/`[^`]*`/g, '');
    const sinEnlaces = sinCodigo.replace(/\[([^\]]*)\]\(([^)]*)\)/g, (m, texto, url) => { if (/cardanschool\.com/.test(texto)) revisar(url, L.UTM_MEDIOS, f); return ''; });
    assert.doesNotMatch(sinEnlaces, /cardanschool\.com/i, `${f}: la dirección de la web, suelta`);
  }
});

test('en la página, cada enlace que se pulsa hacia la web lleva utm_medium=pagina', () => {
  const html = buildPage(), enlaces = enlacesWeb(html);
  assert.equal(enlaces.length, 5, 'cinco enlaces a la web: dos en la cabecera, el temario, el crédito del pie y el calendario');
  assert.equal(enlaces.filter((u) => u === L.conUtm(`${L.TEMARIO}#temario`, 'pagina')).length, 1, 'el botón del temario');
  for (const u of enlaces) revisar(u, ['pagina'], 'docs/index.html');
  assert.equal(enlaces.filter((u) => u === L.conUtm(L.WEB_ES, 'pagina')).length, 3);
  assert.equal(enlaces.filter((u) => u === L.conUtm(L.ADVIENTO, 'pagina')).length, 1);
  assert.deepEqual(enlacesWeb(rd('docs', 'index.html')), enlaces, 'docs/index.html: npm run build');
  // El código de la página no escribe la web a mano (sale de las constantes) ni cambia la dirección de un enlace
  for (const f of ['pagina.js', 'shell.html']) assert.ok(!/https?:\/\/(www\.)?cardanschool\.com/.test(rd('src', 'app', f)), `${f} no lleva la dirección escrita`);
  assert.doesNotMatch(rd('src', 'app', 'pagina.js'), /\.href\b|setAttribute\(|location\b|window\.open/, 'pagina.js no toca a dónde lleva ningún enlace');
});

test('en el moodboard, el enlace del pie lleva utm_medium=moodboard, y las imágenes no llevan ningún enlace', () => {
  for (const f of [['ejemplo', 'moodboard.html'], ['docs', 'ejemplo.html']]) {
    const html = rd(...f), enlaces = enlacesWeb(html);
    assert.deepEqual(enlaces, [L.conUtm(L.WEB_ES, 'moodboard')], `${f.join('/')}: un solo enlace, el del pie`);
    for (const u of enlaces) revisar(u, ['moodboard'], f.join('/'));
    // Ninguna otra dirección de la web escrita con https: ni en el código ni en lo que se dibuja
    assert.deepEqual((html.match(WEB) || []).map(sinAmp), enlaces, `${f.join('/')}: la web solo está en el enlace del pie`);
    // Las imágenes llevan la dirección como texto dibujado (no se pulsa) y el QR, lo que diga la persona
    assert.ok(html.includes("const CREDITO = 'Hecho con Tu moodboard · Cardan School · www.cardanschool.com'"));
    assert.doesNotMatch(html.slice(html.indexOf('const MOODBOARD = {'), html.indexOf('// QR:inicio')), /cardanschool\.com/, 'el QR del ejemplo no lleva a la web');
  }
});

test('los identificadores no llevan etiquetas: canonical, og, datos estructurados y llms.txt', () => {
  const html = buildPage();
  const sinEtiqueta = (txt, donde) => assert.ok(!/utm_/.test(txt), `${donde} no lleva utm`);
  for (const [donde, re] of Object.entries({
    canonical: /<link rel="canonical"[^>]*>/, 'og:url': /<meta property="og:url"[^>]*>/, 'og:image': /<meta property="og:image"[^>]*>/,
    'twitter:image': /<meta name="twitter:image"[^>]*>/, 'JSON-LD': /<script type="application\/ld\+json">.+?<\/script>/s,
  })) { const m = re.exec(html); assert.ok(m, `falta ${donde}`); sinEtiqueta(m[0], donde); }
  sinEtiqueta(JSON.stringify(jsonLd()), 'jsonLd()');
  sinEtiqueta(llmsTxt(), 'llms.txt'); sinEtiqueta(rd('docs', 'llms.txt'), 'docs/llms.txt');
  sinEtiqueta(rd('package.json'), 'package.json');
  // Y tampoco van a secas: ni en los datos estructurados ni en llms.txt
  for (const [donde, txt] of Object.entries({ 'JSON-LD': JSON.stringify(jsonLd()), 'llms.txt': llmsTxt() })) {
    for (const u of txt.match(WEB) || []) assert.ok(/cardanschool\.com\/(es|adviento|#)/.test(u), `${donde}: la web a secas: ${u}`);
  }
});
