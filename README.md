# Tu moodboard 2027 · Tus metas, a la vista todo el año

**Una herramienta abierta de [Cardan School](https://www.cardanschool.com/es) · YOUR AI-NATIVE SCHOOL.**

Haz con tu asistente de IA tu moodboard de 2027: tus metas, tu palabra del año y tus fotos, en **un solo archivo**
que se abre con doble clic. De ahí salen cuatro imágenes: **fondo para el móvil**, **fondo para el ordenador**, una
versión **para imprimir** (A4) y una **etiqueta para la mesa** con un código QR.

Pega esto en Claude, ChatGPT, Gemini o el agente que uses en tu ordenador:

```
Haz mi moodboard 2027 siguiendo github.com/CardanSchool/tu-moodboard
```

**In English.** Tu moodboard turns your 2027 goals, your word of the year and your own photos into phone and desktop
wallpapers, a printable A4 and a desk label with a QR code, in a single HTML file. For now it works in Spanish.

## Cómo funciona

Tu asistente lee este repo y sigue [`AGENTS.md`](AGENTS.md). Te pregunta, de una en una: tus metas, tu palabra del año,
tus colores y a dónde lleva el QR de la etiqueta. Después te da `moodboard.html`. Lo abres, eliges hasta tres fotos y
descargas o imprimes cada formato.

**Tus fotos no salen de tu navegador.** No se suben a ningún sitio ni se guardan en el archivo, y tu asistente no las
ve. Tampoco busca ni genera imágenes: el moodboard es con las tuyas.

Hay uno de ejemplo, con datos inventados, en [`ejemplo/moodboard.html`](ejemplo/moodboard.html). Descárgalo y ábrelo
con doble clic.

## Con Platón

Si usas [Platón](https://github.com/CardanSchool/platon), tu asistente puede leer tu hoja de ruta (si le dejas) y sacar
de ahí tus metas, sin volver a preguntártelas. Y la etiqueta para la mesa puede llevar en el QR la frase de tu revisión
del viernes: la escaneas y la tienes para copiar.

## Para desarrollar

No hay nada que instalar. `npm test` (Node 18 o superior, sin dependencias ni red) comprueba que el ejemplo cumple el
contrato del archivo (nada de internet, ninguna foto dentro, los cuatro tamaños, el pie) y que el generador de QR hace
códigos bien formados. Es el mismo generador que el de
[Tu porfolio](https://github.com/CardanSchool/tu-porfolio), copiado tal cual: un test lo vigila. Si se cambia, se
cambia en los dos y se repite allí la lectura con un decodificador independiente (`herramientas/leer-qr.cjs`).

## Licencia

[MIT](LICENSE). Hecho por [Cardan School](https://www.cardanschool.com/es).
