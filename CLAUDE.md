# Token Studio

Lee `docs/SPEC.md` antes de tocar código. Resume qué hace la app, el modelo de datos, las exportaciones y el plan por fases.

- Stack: Vite + JS sin framework de UI. Web estática, sin backend ni claves de API.
- `src/app.js` es el artifact original casi intacto (un IIFE). Cambios respecto al artifact: `initStore()` (localStorage y descargas del navegador; `sampleFn` queda en null, así que las funciones de IA se ocultan), `projLink`, los textos `shareLocal` y el panel de ejemplos (`EXAMPLES`, acciones `p-examples`/`p-example`, JSON en `public/examples/`).
- Decisión: **sin IA en la web pública** por seguridad y coste. No añadas llamadas a APIs con clave.
- **Los generadores de exportación son el producto:** no cambies su salida sin motivo. Antes de refactorizarlos, añade tests de snapshot (fase 2).
- Respeta las decisiones de la sección 10 de la spec.
- Comprobar: `npm run build`.
