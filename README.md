# Tu moodboard 2027 · Tus metas, a la vista todo el año

**Una herramienta abierta de [Cardan School](https://www.cardanschool.com/es?utm_source=tu-moodboard&utm_medium=readme&utm_campaign=adviento-2026) · YOUR AI-NATIVE SCHOOL.**

Haz con tu asistente de IA tu moodboard de 2027: tus metas, tu palabra del año y tus fotos, en **un solo archivo**
que se abre con doble clic. De ahí salen cuatro imágenes: **fondo para el móvil**, **fondo para el ordenador**, una
versión **para imprimir** (A4) y una **etiqueta para la mesa** con un código QR.

Pega esto en Claude, ChatGPT, Gemini o el agente que uses en tu ordenador:

```
Haz mi moodboard 2027 siguiendo github.com/CardanSchool/tu-moodboard
```

Pruébalo antes con el de ejemplo: [cardanschool.github.io/tu-moodboard](https://cardanschool.github.io/tu-moodboard/).

**In English.** Tu moodboard turns your 2027 goals, your word of the year and your own photos into phone and desktop
wallpapers, a printable A4 and a desk label with a QR code, in a single HTML file. For now it works in Spanish.

## Cómo funciona

Tu asistente lee este repo y sigue [`AGENTS.md`](AGENTS.md). Te pregunta, de una en una: tus metas, tu palabra del año,
tus colores y a dónde lleva el QR de la etiqueta. Después te da `moodboard.html`. Lo abres, eliges hasta tres fotos y
descargas o imprimes cada formato.

**Tus fotos no salen de tu navegador.** No se suben a ningún sitio ni se guardan en el archivo, y tu asistente no las
ve. Tampoco busca ni genera imágenes: el moodboard es con las tuyas.

Hay uno de ejemplo, con datos inventados, en [`ejemplo/moodboard.html`](ejemplo/moodboard.html). Descárgalo y ábrelo
con doble clic, o pruébalo en [la página](https://cardanschool.github.io/tu-moodboard/).

## Con Platón

Si usas [Platón](https://github.com/CardanSchool/platon), tu asistente puede leer tu hoja de ruta (si le dejas) y sacar
de ahí tus metas, sin volver a preguntártelas. Y la etiqueta para la mesa puede llevar en el QR la frase de tu revisión
del viernes: la escaneas y la tienes para copiar.

## Para ir más lejos

Este moodboard lo hace tu asistente. Que un agente trabaje en tu ordenador (que lea y escriba en tus carpetas, que te
conozca y que solo toque lo que le dejas) se ve en **Agentes en Local**, uno de los cuatro cursos del **AI Product
Engineer Path** de Cardan School: trabaja con agentes, define productos agénticos y llévalos a producción. 4 cursos,
2 libros y unas 100 horas.

[📄 Descárgate el temario del AI Product Engineer Path](https://www.cardanschool.com/es/full-path-landing?utm_source=tu-moodboard&utm_medium=readme&utm_campaign=adviento-2026#temario)

## Preguntas frecuentes

**¿Qué es Tu moodboard 2027?**
Una herramienta abierta de Cardan School para tener tus metas de 2027 a la vista. Con tu asistente de IA haces un
solo archivo, `moodboard.html`, con tus metas, tu palabra del año y tus fotos, y de él descargas cuatro imágenes:
fondo para el móvil, fondo para el ordenador, una versión para imprimir y una etiqueta para la mesa con un código
QR.

**¿Con qué asistentes funciona?**
Con el que ya uses: Claude, ChatGPT, Gemini o un agente que trabaje en tu ordenador. Le pegas la frase «Haz mi
moodboard 2027 siguiendo github.com/CardanSchool/tu-moodboard». Si puede escribir archivos, lo guarda en una
carpeta `mi-moodboard`; si es un chat, te da el archivo o, si no puede, el archivo entero para copiar y cómo
guardarlo.

**¿Qué me pregunta?**
Pocas cosas, de una en una: tus metas (entre una y cinco, cortas), tu palabra del año (si no la tienes, te propone
tres a partir de tus metas), cuatro colores y a dónde lleva el código QR de la etiqueta.

**¿Qué formatos salen?**
Cuatro, cada uno a su tamaño: fondo para el móvil (1080 × 1920), fondo para el ordenador (1920 × 1080), A4 para
imprimir y etiqueta para la mesa, que se imprime a 10 × 15 cm. Los descargas como imagen desde el propio archivo;
el A4 y la etiqueta también se imprimen desde ahí.

**¿Qué pasa con mis fotos?**
Las eliges tú en la página, hasta tres, desde tu ordenador o tu móvil. No salen de tu navegador: no se suben a
ningún sitio ni se guardan en el archivo, y tu asistente no las ve ni te las pide. Tampoco busca ni genera
imágenes. Las casillas que se quedan sin foto van en tus colores.

**¿Para qué sirve el código QR de la etiqueta?**
Lleva a donde tú digas: una dirección que empiece por https:// (tu porfolio, una lista, tu web) o un texto de 213
caracteres como mucho. Si usas Platón, puede llevar la frase de tu revisión del viernes: la escaneas y la tienes
para copiar. Ten en cuenta que algunos lectores de QR enseñan el texto pero no dejan copiarlo con un toque.
Escanéalo con el móvil antes de imprimir la etiqueta. El código lo genera el propio archivo, sin internet.

**¿Necesito Platón?**
No. Pero si tienes tu hoja de ruta y le dejas leerla, tus metas salen de ahí (la prioridad y las tres metas del
trimestre) y tu asistente no te las vuelve a preguntar. La hoja no se modifica.

**¿Dónde aprendo a trabajar con un agente de IA en mi ordenador?**
En Agentes en Local, uno de los cuatro cursos del AI Product Engineer Path de Cardan School: qué herramientas tiene
un agente para actuar (leer, escribir y buscar en tus archivos y carpetas), por qué cambia todo el contexto que le
das, cómo hacer que te conozca con su archivo de instrucciones y cómo decidir con permisos a qué accede. También está
en el libro Agentes de IA en 100 preguntas, que forma parte del Path. El temario está en
[www.cardanschool.com/es/full-path-landing](https://www.cardanschool.com/es/full-path-landing?utm_source=tu-moodboard&utm_medium=readme&utm_campaign=adviento-2026#temario).

**¿Cuánto cuesta?**
Nada. Es de código abierto, con licencia MIT, y no hay nada que instalar: funciona con el asistente que ya
tienes.

## Para desarrollar

El producto es `AGENTS.md` y el moodboard de ejemplo: no hay nada que instalar ni que se ejecute en el equipo de
quien lo usa, más allá de abrir su archivo en el navegador.

```
npm run build   # regenera docs/ (la página, el ejemplo y llms.txt) desde src/, el README y ejemplo/
npm test        # sin dependencias ni red; Node 18 o superior
```

- `AGENTS.md`: lo que hace el asistente.
- `ejemplo/moodboard.html`: el moodboard de referencia. Los tests comprueban que cumple el contrato del archivo (nada
  de internet, ninguna foto dentro, los cuatro tamaños, el pie) y que el generador de QR hace códigos bien formados.
  El generador es propio y no tiene dependencias; un test vigila su huella para que no cambie sin querer.
- `src/`: la página de `docs/` (un solo HTML, sin nada externo, con el ejemplo al lado para probarlo). Las preguntas
  frecuentes de la página y de `docs/llms.txt` salen de este README. `node src/og-image.mjs` dibuja las imágenes de
  los enlaces a partir del ejemplo.
- `test/`: los tests, incluido que los textos siguen la marca y que la página no carga nada de fuera.

## Proponer una mejora

Si al usarlo echas algo en falta, propón el cambio con un *pull request*. Si no lo has hecho nunca, pega en tu
asistente «Quiero proponer una mejora a Tu moodboard» y te acompaña paso a paso. Qué se acepta, en
[`CONTRIBUTING.md`](CONTRIBUTING.md).

## Licencia

Código con licencia [MIT](LICENSE). Hecho por
[Cardan School](https://www.cardanschool.com/es?utm_source=tu-moodboard&utm_medium=readme&utm_campaign=adviento-2026).
Las tipografías de la página (Inter, Source Serif 4 y Space Mono) tienen la suya, SIL Open Font License 1.1
([`licenses/`](licenses/)). Los logos de Cardan School no entran en la licencia.

## Más herramientas de Cardan School

- [Builder Recap](https://github.com/CardanSchool/builder-recap): tu año construyendo con IA, en tarjetas para
  compartir.
- [El calendario de adviento de Cardan School](https://www.cardanschool.com/adviento?utm_source=tu-moodboard&utm_medium=readme&utm_campaign=adviento-2026):
  Tu moodboard 2027 es el día 4. Cada día, una herramienta nueva en
  [www.cardanschool.com/adviento](https://www.cardanschool.com/adviento?utm_source=tu-moodboard&utm_medium=readme&utm_campaign=adviento-2026).
