# Seguridad

Si encuentras un fallo de seguridad, **no abras un issue público**. Usa «Report a vulnerability» en la pestaña
Security de este repositorio: el informe nos llega solo a nosotros.

Esta herramienta son instrucciones (`AGENTS.md`) que sigue el asistente de cada persona, y un moodboard de ejemplo.
El código de `src/` solo monta la página de `docs/`, que no guarda ni envía nada. Lo que prometen, y que está escrito
como tests:

- El moodboard es un solo archivo que no carga nada de internet ni envía nada; el código QR lo genera el propio
  archivo.
- Las fotos se leen en el navegador de la persona y no se suben, no se guardan ni van dentro del archivo.
- Lo que escribe la persona se dibuja como texto, nunca como HTML.
- El asistente no pide las fotos, no busca ni genera imágenes y no modifica la hoja de ruta que lee.

Si ves que un asistente, siguiendo `AGENTS.md`, pide o sube fotos, cuéntanoslo igual: lo arreglamos en las
instrucciones.

Respondemos en cuanto podamos y te contamos qué vamos a hacer.
