// Lo que comparten la página y su montaje (Node): las direcciones, la frase y la línea del calendario de adviento.
// No es un módulo: `src/build.mjs` lo junta con `pagina.js` y también lo carga para los tests.
const NOMBRE = 'Tu moodboard';
const REPO = 'https://github.com/CardanSchool/tu-moodboard';
const PAGINA = 'https://cardanschool.github.io/tu-moodboard/';
const EJEMPLO = 'ejemplo.html'; // el moodboard de ejemplo, al lado de la página: se prueba dentro de ella y se abre aparte
const WEB = 'https://www.cardanschool.com';
const FRASE = 'Haz mi moodboard 2027 siguiendo github.com/CardanSchool/tu-moodboard';

// Lo que se enlaza además de la escuela y del repo: el calendario de adviento del que esta herramienta es un día, y
// las otras dos herramientas abiertas (Builder Recap, y Platón, cuya hoja de ruta puede leer el asistente).
const ADVIENTO = `${WEB}/adviento`;
// La web, en español: la dirección a secas acaba en la versión en inglés.
const WEB_ES = `${WEB}/es`;
// El temario del AI Product Engineer Path: a donde lleva la herramienta (el curso que la sigue es Agentes en Local).
const TEMARIO = `${WEB_ES}/full-path-landing`;
// Los enlaces que se pulsan hacia la web de la escuela dicen de dónde vienen. `medio`: readme, pagina, asistente
// (lo que escribe el asistente en su mensaje) o moodboard (el pie del moodboard.html de cada persona). Los
// identificadores (canonical, og:url, datos estructurados) y llms.txt van sin nada.
const UTM_ORIGEN = 'tu-moodboard', UTM_CAMPANA = 'adviento-2026', UTM_MEDIOS = ['readme', 'pagina', 'asistente', 'moodboard'];
function conUtm(url, medio) {
  if (!UTM_MEDIOS.includes(medio)) throw new Error(`Medio desconocido: ${medio}`);
  const [base, ancla] = String(url).split('#');
  return `${base}${base.includes('?') ? '&' : '?'}utm_source=${UTM_ORIGEN}&utm_medium=${medio}&utm_campaign=${UTM_CAMPANA}${ancla ? `#${ancla}` : ''}`;
}
const ADVIENTO_VISIBLE = 'www.cardanschool.com/adviento';
const BUILDER_RECAP = 'https://github.com/CardanSchool/builder-recap';
const PLATON = 'https://github.com/CardanSchool/platon';
const DIA = 4;
const ADVIENTO_DURANTE = `Día ${DIA} del calendario de adviento de Cardan School: cada día, una herramienta nueva en`;
const ADVIENTO_DESPUES = 'Forma parte del calendario de adviento 2026 de Cardan School';

// Mientras dura el calendario (hasta el 25/12/2026), «Día 4 del calendario…»; desde el 26, el texto que no caduca.
function lineaAdviento(hoy) {
  const durante = hoy.a * 10000 + hoy.m * 100 + hoy.d <= 20261225;
  return durante ? { durante, texto: `${ADVIENTO_DURANTE} `, enlace: ADVIENTO_VISIBLE } : { durante, texto: '', enlace: ADVIENTO_DESPUES };
}
const hoyLocal = () => { const d = new Date(); return { a: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate() }; };
