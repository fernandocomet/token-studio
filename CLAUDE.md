# Token Studio

Lee `docs/SPEC.md` antes de tocar código. Resume qué hace la app, el modelo de datos, las exportaciones y el plan por fases.

- Stack: Vite + JS sin framework de UI. `api/claude.ts` es una Vercel Function (TypeScript).
- `src/app.js` es el artifact original casi intacto (un IIFE). Los cambios respecto al artifact están en `initStore()`, `projLink` y los textos `shareLocal`. Los adaptadores de `src/adapters/` sustituyen a `window.claude.use(...)`.
- **Los generadores de exportación son el producto:** no cambies su salida sin motivo. Antes de refactorizarlos, añade tests de snapshot (fase 2).
- Respeta las decisiones de la sección 10 de la spec.
- Comprobar: `npm run build` y `npm run typecheck`.
