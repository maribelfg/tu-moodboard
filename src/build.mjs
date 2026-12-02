// Monta la página de la herramienta: un solo HTML, sin nada externo, a partir de las piezas de `src/app` y de las
// preguntas frecuentes del README. A su lado deja el moodboard de ejemplo, tal cual, para probarlo dentro de la página.
// `node src/build.mjs` regenera `docs/index.html`, `docs/ejemplo.html` y `docs/llms.txt`.
// Los archivos de `src/app/*.js` no son módulos: comparten ámbito.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.join(here, '..');
const rd = (f) => fs.readFileSync(path.join(here, 'app', f), 'utf8').replace(/\r\n/g, '\n');
const rdRaiz = (...p) => fs.readFileSync(path.join(raiz, ...p), 'utf8').replace(/\r\n/g, '\n');
const script = (code) => `<script>\n${code.replace(/<\/script/gi, '<\\/script')}\n</script>`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const dataSvg = (txt) => `data:image/svg+xml;base64,${Buffer.from(txt).toString('base64')}`;

// La lógica, cargada igual que en la página: una sola fuente para Node y para el navegador.
export const logica = new Function(`${rd('logica.js')}
  return { NOMBRE, REPO, PAGINA, EJEMPLO, WEB, FRASE, ADVIENTO, ADVIENTO_VISIBLE, ADVIENTO_DURANTE, ADVIENTO_DESPUES, BUILDER_RECAP,
    PLATON, DIA, lineaAdviento, WEB_ES, TEMARIO, conUtm, UTM_ORIGEN, UTM_CAMPANA, UTM_MEDIOS };`)();
const L = logica;

// El moodboard de ejemplo: va en `docs/ejemplo.html` sin tocar. Sus tamaños salen de su propio código.
export const ejemplo = () => rdRaiz('ejemplo', 'moodboard.html');
export function formatos() {
  const m = /const FORMATOS = \{ movil: \[(\d+), (\d+)\], escritorio: \[(\d+), (\d+)\], a4: \[(\d+), (\d+)\], etiqueta: \[(\d+), (\d+)\] \}/.exec(ejemplo());
  if (!m) throw new Error('El ejemplo ya no declara FORMATOS como se esperaba');
  const n = m.slice(1).map(Number);
  return { movil: [n[0], n[1]], escritorio: [n[2], n[3]], a4: [n[4], n[5]], etiqueta: [n[6], n[7]] };
}

// --- Las preguntas frecuentes salen del README (una sola fuente): bloques «**¿Pregunta?**» + respuesta, en texto plano. ---
const seccion = (titulo) => (rdRaiz('README.md').split(new RegExp(`^## ${titulo}\\s*$`, 'm'))[1] || '').split(/^## /m)[0];
const plano = (s) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*|`/g, '').replace(/\s+/g, ' ').trim();
export function faq() {
  return seccion('Preguntas frecuentes').split(/\n\s*\n/).map((b) => b.trim().match(/^\*\*(¿[^*]+\?)\*\*\s*\n([\s\S]+)$/)).filter(Boolean)
    .map(([, q, a]) => ({ q: plano(q), a: plano(a) }));
}

// --- Para buscadores, asistentes y redes (GEO). Nada de esto carga nada: son textos y direcciones. ---
export const TITULO = 'Tu moodboard 2027 · Tus metas, a la vista todo el año';
export const DESCRIPCION = 'Haz con tu asistente de IA tu moodboard de 2027, con tus metas y un collage de tus imágenes: fondo de móvil y de ordenador, A4 y etiqueta para la mesa. '
  + 'Una herramienta abierta de Cardan School.';
// Las imágenes para redes (1200 × 630) y para la vista previa del repo (1280 × 640): `node src/og-image.mjs`.
export const OG = { url: `${L.PAGINA}og.png`, ancho: 1200, alto: 630,
  alt: 'Tu moodboard 2027: tus metas, a la vista todo el año. El moodboard de ejemplo como fondo de móvil y como etiqueta para la mesa, de Cardan School.' };
const CALENDARIO = 'Calendario de adviento 2026 de Cardan School';
const BUILDER_RECAP_QUE = 'Tu año construyendo con IA, en tarjetas para compartir.';
const PLATON_QUE = 'Tu prioridad del trimestre, revisada cada viernes con tu asistente de IA.';
// Los identificadores de la escuela, del Path y del calendario no llevan marca de origen: no son enlaces que se pulsen.
const ORG = { '@type': 'Organization', '@id': `${L.WEB}/#organizacion`, name: 'Cardan School', url: L.WEB_ES, slogan: 'YOUR AI-NATIVE SCHOOL' };
// El AI Product Engineer Path: a donde lleva la herramienta. El mismo `@id` en todas las herramientas de la escuela,
// para que buscadores y asistentes vean un solo curso. Dentro, el curso que sigue a esta herramienta.
export const PATH_ID = `${L.TEMARIO}#path`;
const PATH = (org) => ({ '@type': 'Course', '@id': PATH_ID, name: 'AI Product Engineer Path', url: L.TEMARIO, inLanguage: 'es', provider: org,
  description: 'Trabaja con agentes, define productos agénticos y llévalos a producción. 4 cursos, 2 libros y unas 100 horas.',
  hasPart: [{ '@type': 'Course', name: 'Agentes en Local', provider: org,
    description: 'Crear tus propios agentes en local con Claude Code: de cero a automatizar trabajo recurrente.' }] });
// «Para ir más lejos» sale del README (una sola fuente): el párrafo y el texto del botón.
export function masLejos() {
  const s = seccion('Para ir más lejos').trim(), [parrafo] = s.split(/\n\s*\n/);
  const boton = /^\[([^\]]+)\]\(([^)]+)\)$/m.exec(s);
  if (!parrafo || !boton) throw new Error('El README ya no tiene «Para ir más lejos» como se esperaba');
  return { parrafo: parrafo.replace(/\s+/g, ' '), boton: boton[1] };
}

