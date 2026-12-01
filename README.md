# Token Studio

Editor visual de **design tokens por proyecto**, inspirado en el panel de Variables de Webflow. Define un design system (colores, tipografía, espaciado, layout, estilos UI y componentes) y expórtalo en archivos listos para construir webs en **Astro o Next.js** con Claude Code.

**Pruébalo:** https://token-studio-delta.vercel.app

![Token Studio: vista previa del ejemplo Editorial en los temas Base, Brand y Dark](docs/screenshot.png)

*Visual design-token editor. Exports Tailwind v4 / plain CSS tokens, `components.css`, DESIGN.md, a CLAUDE.md snippet, fonts, Storybook and Figma variables. UI in English and Spanish.*

## Qué hace

- **Colecciones:** Primitivos (escalas OKLCH de 11 pasos), Color Schemes (modos Base, Brand y Dark con nombres de shadcn/ui y tabla de contraste WCAG), Tipografía (Google Fonts, escala fluida tipo Utopia), Espaciado (atom, 8pt, 4pt, modular, híbrido), Layout y Estilos UI.
- **19 componentes** con vista previa en los tres temas, solo con tokens.
- **Crear proyectos** desde plantilla, con el Asistente, desde uno de los **ejemplos** (Editorial, SaaS, Tienda) o importando un JSON o un DESIGN.md.
- **Exportar:** `global.css` (Tailwind v4) o `tokens.css`, `components.css`, DESIGN.md, fragmento de CLAUDE.md, fuentes, Storybook, Figma y el JSON del proyecto.

Los proyectos se guardan en el `localStorage` del navegador.

## Desarrollo

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # genera dist/
```

## Despliegue

Es una web estática. En Vercel basta con importar el repositorio: detecta Vite solo (build `npm run build`, salida `dist`). No necesita variables de entorno ni servidor.

## Proyectos de ejemplo

Están en [public/examples/](public/examples/) y se cargan desde el botón **Ejemplos** del panel lateral. También puedes descargarlos e importarlos con **Importar**. Para añadir uno, guarda su JSON (Exportar → Proyecto .json) en esa carpeta y añade su id a `EXAMPLES` en `src/app.js`, con sus textos `ex_<id>` y `ex_<id>D` en los dos idiomas.

## Estructura

```
index.html              marcado de la app
src/main.js             entrada (importa CSS y app)
src/app.js              la app (procedente del artifact, adaptada para funcionar fuera de claude.ai)
src/styles/editor.css   estilos del editor
src/adapters/           sustitutos del runtime de claude.ai (descargas)
public/examples/        proyectos de ejemplo
docs/SPEC.md            especificación y plan por fases
docs/artifact-original.html  artifact original, como referencia
```

## Hoja de ruta

Ver [docs/SPEC.md](docs/SPEC.md), sección 9. Fase 1 hecha, sin las funciones de IA del artifact (sugerencias de fuentes con Claude, «Desde imagen»): la web no usa ninguna API ni clave. La siguiente fase es separar `src/app.js` en módulos (`core/`, `export/`, `ui/`) con tests de snapshot de las exportaciones.
