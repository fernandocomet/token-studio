# Token Studio · Especificación para pasar el artifact a proyecto

Documento de traspaso para convertir el artifact **Token Studio** (claude.ai) en un proyecto propio en GitHub, desplegado en Vercel y desarrollado en VS Code con Claude Code.

El código de partida es `token-studio-artifact.html`: un único archivo con todo el HTML, el CSS y el JavaScript (unas 3.900 líneas). Este documento explica qué hace, cómo está organizado, qué depende de claude.ai y cómo migrarlo.

> **Para Claude Code:** lee este documento entero antes de tocar código. El objetivo de la primera fase es que la app funcione igual que el artifact, no rediseñarla. Conserva los generadores de exportación tal cual: su salida es el producto.

---

## 1. Qué es

Un editor visual de **design tokens por proyecto**, inspirado en el panel de Variables de Webflow. Permite definir un design system (colores, tipografía, espaciado, layout, estilos UI y componentes) y exportarlo en archivos listos para construir webs en **Astro o Next.js** con Claude Code.

Flujo de uso:
1. Crear un proyecto: manual (plantilla), con el **Asistente**, **desde imagen** o **importando** un JSON o un DESIGN.md.
2. Ajustar los tokens en el editor, con vista previa en vivo en tres temas.
3. Exportar: CSS de tokens (Tailwind v4 o CSS puro), `components.css`, DESIGN.md, fragmento de CLAUDE.md, fuentes, Storybook, Figma y JSON del proyecto.

Usuario principal: un diseñador/desarrollador web (Webflow Engineer) que trabaja con varios clientes y quiere un sistema reutilizable por proyecto.

---

## 2. Interfaz

- **Barra superior:** nombre «Token Studio», estado de guardado, botón Exportar, selector de idioma **EN/ES** y botón de tema claro/oscuro del editor.
- **Barra lateral izquierda:**
  - Bloque de proyecto: selector de proyecto, nombre editable y acciones **Nuevo, Duplicar, Importar, Asistente, Desde imagen, Compartir, Eliminar** (con confirmación dentro de la página).
  - Navegación: **Primitivos, Color Schemes, Tipografía, Espaciado, Layout, Estilos UI, Componentes**, separador, **Vista previa, Exportar**. Cada colección muestra su número de tokens.
- **Zona principal:** cabecera con título, descripción de la sección y buscador de variables; debajo, el contenido de la sección.
- **Estilo visual del editor:** paleta cálida tipo Claude (fondo `#F0EEE6`, paneles `#FAF9F5`, acento `#D97757`), fuentes Hanken Grotesk (UI), Source Serif 4 (títulos) y JetBrains Mono (código). Todos los colores son tokens `--e-*` con versión clara y oscura.
- **Responsive:** en móvil el sidebar pasa arriba y la navegación se vuelve horizontal.

---

## 3. Modelo de datos

Un proyecto es un objeto JSON (`S` en el código):

```jsonc
{
  "app": "token-studio", "version": 1, "name": "Atom",
  "settings": { "framework": "astro" | "next", "stack": "tailwind" | "css", "sbAstro": "react" | "astro" },
  "fluid": { "minVw": 360, "maxVw": 1440 },
  "collections": [ /* ver abajo */ ],
  "components": { "enabled": { "button": true, ... }, "cfg": { "button": { "radius": "radius-m", ... } } }
}
```

### Colecciones

Cada colección tiene `id`, `label`, `desc`, `modes` (solo Color Schemes) y `groups`. Cada grupo tiene un `kind`:

| kind | Qué genera | Config |
| --- | --- | --- |
| `tokens` | Tokens editables uno a uno | `tokens: [{ name, type, value \| values{base,brand,dark}, desc, intent? }]` |
| `colorscale` | Escalas de 11 pasos (50…950) desde un color | `scales: [{ id, label, hex }]` → `color-{id}` y `color-{id}-{50..950}` |
| `alphascale` | Blanco y negro transparentes | `steps: [5,10,…]` → `color-white-a{n}`, `color-black-a{n}` |
| `typescale` | Tamaños fluidos y estilos de texto | `minBase, maxBase, minRatio, maxRatio, rows: [{ name, step, family, weight, leading, tracking }]` → `text-{name}` y clase `.type-{name}` |
| `spacescale` | Escala de espacio y pares fluidos | `system, naming, ratio, minBase, maxBase, rows: [{ name, mult }], pairs: [[a,b]]` → `spacing-{name}`, `spacing-{a}-{b}` |