export function jsonLd() {
  const pkg = JSON.parse(rdRaiz('package.json'));
  const org = { '@id': ORG['@id'] };
  return { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebApplication', name: L.NOMBRE, alternateName: 'Tu moodboard 2027', url: L.PAGINA, description: DESCRIPCION, image: OG.url, inLanguage: 'es',
      applicationCategory: 'DesignApplication', operatingSystem: 'Navegador web', browserRequirements: 'Un navegador actual. No necesita conexión.',
      isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' }, publisher: org, sameAs: [L.REPO],
      mentions: { '@id': PATH_ID }, isPartOf: { '@type': 'WebPage', name: CALENDARIO, url: L.ADVIENTO, publisher: org } },
    { '@type': 'SoftwareSourceCode', name: L.NOMBRE, codeRepository: L.REPO, license: `${L.REPO}/blob/main/LICENSE`,
      version: pkg.version, programmingLanguage: 'JavaScript', keywords: pkg.keywords.join(', '), author: org, description: pkg.description },
    ORG,
    PATH(org),
    { '@type': 'ItemList', name: 'Herramientas abiertas de Cardan School', itemListElement: [
      { '@type': 'ListItem', position: 1, name: L.NOMBRE, url: L.REPO },
      { '@type': 'ListItem', position: 2, name: 'Builder Recap', description: BUILDER_RECAP_QUE, url: L.BUILDER_RECAP },
      { '@type': 'ListItem', position: 3, name: 'Platón', description: PLATON_QUE, url: L.PLATON },
    ] },
    { '@type': 'FAQPage', inLanguage: 'es', mainEntity: faq().map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ] };
}

