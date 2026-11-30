# Proponer una mejora

Tu moodboard es de código abierto y se puede mejorar con un *pull request*. Si no lo has hecho nunca, pega en tu
asistente «Quiero proponer una mejora a Tu moodboard»: `AGENTS.md` le dice cómo prepararlo contigo, paso a paso, sin
enviar nada sin tu OK.

## Qué se acepta

- **Arreglos:** algo que no funciona o que sale mal (un formato que se descuadra, un navegador donde falla, un QR que
  no se lee). Cuenta cómo pasó.
- **Textos más claros:** en `AGENTS.md`, en el README o en la página.
- **Casos que faltan:** una situación que las instrucciones no prevén y en la que el asistente se pierde.

## Qué no

- Cambios que rompan el formato del archivo (`MOODBOARD`, los cuatro tamaños, el pie) o que hagan que el moodboard
  cargue algo de internet.
- Dependencias: ni en el moodboard ni en los tests.
- Datos de nadie: ni fotos, ni metas, ni nombres reales en el ejemplo.

## Cómo

1. Una copia del repo en tu cuenta (*fork*) y una rama con un nombre que diga el cambio.
2. El cambio. Si tocas `src/` o el ejemplo, `npm run build`; antes de enviarlo, `npm test` (sin dependencias, Node
   18 o superior).
3. El *pull request*, con qué cambia y por qué.

Los revisa Cardan School. Un fallo de seguridad no va en un *pull request* ni en un issue: mira `SECURITY.md`.