- **Tipos de token:** `color`, `size`, `number`, `font`, `shadow`, `duration`, `easing`.
- **Alias:** un valor `{nombre-token}` referencia otro token. En CSS se convierte en `var(--nombre-token)`.
- `build()` recorre las colecciones y genera `M` (mapa nombre → token resuelto) y `ORDER` (lista ordenada). Todo el render y las exportaciones leen de ahí.

### Colecciones por defecto (plantilla «Atom»)

1. **Primitivos:** escalas `neutral` (#787878), `brand-1` (#a15a70) y `brand-2` (#0f3abf); `color-white`, `color-black`, `color-transparent`; estados `color-success|warning|error|info` con su versión `-subtle`; opacidades 5–80.
2. **Color Schemes:** modos **Base, Brand y Dark**. Nombres compatibles con shadcn/ui: `background`, `foreground`, `muted`, `muted-foreground`, `card`, `card-foreground`, `border`, `divider`, `input`, `ring`, `brand`, `accent`, `accent-foreground`, `tag`, `tag-foreground`, `primary`, `primary-foreground`, `primary-hover`, `secondary`, `secondary-foreground`, `secondary-border`, `secondary-hover`, `destructive`, `destructive-foreground`, `success`, `warning`. Siempre son alias a primitivos.
3. **Tipografía:** familias (`font-sans`, `font-display`, `font-mono`), pesos, interlineado, tracking y la escala (`xs, sm, base, lg, xl, h6…h1, display-2, display-1`).
4. **Espaciado:** escala, pares, semánticos de sección (`spacing-section-s|m|l`) y de elemento (`spacing-stack-s|m|l`, `spacing-card`, `spacing-button-x|y`, `spacing-buttons`).
5. **Layout:** contenedores (`container-main` 90rem… `container-prose` 65ch), `spacing-gutter`, `grid-columns`, `spacing-grid`, breakpoints.
6. **Estilos UI:** radios (`radius-xs…xl`, `radius-pill`), bordes, sombras (`shadow-s…xl`), iconos, motion (`duration-*`, `ease-*`) y z-index.

---

## 4. Lógica clave

### Color
- Las escalas se generan en **OKLCH** (`genScale`): 11 luminosidades fijas, con el croma reducido en los extremos y recorte al gamut sRGB.
- `parseColor` usa un `<canvas>` para leer cualquier color CSS. **En Node hay que sustituirlo** por un parser propio (hex, rgb/rgba, transparent) si los generadores se usan fuera del navegador.
- **Contraste WCAG 2.x** para 9 pares semánticos en los tres modos. Los colores con transparencia se mezclan con el fondo antes de calcular.

### Tamaños fluidos (método Utopia)
```
slope = (maxPx - minPx) / (maxVw - minVw)
intercept = minPx - slope * minVw
clamp(min/16 rem, intercept/16 rem + slope*100 vw, max/16 rem)
```
- **Tipografía:** `base × ratio^step`, con un ratio para móvil y otro para desktop.
- **Espaciado:** `base × mult`, con una base móvil y otra desktop. Los pares van del valor móvil de un paso al desktop de otro.
- **Bug conocido:** con un ratio de desktop alto (1.5) y 13 estilos, la escala se dispara (H1 205px, display-1 461px) y los pasos negativos encogen en desktop. Conviene limitar el ratio o avisar en la UI.

### Sistemas de espaciado
- **Escala:** `atom` (fluida, base 16→20), `8pt`, `4pt`, `modular` (por ratio, de unos 4px a ~150px) e `hybrid` (lineal y luego exponencial, como Carbon o Polaris).
- **Nomenclatura:** `tshirt` (s = paso más cercano a 16px móvil), `numeric` (base 100: 100 = 8px), `multiplier` (`2x`) y `pixel` (`16`). Cambiar la nomenclatura renombra los tokens y sus referencias en dos fases para evitar colisiones.
- Al cambiar de sistema, los semánticos se **reasignan al paso más cercano** usando su `intent` (tamaño deseado guardado la primera vez). Si el intent es fluido, se crea el par necesario. Elegir un alias a mano borra el intent.
- Si la escala está modificada («Personalizada»), cambiar de sistema pide confirmación.

### Google Fonts
- Catálogo embebido de unas 190 familias populares (`nombre|categoría|pesos`). Los pesos pueden ser rango variable (`100-900`) o lista.
- Carga: `<link>` a `fonts.googleapis.com/css2` con el eje de pesos. Si falla, reintenta sin eje. Si sigue fallando, la fuente se marca como no encontrada.
- Las vistas previas del selector cargan un subconjunto (`&text=`) con IntersectionObserver.
- Familias fuera del catálogo: se aceptan escribiendo el nombre exacto.
- 14 combinaciones predefinidas (display + body) y sugerencias de Claude según una descripción de marca.
- Tabla de pesos disponibles por familia.

---

## 5. Funciones

1. **Editor de tokens** con tabla por grupo: nombre (renombrar actualiza las referencias), tipo, valor (popover con selector de color, valor libre y lista de variables), descripción y borrar.
2. **Primitivos:** tarjetas de escala con selector de color y la escala generada.
3. **Color Schemes:** columnas Base, Brand y Dark, más la tabla de contraste.
4. **Tipografía:** tarjetas de familia con selector de Google Fonts, combinaciones, sugerencias de Claude, pesos disponibles, escala con configuración fluida y **vista previa de la escala** con control de ancho (360–1440) y texto propio.
5. **Espaciado:** desplegables de sistema y nomenclatura, interruptor fluido, unidad base, ratio (modular), explicación de cada opción, escala, pares y semánticos marcados como «Primitivos» y «Semánticos».
6. **Layout y Estilos UI:** tablas de tokens.
7. **Componentes:** 19 componentes en 6 grupos.
   - Básicos por defecto: botón, enlace, campos, tarjeta, badge, navbar y footer.
   - Opcionales: checkbox/radio/switch, alerta, acordeón, pestañas, tabla, avatar, breadcrumb, paginación, modal, tooltip, testimonio y precios.

   Cada uno tiene opciones (variantes, tamaños, radio, sombra…) y vista previa en los tres temas. Su CSS (BEM: `.btn`, `.btn--primary`, `.card`, `.site-nav`, `.data-table`…) usa solo tokens.
8. **Vista previa:** una sección real en los tres temas, el muestrario tipográfico, radios y sombras.
9. **Asistente:** 8 pasos que recorren las secciones (Primitivos → Componentes → Resumen). Cada paso tiene «Qué es», preguntas clave con opciones visuales y vista previa en vivo con pestañas de tema. Crea un proyecto nuevo; Cancelar vuelve al anterior.
10. **Desde imagen:** subir, arrastrar o pegar hasta 4 imágenes. Los colores se miden en los píxeles (canvas y cuantización) y Claude, viendo las imágenes, propone marca, neutro, fuentes, ratio, sistema de espaciado, radios y sombras. Antes de crear el proyecto se muestra una pantalla de revisión. Incluye un consejo para quien solo tiene una URL: hacer una captura.
11. **Importar:** JSON del proyecto, o **DESIGN.md**. Para el DESIGN.md, Claude lo interpreta y lo convierte con la misma pantalla de revisión. Sin Claude, se parsea el YAML del principio y el texto.
12. **Proyectos:** varios por usuario, con guardado automático, duplicar y eliminar.
13. **Compartir con cliente:** enlace de edición (`#<id>`) o de solo lectura (`#<id>-view`). El cliente solo ve su proyecto. Botón «Ver como cliente».
14. **Idioma EN/ES** en toda la interfaz, en la plantilla y en las exportaciones. El contenido por defecto está en español y se traduce al mostrarlo (`CONTENT` + `L()`).

---

## 6. Exportaciones

Pestañas en Exportar. Ajustes: framework (Astro/Next), estilos (Tailwind v4/CSS) y, en Astro, componentes para Storybook (islas React o `.astro` experimental).

| Archivo | Ruta en el proyecto destino |
| --- | --- |
| `global.css` / `globals.css` (Tailwind v4) | `src/styles/global.css` (Astro) · `app/globals.css` (Next) |
| `tokens.css` (CSS puro) | `src/styles/tokens.css` · `app/tokens.css` |
| `components.css` | `src/styles/components.css` · `app/components.css` |
| DESIGN.md | raíz del proyecto |
| Fragmento de CLAUDE.md | añadir a `CLAUDE.md` |
| Fuentes | `<link>` en `src/layouts/Layout.astro` · `next/font/google` en `app/layout.tsx` |
| Proyecto `.json` | para reimportar en Token Studio |
| Storybook (subpestañas) | `STORYBOOK.md`, `.storybook/main.ts`, `preview.ts`, `preview-head.html`, `Colors.mdx`, `Typography.mdx`, `Spacing.mdx`, `UI.mdx`, `Components.mdx`, `Button.tsx`/`.astro` + story, y «Todo junto» |
| Figma (subpestañas) | Guía + `Primitives`, `Base`, `Brand`, `Dark`, `Typography`, `Mobile`, `Desktop` y `UI` `.tokens.json` |

Detalles importantes:
- **Tailwind v4:** `@theme static` con `--color-*: initial` (quita la paleta por defecto), `@theme inline` para los colores semánticos, `@custom-variant dark` ligada a `.theme-dark`, `@utility type-*`, `site-container` y `site-grid`. Los temas son clases `.theme-base`, `.theme-brand` y `.theme-dark` (más `[data-theme]`).
- **Next.js:** los tokens de fuente se exportan como `var(--font-<slug>), 'Familia', fallback` para usar las variables de `next/font`.
- **components.css:** en Tailwind va envuelto en `@layer components`.
- **DESIGN.md:** formato de la especificación de Google:
  - Un bloque YAML **conservador** al principio, con la misma forma que el ejemplo oficial: colores `primary`, `on-primary`, `secondary`, `neutral`, `background`, `on-background`, `surface`, `on-surface`, `muted`, `border`, `error`, `success`, `warning`; tipografía `h1…h6`, `body-lg|md|sm`, `label`; `rounded` y `spacing` con claves `sm/md/lg…`; componentes `button-primary`, `card`, `input` y `badge`.
  - Secciones con los nombres canónicos **en inglés y en orden:** Overview, Colors, Typography, Layout, Elevation & Depth, Shapes, Components, Do's and Don'ts, más una sección propia: Implementation.
  - **Webflow Source (alpha)** solo importa 4 colores (`primary`, `secondary`, `neutral`, `background`) aunque el archivo sea válido. Hay un ticket abierto con ellos.
- **Figma:** importación nativa de variables. Un archivo por modo, colores como objeto `{colorSpace:"srgb", components, alpha, hex}`, referencias en el mismo archivo con `{a.b.c}` y entre colecciones con `$extensions["com.figma.aliasData"] = { targetVariableSetName, targetVariableName }`. Los tamaños fluidos van en una colección con modos Mobile y Desktop. Interlineado y tracking en %. No se exportan sombras, easings ni estilos de texto. **Sin probar en Figma.**
- **Storybook 10:** `@storybook/nextjs-vite`, `@storybook/react-vite` (Astro con islas React) o `storybook-astro` (comunidad, experimental). Usa `@storybook/addon-themes` (`withThemeByClassName`), `addon-a11y` y bloques de `@storybook/addon-docs/blocks`. **Sin probar en un proyecto real.**

---

## 7. Dependencias de claude.ai que hay que sustituir

El artifact usa el runtime de claude.ai mediante `window.claude.use(nombre)`:

| Capacidad | Uso en el código | Sustitución propuesta |
| --- | --- | --- |
| `db` | `db.collection("projects").onSnapshot(...)`, `db.doc("projects/<id>").set({ name, updatedAt, json })` y `.delete()` | **Fase 1:** localStorage (ya existe el fallback `useLocal()` con la clave `token-studio-projects`). **Más adelante:** Supabase o Vercel KV/Postgres si hace falta sincronizar entre dispositivos |
| `downloads` | `dl.save({ filename, data })` | Descarga normal con `Blob` + `URL.createObjectURL` + `<a download>` |
| `user` | `isOwner()`: decide si se muestran todos los proyectos o solo el del enlace | Sin login en la fase 1: todo el mundo es propietario de sus proyectos locales |
| `sample` | `sample.json(prompt, { images })` y `sample.limits()`: combinaciones de fuentes, «Desde imagen» e importar DESIGN.md | Función serverless en Vercel `/api/claude` que llama a la API de Anthropic con la clave en una variable de entorno |

### Proxy de Claude en Vercel (esquema)

```ts
// api/claude.ts (Vercel Function)
import Anthropic from "@anthropic-ai/sdk";
const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req: Request) {
  const { prompt, images = [] } = await req.json(); // images: [{ mediaType, data(base64) }]
  const content = [
    ...images.map((i) => ({ type: "image", source: { type: "base64", media_type: i.mediaType, data: i.data } })),
    { type: "text", text: prompt },
  ];
  const msg = await client.messages.create({ model: "claude-sonnet-5-5", max_tokens: 1500, messages: [{ role: "user", content }] });
  const text = msg.content.filter((b) => b.type === "text").map((b) => b.text).join("");
  return Response.json({ text });
}
```

En el cliente, sustituir `sampleFn.json(prompt, opts)` por un `fetch("/api/claude")` que extraiga el JSON de la respuesta (los prompts ya piden «JSON only»).

**Cuidado con el coste:** una ruta abierta a la API la puede usar cualquiera. Opciones: proteger las funciones de IA con una contraseña simple (variable de entorno), limitar por IP o desactivarlas en el despliegue público.

### Compartir con clientes
Fuera de claude.ai no hay base de datos compartida. Opciones, de menos a más trabajo:
1. Exportar o importar el JSON del proyecto (ya existe).
2. Enlace de solo lectura con el proyecto comprimido en la URL (por ejemplo, `lz-string` en `?p=`).
3. Backend con proyectos compartidos (Supabase) y enlaces de edición o lectura, como en el artifact.

---

## 8. Estructura propuesta

Stack: **Vite + TypeScript, sin framework de UI** (el artifact ya está en JS sin librerías; reescribirlo en React no aporta en la fase 1). Despliegue en Vercel con la carpeta `api/` para las funciones.

```
token-studio/
├── index.html
├── package.json
├── vite.config.ts
├── api/
│   └── claude.ts               # proxy de la API de Anthropic
├── src/
│   ├── main.ts                 # arranque (sección "boot")
│   ├── styles/editor.css       # CSS del editor (el <style> del artifact)
│   ├── core/                   # lógica pura, sin DOM → testeable y reutilizable
│   │   ├── color.ts            # OKLCH, genScale, contraste, parseColor sin canvas
│   │   ├── model.ts            # template(), build(), resolve(), normalize()
│   │   ├── fluid.ts            # clamp() Utopia, escalas
│   │   ├── spacing.ts          # sistemas, nomenclaturas, remapeo por intent
│   │   ├── fonts.ts            # catálogo, pairings, stackFor
│   │   └── components.ts       # catálogo COMPS, CSS y HTML de cada componente
│   ├── export/                 # generadores (una función pura por archivo)
│   │   ├── css.ts  tailwind.ts  components-css.ts  fonts.ts
│   │   ├── design-md.ts  claude-md.ts  json.ts
│   │   ├── storybook.ts  figma.ts
│   ├── import/                 # json.ts, design-md.ts (parseFront, mdColors…)
│   ├── i18n/                   # es.ts, en.ts, content.ts (traducción de la plantilla)
│   ├── ui/                     # render de cada vista y modal
│   │   ├── sidebar.ts  collections.ts  typography.ts  spacing.ts  components.ts
│   │   ├── preview.ts  export.ts  font-picker.ts  wizard.ts  reference.ts  popover.ts
│   └── adapters/               # todo lo que antes daba claude.ai
│       ├── storage.ts          # interfaz + localStorage
│       ├── ai.ts               # fetch a /api/claude
│       └── download.ts
└── tests/
    └── export.snapshot.test.ts # snapshots de cada exportación con la plantilla Atom
```

Los comentarios `/* ---------- … ---------- */` del código del artifact marcan los puntos de corte naturales: utilities, i18n, color math, model, access & client mode, persistence, Google Fonts, CSS generation, contrast, rendering, components, assistant, reference image, import DESIGN.md, Figma export, Storybook export, popover, mutations y boot.

---

## 9. Plan por fases

### Fase 1 · Paridad (que funcione igual que el artifact)
1. Crear el repo con Vite + TypeScript. Primer paso: meter el artifact tal cual (`index.html` + `src/app.js` + `src/editor.css`) y comprobar que arranca en local.
2. Sustituir las capacidades de claude.ai por los adaptadores de la sección 7 (localStorage, descarga, sin `user`, IA vía `/api/claude`).
3. Quitar lo exclusivo del artifact: el modo cliente por hash con base de datos compartida (dejarlo para la fase 3) y las comprobaciones de `window.claude`.
4. Desplegar en Vercel con `ANTHROPIC_API_KEY` y, si se quiere, una contraseña para la IA.

### Fase 2 · Ordenar el código
5. Separar en módulos según la estructura de la sección 8, empezando por `core/` y `export/` (lógica pura).
6. Tests de snapshot de todas las exportaciones con la plantilla Atom, antes de tocar nada más. Así cualquier cambio que altere los archivos generados salta en el test.
7. Pasar a TypeScript poco a poco (tipos para `Project`, `Collection`, `Group`, `Token`).

### Fase 3 · Opcional
8. Proyectos en la nube y enlaces para clientes (Supabase).
9. CLI o skill de Claude Code que reutilice `export/` para escribir los archivos directamente en un proyecto Astro o Next a partir del `.tokens.json` («aplica el design system»).
10. Arreglos pendientes: límite del ratio tipográfico, validar la importación en Figma y Storybook en un proyecto real.

---

## 10. Decisiones tomadas (no reabrir sin motivo)

- **Stack de exportación por defecto:** Tailwind v4 con nombres de shadcn, que es lo que Claude aplica con más fiabilidad. CSS puro como alternativa.
- **Tres modos de color** (Base, Brand y Dark), aplicados por sección con clases.
- **Tamaños fluidos con `clamp()`**, sin breakpoints para tipografía ni espaciado.
- **Componentes como recetas CSS con tokens** (`components.css` + DESIGN.md), no como librería de código por framework.
- **Descartado:** lint de código, DECISIONS.md separado y flujos SDD. El usuario quiere algo ágil.
- **Descartado:** un asistente de tipo marketing (misión, público, personalidad). El asistente recorre las secciones técnicas del editor y explica cada una.
- **Pestaña Exportar:** ya hay suficientes formatos; no añadir más sin motivo claro.

---

## 11. Referencias

- Especificación de DESIGN.md (Google Labs): https://github.com/google-labs-code/design.md
- Método Utopia para tamaños fluidos: https://utopia.fyi
- Tailwind CSS v4, `@theme`: https://tailwindcss.com/docs/theme
- shadcn/ui (convención de nombres de color): https://ui.shadcn.com
- Importación de variables en Figma: https://help.figma.com/hc/en-us/articles/15343816063383-Modes-for-variables
- Storybook: https://storybook.js.org
- Artifact original: https://claude.ai/artifact/6BExVQ5xsxKhzBTyY7Bdgm