// `docs/llms.txt`: lo que un asistente necesita saber de la herramienta sin abrir la página.
export function llmsTxt() {
  const repo = L.REPO.replace('https://', ''), min = (s) => `${s[0].toLowerCase()}${s.slice(1)}`, F = formatos(), t = ([w, h]) => `${w} × ${h}`;
  return `# Tu moodboard 2027

> Tu moodboard 2027 es una herramienta de código abierto (MIT) de Cardan School para tener las metas del año a la vista, con el asistente de IA que la persona ya usa (Claude, ChatGPT, Gemini o un agente en su ordenador). El asistente pregunta, de una en una, las metas y la palabra del año, y hace cuatro imágenes con hasta doce fotos de la persona: fondo para el móvil, fondo para el ordenador, una versión para imprimir (A4) y una etiqueta para la mesa. En un chat que ejecuta código (Claude, ChatGPT), la persona adjunta las fotos y el asistente ejecuta un programa de Python que va en las instrucciones. Con un agente en su ordenador, o si lo prefiere, recibe un solo archivo, \`moodboard.html\`, que se abre con doble clic y no carga nada de internet: ahí elige las fotos y no salen de su navegador. En español.

Para pedírselo a un asistente basta con una frase: «${L.FRASE}».

## Para ir más lejos: AI Product Engineer Path

${plano(masLejos().parrafo)}

- [Temario del AI Product Engineer Path](${L.TEMARIO}#temario): sus cursos y sus libros.

## Uso

- [Instrucciones para agentes](${L.REPO}/blob/main/AGENTS.md): lo que hace un asistente cuando le pegan la frase, y el contrato del archivo.
- [README](${L.REPO}/blob/main/README.md): cómo funciona, qué pasa con las fotos y preguntas frecuentes.
- [Moodboard de ejemplo](${L.PAGINA}${L.EJEMPLO}): el archivo de referencia, con datos inventados, para probarlo en el navegador. Su código: [ejemplo/moodboard.html](${L.REPO}/blob/main/ejemplo/moodboard.html).
- [La página](${L.PAGINA}): qué es, la frase para copiar y el ejemplo para probar.

## Datos clave

- Los cuatro formatos, a su tamaño: móvil (${t(F.movil)} px), ordenador (${t(F.escritorio)} px), A4 (${t(F.a4)} px) y etiqueta para la mesa (${t(F.etiqueta)} px, se imprime a 10 × 15 cm).
- Entre una y tres metas, muy cortas; una palabra del año; hasta doce imágenes, en collage o en cuadrícula. Los colores salen de las imágenes.
- En un chat, las fotos que adjunta la persona solo se usan para su moodboard. En \`moodboard.html\` se leen en su navegador y no se guardan en el archivo. El asistente no busca ni genera imágenes.
- El archivo no carga nada de internet ni envía nada: sin tipografías, librerías ni imágenes de fuera.
- Si la persona tiene su hoja de ruta de Platón y deja leerla, las metas salen de ahí y no se vuelven a preguntar. La hoja no se modifica.
- Lo que escribe la persona se dibuja como texto, nunca como HTML. No hay nada que instalar.
- Tu moodboard 2027 es el día ${L.DIA} del calendario de adviento 2026 de Cardan School, que publica una herramienta nueva cada día del 1 al 25 de diciembre de 2026: [${L.ADVIENTO_VISIBLE}](${L.ADVIENTO}).
- Licencia: MIT (${repo}). Las tipografías de la página (Inter, Source Serif 4 y Space Mono) tienen la suya, SIL Open Font License 1.1.

## Preguntas frecuentes

${faq().map(({ q, a }) => `### ${q}\n\n${a}`).join('\n\n')}

## In English

Tu moodboard 2027 is an open-source (MIT) tool by Cardan School that turns your 2027 goals, your word of the year and your own photos into a phone wallpaper, a desktop wallpaper, a printable A4 and a desk label. Your AI assistant (Claude, ChatGPT, Gemini or an agent on your computer) asks a few questions. In a chat that runs code, you attach your photos and it gives you the four images. If you prefer, it gives you a single HTML file that works offline, where you pick your photos and they never leave your browser. To use it, tell your assistant: "${L.FRASE}". For now the instructions and the page are in Spanish.

## Más herramientas de Cardan School

- [Builder Recap](${L.BUILDER_RECAP}): ${min(BUILDER_RECAP_QUE)}
- [Platón](${L.PLATON}): ${min(PLATON_QUE)} Si la persona tiene su hoja de ruta, el asistente puede leerla (con permiso) para sacar de ahí sus metas.
- [Calendario de adviento de Cardan School](${L.ADVIENTO}): cada día, una herramienta nueva en ${L.ADVIENTO_VISIBLE}. Tu moodboard 2027 es el día ${L.DIA}.

## Quién lo hace

- [Cardan School](${L.WEB_ES}): YOUR AI-NATIVE SCHOOL. Enseña a construir y lanzar tu propio producto con Claude Code y agentes de IA, de la idea a producción.
`;
}

export function buildPage() {
  const A = {}; new Function('window', rd('assets.js'))({ set ASSETS(v) { Object.assign(A, v); } });
  const app = ["(() => {\n'use strict';", rd('logica.js'), rd('pagina.js'), '})();'].join('\n');
  const preguntas = faq().map(({ q, a }) => `    <div class="pregunta"><h3>${esc(q)}</h3><p>${esc(a)}</p></div>`).join('\n');
  const F = formatos();
  return rd('shell.html')
    .replaceAll('<!--TITULO-->', esc(TITULO))
    .replaceAll('<!--DESCRIPCION-->', esc(DESCRIPCION))
    .replaceAll('<!--OG_IMAGEN-->', OG.url)
    .replace('<!--OG_ANCHO-->', OG.ancho).replace('<!--OG_ALTO-->', OG.alto).replace('<!--OG_ALT-->', esc(OG.alt))
    .replace('<!--JSONLD-->', () => `<script type="application/ld+json">${JSON.stringify(jsonLd()).replace(/</g, '\\u003c')}</script>`)
    .replace('<!--T_MOVIL-->', `${F.movil[0]} × ${F.movil[1]}`).replace('<!--T_ESCRITORIO-->', `${F.escritorio[0]} × ${F.escritorio[1]}`)
    .replace('<!--PREGUNTAS-->', () => preguntas)
    .replace('<!--MAS_LEJOS-->', () => { const m = masLejos();
      return `    <p>${esc(m.parrafo).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')}</p>\n    <p><a class="boton" href="${esc(L.conUtm(`${L.TEMARIO}#temario`, 'pagina'))}">${esc(m.boton)}</a></p>`; })
    // Los enlaces que se pulsan hacia la web llevan de dónde vienen; canonical, og y datos estructurados, no.
    .replace('<!--ADVIENTO-->', esc(L.conUtm(L.ADVIENTO, 'pagina'))).replace('<!--ADVIENTO_DESPUES-->', esc(L.ADVIENTO_DESPUES))
    .replaceAll('<!--WEB_ES-->', esc(L.conUtm(L.WEB_ES, 'pagina')))
    .replaceAll('<!--PAGINA-->', L.PAGINA)
    .replaceAll('<!--EJEMPLO-->', L.EJEMPLO)
    .replaceAll('<!--REPO-->', L.REPO)
    .replaceAll('<!--REPO_CORTO-->', L.REPO.replace('https://', ''))
    .replaceAll('<!--PLATON-->', L.PLATON)
    .replace('<!--FRASE-->', esc(L.FRASE))
    .replace('<!--FAVICON-->', dataSvg(rd('favicon.svg')))
    .replace('<!--GIMBAL-->', dataSvg(rd('gimbal-fondo.svg')))
    .replace('<!--LOCKUP-->', A.lockupInk)
    .replace('/*FONTS*/', () => rd('fonts.css'))
    .replace('/*CSS*/', () => rd('estilo.css'))
    .replace('<!--SCRIPTS-->', () => script(app));
}

// El programa que ejecuta un chat va dentro de AGENTS.md (una sola lectura para el chat); su fuente es src/moodboard.py.
export const programa = () => fs.readFileSync(path.join(here, 'moodboard.py'), 'utf8').replace(/\r\n/g, '\n');
export function agentesConPrograma(md = rdRaiz('AGENTS.md')) {
  const i = md.indexOf('<!--PROGRAMA-->'), j = md.indexOf('<!--/PROGRAMA-->');
  if (i < 0 || j < i) throw new Error('AGENTS.md ya no tiene el hueco <!--PROGRAMA-->');
  return `${md.slice(0, i)}<!--PROGRAMA-->\n\`\`\`python\n${programa().trimEnd()}\n\`\`\`\n${md.slice(j)}`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const docs = path.join(raiz, 'docs');
  fs.mkdirSync(docs, { recursive: true });
  const html = buildPage();
  fs.writeFileSync(path.join(docs, 'index.html'), html);
  console.log(`docs/index.html (${Math.round(html.length / 1024)} KB)`);
  fs.writeFileSync(path.join(docs, L.EJEMPLO), ejemplo());
  console.log(`docs/${L.EJEMPLO}`);
  fs.writeFileSync(path.join(docs, 'llms.txt'), llmsTxt());
  console.log('docs/llms.txt');
  fs.writeFileSync(path.join(raiz, 'AGENTS.md'), agentesConPrograma());
  console.log('AGENTS.md (programa)');
}
