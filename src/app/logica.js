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
