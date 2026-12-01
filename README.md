# Token Studio

Editor visual de **design tokens por proyecto**, inspirado en el panel de Variables de Webflow. Define un design system (colores, tipografía, espaciado, layout, estilos UI y componentes) y expórtalo en archivos listos para construir webs en **Astro o Next.js** con Claude Code.

*Visual design-token editor. Exports Tailwind v4 / plain CSS tokens, `components.css`, DESIGN.md, a CLAUDE.md snippet, fonts, Storybook and Figma variables. UI in English and Spanish.*

## Qué hace

- **Colecciones:** Primitivos (escalas OKLCH de 11 pasos), Color Schemes (modos Base, Brand y Dark con nombres de shadcn/ui y tabla de contraste WCAG), Tipografía (Google Fonts, escala fluida tipo Utopia), Espaciado (atom, 8pt, 4pt, modular, híbrido), Layout y Estilos UI.
- **19 componentes** con vista previa en los tres temas, solo con tokens.
- **Crear proyectos** desde plantilla, con el Asistente, desde imágenes de referencia o importando un JSON o un DESIGN.md.
- **Exportar:** `global.css` (Tailwind v4) o `tokens.css`, `components.css`, DESIGN.md, fragmento de CLAUDE.md, fuentes, Storybook, Figma y el JSON del proyecto.

Los proyectos se guardan en el `localStorage` del navegador.

## Desarrollo

```bash
npm install
npm run dev        # http://localhost:5173 (sin funciones de IA)
```

Para probar también las funciones de IA en local, usa la CLI de Vercel, que sirve la carpeta `api/`:

```bash
npm i -g vercel
cp .env.example .env.local   # y rellena ANTHROPIC_API_KEY
vercel dev
```

## Despliegue en Vercel

1. Importa el repositorio en Vercel. Detecta Vite solo: build `npm run build`, salida `dist`.
2. En **Settings → Environment Variables** añade:

| Variable | Obligatoria | Uso |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | Para la IA | Sin ella la app funciona igual, pero oculta las funciones de IA |
| `AI_PASSWORD` | Recomendada | Pide una contraseña antes de usar la IA, para que nadie gaste tu clave |
| `AI_MODEL` | No | Modelo de Claude (por defecto `claude-sonnet-5-5`) |
| `AI_DISABLED` | No | `1` desactiva la IA |

### Funciones de IA

Las sugerencias de combinaciones de fuentes, «Desde imagen» y la importación de DESIGN.md llaman a `api/claude.ts`, una Vercel Function que hace de proxy con la API de Anthropic. La clave nunca llega al navegador. La función limita a 10 peticiones por minuto e IP (por instancia, orientativo).

## Estructura

```
index.html              marcado de la app
src/main.js             entrada (importa CSS y app)
src/app.js              la app (procedente del artifact, sin cambios de lógica)
src/styles/editor.css   estilos del editor
src/adapters/           sustitutos del runtime de claude.ai (descargas, IA)
api/claude.ts           proxy de la API de Anthropic (Vercel Function)
docs/SPEC.md            especificación y plan por fases
docs/artifact-original.html  artifact original, como referencia
```

## Hoja de ruta

Ver [docs/SPEC.md](docs/SPEC.md), sección 9. Fase 1 (paridad con el artifact) hecha; la siguiente es separar `src/app.js` en módulos (`core/`, `export/`, `ui/`) con tests de snapshot de las exportaciones.
