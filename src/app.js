import { download } from "./adapters/download.js";

(function(){
"use strict";
/* ---------- utilities ---------- */
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const r4=n=>+(+n).toFixed(4);
const rem=px=>r4(px/16)+"rem";
const slug=s=>String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"");
const clone=o=>JSON.parse(JSON.stringify(o));
function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){return null;}}
const ICON={
  x:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m4 4 8 8M12 4l-8 8"/></svg>',
  plus:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M8 3v10M3 8h10"/></svg>',
  search:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="7" cy="7" r="5"/><path d="m11 11 3.5 3.5"/></svg>',
  drop:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M8 2.2c2.4 2.9 4 5.1 4 7.1a4 4 0 0 1-8 0c0-2 1.6-4.2 4-7.1z"/></svg>',
  scheme:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="8" cy="8" r="5.5"/><path d="M8 2.5v11" /><path d="M8 2.5a5.5 5.5 0 0 1 0 11z" fill="currentColor" opacity=".35"/></svg>',
  type:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 4V3h10v1M8 3v10M6 13h4"/></svg>',
  space:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 3v10M14 3v10M5 8h6M5 8l1.5-1.5M5 8l1.5 1.5M11 8l-1.5-1.5M11 8l-1.5 1.5"/></svg>',
  layout:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="2.5" width="12" height="11" rx="1.5"/><path d="M6 2.5v11M10 2.5v11"/></svg>',
  ui:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2.5 9V6a3.5 3.5 0 0 1 3.5-3.5h3"/><rect x="5" y="7" width="8.5" height="6.5" rx="1.5"/></svg>',
  eye:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z"/><circle cx="8" cy="8" r="2"/></svg>',
  file:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 1.5h5L12.5 5v9.5h-8.5z"/><path d="M9 1.5V5h3.5M6 8.5h4.5M6 11h4.5"/></svg>',
  copy:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="5" y="5" width="8.5" height="8.5" rx="1.5"/><path d="M11 5V3.5A1.5 1.5 0 0 0 9.5 2h-6A1.5 1.5 0 0 0 2 3.5v6A1.5 1.5 0 0 0 3.5 11H5"/></svg>',
  dl:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M8 2v8m-3.5-3.5L8 10l3.5-3.5M2.5 13.5h11"/></svg>',
  share:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="3.5" r="1.8"/><circle cx="12" cy="12.5" r="1.8"/><circle cx="4" cy="8" r="1.8"/><path d="m5.6 7.1 4.8-2.7M5.6 8.9l4.8 2.7"/></svg>',
  lock:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="7" width="10" height="7" rx="1.5"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/></svg>',
  spark:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M8 1.5l1.6 4.9 4.9 1.6-4.9 1.6L8 14.5l-1.6-4.9L1.5 8l4.9-1.6z"/></svg>',
  steps:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="3.5" cy="4" r="1.5"/><circle cx="3.5" cy="12" r="1.5"/><path d="M7 4h6.5M7 12h6.5M3.5 5.5v5"/></svg>',
  comp:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="2" width="5" height="5" rx="1"/><rect x="9" y="2" width="5" height="5" rx="1"/><rect x="2" y="9" width="5" height="5" rx="1"/><rect x="9" y="9" width="5" height="5" rx="2.5"/></svg>',
  pen:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M10.5 2.5l3 3L6 13H3v-3z"/></svg>'
};
const COL_ICON={primitives:"drop",schemes:"scheme",typography:"type",spacing:"space",layout:"layout",ui:"ui"};

/* ---------- i18n ---------- */
let lang=store("token-studio-lang")||((navigator.language||"").toLowerCase().startsWith("es")?"es":"en");
const I={
es:{
  sub:"Design systems para construir con Claude",exportBtn:"Exportar",themeAria:"Cambiar tema del editor",langAria:"Idioma",
  st_loading:"Cargando…",st_ok:"Guardado",st_busy:"Guardando…",st_unsaved:"Cambios sin guardar",st_local:"Guardado en este navegador",st_error:"No se pudo guardar",st_ro:"Solo lectura",
  t_damaged:"Este proyecto tiene datos dañados",t_exists:n=>`Ya existe una variable llamada ${n}`,t_badColor:"Ese color no es válido",t_copied:n=>`${n} copiado`,t_linkCopied:"Enlace copiado",
  t_selected:"Texto seleccionado: cópialo con Ctrl/Cmd + C",t_downloaded:n=>`${n} descargado`,t_wait:"Espera un momento y vuelve a intentarlo",t_dlfail:"No se pudo descargar. Usa Copiar.",
  t_created:"Proyecto creado desde la plantilla base",t_dup:"Proyecto duplicado",t_deleted:"Proyecto eliminado",t_delfail:"No se pudo eliminar",t_imported:n=>`«${n}» importado`,
  t_badfile:"Ese archivo no es un proyecto de Token Studio",t_denied:"No tienes permiso para editar este proyecto. Lo verás en solo lectura.",t_saveFirst:"Espera a que el proyecto se guarde y vuelve a intentarlo",
  newProject:"Nuevo proyecto",copySuffix:"(copia)",
  project:"Proyecto",pickProject:"Elegir proyecto",unsaved:"sin guardar",projName:"Nombre del proyecto",newP:"Nuevo",examplesP:"Ejemplos",exTitle:"Cargar un proyecto de ejemplo",ex_editorial:"Editorial",ex_editorialD:"Serif, tonos tierra y esquinas rectas. Para revistas y blogs.",ex_saas:"SaaS",ex_saasD:"Geist, índigo y radios suaves. Para producto y apps.",ex_tienda:"Tienda",ex_tiendaD:"DM Sans, naranja y botones píldora. Para e-commerce.",t_exFail:"No se pudo cargar el ejemplo",dupP:"Duplicar",importP:"Importar",delP:"Eliminar",shareP:"Compartir",
  delQ:n=>`¿Eliminar «${n}»? No se puede deshacer y el enlace del cliente dejará de funcionar.`,cancel:"Cancelar",collections:"Colecciones",preview:"Vista previa",exportNav:"Exportar",
  footLocal:"Los proyectos se guardan solo en este navegador.",footDb:"Cada proyecto se guarda en este artifact. Duplica uno para empezar otro proyecto con la misma base.",
  shareTitle:"Compartir con un cliente",
  shareEdit:"Puede editar",shareEditHint:"El cliente cambia los tokens y exporta. Los cambios se guardan en este proyecto.",
  shareView:"Solo lectura",shareViewHint:"El cliente ve el sistema, la vista previa y exporta los archivos, pero no puede cambiar nada.",
  shareNote:"Comparte también el artifact con el cliente desde el menú Share de claude.ai. Para el enlace de edición, dale permiso de edición. El cliente necesita una cuenta de Claude.",
  shareLocal:"Los proyectos se guardan solo en este navegador. Para compartir uno, descarga el JSON del proyecto en Exportar; la otra persona lo abre con Importar.",
  copyLink:"Copiar",tryClient:"Ver como cliente",
  clientEdit:"Vista de cliente · puede editar",clientView:"Vista de cliente · solo lectura",exitClient:"Salir de la vista de cliente",
  missingTitle:"No se encuentra este proyecto",missingDesc:"El enlace no corresponde a ningún proyecto. Puede que se haya eliminado o que el enlace esté incompleto.",
  noLinkTitle:"Abre el enlace de tu proyecto",noLinkDesc:"Este editor se usa con un enlace por proyecto. Pide el enlace a quien te compartió el design system.",
  previewDesc:"El sistema aplicado a una sección real en los tres temas, con la escala tipográfica y los estilos UI.",
  exportTitle:"Exportar para Claude",exportDesc:"Archivos listos para un proyecto en Astro o Next.js. DESIGN.md es el contrato que Claude lee antes de construir.",
  search:"Buscar variables…",noVars:"Sin variables.",
  type:"Tipo",name:"Nombre",value:"Valor",description:"Descripción",whenUse:"Cuándo usarlo…",del:n=>`Eliminar ${n}`,newVar:"Nueva variable",generated:"Generado",
  ty_color:"Color",ty_size:"Tamaño",ty_number:"Número",ty_font:"Fuente",ty_shadow:"Sombra",ty_duration:"Duración",ty_easing:"Easing",
  scaleHint:"11 pasos en OKLCH desde un solo color",scaleName:"Nombre de la escala",baseColor:"Color base",baseHex:"Hex del color base",delScale:"Eliminar escala",addScale:"Añadir escala",
  baseExact:l=>`${l}: color base exacto.`,stepsPct:"Pasos (%)",whiteT:"Blanco transparente",blackT:"Negro transparente",pairsLabel:"Pares",
  style:"Estilo",step:"Paso",mobile:"Móvil",desktop:"Desktop",family:"Familia",weight:"Peso",leading:"Interlineado",tracking:"Tracking",missing:"falta",
  addStyle:"Añadir estilo",styleName:"Nombre del estilo",stepAria:"Paso de la escala",delStyle:"Eliminar estilo",
  xbase:"× base",scaleCol:"Escala",addStep:"Añadir paso",mult:"Multiplicador",pairs:"Pares",
  pairsHint:"Van del valor móvil de uno al valor desktop de otro. Crecen más rápido: ideales para paddings de sección.",
  from:"Desde (móvil)",to:"Hasta (desktop)",range:"Rango",addPair:"Añadir par",delPair:"Eliminar par",
  vpMin:"Viewport mín (px)",vpMax:"Viewport máx (px)",baseMob:"Base móvil (px)",baseDesk:"Base desktop (px)",ratioMob:"Ratio móvil",ratioDesk:"Ratio desktop",
  fluidNote:(a,b,o)=>`Cada valor crece en línea recta entre ${a}px y ${b}px de ancho de pantalla. Los viewports se comparten con ${o}.`,theSpacing:"el espaciado",theType:"la tipografía",
  contrast:"Contraste",contrastHint:"WCAG 2.x. Texto normal ≥ 4.5:1, texto grande y elementos de UI ≥ 3:1. Los colores con transparencia se mezclan con el fondo.",
  pair:"Par",minimum:"Mínimo",b_ui:"AA (UI)",b_large:"AA grande",b_fail:"Falla",
  pv_tag:"Nuevo",pv_eyebrow:"Design system",pv_h:"Diseña una vez, construye en todos tus proyectos",pv_p:"Los tokens cambian de valor según el tema de la sección. El código de los componentes no cambia.",
  pv_b1:"Empezar",pv_b2:"Ver ejemplos",pv_card:"Tarjeta",pv_cardp:"Superficie card con borde y texto secundario.",pv_mail:"nombre@correo.com",pv_ok:"Activo",pv_pend:"Pendiente",pv_err:"Error",
  typeScale:"Escala tipográfica",typeHint:w=>`Tamaño real a este ancho de ventana (${w}px). Cambia el ancho para ver el efecto fluido.`,
  specBody:"Los tokens convierten decisiones de diseño en código que Claude puede seguir.",specHead:"Sistema de diseño",radShadow:"Radios y sombras",
  framework:"Framework",styles:"Estilos",twRec:"Tailwind CSS v4 (recomendado)",cssPure:"CSS puro (custom properties)",howto:"Cómo usarlo con Claude",
  how1:(f,p,tw)=>`Copia <code>${f}</code> en <code>${p}</code>${tw?" (sustituye al CSS de Tailwind que crea el instalador)":""}.`,
  how2:"Guarda <code>DESIGN.md</code> en la raíz del proyecto y añade el fragmento de <code>CLAUDE.md</code>.",
  how3:"Pídele a Claude: «Construye la home siguiendo DESIGN.md». Cuando cambies algo aquí, vuelve a exportar y sustituye los archivos.",
  copy:"Copiar",download:n=>`Descargar ${n}`,pathDesign:"DESIGN.md (raíz del proyecto)",pathClaude:"Añádelo a CLAUDE.md (raíz del proyecto)",pathJson:"Para reimportar este sistema en Token Studio",projJson:"Proyecto .json",
  fontPickTitle:n=>`Fuente para ${n}`,searchFonts:"Buscar en Google Fonts…",cat_all:"Todas",cat_s:"Sans",cat_r:"Serif",cat_d:"Display",cat_h:"Manuscrita",cat_m:"Mono",
  useCustom:n=>`Usar «${n}» de Google Fonts`,customHint:"Cualquier familia de fonts.google.com, escrita exactamente igual.",fontsCount:n=>`${n} fuentes del catálogo`,variable:"variable",weightsN:n=>`${n} ${n===1?"peso":"pesos"}`,
  changeFont:"Cambiar",stack:"Pila completa",fontNotFound:"No está en Google Fonts: revisa el nombre.",fontCustom:"Google Fonts · pesos sin verificar",fontSystem:"Fuente del sistema",
  fontSample:"El veloz murciélago hindú comía feliz cardillo y kiwi. 0123456789",
  pairings:"Combinaciones",pairingsHint:"Aplica una fuente de títulos (font-display) y otra de texto (font-sans).",pairApplied:(a,b)=>`Aplicado: ${a} + ${b}`,pairMissing:"Hacen falta los tokens font-display y font-sans.",
  aiBrief:"Describe la marca: estudio de arquitectura, minimalista y cálido…",aiBtn:"Sugerir con Claude",aiBusy:"Pensando…",aiFail:"No se pudieron generar sugerencias. Inténtalo de nuevo.",aiEmpty:"Describe la marca primero.",aiLabel:"Combinaciones sugeridas por Claude",
  avail:"Pesos disponibles por familia",availHint:"— significa que la fuente no tiene ese peso y el navegador lo simulará.",
  scalePreview:"Vista previa de la escala",spvHint:"Mueve el ancho de pantalla para ver cómo crece cada estilo.",spvText:"Escribe tu propio texto…",width:"Ancho",
  fontsTab:"Fuentes",pathFontsAstro:"src/layouts/Layout.astro, dentro de <head>",how_fonts:"Carga las fuentes con el código de la pestaña <b>Fuentes</b>.",
  spacingDesc:"Escala primitiva según el sistema que elijas (8pt, 4pt, modular…), pares fluidos para secciones y tokens semánticos que apuntan a ella.",spSystem:"Escala",spNaming:"Nomenclatura",spFluid:"Fluida (crece de móvil a desktop)",spUnit:"Unidad base (px)",spRatio:"Ratio",spReset:"Restablecer escala",
  spConfirm:"Esto sustituye tu escala personalizada. Los tokens semánticos se reasignan al valor más cercano.",apply:"Aplicar",pros:"A favor",cons:"En contra",
  tagPrim:"Primitivos",tagSem:"Semánticos",semHint:"Apuntan a la escala. Si cambias de sistema, se reasignan al valor más cercano.",
  spChanged:n=>`Escala cambiada a ${n}. Tokens semánticos reasignados.`,spRenamed:n=>`Nomenclatura cambiada a ${n}.`,
  sys_atom:"Atom (fluida)",sys_atom_d:"La escala de Atom: cada paso es un múltiplo de una base que crece de 16 a 20px entre móvil y desktop (método Utopia).",
  sys_8pt:"8pt grid",sys_8pt_d:"Múltiplos de 8 (8, 16, 24, 32, 48, 64…). El estándar de la industria: encaja con casi todas las resoluciones y evita medios píxeles en pantallas Retina.",
  sys_4pt:"4pt grid",sys_4pt_d:"Múltiplos de 4 (4, 8, 12, 16, 20, 24…) con un micro-paso de 2px. Más granular, para interfaces densas: tablas, badges, iconos pequeños o formularios compactos.",
  sys_modular:"Modular (ratio)",sys_modular_d:"Cada paso multiplica al anterior por un ratio (1.25, 1.5, 1.618…). Saltos pequeños al principio y muy amplios al final: ideal para layouts editoriales con mucha jerarquía.",
  sys_hybrid:"Híbrida (lineal + exponencial)",sys_hybrid_d:"Pasos de 4px para el interior de los componentes (4, 8, 12, 16, 24) y saltos grandes para la estructura de página (32, 48, 64, 96, 128). Como Carbon (IBM) o Polaris (Shopify).",
  sys_custom:"Personalizada",sys_custom_d:"Has modificado la escala. Elige un sistema para volver a una escala estándar.",
  nm_tshirt:"Tallas (T-shirt)",nm_tshirt_ex:"3xs, 2xs, xs, s, m, l, xl, 2xl",nm_tshirt_p:"Intuitiva y fácil de recordar sin mirar la documentación.",nm_tshirt_c:"Añadir un paso intermedio obliga a inventar nombres.",
  nm_numeric:"Numérica (base 100)",nm_numeric_ex:"050, 100, 150, 200, 300 · 100 = 8px",nm_numeric_p:"Muy escalable: entre 100 y 200 cabe 150. La usan Atlassian y Salesforce.",nm_numeric_c:"Menos visual: hay que saber que 100 = 8px.",
  nm_multiplier:"Multiplicador",nm_multiplier_ex:"1x, 2x, 3x, 4x · múltiplos de la unidad base",nm_multiplier_p:"Expresa la relación con la unidad base. Limpio en CSS y Tailwind.",nm_multiplier_c:"Si cambias la unidad base, el nombre pierde su referencia.",
  nm_pixel:"Valor en píxeles",nm_pixel_ex:"4, 8, 16, 24, 32",nm_pixel_p:"Cero ambigüedad: el nombre dice cuánto mide.",nm_pixel_c:"Si cambias la densidad, el nombre deja de cuadrar. En Tailwind, p-16 pasa a valer 16px.",
  sbTab:"Storybook",sbAstro:"Componentes en Storybook",sbAstroReact:"Islas React (estable)",sbAstroNative:".astro nativo (experimental)",sbAll:"Todo junto",
  sbAllPath:"Todos los archivos en un bloque, para pegárselo a Claude Code",how_sb:"Para documentarlo en Storybook, sigue <code>STORYBOOK.md</code> en la pestaña <b>Storybook</b>, o pega «Todo junto» en Claude Code.",
  refBtn:"Desde imagen",refTitle:"Nuevo design system desde una imagen",
  refIntro:"Sube capturas de la web de referencia, un moodboard, el logo o un folleto. Claude propone colores, fuentes, espaciado y estilos, y tú lo revisas antes de crear el proyecto.",
  refUrlTip:"¿Solo tienes una URL? Abre la web y haz una captura de pantalla de la home (Cmd+Shift+4 en Mac, Win+Shift+S en Windows). Después súbela o pégala aquí.",
  refDrop:"Arrastra imágenes aquí o pégalas con Ctrl/Cmd+V",refPick:"Elegir archivos",refMax:n=>`Hasta ${n} imágenes · JPG, PNG o WebP`,
  refName:"Nombre del proyecto (opcional)",refBrief:"Opcional: sector de la marca y qué quiere transmitir. Ej.: clínica dental, cercana y moderna.",
  refGen:"Generar design system",refBusy:"Analizando la referencia…",refAgain:"Volver a generar",refCreate:"Crear proyecto",refBack:"Cambiar imágenes",
  refNoImg:"Sube al menos una imagen.",refFail:"No se pudo generar la propuesta. Inténtalo de nuevo.",refColorsOnly:"Este visor no puede enviar imágenes a Claude: la propuesta se basa en los colores medidos y en tu descripción.",
  refPalette:"Colores medidos en la imagen",refProposal:"Propuesta",refFonts:"Fuentes",refSpacing:"Espaciado",refRadius:"Esquinas",refShadows:"Sombras",refLater:"Podrás ajustarlo todo después en el editor.",
  rad_sharp:"Rectas",rad_soft:"Suaves",rad_round:"Redondeadas",rad_pill:"Píldora",sh_none:"Sin sombras",sh_subtle:"Sutiles",sh_strong:"Marcadas",
  refCreated:n=>`«${n}» creado desde la referencia`,refRemove:"Quitar imagen",refMock:"Así se vería un bloque",refMockP:"Texto de ejemplo con la fuente de lectura y el color de la marca aplicado al botón.",
  compNav:"Componentes",compDesc:"Marca los componentes que necesita el proyecto y ajusta sus variantes. Se exportan como recetas en components.css y DESIGN.md, y como documentación en Storybook.",
  fileComps:"components.css",how_comps:"Importa <code>components.css</code> después de los tokens, en el mismo layout.",
  refTitleMd:"Importar DESIGN.md",refMdIntro:"Claude lee el documento y lo convierte en un proyecto: colores, fuentes, espaciado y estilos. Revisa la propuesta antes de crearlo.",
  refMdLocal:"Sin Claude en este visor: la propuesta se basa en los colores y fuentes que aparecen en el texto.",refMdPalette:"Colores encontrados en el documento",
  refMdBusy:"Leyendo el DESIGN.md…",refMdEmpty:"No se han encontrado colores en este archivo. Revisa que sea un DESIGN.md.",importTip:"JSON de Token Studio o DESIGN.md",refRetry:"Reintentar",
  pickColor:"Elegir color",useVar:"Usar otra variable…",noMatch:"Sin coincidencias"
},
en:{
  sub:"Design systems to build with Claude",exportBtn:"Export",themeAria:"Toggle editor theme",langAria:"Language",
  st_loading:"Loading…",st_ok:"Saved",st_busy:"Saving…",st_unsaved:"Unsaved changes",st_local:"Saved in this browser",st_error:"Couldn't save",st_ro:"Read only",
  t_damaged:"This project's data is damaged",t_exists:n=>`A variable named ${n} already exists`,t_badColor:"That color isn't valid",t_copied:n=>`${n} copied`,t_linkCopied:"Link copied",
  t_selected:"Text selected: copy it with Ctrl/Cmd + C",t_downloaded:n=>`${n} downloaded`,t_wait:"Wait a moment and try again",t_dlfail:"Couldn't download. Use Copy instead.",
  t_created:"Project created from the base template",t_dup:"Project duplicated",t_deleted:"Project deleted",t_delfail:"Couldn't delete the project",t_imported:n=>`“${n}” imported`,
  t_badfile:"That file isn't a Token Studio project",t_denied:"You don't have permission to edit this project. It opens read only.",t_saveFirst:"Wait for the project to save and try again",
  newProject:"New project",copySuffix:"(copy)",
  project:"Project",pickProject:"Choose project",unsaved:"unsaved",projName:"Project name",newP:"New",examplesP:"Examples",exTitle:"Load an example project",ex_editorial:"Editorial",ex_editorialD:"Serif, earthy tones and square corners. For magazines and blogs.",ex_saas:"SaaS",ex_saasD:"Geist, indigo and soft radii. For products and apps.",ex_tienda:"Store",ex_tiendaD:"DM Sans, orange and pill buttons. For e-commerce.",t_exFail:"Couldn't load the example",dupP:"Duplicate",importP:"Import",delP:"Delete",shareP:"Share",
  delQ:n=>`Delete “${n}”? This can't be undone and the client link will stop working.`,cancel:"Cancel",collections:"Collections",preview:"Preview",exportNav:"Export",
  footLocal:"Projects are saved in this browser only.",footDb:"Each project is saved in this artifact. Duplicate one to start another project from the same base.",
  shareTitle:"Share with a client",
  shareEdit:"Can edit",shareEditHint:"The client changes tokens and exports. Changes are saved to this project.",
  shareView:"Read only",shareViewHint:"The client sees the system and the preview and exports the files, but can't change anything.",
  shareNote:"Also share the artifact with the client from the Share menu in claude.ai. For the edit link, give them edit access. The client needs a Claude account.",
  shareLocal:"Projects are saved in this browser only. To share one, download the project JSON from Export; the other person opens it with Import.",
  copyLink:"Copy",tryClient:"View as client",
  clientEdit:"Client view · can edit",clientView:"Client view · read only",exitClient:"Leave client view",
  missingTitle:"This project can't be found",missingDesc:"The link doesn't match any project. It may have been deleted, or the link is incomplete.",
  noLinkTitle:"Open your project link",noLinkDesc:"This editor works with one link per project. Ask whoever shared the design system with you for the link.",
  previewDesc:"The system applied to a real section in all three themes, plus the type scale and UI styles.",
  exportTitle:"Export for Claude",exportDesc:"Files ready for an Astro or Next.js project. DESIGN.md is the contract Claude reads before building.",
  search:"Search variables…",noVars:"No variables.",
  type:"Type",name:"Name",value:"Value",description:"Description",whenUse:"When to use it…",del:n=>`Delete ${n}`,newVar:"New variable",generated:"Generated",
  ty_color:"Color",ty_size:"Size",ty_number:"Number",ty_font:"Font",ty_shadow:"Shadow",ty_duration:"Duration",ty_easing:"Easing",
  scaleHint:"11 OKLCH steps from a single color",scaleName:"Scale name",baseColor:"Base color",baseHex:"Base color hex",delScale:"Delete scale",addScale:"Add scale",
  baseExact:l=>`${l}: exact base color.`,stepsPct:"Steps (%)",whiteT:"Transparent white",blackT:"Transparent black",pairsLabel:"Pairs",
  style:"Style",step:"Step",mobile:"Mobile",desktop:"Desktop",family:"Family",weight:"Weight",leading:"Line height",tracking:"Tracking",missing:"missing",
  addStyle:"Add style",styleName:"Style name",stepAria:"Scale step",delStyle:"Delete style",
  xbase:"× base",scaleCol:"Scale",addStep:"Add step",mult:"Multiplier",pairs:"Pairs",
  pairsHint:"They go from the mobile value of one step to the desktop value of another. They grow faster, which suits section padding.",
  from:"From (mobile)",to:"To (desktop)",range:"Range",addPair:"Add pair",delPair:"Delete pair",
  vpMin:"Min viewport (px)",vpMax:"Max viewport (px)",baseMob:"Mobile base (px)",baseDesk:"Desktop base (px)",ratioMob:"Mobile ratio",ratioDesk:"Desktop ratio",
  fluidNote:(a,b,o)=>`Each value grows linearly between ${a}px and ${b}px of screen width. The viewports are shared with ${o}.`,theSpacing:"spacing",theType:"typography",
  contrast:"Contrast",contrastHint:"WCAG 2.x. Normal text ≥ 4.5:1, large text and UI elements ≥ 3:1. Transparent colors are blended with the background.",
  pair:"Pair",minimum:"Minimum",b_ui:"AA (UI)",b_large:"AA large",b_fail:"Fail",
  pv_tag:"New",pv_eyebrow:"Design system",pv_h:"Design once, build across all your projects",pv_p:"Tokens change value with the section's theme. The component code stays the same.",
  pv_b1:"Get started",pv_b2:"See examples",pv_card:"Card",pv_cardp:"Card surface with a border and secondary text.",pv_mail:"name@email.com",pv_ok:"Active",pv_pend:"Pending",pv_err:"Error",
  typeScale:"Type scale",typeHint:w=>`Actual size at this window width (${w}px). Resize the window to see the fluid effect.`,
  specBody:"Tokens turn design decisions into code that Claude can follow.",specHead:"Design system",radShadow:"Radii and shadows",
  framework:"Framework",styles:"Styling",twRec:"Tailwind CSS v4 (recommended)",cssPure:"Plain CSS (custom properties)",howto:"How to use it with Claude",
  how1:(f,p,tw)=>`Copy <code>${f}</code> to <code>${p}</code>${tw?" (it replaces the Tailwind CSS the installer creates)":""}.`,
  how2:"Save <code>DESIGN.md</code> at the project root and add the <code>CLAUDE.md</code> snippet.",
  how3:"Ask Claude: “Build the home page following DESIGN.md”. When you change something here, export again and replace the files.",
  copy:"Copy",download:n=>`Download ${n}`,pathDesign:"DESIGN.md (project root)",pathClaude:"Add it to CLAUDE.md (project root)",pathJson:"To re-import this system into Token Studio",projJson:"Project .json",
  fontPickTitle:n=>`Font for ${n}`,searchFonts:"Search Google Fonts…",cat_all:"All",cat_s:"Sans",cat_r:"Serif",cat_d:"Display",cat_h:"Handwriting",cat_m:"Mono",
  useCustom:n=>`Use “${n}” from Google Fonts`,customHint:"Any family from fonts.google.com, typed exactly as listed.",fontsCount:n=>`${n} fonts in the catalog`,variable:"variable",weightsN:n=>`${n} ${n===1?"weight":"weights"}`,
  changeFont:"Change",stack:"Full stack",fontNotFound:"Not found on Google Fonts: check the name.",fontCustom:"Google Fonts · weights not checked",fontSystem:"System font",
  fontSample:"The quick brown fox jumps over the lazy dog. 0123456789",
  pairings:"Pairings",pairingsHint:"Applies a heading font (font-display) and a body font (font-sans).",pairApplied:(a,b)=>`Applied: ${a} + ${b}`,pairMissing:"The font-display and font-sans tokens are needed.",
  aiBrief:"Describe the brand: architecture studio, minimal and warm…",aiBtn:"Suggest with Claude",aiBusy:"Thinking…",aiFail:"Couldn't get suggestions. Try again.",aiEmpty:"Describe the brand first.",aiLabel:"Pairings suggested by Claude",
  avail:"Weights available per family",availHint:"— means the font lacks that weight and the browser will fake it.",
  scalePreview:"Scale preview",spvHint:"Move the screen width to see each style grow.",spvText:"Type your own text…",width:"Width",
  fontsTab:"Fonts",pathFontsAstro:"src/layouts/Layout.astro, inside <head>",how_fonts:"Load the fonts with the code in the <b>Fonts</b> tab.",
  spacingDesc:"Primitive scale from the system you pick (8pt, 4pt, modular…), fluid pairs for sections, and semantic tokens that point to it.",spSystem:"Scale",spNaming:"Naming",spFluid:"Fluid (grows from mobile to desktop)",spUnit:"Base unit (px)",spRatio:"Ratio",spReset:"Reset scale",
  spConfirm:"This replaces your custom scale. Semantic tokens are reassigned to the closest value.",apply:"Apply",pros:"Pros",cons:"Cons",
  tagPrim:"Primitives",tagSem:"Semantic",semHint:"They point to the scale. If you change the system, they are reassigned to the closest value.",
  spChanged:n=>`Scale changed to ${n}. Semantic tokens reassigned.`,spRenamed:n=>`Naming changed to ${n}.`,
  sys_atom:"Atom (fluid)",sys_atom_d:"Atom's scale: each step is a multiple of a base that grows from 16 to 20px between mobile and desktop (Utopia method).",
  sys_8pt:"8pt grid",sys_8pt_d:"Multiples of 8 (8, 16, 24, 32, 48, 64…). The industry standard: it fits almost every screen resolution and avoids half pixels on Retina screens.",
  sys_4pt:"4pt grid",sys_4pt_d:"Multiples of 4 (4, 8, 12, 16, 20, 24…) with a 2px micro-step. More granular, for dense interfaces: tables, badges, small icons or compact forms.",
  sys_modular:"Modular (ratio)",sys_modular_d:"Each step multiplies the previous one by a ratio (1.25, 1.5, 1.618…). Small jumps at first and very wide ones at the end: ideal for editorial layouts with strong hierarchy.",
  sys_hybrid:"Hybrid (linear + exponential)",sys_hybrid_d:"4px steps inside components (4, 8, 12, 16, 24) and large jumps for page structure (32, 48, 64, 96, 128). Like Carbon (IBM) or Polaris (Shopify).",
  sys_custom:"Custom",sys_custom_d:"You have changed the scale. Pick a system to go back to a standard scale.",
  nm_tshirt:"T-shirt sizes",nm_tshirt_ex:"3xs, 2xs, xs, s, m, l, xl, 2xl",nm_tshirt_p:"Intuitive and easy to remember without the docs.",nm_tshirt_c:"Adding an in-between step forces odd names.",
  nm_numeric:"Numeric (base 100)",nm_numeric_ex:"050, 100, 150, 200, 300 · 100 = 8px",nm_numeric_p:"Very scalable: 150 fits between 100 and 200. Used by Atlassian and Salesforce.",nm_numeric_c:"Less visual: you need to know that 100 = 8px.",
  nm_multiplier:"Multiplier",nm_multiplier_ex:"1x, 2x, 3x, 4x · multiples of the base unit",nm_multiplier_p:"Shows the relation to the base unit. Clean in CSS and Tailwind.",nm_multiplier_c:"If the base unit changes, the name loses its meaning.",
  nm_pixel:"Pixel value",nm_pixel_ex:"4, 8, 16, 24, 32",nm_pixel_p:"Zero ambiguity: the name says how big it is.",nm_pixel_c:"If density changes, the name stops matching. In Tailwind, p-16 becomes 16px.",
  sbTab:"Storybook",sbAstro:"Components in Storybook",sbAstroReact:"React islands (stable)",sbAstroNative:"Native .astro (experimental)",sbAll:"All in one",
  sbAllPath:"Every file in one block, to paste into Claude Code",how_sb:"To document it in Storybook, follow <code>STORYBOOK.md</code> in the <b>Storybook</b> tab, or paste “All in one” into Claude Code.",
  refBtn:"From image",refTitle:"New design system from an image",
  refIntro:"Upload screenshots of the reference site, a moodboard, the logo or a brochure. Claude proposes colors, fonts, spacing and styles, and you review it before the project is created.",
  refUrlTip:"Only have a URL? Open the site and take a screenshot of the home page (Cmd+Shift+4 on Mac, Win+Shift+S on Windows). Then upload or paste it here.",
  refDrop:"Drag images here or paste them with Ctrl/Cmd+V",refPick:"Choose files",refMax:n=>`Up to ${n} images · JPG, PNG or WebP`,
  refName:"Project name (optional)",refBrief:"Optional: the brand's sector and what it should convey. E.g. dental clinic, friendly and modern.",
  refGen:"Generate design system",refBusy:"Analyzing the reference…",refAgain:"Generate again",refCreate:"Create project",refBack:"Change images",
  refNoImg:"Upload at least one image.",refFail:"Couldn't generate the proposal. Try again.",refColorsOnly:"This viewer can't send images to Claude: the proposal is based on the measured colors and your description.",
  refPalette:"Colors measured in the image",refProposal:"Proposal",refFonts:"Fonts",refSpacing:"Spacing",refRadius:"Corners",refShadows:"Shadows",refLater:"You can adjust everything later in the editor.",
  rad_sharp:"Sharp",rad_soft:"Soft",rad_round:"Rounded",rad_pill:"Pill",sh_none:"No shadows",sh_subtle:"Subtle",sh_strong:"Strong",
  refCreated:n=>`“${n}” created from the reference`,refRemove:"Remove image",refMock:"How a block would look",refMockP:"Sample text in the body font, with the brand color applied to the button.",
  compNav:"Components",compDesc:"Tick the components the project needs and adjust their variants. They export as recipes in components.css and DESIGN.md, and as Storybook docs.",
  fileComps:"components.css",how_comps:"Import <code>components.css</code> after the tokens, in the same layout.",
  refTitleMd:"Import DESIGN.md",refMdIntro:"Claude reads the document and turns it into a project: colors, fonts, spacing and styles. Review the proposal before creating it.",
  refMdLocal:"No Claude in this viewer: the proposal is based on the colors and fonts found in the text.",refMdPalette:"Colors found in the document",
  refMdBusy:"Reading the DESIGN.md…",refMdEmpty:"No colors were found in this file. Check that it's a DESIGN.md.",importTip:"Token Studio JSON or DESIGN.md",refRetry:"Try again",
  pickColor:"Pick a color",useVar:"Use another variable…",noMatch:"No matches"
}};
const tx=(k,...a)=>{const d=I[lang]||I.es;const v=d[k]!==undefined?d[k]:I.es[k];if(v===undefined)return k;return typeof v==="function"?v(...a):v;};
/* default content stored in Spanish; translated on display */
const CONTENT=[
["Primitivos","Primitives"],["Tipografía","Typography"],["Espaciado","Spacing"],["Estilos UI","UI Styles"],
["Valores crudos sin significado. Los componentes nunca los usan directamente: solo a través de los tokens semánticos de Color Schemes.","Raw values with no meaning. Components never use them directly, only through the semantic tokens in Color Schemes."],
["Tokens semánticos por tema. Aplica .theme-base, .theme-brand o .theme-dark a una sección y todo lo de dentro cambia de color. Los nombres siguen la convención de shadcn/ui.","Semantic tokens per theme. Add .theme-base, .theme-brand or .theme-dark to a section and everything inside changes color. Names follow the shadcn/ui convention."],
["Familias, pesos y una escala fluida: cada tamaño crece con clamp() entre el viewport mínimo y el máximo. Cada fila de la escala genera un estilo de texto (.type-h1, .type-base…).","Families, weights and a fluid scale: each size grows with clamp() between the minimum and maximum viewport. Each row of the scale generates a text style (.type-h1, .type-base…)."],
["Escala de espacio fluida (método Utopia) con pares que crecen más rápido, y alias con intención para secciones y elementos.","Fluid space scale (Utopia method) with pairs that grow faster, plus intent-based aliases for sections and elements."],
["Contenedores, gutter lateral, grid de columnas y breakpoints. Los breakpoints van con valores fijos porque las media queries no aceptan variables.","Containers, side gutter, column grid and breakpoints. Breakpoints use fixed values because media queries don't accept variables."],
["Radios, bordes, sombras, tamaños de icono, motion y capas (z-index).","Radii, borders, shadows, icon sizes, motion and layers (z-index)."],
["Escalas de color","Color scales"],["Estado","Status"],["Opacidad","Opacity"],["Superficies y texto","Surfaces and text"],["Marca y acentos","Brand and accents"],["Botones","Buttons"],["Estados","States"],
["Familias","Families"],["Pesos","Weights"],["Interlineado","Line height"],["Escala y estilos de texto","Scale and text styles"],["Escala de espacio","Space scale"],["Secciones","Sections"],["Elementos","Elements"],
["Contenedores","Containers"],["Gutter y grid","Gutter and grid"],["Radios","Radii"],["Bordes","Borders"],["Sombras","Shadows"],["Iconos","Icons"],["Capas","Layers"],
["Fondo de página y de sección.","Page and section background."],["Texto principal y títulos.","Main text and headings."],["Fondo sutil para bloques secundarios.","Subtle background for secondary blocks."],
["Texto secundario: subtítulos, metadatos y placeholders.","Secondary text: subtitles, metadata and placeholders."],["Superficie de tarjetas y paneles.","Card and panel surface."],["Texto dentro de tarjetas.","Text inside cards."],
["Bordes de tarjetas y elementos de UI.","Borders of cards and UI elements."],["Líneas divisorias entre bloques.","Dividing lines between blocks."],["Borde de campos de formulario.","Form field border."],
["Anillo de foco visible (focus-visible).","Visible focus ring (focus-visible)."],["Color de marca para detalles: iconos, enlaces y palabras destacadas.","Brand color for details: icons, links and highlighted words."],
["Fondo de hover en menús, listas y elementos interactivos (convención shadcn).","Hover background for menus, lists and interactive elements (shadcn convention)."],["Texto sobre accent.","Text on accent."],
["Fondo de tags y badges.","Tag and badge background."],["Texto de tags y badges.","Tag and badge text."],["Fondo del botón principal y CTAs.","Primary button and CTA background."],["Texto del botón principal.","Primary button text."],
["Fondo del botón principal en hover.","Primary button background on hover."],["Fondo del botón secundario.","Secondary button background."],["Texto del botón secundario.","Secondary button text."],
["Borde del botón secundario.","Secondary button border."],["Fondo del botón secundario en hover.","Secondary button background on hover."],["Acciones destructivas y errores.","Destructive actions and errors."],
["Texto sobre destructive.","Text on destructive."],["Confirmaciones y estados correctos.","Confirmations and success states."],["Avisos.","Warnings."],
["Texto de lectura e interfaz.","Body and interface text."],["Títulos y display.","Headings and display."],["Código y datos.","Code and data."],
["Padding vertical de secciones compactas.","Vertical padding for compact sections."],["Padding vertical por defecto de una sección.","Default vertical padding of a section."],["Padding vertical de heros y secciones destacadas.","Vertical padding for heroes and featured sections."],
["Entre elementos muy relacionados (eyebrow → título).","Between closely related elements (eyebrow → heading)."],["Entre título y párrafo.","Between heading and paragraph."],["Entre un bloque de texto y sus botones o contenido.","Between a text block and its buttons or content."],
["Padding interior de tarjetas.","Card inner padding."],["Padding horizontal de botones.","Button horizontal padding."],["Padding vertical de botones.","Button vertical padding."],["Separación entre botones de un grupo.","Gap between buttons in a group."],
["Ancho máximo del contenido del sitio.","Maximum width of site content."],["Bloques anchos dentro de una sección.","Wide blocks inside a section."],["Bloques de texto con imagen.","Text blocks with an image."],
["Encabezados de sección centrados.","Centered section headers."],["Formularios y tarjetas estrechas.","Forms and narrow cards."],["Elementos pequeños.","Small elements."],["Ancho de lectura cómodo para párrafos largos.","Comfortable reading width for long paragraphs."],
["Padding lateral global del sitio.","Global side padding of the site."],["Columnas del grid principal en desktop.","Main grid columns on desktop."],["Gap entre columnas del grid.","Gap between grid columns."],
["Móvil grande.","Large phone."],["Desktop ancho.","Wide desktop."],["Pantallas grandes.","Large screens."],["Botones e inputs.","Buttons and inputs."],["Tarjetas.","Cards."],["Bloques grandes e imágenes.","Large blocks and images."],
["Pastillas y tags.","Pills and tags."],["Bordes de UI.","UI borders."],["Líneas divisorias.","Dividing lines."],["Grosor de trazo de iconos SVG.","SVG icon stroke width."],
["Elementos ligeramente elevados.","Slightly raised elements."],["Tarjetas en hover, dropdowns.","Cards on hover, dropdowns."],["Popovers y paneles flotantes.","Popovers and floating panels."],["Modales.","Modals."],
["Hovers y cambios de color.","Hovers and color changes."],["Aperturas de menús y tooltips.","Opening menus and tooltips."],["Entradas de elementos.","Elements entering."],["Animaciones de scroll y heros.","Scroll animations and heroes."],
["Movimiento por defecto.","Default motion."],["Elementos que entran.","Elements that enter."],["Elementos que salen.","Elements that leave."],["Movimientos de ida y vuelta.","Back-and-forth motion."]
];
const ES2EN=new Map(CONTENT),EN2ES=new Map(CONTENT.map(([a,b])=>[b,a]));
const L=s=>{if(!s)return s||"";return lang==="en"?(ES2EN.get(s)||s):(EN2ES.get(s)||s);};

let toastT;
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove("show"),2600);}

/* ---------- color math (OKLCH) ---------- */
const toLin=c=>{c/=255;return c<=0.04045?c/12.92:Math.pow((c+0.055)/1.055,2.4)};
const fromLin=x=>(x<=0.0031308?12.92*x:1.055*Math.pow(x,1/2.4)-0.055)*255;
function rgbToOklch(r,g,b){
  const R=toLin(r),G=toLin(g),B=toLin(b);
  const l=Math.cbrt(0.4122214708*R+0.5363325363*G+0.0514459929*B),m=Math.cbrt(0.2119034982*R+0.6806995451*G+0.1073969566*B),s=Math.cbrt(0.0883024619*R+0.2817188376*G+0.6299787005*B);
  const Lo=0.2104542553*l+0.7936177850*m-0.0040720468*s,a=1.9779984951*l-2.4285922050*m+0.4505937099*s,bb=0.0259040371*l+0.7827717662*m-0.8086757660*s;
  return {l:Lo,c:Math.hypot(a,bb),h:(Math.atan2(bb,a)*180/Math.PI+360)%360};
}
function oklchToLin(o){
  const a=o.c*Math.cos(o.h*Math.PI/180),b=o.c*Math.sin(o.h*Math.PI/180);
  const l=(o.l+0.3963377774*a+0.2158037573*b)**3,m=(o.l-0.1055613458*a-0.0638541728*b)**3,s=(o.l-0.0894841775*a-1.2914855480*b)**3;
  return [4.0767416621*l-3.3077115913*m+0.2309699292*s,-1.2684380046*l+2.6097574011*m-0.3413193965*s,-0.0041960863*l-0.7034186147*m+1.7076147010*s];
}
const inGamut=v=>v.every(x=>x>=-0.0001&&x<=1.0001);
function oklchToHex(o){
  let c=o.c;
  if(!inGamut(oklchToLin(o))){let lo=0,hi=o.c;for(let i=0;i<22;i++){const mid=(lo+hi)/2;if(inGamut(oklchToLin({l:o.l,c:mid,h:o.h})))lo=mid;else hi=mid;}c=lo;}
  return "#"+oklchToLin({l:o.l,c,h:o.h}).map(v=>Math.round(Math.min(255,Math.max(0,fromLin(Math.min(1,Math.max(0,v)))))).toString(16).padStart(2,"0")).join("");
}
const STEPS=[50,100,200,300,400,500,600,700,800,900,950];
const LT=[0.975,0.94,0.88,0.8,0.71,0.62,0.53,0.45,0.37,0.29,0.21];
function genScale(hex){
  const rgb=parseColor(hex);if(!rgb)return STEPS.map(()=>"#888888");
  const b=rgbToOklch(rgb[0],rgb[1],rgb[2]);
  return LT.map(Lt=>{const span=Lt>b.l?(1-b.l)||1:b.l||1;const d=(Lt-b.l)/span;const k=Math.max(0.12,1-d*d*0.85);return oklchToHex({l:Lt,c:b.c*k,h:b.h});});
}
function nearestStep(hex){const rgb=parseColor(hex);if(!rgb)return -1;const l=rgbToOklch(rgb[0],rgb[1],rgb[2]).l;let bi=0;LT.forEach((Lt,i)=>{if(Math.abs(Lt-l)<Math.abs(LT[bi]-l))bi=i;});return bi;}
const cv=document.createElement("canvas");cv.width=cv.height=1;
const cx=cv.getContext("2d",{willReadFrequently:true});
const pcache=new Map();
function parseColor(str){
  str=String(str||"").trim();if(!str)return null;
  if(pcache.has(str))return pcache.get(str);
  let out=null;
  try{
    cx.fillStyle="#010203";cx.fillStyle=str;
    const ok=cx.fillStyle!=="#010203"||/^#010203$/i.test(str);
    if(ok){cx.clearRect(0,0,1,1);cx.fillRect(0,0,1,1);const d=cx.getImageData(0,0,1,1).data;out=[d[0],d[1],d[2],d[3]/255];}
  }catch(e){out=null;}
  pcache.set(str,out);return out;
}
const over=(f,b)=>{const a=f[3];return [f[0]*a+b[0]*(1-a),f[1]*a+b[1]*(1-a),f[2]*a+b[2]*(1-a),1];};
const lum=c=>0.2126*toLin(c[0])+0.7152*toLin(c[1])+0.0722*toLin(c[2]);
function contrast(a,b){const x=lum(a),y=lum(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);}
const rgbStr=c=>c?`rgba(${c[0]},${c[1]},${c[2]},${r4(c[3])})`:"transparent";
const toHex=c=>"#"+c.slice(0,3).map(v=>Math.round(v).toString(16).padStart(2,"0")).join("");

/* ---------- model ---------- */
const MODES=[{id:"base",label:"Base"},{id:"brand",label:"Brand"},{id:"dark",label:"Dark"}];
const TYPES=["color","size","number","font","shadow","duration","easing"];
const RATIOS=[[1.067,"1.067 · Minor second"],[1.125,"1.125 · Major second"],[1.2,"1.2 · Minor third"],[1.25,"1.25 · Major third"],[1.333,"1.333 · Perfect fourth"],[1.414,"1.414 · Augmented fourth"],[1.5,"1.5 · Perfect fifth"],[1.618,"1.618 · Golden ratio"]];
const ref=x=>/^[a-z][\w-]*$/.test(x)?`{${x}}`:x;
const T=(name,type,value,desc)=>({name,type,value:ref(value),desc:desc||""});
const TV=(name,type,value,desc)=>({name,type,value,desc:desc||""});
const TM=(name,b,br,d,desc)=>({name,type:"color",values:{base:ref(b),brand:ref(br),dark:ref(d)},desc:desc||""});

function template(name){
  return {
    app:"token-studio",version:1,name:name||"Atom",
    settings:{framework:"astro",stack:"tailwind"},
    fluid:{minVw:360,maxVw:1440},
    collections:[
      {id:"primitives",label:"Primitivos",desc:"Valores crudos sin significado. Los componentes nunca los usan directamente: solo a través de los tokens semánticos de Color Schemes.",groups:[
        {id:"scales",label:"Escalas de color",kind:"colorscale",config:{scales:[
          {id:"neutral",label:"Neutral",hex:"#787878"},
          {id:"brand-1",label:"Brand 1",hex:"#a15a70"},
          {id:"brand-2",label:"Brand 2",hex:"#0f3abf"}]}},
        {id:"base",label:"Base",kind:"tokens",type:"color",tokens:[
          TV("color-white","color","#ffffff"),TV("color-black","color","#000000"),TV("color-transparent","color","transparent")]},
        {id:"status",label:"Estado",kind:"tokens",type:"color",tokens:[
          TV("color-success","color","#00883b"),TV("color-success-subtle","color","#e3f3e9"),
          TV("color-warning","color","#b45309"),TV("color-warning-subtle","color","#fdf1df"),
          TV("color-error","color","#c8102e"),TV("color-error-subtle","color","#fde9ec"),
          TV("color-info","color","#1e51f7"),TV("color-info-subtle","color","#e8eefe")]},
        {id:"alpha",label:"Opacidad",kind:"alphascale",config:{steps:[5,10,15,20,30,40,50,60,70,80]}}
      ]},
      {id:"schemes",label:"Color Schemes",modes:true,desc:"Tokens semánticos por tema. Aplica .theme-base, .theme-brand o .theme-dark a una sección y todo lo de dentro cambia de color. Los nombres siguen la convención de shadcn/ui.",groups:[
        {id:"surface",label:"Superficies y texto",kind:"tokens",type:"color",tokens:[
          TM("background","color-white","color-brand-1-50","color-brand-1-950","Fondo de página y de sección."),
          TM("foreground","color-neutral-950","color-neutral-950","color-white","Texto principal y títulos."),
          TM("muted","color-neutral-100","color-brand-1-100","color-white-a10","Fondo sutil para bloques secundarios."),
          TM("muted-foreground","color-neutral-600","color-neutral-700","color-white-a70","Texto secundario: subtítulos, metadatos y placeholders."),
          TM("card","color-neutral-50","color-white","color-brand-1-900","Superficie de tarjetas y paneles."),
          TM("card-foreground","color-neutral-950","color-neutral-950","color-white","Texto dentro de tarjetas."),
          TM("border","color-black-a15","color-black-a15","color-white-a20","Bordes de tarjetas y elementos de UI."),
          TM("divider","color-black-a10","color-black-a10","color-white-a15","Líneas divisorias entre bloques."),
          TM("input","color-black-a20","color-black-a20","color-white-a30","Borde de campos de formulario."),
          TM("ring","color-brand-1-500","color-brand-1-600","color-brand-1-300","Anillo de foco visible (focus-visible).")]},
        {id:"brandg",label:"Marca y acentos",kind:"tokens",type:"color",tokens:[
          TM("brand","color-brand-1","color-brand-1-700","color-brand-1-300","Color de marca para detalles: iconos, enlaces y palabras destacadas."),
          TM("accent","color-neutral-100","color-brand-1-100","color-white-a10","Fondo de hover en menús, listas y elementos interactivos (convención shadcn)."),
          TM("accent-foreground","color-neutral-950","color-neutral-950","color-white","Texto sobre accent."),
          TM("tag","color-black-a5","color-black-a5","color-white-a10","Fondo de tags y badges."),
          TM("tag-foreground","color-neutral-800","color-neutral-800","color-white","Texto de tags y badges.")]},
        {id:"buttons",label:"Botones",kind:"tokens",type:"color",tokens:[
          TM("primary","color-brand-1","color-brand-1","color-brand-1-300","Fondo del botón principal y CTAs."),
          TM("primary-foreground","color-white","color-white","color-brand-1-950","Texto del botón principal."),
          TM("primary-hover","color-brand-1-700","color-brand-1-700","color-brand-1-200","Fondo del botón principal en hover."),
          TM("secondary","color-transparent","color-transparent","color-transparent","Fondo del botón secundario."),
          TM("secondary-foreground","color-neutral-950","color-neutral-950","color-white","Texto del botón secundario."),
          TM("secondary-border","color-black-a20","color-black-a20","color-white-a20","Borde del botón secundario."),
          TM("secondary-hover","color-black-a5","color-black-a5","color-white-a10","Fondo del botón secundario en hover.")]},
        {id:"states",label:"Estados",kind:"tokens",type:"color",tokens:[
          TM("destructive","color-error","color-error","color-error","Acciones destructivas y errores."),
          TM("destructive-foreground","color-white","color-white","color-white","Texto sobre destructive."),
          TM("success","color-success","color-success","color-success","Confirmaciones y estados correctos."),
          TM("warning","color-warning","color-warning","color-warning","Avisos.")]}
      ]},
      {id:"typography",label:"Tipografía",desc:"Familias, pesos y una escala fluida: cada tamaño crece con clamp() entre el viewport mínimo y el máximo. Cada fila de la escala genera un estilo de texto (.type-h1, .type-base…).",groups:[
        {id:"families",label:"Familias",kind:"tokens",type:"font",tokens:[
          TV("font-sans","font","Inter, ui-sans-serif, system-ui, sans-serif","Texto de lectura e interfaz."),
          TV("font-display","font","'Space Grotesk', ui-sans-serif, system-ui, sans-serif","Títulos y display."),
          TV("font-mono","font","'JetBrains Mono', ui-monospace, monospace","Código y datos.")]},
        {id:"weights",label:"Pesos",kind:"tokens",type:"number",tokens:[
          TV("font-weight-regular","number","400"),TV("font-weight-medium","number","500"),TV("font-weight-semibold","number","600"),TV("font-weight-bold","number","700")]},
        {id:"leading",label:"Interlineado",kind:"tokens",type:"number",tokens:[
          TV("leading-none","number","1"),TV("leading-tight","number","1.1"),TV("leading-snug","number","1.25"),TV("leading-normal","number","1.5"),TV("leading-relaxed","number","1.65")]},
        {id:"tracking",label:"Tracking",kind:"tokens",type:"size",tokens:[
          TV("tracking-tighter","size","-0.03em"),TV("tracking-tight","size","-0.015em"),TV("tracking-normal","size","0em"),TV("tracking-wide","size","0.04em"),TV("tracking-wider","size","0.08em")]},
        {id:"scale",label:"Escala y estilos de texto",kind:"typescale",config:{minBase:16,maxBase:18,minRatio:1.2,maxRatio:1.25,rows:[
          {name:"xs",step:-2,family:"font-sans",weight:"font-weight-regular",leading:"leading-normal",tracking:"tracking-normal"},
          {name:"sm",step:-1,family:"font-sans",weight:"font-weight-regular",leading:"leading-normal",tracking:"tracking-normal"},
          {name:"base",step:0,family:"font-sans",weight:"font-weight-regular",leading:"leading-normal",tracking:"tracking-normal"},
          {name:"lg",step:1,family:"font-sans",weight:"font-weight-regular",leading:"leading-normal",tracking:"tracking-normal"},
          {name:"xl",step:2,family:"font-sans",weight:"font-weight-regular",leading:"leading-snug",tracking:"tracking-normal"},
          {name:"h6",step:1,family:"font-display",weight:"font-weight-semibold",leading:"leading-snug",tracking:"tracking-normal"},
          {name:"h5",step:2,family:"font-display",weight:"font-weight-semibold",leading:"leading-snug",tracking:"tracking-normal"},
          {name:"h4",step:3,family:"font-display",weight:"font-weight-semibold",leading:"leading-snug",tracking:"tracking-tight"},
          {name:"h3",step:4,family:"font-display",weight:"font-weight-semibold",leading:"leading-tight",tracking:"tracking-tight"},
          {name:"h2",step:5,family:"font-display",weight:"font-weight-bold",leading:"leading-tight",tracking:"tracking-tight"},
          {name:"h1",step:6,family:"font-display",weight:"font-weight-bold",leading:"leading-tight",tracking:"tracking-tighter"},
          {name:"display-2",step:7,family:"font-display",weight:"font-weight-bold",leading:"leading-none",tracking:"tracking-tighter"},
          {name:"display-1",step:8,family:"font-display",weight:"font-weight-bold",leading:"leading-none",tracking:"tracking-tighter"}]}}
      ]},
      {id:"spacing",label:"Espaciado",desc:"Escala de espacio fluida (método Utopia) con pares que crecen más rápido, y alias con intención para secciones y elementos.",groups:[
        {id:"scale",label:"Escala de espacio",kind:"spacescale",config:{system:"atom",naming:"tshirt",ratio:1.5,minBase:16,maxBase:20,rows:[
          {name:"3xs",mult:0.25},{name:"2xs",mult:0.5},{name:"xs",mult:0.75},{name:"s",mult:1},{name:"m",mult:1.5},{name:"l",mult:2},{name:"xl",mult:3},{name:"2xl",mult:4},{name:"3xl",mult:6},{name:"4xl",mult:8}],
          pairs:[["s","l"],["m","xl"],["l","2xl"],["xl","3xl"],["2xl","4xl"]]}},
        {id:"sections",label:"Secciones",kind:"tokens",type:"size",tokens:[
          T("spacing-section-s","size","spacing-l-2xl","Padding vertical de secciones compactas."),
          T("spacing-section-m","size","spacing-xl-3xl","Padding vertical por defecto de una sección."),
          T("spacing-section-l","size","spacing-2xl-4xl","Padding vertical de heros y secciones destacadas.")]},
        {id:"elements",label:"Elementos",kind:"tokens",type:"size",tokens:[
          T("spacing-stack-s","size","spacing-xs","Entre elementos muy relacionados (eyebrow → título)."),
          T("spacing-stack-m","size","spacing-s","Entre título y párrafo."),
          T("spacing-stack-l","size","spacing-m-xl","Entre un bloque de texto y sus botones o contenido."),
          T("spacing-card","size","spacing-s-l","Padding interior de tarjetas."),
          T("spacing-button-x","size","spacing-m","Padding horizontal de botones."),
          T("spacing-button-y","size","spacing-xs","Padding vertical de botones."),
          T("spacing-buttons","size","spacing-xs","Separación entre botones de un grupo.")]}
      ]},
      {id:"layout",label:"Layout",desc:"Contenedores, gutter lateral, grid de columnas y breakpoints. Los breakpoints van con valores fijos porque las media queries no aceptan variables.",groups:[
        {id:"containers",label:"Contenedores",kind:"tokens",type:"size",tokens:[
          TV("container-main","size","90rem","Ancho máximo del contenido del sitio."),
          TV("container-xl","size","64rem","Bloques anchos dentro de una sección."),
          TV("container-l","size","48rem","Bloques de texto con imagen."),
          TV("container-m","size","40rem","Encabezados de sección centrados."),
          TV("container-s","size","32rem","Formularios y tarjetas estrechas."),
          TV("container-xs","size","24rem","Elementos pequeños."),
          TV("container-prose","size","65ch","Ancho de lectura cómodo para párrafos largos.")]},
        {id:"grid",label:"Gutter y grid",kind:"tokens",type:"size",tokens:[
          TV("spacing-gutter","size","clamp(1rem, 5vw, 4rem)","Padding lateral global del sitio."),
          TV("grid-columns","number","12","Columnas del grid principal en desktop."),
          T("spacing-grid","size","spacing-l","Gap entre columnas del grid.")]},
        {id:"breakpoints",label:"Breakpoints",kind:"tokens",type:"size",tokens:[
          TV("breakpoint-sm","size","40rem","Móvil grande."),TV("breakpoint-md","size","48rem","Tablet."),TV("breakpoint-lg","size","64rem","Desktop."),TV("breakpoint-xl","size","80rem","Desktop ancho."),TV("breakpoint-2xl","size","96rem","Pantallas grandes.")]}
      ]},
      {id:"ui",label:"Estilos UI",desc:"Radios, bordes, sombras, tamaños de icono, motion y capas (z-index).",groups:[
        {id:"radius",label:"Radios",kind:"tokens",type:"size",tokens:[
          TV("radius-xs","size","0.125rem"),TV("radius-s","size","0.25rem"),TV("radius-m","size","0.5rem","Botones e inputs."),TV("radius-l","size","1rem","Tarjetas."),TV("radius-xl","size","1.5rem","Bloques grandes e imágenes."),TV("radius-pill","size","999px","Pastillas y tags.")]},
        {id:"stroke",label:"Bordes",kind:"tokens",type:"size",tokens:[
          TV("border-width","size","1px","Bordes de UI."),TV("divider-width","size","1px","Líneas divisorias."),TV("icon-stroke","number","1.5","Grosor de trazo de iconos SVG.")]},
        {id:"shadows",label:"Sombras",kind:"tokens",type:"shadow",tokens:[
          TV("shadow-s","shadow","0 1px 2px rgb(0 0 0 / 0.06), 0 1px 3px rgb(0 0 0 / 0.08)","Elementos ligeramente elevados."),
          TV("shadow-m","shadow","0 2px 4px rgb(0 0 0 / 0.06), 0 6px 16px rgb(0 0 0 / 0.08)","Tarjetas en hover, dropdowns."),
          TV("shadow-l","shadow","0 4px 8px rgb(0 0 0 / 0.06), 0 16px 40px rgb(0 0 0 / 0.12)","Popovers y paneles flotantes."),
          TV("shadow-xl","shadow","0 8px 16px rgb(0 0 0 / 0.08), 0 32px 64px rgb(0 0 0 / 0.16)","Modales.")]},
        {id:"icons",label:"Iconos",kind:"tokens",type:"size",tokens:[
          TV("icon-s","size","1rem"),TV("icon-m","size","1.5rem"),TV("icon-l","size","2rem"),TV("icon-xl","size","3rem")]},
        {id:"motion",label:"Motion",kind:"tokens",type:"duration",tokens:[
          TV("duration-fast","duration","150ms","Hovers y cambios de color."),TV("duration-base","duration","250ms","Aperturas de menús y tooltips."),TV("duration-slow","duration","400ms","Entradas de elementos."),TV("duration-slower","duration","700ms","Animaciones de scroll y heros."),
          TV("ease-standard","easing","cubic-bezier(0.2, 0, 0, 1)","Movimiento por defecto."),TV("ease-out","easing","cubic-bezier(0.16, 1, 0.3, 1)","Elementos que entran."),TV("ease-in","easing","cubic-bezier(0.4, 0, 1, 1)","Elementos que salen."),TV("ease-in-out","easing","cubic-bezier(0.65, 0, 0.35, 1)","Movimientos de ida y vuelta.")]},
        {id:"z",label:"Capas",kind:"tokens",type:"number",tokens:[
          TV("z-dropdown","number","10"),TV("z-sticky","number","20"),TV("z-header","number","30"),TV("z-overlay","number","40"),TV("z-modal","number","50"),TV("z-toast","number","60")]}
      ]}
    ]
  };
}

let S=template("Atom");
let M={},ORDER=[];
let view="primitives",q="";

function fluid(minPx,maxPx){
  const {minVw,maxVw}=S.fluid;
  if(Math.abs(maxPx-minPx)<0.05||maxVw<=minVw)return rem(minPx);
  const slope=(maxPx-minPx)/(maxVw-minVw);const inter=minPx-slope*minVw;
  const lo=Math.min(minPx,maxPx),hi=Math.max(minPx,maxPx);
  const v=r4(slope*100);
  return `clamp(${rem(lo)}, ${rem(inter)} ${v<0?"-":"+"} ${Math.abs(v)}vw, ${rem(hi)})`;
}
const typePx=(cfg,step)=>[cfg.minBase*Math.pow(cfg.minRatio,step),cfg.maxBase*Math.pow(cfg.maxRatio,step)];

function build(){
  if(!S.components)ensureComps(S);
  M={};ORDER=[];
  const add=t=>{M[t.name]=t;ORDER.push(t);};
  S.collections.forEach((col,ci)=>col.groups.forEach((g,gi)=>{
    const base={col:col.id,colLabel:L(col.label),gid:g.id,gLabel:L(g.label),moded:!!col.modes};
    if(g.kind==="tokens")g.tokens.forEach((t,ti)=>add({...t,desc:L(t.desc),...base,path:`collections.${ci}.groups.${gi}.tokens.${ti}`}));
    else if(g.kind==="colorscale")g.config.scales.forEach(sc=>{
      const steps=genScale(sc.hex);
      add({name:`color-${sc.id}`,type:"color",value:String(sc.hex).toLowerCase(),gen:true,...base,gLabel:sc.label,desc:tx("baseExact",sc.label)});
      STEPS.forEach((s,i)=>add({name:`color-${sc.id}-${s}`,type:"color",value:steps[i],gen:true,...base,gLabel:sc.label}));
    });
    else if(g.kind==="alphascale"){
      g.config.steps.forEach(n=>add({name:`color-white-a${n}`,type:"color",value:`rgba(255, 255, 255, ${n/100})`,gen:true,...base,gLabel:tx("whiteT")}));
      g.config.steps.forEach(n=>add({name:`color-black-a${n}`,type:"color",value:`rgba(0, 0, 0, ${n/100})`,gen:true,...base,gLabel:tx("blackT")}));
    }
    else if(g.kind==="typescale")g.config.rows.forEach(r=>{const [a,b]=typePx(g.config,r.step);add({name:`text-${r.name}`,type:"size",value:fluid(a,b),gen:true,px:[a,b],textStyle:r,...base});});
    else if(g.kind==="spacescale"){
      const px={};
      g.config.rows.forEach(r=>{const a=g.config.minBase*r.mult,b=g.config.maxBase*r.mult;px[r.name]=[a,b];add({name:`spacing-${r.name}`,type:"size",value:fluid(a,b),gen:true,px:[a,b],...base});});
      g.config.pairs.forEach(([x,y])=>{if(!px[x]||!px[y])return;const a=px[x][0],b=px[y][1];add({name:`spacing-${x}-${y}`,type:"size",value:fluid(a,b),gen:true,px:[a,b],pair:true,...base,gLabel:tx("pairsLabel")});});
    }
  }));
}

/* spacing systems */
const SPACE_SYSTEMS={
  atom:{base:16,max:20,mults:[0.25,0.5,0.75,1,1.5,2,3,4,6,8]},
  "8pt":{base:8,mults:[0.5,1,2,3,4,5,6,8,10,12,16,20]},
  "4pt":{base:4,mults:[0.5,1,2,3,4,5,6,8,10,12,16,20,24,32,40]},
  modular:{base:16},
  hybrid:{base:4,mults:[0.5,1,2,3,4,6,8,12,16,24,32,40]}
};
const NAMINGS=["tshirt","numeric","multiplier","pixel"];
function presetMults(sys,c){const P=SPACE_SYSTEMS[sys];if(!P)return null;if(sys==="modular"){const r=Math.max(1.05,c.ratio||1.5);let n=0;while(16*Math.pow(r,n-1)>=3.5)n--;const out=[];for(;;n++){const px=Math.round(16*Math.pow(r,n));if(!out.length||px>out[out.length-1]*16)out.push(px/16);if(px>=150)break;}return out;}return P.mults;}
function spaceState(c){
  const sys=c.system||"atom";const m=presetMults(sys,c);const P=SPACE_SYSTEMS[sys];if(!m||!P)return "custom";
  const same=c.rows.length===m.length&&c.rows.every((r,i)=>Math.abs(r.mult-m[i])<1e-4)&&Math.abs(c.minBase-P.base)<1e-4;
  return same?sys:"custom";
}
function rowNames(c){
  const rows=c.rows,mob=rows.map(r=>c.minBase*r.mult);let names;
  if(c.naming==="numeric")names=mob.map(px=>String(Math.max(0,Math.round(px/8*100/25)*25)).padStart(3,"0"));
  else if(c.naming==="multiplier")names=rows.map(r=>String(+(+r.mult).toFixed(2)).replace(".","-")+"x");
  else if(c.naming==="pixel")names=mob.map(px=>String(Math.round(px)));
  else{let a=0;mob.forEach((px,i)=>{if(Math.abs(px-16)<Math.abs(mob[a]-16))a=i;});names=rows.map((r,i)=>{const d=i-a;return d===0?"s":d===1?"m":d===2?"l":d===3?"xl":d>3?`${d-2}xl`:d===-1?"xs":`${-d}xs`;});}
  const seen={};return names.map(n=>{let x=n,k=2;while(seen[x])x=n+"-"+k++;seen[x]=1;return x;});
}
function autoPairs(c){
  const mob=c.rows.map(r=>c.minBase*r.mult),desk=c.rows.map(r=>c.maxBase*r.mult);
  let a=0;mob.forEach((px,i)=>{if(Math.abs(px-16)<Math.abs(mob[a]-16))a=i;});
  const out=[];
  for(let i=a;i<a+5&&i<c.rows.length;i++){let best=-1;for(let j=i+1;j<c.rows.length;j++){if(best<0||Math.abs(desk[j]-2.5*mob[i])<Math.abs(desk[best]-2.5*mob[i]))best=j;}if(best>0)out.push([c.rows[i].name,c.rows[best].name]);}
  const seen=new Set();return out.filter(p=>{const k=p.join("|");if(seen.has(k))return false;seen.add(k);return true;});
}
const isScaleTok=n=>{const t=M[n];return !!(t&&t.gen&&t.px&&n.startsWith("spacing-")&&t.col==="spacing");};
function scaleRefs(){
  const refs=[];
  S.collections.forEach(col=>col.groups.forEach(g=>{if(g.kind!=="tokens")return;g.tokens.forEach(t=>{
    const chk=(obj,key,own)=>{const v=String(obj[key]||"").trim();if(!isAlias(v))return;const n=v.slice(1,-1);if(!isScaleTok(n))return;
      let intent=own&&t.intent&&t.intent.px?t.intent:{kind:M[n].pair?"pair":"row",px:M[n].px.slice()};
      if(own)t.intent=intent;refs.push({obj,key,intent});};
    if(t.values)Object.keys(t.values).forEach(k=>chk(t.values,k,false));else chk(t,"value",true);});}));
  return refs;
}
/* point semantic aliases at the closest step of the new scale; fluid intents get a pair built from the nearest rows */
function remapRefs(refs,c){
  const mob=r=>c.minBase*r.mult,desk=r=>c.maxBase*r.mult;
  const near=(px,f,from)=>{let bi=from||0;for(let i=from||0;i<c.rows.length;i++)if(Math.abs(f(c.rows[i])-px)<Math.abs(f(c.rows[bi])-px))bi=i;return bi;};
  refs.forEach(r=>{
    const [a,b]=r.intent.px;
    if(r.intent.kind==="pair"&&c.rows.length>1){
      let i=near(a,mob);if(i>=c.rows.length-1)i=c.rows.length-2;
      const j=near(b,desk,i+1);
      const pa=c.rows[i].name,pb=c.rows[j].name;
      if(!c.pairs.some(p=>p[0]===pa&&p[1]===pb))c.pairs.push([pa,pb]);
      r.obj[r.key]=`{spacing-${pa}-${pb}}`;
    }else{
      let bi=0,bd=Infinity;c.rows.forEach((row,i)=>{const d=Math.abs(mob(row)-a)+Math.abs(desk(row)-b);if(d<bd){bd=d;bi=i;}});
      if(c.rows[bi])r.obj[r.key]=`{spacing-${c.rows[bi].name}}`;
    }
  });
  c.pairs.sort((x,y)=>{const ix=c.rows.findIndex(r=>r.name===x[0]),iy=c.rows.findIndex(r=>r.name===y[0]);return ix-iy||c.rows.findIndex(r=>r.name===x[1])-c.rows.findIndex(r=>r.name===y[1]);});
}
function spaceCfgOf(){for(const col of S.collections)for(const g of col.groups)if(g.kind==="spacescale")return g.config;return null;}
function applySpaceSystem(c,sys){
  const refs=scaleRefs();
  const P=SPACE_SYSTEMS[sys];c.system=sys;c.naming=c.naming||"tshirt";
  c.minBase=P.base;c.maxBase=P.max||P.base;
  c.rows=presetMults(sys,c).map(m=>({name:"",mult:m}));
  const names=rowNames(c);c.rows.forEach((r,i)=>r.name=names[i]);
  c.pairs=autoPairs(c);
  remapRefs(refs,c);build();
}
function renameScale(c,naming){
  c.rows.sort((a,b)=>a.mult-b.mult);
  const oldRows=c.rows.map(r=>r.name);c.naming=naming;const newRows=rowNames(c);
  const map={};oldRows.forEach((o,i)=>map[o]=newRows[i]);
  const ren=[];c.pairs.forEach(([a,b])=>ren.push([`spacing-${a}-${b}`,`spacing-${map[a]||a}-${map[b]||b}`]));
  oldRows.forEach((o,i)=>ren.push([`spacing-${o}`,`spacing-${newRows[i]}`]));
  ren.forEach(([o],i)=>walkRename(S,o,`spacing-zztmp${i}`));
  ren.forEach(([,n],i)=>walkRename(S,`spacing-zztmp${i}`,n));
  c.rows.forEach((r,i)=>r.name=newRows[i]);
  c.pairs=c.pairs.map(([a,b])=>[map[a]||a,map[b]||b]);
}
function nearestRow(px){const c=spaceCfgOf();if(!c||!c.rows.length)return "s";let b=c.rows[0];c.rows.forEach(r=>{if(Math.abs(c.minBase*r.mult-px)<Math.abs(c.minBase*b.mult-px))b=r;});return b.name;}

/* resolution */
function rawOf(t,mode){if(!t)return "";if(t.values)return t.values[mode]??t.values.base;return t.value;}
function resolve(v,mode,depth){
  depth=depth||0;if(depth>12)return "";
  return String(v??"").replace(/\{([\w-]+)\}|var\(--([\w-]+)\)/g,(m,a,b)=>{const n=a||b;const t=M[n];if(!t)return m;return resolve(rawOf(t,mode),mode,depth+1);});
}
const isAlias=v=>/^\{[\w-]+\}$/.test(String(v).trim());
const colorOf=(v,mode)=>parseColor(resolve(v,mode));
function pxRange(v,mode){
  const s=resolve(v,mode).trim();
  let m=s.match(/^clamp\(\s*([\d.]+)rem\s*,.*,\s*([\d.]+)rem\s*\)$/);
  if(m)return [m[1]*16,m[2]*16];
  m=s.match(/^(-?[\d.]+)(rem|px)$/);
  if(m){const n=m[2]==="rem"?m[1]*16:+m[1];return [n,n];}
  return null;
}
const fmtPx=n=>r4(n)%1===0?String(r4(n)):(+n).toFixed(1).replace(/\.0$/,"");
const pxLabel=r=>!r?"":(Math.abs(r[0]-r[1])<0.05?fmtPx(r[0])+"px":fmtPx(r[0])+"→"+fmtPx(r[1])+"px");
function getP(path){return path.split(".").reduce((o,k)=>o==null?o:o[k],S);}
function setP(path,v){const ks=path.split(".");const last=ks.pop();const o=ks.reduce((o,k)=>o[k],S);o[last]=v;}

/* ---------- access & client mode ---------- */
let owner=true;          // owner of the artifact (sees all projects)
let client=null;         // {id, ro} when opened through a project link
let missing=false;       // client link to a project that doesn't exist
let writeDenied=false;
const RO=()=>!!(client&&client.ro)||writeDenied;
function parseHash(){const h=decodeURIComponent(location.hash.slice(1));const m=h.match(/^(p[a-z0-9]+)(-view)?$/);return m?{id:m[1],ro:!!m[2]}:null;}

/* ---------- persistence ---------- */
let db=null,dl=null,storeMode="loading",pid=null,projects=[],saveT=null,saving=false,dirty=false,pendingCreate=false,firstSnap=true;
const LS_KEY="token-studio-projects";
function setStatus(){
  const el=$("#status");
  let k,cls="";
  if(storeMode==="loading"){k="st_loading";}
  else if(RO()){k="st_ro";}
  else if(saving){k="st_busy";cls="busy";}
  else if(dirty){k="st_unsaved";cls="busy";}
  else if(storeMode==="local"){k="st_local";cls="local";}
  else if(storeMode==="error"){k="st_error";cls="local";}
  else {k="st_ok";cls="ok";}
  el.className="status "+cls;el.lastElementChild.textContent=tx(k);
}
function newId(){return "p"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);}
function localAll(){try{return JSON.parse(store(LS_KEY)||"{}")||{};}catch(e){return {};}}
function localList(){projects=Object.entries(localAll()).map(([id,p])=>({id,name:p.name,updatedAt:p.updatedAt,json:p.json})).sort((a,b)=>b.updatedAt-a.updatedAt);}
function scheduleSave(){if(RO()||missing)return;dirty=true;setStatus();clearTimeout(saveT);saveT=setTimeout(doSave,700);}
async function doSave(){
  if(RO()||missing)return;
  if(storeMode==="loading"){clearTimeout(saveT);saveT=setTimeout(doSave,1000);return;}
  if(saving){clearTimeout(saveT);saveT=setTimeout(doSave,400);return;}
  clearTimeout(saveT);
  if(!pid)pid=newId();
  const payload={name:S.name,updatedAt:Date.now(),json:JSON.stringify(S)};
  if(storeMode!=="local"&&db){
    saving=true;dirty=false;setStatus();
    try{await db.doc("projects/"+pid).set(payload);if(storeMode==="error")storeMode="db";}
    catch(e){
      if(e&&(e.code==="not_granted"||e.code==="revoked")){writeDenied=true;toast(tx("t_denied"));renderAll();}
      else{storeMode="error";dirty=true;}
    }
    saving=false;
  }else{
    const all=localAll();all[pid]=payload;store(LS_KEY,JSON.stringify(all));dirty=false;localList();renderSide();
  }
  if(!client)store("token-studio-last",pid);
  setStatus();
}
function loadProject(p){
  try{const d=JSON.parse(p.json);if(d&&d.collections){S=normalize(d);pid=p.id;missing=false;if(!client)store("token-studio-last",pid);dirty=false;afterLoad();return true;}}catch(e){}
  toast(tx("t_damaged"));return false;
}
function normalize(d){ensureComps(d);(d.collections||[]).forEach(col=>(col.groups||[]).forEach(g=>{if(g.kind==="spacescale"&&g.config){g.config.system=g.config.system||"atom";g.config.naming=g.config.naming||"tshirt";}}));d.settings=d.settings||{framework:"astro",stack:"tailwind"};d.fluid=d.fluid||{minVw:360,maxVw:1440};return d;}
function afterLoad(){build();renderAll();setStatus();loadFonts();}
function showMissing(){missing=true;pid=null;S=template("—");build();renderAll();setStatus();}

/* choose what to open: client link, last project, or create the starter project */
function openInitial(){
  const h=parseHash();
  if(h){
    client={id:h.id,ro:h.ro};
    const p=projects.find(x=>x.id===h.id);
    if(p)loadProject(p);else showMissing();
    return;
  }
  client=null;
  if(!owner){showMissing();return;}
  const last=store("token-studio-last");const p=projects.find(x=>x.id===last)||projects[0];
  if(p)loadProject(p);
  else{pid=null;S=template("Atom");afterLoad();doSave();}
}
function useLocal(){
  if(storeMode==="db")return;
  storeMode="local";owner=true;localList();
  openInitial();
}
/* Outside claude.ai: projects live in localStorage and downloads use the
   browser. AI features stay off (sampleFn is null), so the app hides them,
   as the artifact did when Claude wasn't available. The db/user code paths
   above stay for a future cloud backend. */
function initStore(){
  dl=download;
  useLocal();
}
window.addEventListener("hashchange",()=>{
  if(storeMode==="loading")return;
  const h=parseHash();
  if(!h&&!owner)return;
  if(dirty)doSave();
  writeDenied=false;openInitial();
});

/* ---------- Google Fonts ---------- */
const GENERIC=/^(ui-|system-ui|sans-serif|serif|monospace|cursive|fantasy|inherit|-apple-system|BlinkMacSystemFont|Segoe UI|Helvetica|Arial|Georgia|Times|Menlo|Consolas|SFMono|var\()/i;
const FONT_DATA=`Inter|s|100-900
Inter Tight|s|100-900
Roboto|s|100-900
Roboto Flex|s|100-1000
Roboto Condensed|s|100-900
Open Sans|s|300-800
Lato|s|100,300,400,700,900
Montserrat|s|100-900
Poppins|s|100,200,300,400,500,600,700,800,900
Raleway|s|100-900
Nunito|s|200-1000
Nunito Sans|s|200-1000
Work Sans|s|100-900
DM Sans|s|100-1000
Manrope|s|200-800
Plus Jakarta Sans|s|200-800
Outfit|s|100-900
Figtree|s|300-900
Urbanist|s|100-900
Sora|s|100-800
Space Grotesk|s|300-700
Archivo|s|100-900
Archivo Narrow|s|400-700
Archivo Black|s|400
Barlow|s|100,200,300,400,500,600,700,800,900
Barlow Condensed|s|100,200,300,400,500,600,700,800,900
Rubik|s|300-900
Karla|s|200-800
Mulish|s|200-1000
Lexend|s|100-900
Lexend Deca|s|100-900
Red Hat Display|s|300-900
Red Hat Text|s|300-700
IBM Plex Sans|s|100-700
Source Sans 3|s|200-900
Noto Sans|s|100-900
Fira Sans|s|100,200,300,400,500,600,700,800,900
PT Sans|s|400,700
Ubuntu|s|300,400,500,700
Oswald|s|200-700
Josefin Sans|s|100-700
Quicksand|s|300-700
Cabin|s|400-700
Hind|s|300,400,500,600,700
Mukta|s|200,300,400,500,600,700,800
Heebo|s|100-900
Assistant|s|200-800
Overpass|s|100-900
Public Sans|s|100-900
Epilogue|s|100-900
Be Vietnam Pro|s|100,200,300,400,500,600,700,800,900
Albert Sans|s|100-900
Onest|s|100-900
Geist|s|100-900
Geologica|s|100-900
Instrument Sans|s|400-700
Hanken Grotesk|s|100-900
Schibsted Grotesk|s|400-900
Bricolage Grotesque|s|200-800
Familjen Grotesk|s|400-700
Darker Grotesque|s|300-900
Syne|s|400-800
Saira|s|100-900
Exo 2|s|100-900
Titillium Web|s|200,300,400,600,700,900
Kanit|s|100,200,300,400,500,600,700,800,900
Prompt|s|100,200,300,400,500,600,700,800,900
Chivo|s|100-900
Asap|s|100-900
Encode Sans|s|100-900
Libre Franklin|s|100-900
Golos Text|s|400-900
Wix Madefor Display|s|400-800
Atkinson Hyperlegible|s|400,700
Readex Pro|s|160-700
Commissioner|s|100-900
Jost|s|100-900
Questrial|s|400
Varela Round|s|400
Didact Gothic|s|400
Montserrat Alternates|s|100,200,300,400,500,600,700,800,900
League Spartan|s|100-900
Spline Sans|s|300-700
Tenor Sans|s|400
Gantari|s|100-900
Reddit Sans|s|200-900
Funnel Sans|s|300-800
Merriweather Sans|s|300-800
Fredoka|s|300-700
Chakra Petch|s|300,400,500,600,700
Orbitron|s|400-900
Teko|s|300-700
Anton|s|400
Russo One|s|400
Playfair Display|r|400-900
Merriweather|r|300-900
Lora|r|400-700
PT Serif|r|400,700
Libre Baskerville|r|400,700
EB Garamond|r|400-800
Cormorant Garamond|r|300-700
Cormorant|r|300-700
Crimson Text|r|400,600,700
Crimson Pro|r|200-900
Source Serif 4|r|200-900
Noto Serif|r|100-900
Noto Serif Display|r|100-900
DM Serif Display|r|400
DM Serif Text|r|400
Fraunces|r|100-900
Newsreader|r|200-800
Literata|r|200-900
Spectral|r|200,300,400,500,600,700,800
Libre Caslon Text|r|400-700
Bodoni Moda|r|400-900
Libre Bodoni|r|400-700
Alegreya|r|400-900
Bitter|r|100-900
Roboto Slab|r|100-900
Roboto Serif|r|100-900
Zilla Slab|r|300,400,500,600,700
Arvo|r|400,700
Domine|r|400-700
Cardo|r|400,700
Gelasio|r|400-700
IBM Plex Serif|r|100,200,300,400,500,600,700
Young Serif|r|400
Gloock|r|400
Instrument Serif|r|400
Prata|r|400
Marcellus|r|400
Cinzel|r|400-900
Old Standard TT|r|400,700
Vollkorn|r|400-900
Petrona|r|100-900
Brygada 1918|r|400-700
Besley|r|400-900
Gilda Display|r|400
Italiana|r|400
Rozha One|r|400
Castoro|r|400
Bebas Neue|d|400
Abril Fatface|d|400
Unbounded|d|200-900
Funnel Display|d|300-800
Big Shoulders Display|d|100-900
Righteous|d|400
Lobster|d|400
Alfa Slab One|d|400
Bungee|d|400
Black Ops One|d|400
Monoton|d|400
Rubik Mono One|d|400
Dela Gothic One|d|400
Shrikhand|d|400
Bowlby One|d|400
Yeseva One|d|400
Audiowide|d|400
Passion One|d|400,700,900
Staatliches|d|400
Dancing Script|h|400-700
Caveat|h|400-700
Pacifico|h|400
Satisfy|h|400
Great Vibes|h|400
Kalam|h|300,400,700
Shadows Into Light|h|400
Indie Flower|h|400
Permanent Marker|h|400
Sacramento|h|400
Amatic SC|h|400,700
Patrick Hand|h|400
Homemade Apple|h|400
JetBrains Mono|m|100-800
Fira Code|m|300-700
IBM Plex Mono|m|100,200,300,400,500,600,700
Space Mono|m|400,700
Roboto Mono|m|100-700
Source Code Pro|m|200-900
DM Mono|m|300,400,500
Inconsolata|m|200-900
Ubuntu Mono|m|400,700
Courier Prime|m|400,700
Red Hat Mono|m|300-700
Martian Mono|m|100-800
Azeret Mono|m|100-900
Geist Mono|m|100-900
Spline Sans Mono|m|300-700
Victor Mono|m|100-700
Noto Sans Mono|m|100-900
Anonymous Pro|m|400,700
Overpass Mono|m|300-700
Major Mono Display|m|400`;
const ALLW=[100,200,300,400,500,600,700,800,900,1000];
const FONTS=FONT_DATA.split("\n").map(l=>{const [name,c,w]=l.split("|");let weights,range=null;if(w.includes("-")){const [a,b]=w.split("-").map(Number);range=[a,b];weights=ALLW.filter(x=>x>=a&&x<=b);if(!weights.length)weights=[a];}else weights=w.split(",").map(Number);return {name,cat:c,weights,range};});
const FONT_BY=new Map(FONTS.map(f=>[f.name.toLowerCase(),f]));
const FALLBACK={s:"ui-sans-serif, system-ui, sans-serif",r:"ui-serif, Georgia, serif",d:"ui-sans-serif, system-ui, sans-serif",h:"cursive",m:"ui-monospace, SFMono-Regular, Menlo, monospace"};
const PAIRINGS=[["Space Grotesk","Inter"],["Playfair Display","Source Sans 3"],["Fraunces","Inter"],["DM Serif Display","DM Sans"],["Syne","Manrope"],["Instrument Serif","Instrument Sans"],["Bricolage Grotesque","Figtree"],["Cormorant Garamond","Work Sans"],["Unbounded","Onest"],["Archivo Black","Archivo"],["Sora","Plus Jakarta Sans"],["Newsreader","Hanken Grotesk"],["Bebas Neue","Montserrat"],["Young Serif","Outfit"]];
const primaryFamily=stack=>String(stack||"").split(",")[0].trim().replace(/^['"]|['"]$/g,"");
function fontInfo(v){const n=primaryFamily(resolve(v,"base"));if(!n||GENERIC.test(n))return null;return FONT_BY.get(n.toLowerCase())||{name:n,cat:null,weights:null,range:null,custom:true};}
function stackFor(name){const f=FONT_BY.get(String(name).toLowerCase());return `'${f?f.name:name}', ${FALLBACK[f?f.cat:"s"]}`;}
const famParam=n=>encodeURIComponent(n).replace(/%20/g,"+");
const gfAxis=f=>!f||!f.weights?"":f.range?`:wght@${f.range[0]}..${f.range[1]}`:(f.weights.length>1||f.weights[0]!==400?`:wght@${f.weights.join(";")}`:"");
const gfHref=(param,extra)=>"https://fonts.googleapis.com/css2?family="+param+(extra||"")+"&display=swap";
const fontState=new Map(),prevLinks=new Map();
function loadFont(name){
  const k=String(name).toLowerCase();if(!k||fontState.has(k))return;
  const f=FONT_BY.get(k);fontState.set(k,"loading");
  const pl=prevLinks.get(k);if(pl){pl.remove();prevLinks.delete(k);}
  const attempts=f?[gfAxis(f),""]:[":wght@400;700",""];
  const tryLoad=i=>{const l=document.createElement("link");l.rel="stylesheet";l.href=gfHref(famParam(f?f.name:name)+attempts[i]);
    l.onload=()=>fontState.set(k,"ok");
    l.onerror=()=>{l.remove();if(i+1<attempts.length&&attempts[i+1]!==attempts[i]){tryLoad(i+1);return;}fontState.set(k,"error");if(view==="typography"&&!fp)renderContent();};
    document.head.appendChild(l);};
  tryLoad(0);
}
function loadPreviewFont(name){
  const k=String(name).toLowerCase();if(!k||fontState.has(k)||prevLinks.has(k))return;
  const f=FONT_BY.get(k);const l=document.createElement("link");l.rel="stylesheet";
  l.href=gfHref(famParam(f?f.name:name),"&text="+encodeURIComponent((f?f.name:name)+"Aa"));
  document.head.appendChild(l);prevLinks.set(k,l);
}
function loadFonts(){ORDER.filter(t=>t.type==="font").forEach(t=>{const f=fontInfo(t.value);if(f)loadFont(f.name);});}
/* export helpers */
function exportFonts(){
  const wTokens=ORDER.filter(t=>t.name.startsWith("font-weight-")).map(t=>parseFloat(resolve(t.value,"base"))).filter(isFinite);
  const out=new Map();
  ORDER.filter(t=>t.type==="font").forEach(t=>{
    const info=fontInfo(t.value);if(!info)return;
    const used=ORDER.filter(x=>x.textStyle&&x.textStyle.family===t.name);
    let need=used.length?[...wTokens,...used.map(x=>parseFloat(resolve(M[x.textStyle.weight]?M[x.textStyle.weight].value:"400","base")))]:[400,700];
    need=[...new Set(need.filter(isFinite))];
    const k=info.name.toLowerCase();const prev=out.get(k);
    if(prev){prev.need=[...new Set([...prev.need,...need])];}else out.set(k,{info,need});
  });
  return [...out.values()].map(x=>{const f=x.info;let w=null;
    if(f.weights){w=x.need.filter(n=>f.range?(n>=f.range[0]&&n<=f.range[1]):f.weights.includes(n));if(!w.length)w=[f.weights.reduce((a,b)=>Math.abs(b-400)<Math.abs(a-400)?b:a)];w.sort((a,b)=>a-b);}
    return {info:f,weights:w};});
}
const gfUrl=fs=>"https://fonts.googleapis.com/css2?"+fs.map(x=>"family="+famParam(x.info.name)+(x.weights&&!(x.weights.length===1&&x.weights[0]===400)?":wght@"+x.weights.join(";"):"")).join("&")+"&display=swap";
const camel=s=>{const c=s.replace(/-([a-z0-9])/g,(m,ch)=>ch.toUpperCase());return /^[0-9]/.test(c)?"font"+c:c;};
function fontsSnippet(){
  const fs=exportFonts();const next=S.settings.framework==="next";
  if(!fs.length)return lang==="es"?"<!-- No hay fuentes de Google Fonts: los tokens usan fuentes del sistema. -->\n":"<!-- No Google Fonts: the tokens use system fonts. -->\n";
  if(!next)return `<!-- ${C("fontsHead")} · ${S.name} -->
<!-- src/layouts/Layout.astro · <head> -->
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link rel="stylesheet" href="${gfUrl(fs).replace(/&/g,"&amp;")}" />
`;
  const imp=fs.map(x=>x.info.name.replace(/[^A-Za-z0-9]+/g,"_"));
  const vars=fs.map(x=>camel(slug(x.info.name)));
  let out=`// app/layout.tsx · ${C("fontsHead")} · ${S.name}
// ${C("nextNote")}
import { ${[...new Set(imp)].join(", ")} } from "next/font/google";
import "./globals.css";

`;
  fs.forEach((x,i)=>{const o=[`subsets: ["latin"]`];if(x.weights&&!x.info.range)o.push(`weight: [${x.weights.map(w=>`"${w}"`).join(", ")}]`);o.push(`variable: "--font-${slug(x.info.name)}"`,`display: "swap"`);out+=`const ${vars[i]} = ${imp[i]}({ ${o.join(", ")} });\n`;});
  out+=`
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="${lang}" className={[${vars.map(v=>v+".variable").join(", ")}].join(" ")}>
      <body>{children}</body>
    </html>
  );
}
`;
  return out;
}
let exporting=false;
const withExport=fn=>{exporting=true;try{return fn();}finally{exporting=false;}};
function cssVal(t,mode){
  if(t.type==="font"&&exporting&&S.settings.framework==="next"){const f=fontInfo(t.value);if(f)return `var(--font-${slug(f.name)}), ${v2css(t.value)}`;}
  return v2css(rawOf(t,mode));
}

/* ---------- CSS generation ---------- */
const CMT={
  es:{gen:"Generado con Token Studio",themes:"Temas: .theme-base (por defecto), .theme-brand, .theme-dark",noEdit:"No edites los valores a mano: cámbialos en Token Studio y vuelve a exportar.",textStyles:"Estilos de texto",
    twTitle:"design tokens para Tailwind CSS v4",resetPal:"Quita la paleta por defecto de Tailwind: solo existen los colores del sistema",textSub:"Estilos de texto: interlineado, tracking y peso por tamaño",
    semantic:"Colores semánticos: generan bg-background, text-foreground, border-border…",plain:"Tokens sin namespace de Tailwind: úsalos con la sintaxis duration-(--duration-fast), z-(--z-modal)…",
    full:'Estilos de texto completos (familia incluida): class="type-h1"',scheme:"Color schemes",fontsHead:"Fuentes",nextNote:"Los tokens --font-* ya apuntan a estas variables en globals.css."},
  en:{gen:"Generated with Token Studio",themes:"Themes: .theme-base (default), .theme-brand, .theme-dark",noEdit:"Don't edit values by hand: change them in Token Studio and export again.",textStyles:"Text styles",
    twTitle:"design tokens for Tailwind CSS v4",resetPal:"Remove Tailwind's default palette: only the system colors exist",textSub:"Text styles: line height, tracking and weight per size",
    semantic:"Semantic colors: they generate bg-background, text-foreground, border-border…",plain:"Tokens outside Tailwind namespaces: use them as duration-(--duration-fast), z-(--z-modal)…",
    full:'Full text styles (family included): class="type-h1"',scheme:"Color schemes",fontsHead:"Fonts",nextNote:"The --font-* tokens already point to these variables in globals.css."}
};
const C=k=>(CMT[lang]||CMT.es)[k];
const v2css=v=>String(v).replace(/\{([\w-]+)\}/g,"var(--$1)");
const TW_NS=/^(color-|font-|text-|leading-|tracking-|spacing-|container-|breakpoint-|radius-|shadow-|ease-)/;
const today=()=>new Date().toISOString().slice(0,10);
function textStyleRules(sel){
  return ORDER.filter(t=>t.textStyle).map(t=>{const r=t.textStyle;return `${sel(t.name.slice(5))} {\n  font-family: var(--${r.family});\n  font-size: var(--${t.name});\n  font-weight: var(--${r.weight});\n  line-height: var(--${r.leading});\n  letter-spacing: var(--${r.tracking});\n}`;}).join("\n");
}
function declBlock(list,mode,indent){
  indent=indent||"  ";let out="",lastG="";
  list.forEach(t=>{const g=t.colLabel+" · "+t.gLabel;if(g!==lastG){out+=`${indent}/* ${g} */\n`;lastG=g;}out+=`${indent}--${t.name}: ${cssVal(t,mode)};\n`;});
  return out;
}
const flat=()=>ORDER.filter(t=>!t.moded);
const moded=()=>ORDER.filter(t=>t.moded);
function cssCore(R){
  const pre=R===":root"?"":R+" ";
  const baseSel=R===":root"?':root,\n.theme-base,\n[data-theme="base"]':`${R},\n${R} .theme-base`;
  const modeSel=m=>R===":root"?`.theme-${m},\n[data-theme="${m}"]`:`${R} .theme-${m}`;
  let css=`${R} {\n${declBlock(flat(),"base")}}\n\n${baseSel} {\n${declBlock(moded(),"base")}}\n`;
  MODES.slice(1).forEach(m=>{css+=`\n${modeSel(m.id)} {\n${declBlock(moded(),m.id)}}\n`;});
  css+=`\n${MODES.map(m=>pre+".theme-"+m.id).join(",\n")} {\n  background-color: var(--background);\n  color: var(--foreground);\n}\n`;
  return css;
}
const layoutUtils=kw=>`${kw}site-container {
  width: 100%;
  max-width: calc(var(--container-main) + 2 * var(--spacing-gutter));
  margin-inline: auto;
  padding-inline: var(--spacing-gutter);
}
${kw}site-grid {
  display: grid;
  grid-template-columns: repeat(var(--grid-columns), minmax(0, 1fr));
  gap: var(--spacing-grid);
}
`;
function cssExport(){
  return `/* ${S.name} · design tokens
 * ${C("gen")} · ${today()}
 * ${C("themes")}
 * ${C("noEdit")}
 */

${cssCore(":root")}
/* Base */
body {
  font-family: var(--font-sans);
  font-size: var(--text-base);
  line-height: var(--leading-normal);
  background-color: var(--background);
  color: var(--foreground);
}

/* ${C("textStyles")} */
${textStyleRules(n=>".type-"+n)}

/* Layout */
${layoutUtils(".")}`;
}
function tailwindExport(){
  const tw=flat().filter(t=>TW_NS.test(t.name));
  const plain=flat().filter(t=>!TW_NS.test(t.name));
  const textSub=ORDER.filter(t=>t.textStyle).map(t=>{const r=t.textStyle;return `  --${t.name}--line-height: var(--${r.leading});\n  --${t.name}--letter-spacing: var(--${r.tracking});\n  --${t.name}--font-weight: var(--${r.weight});\n`;}).join("");
  const bp=t=>t.name.startsWith("breakpoint-")?{...t,value:resolve(t.value,"base")}:t;
  let out=`@import "tailwindcss";

/* ${S.name} · ${C("twTitle")}
 * ${C("gen")} · ${today()}
 * ${C("themes")}
 * ${C("noEdit")}
 */

@custom-variant dark (&:where(.theme-dark, .theme-dark *));

@theme static {
  /* ${C("resetPal")} */
  --color-*: initial;

${declBlock(tw.map(bp),"base")}
  /* ${C("textSub")} */
${textSub}}

/* ${C("semantic")} */
@theme inline {
${moded().map(t=>`  --color-${t.name}: var(--${t.name});`).join("\n")}
}

/* ${C("plain")} */
:root {
${declBlock(plain,"base")}}

:root,
.theme-base,
[data-theme="base"] {
${declBlock(moded(),"base")}}
`;
  MODES.slice(1).forEach(m=>{out+=`\n.theme-${m.id},\n[data-theme="${m.id}"] {\n${declBlock(moded(),m.id)}}\n`;});
  out+=`
@layer base {
  body {
    font-family: var(--font-sans);
    font-size: var(--text-base);
    line-height: var(--leading-normal);
    background-color: var(--background);
    color: var(--foreground);
  }
  .theme-base,
  .theme-brand,
  .theme-dark {
    background-color: var(--background);
    color: var(--foreground);
  }
}

/* ${C("full")} */
${textStyleRules(n=>"@utility type-"+n)}

/* Layout */
${layoutUtils("@utility ")}`;
  return out;
}
function twName(n){
  const t=M[n];if(!t)return "";
  if(t.moded)return n;
  if(n.startsWith("color-"))return n.slice(6);
  if(n.startsWith("font-weight-"))return "font-"+n.slice(12);
  if(n.startsWith("spacing-"))return n.slice(8);
  if(n.startsWith("container-"))return "max-w-"+n.slice(10);
  if(n.startsWith("radius-"))return "rounded-"+n.slice(7);
  if(n.startsWith("breakpoint-"))return n.slice(11)+":";
  if(TW_NS.test(n))return n;
  return `(--${n})`;
}
function mdTable(head,rows){return `| ${head.join(" | ")} |\n| ${head.map(()=>"---").join(" | ")} |\n`+rows.map(r=>`| ${r.join(" | ")} |`).join("\n")+"\n";}

/* DESIGN.md strings */
const MD={
es:{
  intro:d=>`Fuente de verdad visual del proyecto. Generado con Token Studio el ${d}.`,tokensIn:"Tokens en",
  rulesH:"Reglas para construir UI",
  r1:"**Nunca uses valores crudos** (hex, rgb, px, rem sueltos) en componentes. Todo color, tamaño, espacio, radio, sombra o duración sale de un token.",
  r2:ex=>`**Colores: solo tokens semánticos** (${ex}). Los primitivos (\`color-brand-1-500\`, \`color-neutral-200\`) no se usan en componentes. Si falta un rol, propón añadir un token semántico en vez de usar un primitivo.`,
  r3:tw=>`**Temas por sección:** añade \`theme-brand\` o \`theme-dark\` a una \`<section>\` y todo su contenido cambia de colores. Sin clase, se usa \`theme-base\`. No escribas colores distintos para cada tema.${tw?" La variante `dark:` de Tailwind se activa dentro de `.theme-dark`.":""}`,
  r4:"**Texto: usa los estilos de texto** (`type-h1`, `type-base`…). Incluyen familia, tamaño fluido, peso, interlineado y tracking. No combines tamaños y pesos a mano.",
  r5:(a,b)=>`**Espaciado:** padding vertical de secciones con ${a} (\`s\`, \`m\`, \`l\`). Separaciones internas con ${b} (\`stack-s\`, \`stack-m\`, \`stack-l\`). Los tamaños ya son fluidos: no añadas breakpoints solo para cambiar espacios o tamaños de texto.`,
  r6:(n,g)=>`**Layout:** el contenido va dentro de \`site-container\` (ancho máximo + gutter lateral). Para columnas usa \`site-grid\` (${n} columnas) o flex/grid con ${g}.`,
  r7:r=>`**Accesibilidad:** respeta los pares de contraste de la tabla de abajo, usa ${r} en \`:focus-visible\` y respeta \`prefers-reduced-motion\`.`,
  tw1:pkg=>`Tailwind CSS v4 instalado (${pkg}).`,
  tw2:(p,next)=>`Copia el archivo de tokens en \`${p}\`${next?" e impórtalo en `app/layout.tsx`":" e impórtalo en el layout base (`src/layouts/Layout.astro`)"}.`,
  tw3:'El archivo ya incluye `@import "tailwindcss"` y elimina la paleta por defecto: `bg-red-500` y similares no existen.',
  css1:p=>`Copia \`tokens.css\` en \`${p}\`.`,css2:next=>`Impórtalo ${next?"en `app/layout.tsx`":"en el layout base (`src/layouts/Layout.astro`)"} antes de cualquier otro estilo.`,
  css3:next=>`En los componentes usa \`var(--token)\` dentro de ${next?"CSS Modules":"los `<style>` de cada componente"}.`,
  fonts:"Fuentes",fontsNext:"Se cargan con `next/font/google` en `app/layout.tsx`. Los tokens ya apuntan a sus variables CSS:",fontsAstro:"Se cargan desde Google Fonts en el `<head>` del layout base:",
  colorsH:"Colores semánticos",token:"Token",classes:"Clases",use:"Uso",contrastH:"Contraste (WCAG 2.x)",pair:"Par",on:"sobre",min:"Mínimo",
  typeH:"Tipografía",fluidVp:"Viewport fluido",style:"Estilo",size:"Tamaño",family:"Familia",weight:"Peso",leading:"Interlineado",tracking:"Tracking",
  typeNote:"Encabezados semánticos: `<h1>` usa `type-h1`, etc. Si el diseño necesita otro tamaño, cambia la clase, no la etiqueta. Para heros usa `type-display-1` o `type-display-2`.",
  spaceH:"Espaciado",spSys:(a,b)=>`Sistema: ${a} · nomenclatura: ${b}. Los tokens semánticos (section, stack, card, button…) apuntan a esta escala: úsalos antes que los primitivos.`,value:"Valor",alias:"Alias",desc:"Descripción",layoutH:"Layout",radiiH:"Radios, bordes y sombras",motionH:"Motion y capas",recipesH:"Recetas de componentes",
  section:"Sección",buttons:"Botones",card:"Tarjeta",tag:"Tag",eyebrow:"Eyebrow",secTitle:"Título de la sección",secLead:"Párrafo de introducción.",primary:"Primario",secondary:"Secundario",title:"Título",cardDesc:"Descripción.",tagLabel:"Etiqueta",
  d4:"colores oscuros escritos a mano",d5:"sombras inventadas",
  cl1:n=>`Este proyecto usa el design system "${n}". Antes de crear o modificar cualquier UI, lee @DESIGN.md y sigue sus reglas.`,
  cl2:p=>`Los tokens viven en \`${p}\`. No cambies sus valores a mano: se regeneran desde Token Studio.`,
  cl3:"No uses colores, tamaños, espacios, radios ni sombras fuera de los tokens.",
  cl4:"Temas por sección con las clases `theme-base`, `theme-brand` y `theme-dark`.",
  cl5:"Texto con los estilos `type-*` (`type-h1`, `type-base`…), contenido dentro de `site-container`.",
  cl6:"Si necesitas un token que no existe, dilo y propón su nombre en lugar de inventar un valor."
},
en:{
  intro:d=>`Visual source of truth for the project. Generated with Token Studio on ${d}.`,tokensIn:"Tokens in",
  rulesH:"Rules for building UI",
  r1:"**Never use raw values** (hex, rgb, loose px or rem) in components. Every color, size, space, radius, shadow and duration comes from a token.",
  r2:ex=>`**Colors: semantic tokens only** (${ex}). Primitives (\`color-brand-1-500\`, \`color-neutral-200\`) are not used in components. If a role is missing, propose a new semantic token instead of using a primitive.`,
  r3:tw=>`**Themes per section:** add \`theme-brand\` or \`theme-dark\` to a \`<section>\` and all of its content changes color. Without a class, \`theme-base\` applies. Don't write different colors for each theme.${tw?" Tailwind's `dark:` variant is active inside `.theme-dark`.":""}`,
  r4:"**Text: use the text styles** (`type-h1`, `type-base`…). They include family, fluid size, weight, line height and tracking. Don't combine sizes and weights by hand.",
  r5:(a,b)=>`**Spacing:** vertical section padding with ${a} (\`s\`, \`m\`, \`l\`). Inner gaps with ${b} (\`stack-s\`, \`stack-m\`, \`stack-l\`). Sizes are already fluid: don't add breakpoints just to change spacing or font sizes.`,
  r6:(n,g)=>`**Layout:** content goes inside \`site-container\` (max width + side gutter). For columns use \`site-grid\` (${n} columns) or flex/grid with ${g}.`,
  r7:r=>`**Accessibility:** respect the contrast pairs in the table below, use ${r} on \`:focus-visible\` and respect \`prefers-reduced-motion\`.`,
  tw1:pkg=>`Tailwind CSS v4 installed (${pkg}).`,
  tw2:(p,next)=>`Copy the tokens file to \`${p}\`${next?" and import it in `app/layout.tsx`":" and import it in the base layout (`src/layouts/Layout.astro`)"}.`,
  tw3:'The file already includes `@import "tailwindcss"` and removes the default palette: `bg-red-500` and similar classes don\'t exist.',
  css1:p=>`Copy \`tokens.css\` to \`${p}\`.`,css2:next=>`Import it ${next?"in `app/layout.tsx`":"in the base layout (`src/layouts/Layout.astro`)"} before any other styles.`,
  css3:next=>`In components, use \`var(--token)\` inside ${next?"CSS Modules":"each component's `<style>`"}.`,
  fonts:"Fonts",fontsNext:"They load with `next/font/google` in `app/layout.tsx`. The tokens already point to their CSS variables:",fontsAstro:"They load from Google Fonts in the base layout's `<head>`:",
  colorsH:"Semantic colors",token:"Token",classes:"Classes",use:"Use",contrastH:"Contrast (WCAG 2.x)",pair:"Pair",on:"on",min:"Minimum",
  typeH:"Typography",fluidVp:"Fluid viewport",style:"Style",size:"Size",family:"Family",weight:"Weight",leading:"Line height",tracking:"Tracking",
  typeNote:"Semantic headings: `<h1>` uses `type-h1`, and so on. If the design needs another size, change the class, not the tag. For heroes use `type-display-1` or `type-display-2`.",
  spaceH:"Spacing",spSys:(a,b)=>`System: ${a} · naming: ${b}. Semantic tokens (section, stack, card, button…) point to this scale: prefer them over primitives.`,value:"Value",alias:"Alias",desc:"Description",layoutH:"Layout",radiiH:"Radii, borders and shadows",motionH:"Motion and layers",recipesH:"Component recipes",
  section:"Section",buttons:"Buttons",card:"Card",tag:"Tag",eyebrow:"Eyebrow",secTitle:"Section title",secLead:"Intro paragraph.",primary:"Primary",secondary:"Secondary",title:"Title",cardDesc:"Description.",tagLabel:"Label",
  d4:"dark colors written by hand",d5:"made-up shadows",
  cl1:n=>`This project uses the "${n}" design system. Before creating or changing any UI, read @DESIGN.md and follow its rules.`,
  cl2:p=>`Tokens live in \`${p}\`. Don't change their values by hand: they are regenerated from Token Studio.`,
  cl3:"Don't use colors, sizes, spacing, radii or shadows outside the tokens.",
  cl4:"Themes per section with the classes `theme-base`, `theme-brand` and `theme-dark`.",
  cl5:"Text with the `type-*` styles (`type-h1`, `type-base`…), content inside `site-container`.",
  cl6:"If you need a token that doesn't exist, say so and propose a name instead of inventing a value."
}};
const W=(k,...a)=>{const v=(MD[lang]||MD.es)[k];return typeof v==="function"?v(...a):v;};
function cssPathFor(){const tw=S.settings.stack==="tailwind",fw=S.settings.framework;return tw?(fw==="next"?"app/globals.css":"src/styles/global.css"):(fw==="next"?"app/tokens.css":"src/styles/tokens.css");}
function contrastRows(){
  return PAIRS.filter(p=>M[p.fg]&&M[p.bg]).map(p=>{const cells=MODES.map(m=>{const c=pairContrast(p,m.id);return c?`${c.ratio.toFixed(2)} ${c.badge}`:"—";});return [`\`${p.fg}\` ${W("on")} \`${p.bg}\``,...cells,p.min+":1"];});
}
/* DESIGN.md in Google's spec: YAML front matter with tokens + canonical English section headings */
const yq=v=>JSON.stringify(String(v));
function hexFor(v,mode){let c=colorOf(v,mode);if(!c)return null;if(c[3]<1){const bg=over(colorOf(rawOf(M.background,mode),mode)||[255,255,255,1],[255,255,255,1]);c=over(c,bg);}return toHex(c);}
const TY_KEY={xs:"body-xs",sm:"body-sm",base:"body-md",lg:"body-lg",xl:"body-xl"};
const tyKey=n=>TY_KEY[n]||n;
const RD_KEY={xs:"xs",s:"sm",m:"md",l:"lg",xl:"xl",pill:"full"};
const rdKey=tok=>{const k=String(tok||"").replace("radius-","");return RD_KEY[k]||k;};
const spKey=n=>n.replace(/^spacing-/,"");
/* conservative front matter: the same shape as Google's spec example (standard names, few tokens, no digit-leading keys) */
const RD_SAFE={xs:"sm",s:"sm",m:"md",l:"lg",xl:"xl",pill:"full"};
const rdSafe=tok=>RD_SAFE[String(tok||"").replace("radius-","")]||"md";
const yv=v=>/^[\w .-]+$/.test(String(v))&&!/^\d/.test(String(v))?String(v):yq(v);
function frontMatter(){
  const out=["---","version: alpha",`name: ${yv(S.name)}`];
  out.push(`description: ${yq(t2(`Design system de ${S.name}.`,`${S.name} design system.`))}`);
  const h=n=>M[n]?hexFor(rawOf(M[n],"base"),"base"):null;
  const sc=[];S.collections.forEach(cc=>cc.groups.forEach(g=>{if(g.kind==="colorscale")g.config.scales.forEach(x=>sc.push(x));}));
  const b2=sc.find(x=>x.id==="brand-2");const neu=sc.find(x=>x.id==="neutral");
  const colors=[["primary",h("primary")],["on-primary",h("primary-foreground")],["secondary",b2?toHex(parseColor(b2.hex)||[0,0,0,1]):h("primary-hover")],
    ["neutral",neu?toHex(parseColor(neu.hex)||[0,0,0,1]):null],["background",h("background")],["on-background",h("foreground")],["surface",h("card")],["on-surface",h("card-foreground")],
    ["muted",h("muted-foreground")],["border",h("border")],["error",h("destructive")],["success",h("success")],["warning",h("warning")]].filter(x=>x[1]);
  out.push("colors:",...colors.map(([k,v])=>`  ${k}: ${yq(v.toUpperCase())}`));
  const want=["h1","h2","h3","h4","h5","h6","lg","base","sm","xs"];const tyName={lg:"body-lg",base:"body-md",sm:"body-sm",xs:"label"};
  const styles=want.map(n=>M["text-"+n]).filter(t=>t&&t.textStyle);
  if(styles.length){out.push("typography:");styles.forEach(t=>{const r=t.textStyle,v=n=>M[n]?resolve(M[n].value,"base"):"";const n=t.name.slice(5);
    out.push(`  ${tyName[n]||n}:`,`    fontFamily: ${yv(primaryFamily(v(r.family))||"system-ui")}`,`    fontSize: ${+(Math.max(t.px[0],t.px[1])/16).toFixed(3)}rem`,`    fontWeight: ${parseFloat(v(r.weight))||400}`,`    lineHeight: ${parseFloat(v(r.leading))||1.4}`);
    const ls=parseFloat(v(r.tracking));if(ls)out.push(`    letterSpacing: ${ls}em`);});}
  const rads=[["sm","radius-s"],["md","radius-m"],["lg","radius-l"],["xl","radius-xl"],["full","radius-pill"]].map(([k,n])=>[k,M[n]?fgNum(M[n].value):null]).filter(x=>x[1]!==null);
  if(rads.length)out.push("rounded:",...rads.map(([k,n])=>`  ${k}: ${n>=999?"9999":fgRound(n)}px`));
  const c=spaceCfgOf();
  if(c&&c.rows.length){const px=t=>{const r=c.rows.reduce((a,b)=>Math.abs(c.maxBase*b.mult-t)<Math.abs(c.maxBase*a.mult-t)?b:a);return fgRound(c.maxBase*r.mult);};
    out.push("spacing:",...[["xs",4],["sm",8],["md",16],["lg",32],["xl",64]].map(([k,t])=>`  ${k}: ${px(t)}px`));}
  const on=id=>S.components&&S.components.enabled[id];const comp=[];
  const cc=(name,props)=>{comp.push(`  ${name}:`);Object.entries(props).forEach(([k,v])=>{if(v!==null&&v!==undefined&&v!=="")comp.push(`    ${k}: ${/^[\d.]+px$/.test(v)?v:yq(v)}`);});};
  const pxOf=n=>{const r=M[n]&&pxRange(M[n].value,"base");return r?fgRound(r[1])+"px":null;};
  if(on("button")){const o=cfgOf("button");const ph=h("primary-hover");
    cc("button-primary",{backgroundColor:"{colors.primary}",textColor:"{colors.on-primary}",typography:"{typography.body-md}",rounded:`{rounded.${rdSafe(o.radius)}}`,padding:pxOf("spacing-button-y")});
    if(ph)cc("button-primary-hover",{backgroundColor:ph.toUpperCase()});}
  if(on("card")){const o=cfgOf("card");cc("card",{backgroundColor:"{colors.surface}",textColor:"{colors.on-surface}",rounded:`{rounded.${rdSafe(o.radius)}}`,padding:pxOf("spacing-card")});}
  if(on("field")){const o=cfgOf("field");cc("input",{backgroundColor:"{colors.background}",textColor:"{colors.on-background}",typography:"{typography.body-md}",rounded:`{rounded.${rdSafe(o.radius)}}`});}
  if(on("badge"))cc("badge",{textColor:"{colors.on-background}",typography:"{typography.label}",rounded:cfgOf("badge").shape==="pill"?"{rounded.full}":"{rounded.sm}"});
  if(comp.length)out.push("components:",...comp);
  out.push("---");
  return out.join("\n");
}
function designMd(){
  const tw=S.settings.stack==="tailwind",next=S.settings.framework==="next";
  const cssPath=cssPathFor();
  const use=(n,util)=>tw?`\`${util}\``:`\`var(--${n})\``;
  const colorRows=moded().map(t=>[`\`${t.name}\``,tw?`\`bg-${t.name}\` · \`text-${t.name}\``:`\`var(--${t.name})\``,...MODES.map(m=>{const v=rawOf(t,m.id);return isAlias(v)?`\`${v.slice(1,-1)}\``:`\`${v}\``;}),t.desc||""]);
  const typeRows=ORDER.filter(t=>t.textStyle).map(t=>{const r=t.textStyle;return [`\`type-${t.name.slice(5)}\``,pxLabel(t.px),`\`${r.family}\``,`\`${r.weight.replace("font-weight-","")}\``,`\`${r.leading.replace("leading-","")}\``,`\`${r.tracking.replace("tracking-","")}\``];});
  const spRows=ORDER.filter(t=>t.name.startsWith("spacing-")).map(t=>[`\`${t.name}\``,tw?`\`p-${t.name.slice(8)}\` · \`gap-${t.name.slice(8)}\``:`\`var(--${t.name})\``,pxLabel(pxRange(t.value,"base"))||`\`${resolve(t.value,"base")}\``,isAlias(t.value)?`→ \`${t.value.slice(1,-1)}\``:"",t.desc||""]);
  const listRows=(prefix,util)=>ORDER.filter(t=>!t.moded&&t.name.startsWith(prefix)).map(t=>[`\`${t.name}\``,tw?`\`${util(t)}\``:`\`var(--${t.name})\``,`\`${t.value}\``,t.desc||""]);
  const fonts=ORDER.filter(t=>t.type==="font");
  const gridN=M["grid-columns"]?resolve(M["grid-columns"].value,"base"):"12";
  const head4=[W("token"),W("use"),W("value"),W("desc")];
  const sc=spaceCfgOf();
  const fi=n=>{const t=M[n];const f=t&&fontInfo(t.value);return f?f.name:(t?primaryFamily(resolve(t.value,"base")):"");};
  const rad=(()=>{const n=M["radius-m"]?fgNum(M["radius-m"].value):8;return n===null?"":n>=999?t2("en píldora","pill-shaped"):n<=2?t2("rectas","sharp"):n<=8?t2("suaves","soft"):t2("redondeadas","rounded");})();
  return `${frontMatter()}

# ${S.name}

> ${W("intro",today())}
> Stack: ${next?"Next.js":"Astro"} + ${tw?"Tailwind CSS v4":"CSS custom properties"}. ${W("tokensIn")} \`${cssPath}\`.

## Overview

${t2(`Design system de **${S.name}**. Títulos en ${fi("font-display")} y texto en ${fi("font-sans")}, espaciado ${sc?tx("sys_"+spaceState(sc)):""} y esquinas ${rad}. Tiene tres temas (Base, Brand y Dark) que se aplican por sección con las clases \`theme-base\`, \`theme-brand\` y \`theme-dark\`: los componentes no cambian de código al cambiar de tema.`,`**${S.name}** design system. Headings in ${fi("font-display")} and text in ${fi("font-sans")}, ${sc?tx("sys_"+spaceState(sc)):""} spacing and ${rad} corners. It has three themes (Base, Brand and Dark) applied per section with the classes \`theme-base\`, \`theme-brand\` and \`theme-dark\`: components don't change code when the theme changes.`)}

${t2("El bloque YAML de arriba resume los tokens principales (tema Base, tamaño desktop) con los nombres estándar de DESIGN.md, para las herramientas que importan este formato. El sistema completo, con los tres temas y los tamaños fluidos, está en las tablas de este documento y en el CSS de tokens.","The YAML block above summarizes the main tokens (Base theme, desktop size) with standard DESIGN.md names, for tools that import this format. The full system, with all three themes and fluid sizes, is in the tables of this document and in the tokens CSS.")}

## Colors

${mdTable([W("token"),tw?W("classes"):"CSS",...MODES.map(m=>m.label),W("use")],colorRows)}
### ${W("contrastH")}

${mdTable([W("pair"),...MODES.map(m=>m.label),W("min")],contrastRows())}
## Typography

${W("fluidVp")}: ${S.fluid.minVw}px → ${S.fluid.maxVw}px.

${mdTable([W("style"),W("size"),W("family"),W("weight"),W("leading"),W("tracking")],typeRows)}
${W("typeNote")}

## Layout

### ${W("spaceH")}

${sc?W("spSys",tx("sys_"+spaceState(sc)),tx("nm_"+(sc.naming||"tshirt"))):""}

${mdTable([W("token"),W("use"),`${W("value")} (${S.fluid.minVw}→${S.fluid.maxVw}px)`,W("alias"),W("desc")],spRows)}
### ${W("layoutH")}

${mdTable(head4,[...listRows("container-",t=>twName(t.name)),...listRows("grid-",()=>"grid-cols-(--grid-columns)"),...listRows("breakpoint-",t=>twName(t.name))])}
### ${W("section")}

${tw?`\`\`\`html
<section class="theme-dark py-section-m">
  <div class="site-container flex flex-col gap-stack-l">
    <div class="flex flex-col gap-stack-m max-w-m">
      <span class="type-sm text-brand">${W("eyebrow")}</span>
      <h2 class="type-h2">${W("secTitle")}</h2>
      <p class="type-lg text-muted-foreground">${W("secLead")}</p>
    </div>
  </div>
</section>
\`\`\``:`\`\`\`css
.section { padding-block: var(--spacing-section-m); }
.section__head { display: flex; flex-direction: column; gap: var(--spacing-stack-m); max-width: var(--container-m); }
.section__lead { color: var(--muted-foreground); }
\`\`\``}

## Elevation & Depth

${mdTable(head4,[...listRows("shadow-",t=>t.name),...listRows("z-",t=>"z-"+twName(t.name))])}
## Shapes

${mdTable(head4,[...listRows("radius-",t=>twName(t.name)),...listRows("border-",t=>"border-(length:--"+t.name+")"),...listRows("divider-",t=>"border-(length:--"+t.name+")"),...listRows("icon-",t=>"size-"+twName(t.name))])}
${compDesignSection()}
## Do's and Don'ts

1. ${W("r1")}
2. ${W("r2",tw?"`bg-background`, `text-foreground`, `border-border`, `bg-primary`…":"`var(--background)`, `var(--foreground)`, `var(--primary)`…")}
3. ${W("r3",tw)}
4. ${W("r4")}
5. ${W("r5",use("spacing-section-m","py-section-m"),use("spacing-stack-m","gap-stack-m"))}
6. ${W("r6",gridN,use("spacing-grid","gap-grid"))}
7. ${W("r7",use("ring","outline-ring"))}

- ✅ ${tw?"`bg-background text-foreground`":"`background: var(--background)`"} · ❌ \`bg-white\`, \`#fff\`
- ✅ \`type-h2\` · ❌ \`text-4xl font-bold leading-tight\`
- ✅ ${tw?"`py-section-m`":"`padding-block: var(--spacing-section-m)`"} · ❌ \`py-24 md:py-32\`
- ✅ \`<section class="theme-dark">\` · ❌ ${W("d4")}
- ✅ ${tw?"`rounded-m`, `shadow-m`":"`var(--radius-m)`, `var(--shadow-m)`"} · ❌ \`rounded-[10px]\`, ${W("d5")}

## Implementation

### Setup

${tw?`1. ${W("tw1",next?"`@tailwindcss/postcss`":"`@tailwindcss/vite`")}
2. ${W("tw2",cssPath,next)}
3. ${W("tw3")}`:`1. ${W("css1",cssPath)}
2. ${W("css2",next)}
3. ${W("css3",next)}`}
4. ${W("fonts")}: ${fonts.map(f=>`\`${f.name}\` = ${f.value}`).join("; ")}. ${next?W("fontsNext"):W("fontsAstro")}

\`\`\`${next?"tsx":"html"}
${fontsSnippet().trim()}
\`\`\`

### ${W("motionH")}

${mdTable(head4,[...listRows("duration-",t=>"duration-"+twName(t.name)),...listRows("ease-",t=>t.name)])}
${sbDesignSection()}`;
}
function claudeMd(){
  return `## Design system

${W("cl1",S.name)}

- ${W("cl2",cssPathFor())}
- ${W("cl3")}
- ${W("cl4")}
- ${W("cl5")}
- ${W("cl6")}${compOn().length?`\n- ${t2("Componentes: usa las recetas de `components.css` (sección Componentes de DESIGN.md) antes de crear uno nuevo.","Components: use the recipes in `components.css` (Components section of DESIGN.md) before creating a new one.")}`:""}
`;
}
const jsonExport=()=>JSON.stringify(S,null,2);

/* ---------- contrast pairs ---------- */
const PAIRS=[
  {fg:"foreground",bg:"background",min:4.5},{fg:"muted-foreground",bg:"background",min:4.5},{fg:"card-foreground",bg:"card",min:4.5},
  {fg:"primary-foreground",bg:"primary",min:4.5},{fg:"secondary-foreground",bg:"background",min:4.5},{fg:"tag-foreground",bg:"tag",min:4.5},
  {fg:"accent-foreground",bg:"accent",min:4.5},{fg:"destructive-foreground",bg:"destructive",min:4.5},{fg:"brand",bg:"background",min:3}
];
function pairContrast(p,mode){
  if(!M[p.fg]||!M[p.bg]||!M.background)return null;
  let page=colorOf(rawOf(M.background,mode),mode);if(!page)return null;
  page=over(page,[255,255,255,1]);
  let bg=colorOf(rawOf(M[p.bg],mode),mode),fg=colorOf(rawOf(M[p.fg],mode),mode);
  if(!bg||!fg)return null;
  bg=p.bg==="background"?page:over(bg,page);fg=over(fg,bg);
  const ratio=contrast(fg,bg);
  const badge=ratio>=7?"AAA":ratio>=p.min?(p.min===3?tx("b_ui"):"AA"):ratio>=3?tx("b_large"):tx("b_fail");
  const cls=ratio>=p.min?"good":ratio>=3?"warn":"bad";
  return {ratio,badge,cls,fg,bg};
}

/* ---------- rendering ---------- */
const VIEWS=()=>[...S.collections.map(c=>({id:c.id,label:L(c.label),icon:COL_ICON[c.id]||"drop",n:ORDER.filter(t=>t.col===c.id).length})),{id:"components",label:tx("compNav"),icon:"comp",n:compOn().length},{sep:true},{id:"preview",label:tx("preview"),icon:"eye"},{id:"export",label:tx("exportNav"),icon:"file"}];
let delConfirm=false,sharePanel=false,exPanel=false;
const EXAMPLES=["editorial","saas","tienda"];
let sampleFn=null,aiOff=false,aiBusy=false,aiPairs=[],aiBrief="";
let refCaps=null,refS=null;
let spvVw=null,spvText="",fp=null,fpObs=null;
const projLink=ro=>`${location.origin}${location.pathname}#${pid}${ro?"-view":""}`;
function renderTop(){
  document.documentElement.lang=lang;
  $("#sub").textContent=tx("sub");
  $("#lbl-export").textContent=tx("exportBtn");
  $("#btn-theme").setAttribute("aria-label",tx("themeAria"));
  $("#lang-seg").setAttribute("aria-label",tx("langAria"));
  document.querySelectorAll("#lang-seg button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===lang));
  $("#btn-export").hidden=missing;
}
function renderSide(){
  const side=$("#side");
  if(missing){side.innerHTML=owner&&client?`<div class="proj"><button class="btn" data-act="exit-client">${tx("exitClient")}</button></div>`:"";return;}
  const nav=`<nav class="cols" aria-label="${esc(tx("collections"))}">
    ${VIEWS().map(v=>v.sep?`<div class="navsep"></div>`:`<button class="navi" data-act="nav" data-v="${v.id}" aria-current="${v.id===view}">${ICON[v.icon]}<span>${esc(v.label)}</span>${v.n!=null?`<span class="n">${v.n}</span>`:""}</button>`).join("")}
  </nav>`;
  if(client){
    side.innerHTML=`<div class="proj">
      <span class="lbl">${esc(tx("project"))}</span>
      ${RO()?`<div class="proj-title">${esc(S.name)}</div>`:`<input class="field proj-name" id="proj-name" value="${esc(S.name)}" aria-label="${esc(tx("projName"))}">`}
      <div class="client-badge">${RO()?ICON.lock:ICON.pen}<span>${esc(RO()?tx("clientView"):tx("clientEdit"))}</span></div>
      ${owner?`<button class="btn" data-act="exit-client">${esc(tx("exitClient"))}</button>`:""}
    </div>${nav}`;
    return;
  }
  const opts=projects.map(p=>`<option value="${esc(p.id)}"${p.id===pid?" selected":""}>${esc(p.name)}</option>`).join("");
  const unsavedOpt=!pid?`<option value="" selected>${esc(S.name)} (${esc(tx("unsaved"))})</option>`:"";
  const canShare=storeMode!=="local"&&!!pid;
  side.innerHTML=`
  <div class="proj">
    <span class="lbl">${esc(tx("project"))}</span>
    <select class="field" id="proj-sel" aria-label="${esc(tx("pickProject"))}">${unsavedOpt}${opts}</select>
    <input class="field proj-name" id="proj-name" value="${esc(S.name)}" aria-label="${esc(tx("projName"))}">
    <div class="proj-acts">
      <button class="btn ghost" data-act="p-new">${ICON.plus}${esc(tx("newP"))}</button>
      <button class="btn ghost" data-act="p-dup">${ICON.copy}${esc(tx("dupP"))}</button>
      <button class="btn ghost" data-act="p-import" title="${esc(tx("importTip"))}">${esc(tx("importP"))}</button>
      <button class="btn ghost" data-act="p-examples" aria-expanded="${exPanel}">${esc(tx("examplesP"))}</button>
      <button class="btn ghost" data-act="wz-open">${ICON.steps}${esc(WT("title"))}</button>
      ${sampleFn?`<button class="btn ghost" data-act="ref-open">${ICON.spark}${esc(tx("refBtn"))}</button>`:""}
      <button class="btn ghost" data-act="p-share" aria-expanded="${sharePanel}">${ICON.share}${esc(tx("shareP"))}</button>
      ${pid?`<button class="btn ghost danger" data-act="p-del">${esc(tx("delP"))}</button>`:""}
    </div>
    ${delConfirm?`<div class="confirm">${esc(tx("delQ",S.name))}<div><button class="btn danger" data-act="p-del-yes">${esc(tx("delP"))}</button><button class="btn" data-act="p-del-no">${esc(tx("cancel"))}</button></div></div>`:""}
    ${exPanel?`<div class="share">
      <b>${esc(tx("exTitle"))}</b>
      ${EXAMPLES.map(id=>`<div class="share-opt"><div class="share-hd"><span>${esc(tx("ex_"+id))}</span><button class="btn" data-act="p-example" data-v="${id}">${ICON.plus}${esc(tx("newP"))}</button></div><p>${esc(tx("ex_"+id+"D"))}</p></div>`).join("")}
    </div>`:""}
    ${sharePanel?`<div class="share">
      <b>${esc(tx("shareTitle"))}</b>
      ${canShare?`
      <div class="share-opt"><div class="share-hd">${ICON.pen}<span>${esc(tx("shareEdit"))}</span><button class="btn" data-act="copy-link" data-v="edit">${ICON.copy}${esc(tx("copyLink"))}</button></div><p>${esc(tx("shareEditHint"))}</p><code>${esc(projLink(false))}</code></div>
      <div class="share-opt"><div class="share-hd">${ICON.lock}<span>${esc(tx("shareView"))}</span><button class="btn" data-act="copy-link" data-v="view">${ICON.copy}${esc(tx("copyLink"))}</button></div><p>${esc(tx("shareViewHint"))}</p><code>${esc(projLink(true))}</code>
        <a class="share-try" href="#${esc(pid)}-view">${esc(tx("tryClient"))}</a></div>
      <p class="share-note">${esc(tx("shareNote"))}</p>`:`<p class="share-note">${esc(storeMode==="local"?tx("shareLocal"):tx("t_saveFirst"))}</p>`}
    </div>`:""}
  </div>
  ${nav}
  <div class="side-foot">${esc(storeMode==="local"?tx("footLocal"):tx("footDb"))}</div>`;
}
function renderHead(){
  const col=S.collections.find(c=>c.id===view);
  let title,desc,search=false;
  if(missing){title=client?tx("missingTitle"):tx("noLinkTitle");desc=client?tx("missingDesc"):tx("noLinkDesc");}
  else if(col){title=L(col.label);desc=col.id==="spacing"?tx("spacingDesc"):L(col.desc);search=true;}
  else if(view==="preview"){title=tx("preview");desc=tx("previewDesc");}
  else if(view==="components"){title=tx("compNav");desc=tx("compDesc");}
  else{title=tx("exportTitle");desc=tx("exportDesc");}
  $("#mhd").innerHTML=`<div class="t"><h2>${esc(title)}</h2><p>${esc(desc)}</p></div>${search?`<label class="search">${ICON.search}<input class="field" id="q" type="search" placeholder="${esc(tx("search"))}" value="${esc(q)}" autocomplete="off" spellcheck="false"></label>`:""}`;
}
function renderAll(){document.body.classList.toggle("ro",RO());renderTop();renderSide();renderHead();renderContent();}
function renderContent(){
  const el=$("#content");
  if(missing){el.innerHTML="";return;}
  const col=S.collections.find(c=>c.id===view);
  if(col)el.innerHTML=renderCollection(col);
  else if(view==="preview")el.innerHTML=renderPreview();
  else if(view==="components")el.innerHTML=renderComponents();
  else el.innerHTML=renderExport();
  if(view==="preview"||view==="components")applyPreviewCss();
  if(RO())el.querySelectorAll("input,select").forEach(i=>{if(!["q","spv-vw","spv-text","ai-brief"].includes(i.id)&&!(i.dataset.path||"").startsWith("settings."))i.disabled=true;});
  updateScalePreview();
  el.querySelectorAll(".pair").forEach(b=>{loadPreviewFont(b.dataset.d);loadPreviewFont(b.dataset.b);});
}
const match=n=>!q||n.toLowerCase().includes(q.toLowerCase());
function renderCollection(col){
  const ci=S.collections.indexOf(col);
  let html=col.groups.map((g,gi)=>renderGroup(col,ci,g,gi)).join("");
  if(col.id==="schemes")html+=renderContrast();
  return html||`<div class="empty">${esc(tx("noVars"))}</div>`;
}
function typeSelect(path,cur){return `<select class="cin ty" data-path="${path}" aria-label="${esc(tx("type"))}">${TYPES.map(v=>`<option value="${v}"${v===cur?" selected":""}>${esc(tx("ty_"+v))}</option>`).join("")}</select>`;}
function valCell(t,path,mode){
  const v=mode?(t.values||{})[mode]??"":t.value;
  const alias=isAlias(v);const nm=alias?v.trim().slice(1,-1):"";
  let sw="";if(t.type==="color"){const c=colorOf(v,mode||"base");sw=`<span class="sw" style="--c:${rgbStr(c)}"></span>`;}
  const lab=alias?`<span class="chip${M[nm]?"":" broken"}">${esc(nm)}</span>`:`<span class="raw">${esc(v||"—")}</span>`;
  const hint=t.type==="size"?pxLabel(pxRange(v,mode||"base")):"";
  return `<button class="val" data-act="edit" data-path="${path}" data-type="${t.type}" data-name="${esc(t.name)}" data-mode="${mode||""}" title="${esc(resolve(v,mode||"base"))}"${RO()?" disabled":""}>${sw}${lab}${hint&&(alias||/clamp/.test(v))?`<span class="hintpx">${hint}</span>`:""}</button>`;
}
function renderGroup(col,ci,g,gi){
  const gp=`collections.${ci}.groups.${gi}`;
  const semG=col.id==="spacing"&&g.kind==="tokens";
  const hd=(kind,hint)=>`<div class="grp-hd"><h3>${esc(L(g.label))}</h3>${g.kind==="spacescale"?`<span class="tagk">${esc(tx("tagPrim"))}</span>`:""}${semG?`<span class="tagk">${esc(tx("tagSem"))}</span>`:""}${kind?`<span class="tagk auto">${esc(tx("generated"))}</span>`:""}${hint?`<span class="hint">${hint}</span>`:semG?`<span class="hint">${esc(tx("semHint"))}</span>`:""}</div>`;
  const X=(path,i,label)=>`<button class="x" data-act="del" data-path="${path}" data-i="${i}" aria-label="${esc(label)}">${ICON.x}</button>`;
  if(g.kind==="tokens"&&g.type==="font"&&!col.modes)return renderFonts(g,gp);
  if(g.kind==="tokens"){
    const rows=g.tokens.map((t,ti)=>({t,ti})).filter(x=>match(x.t.name));
    if(q&&!rows.length)return "";
    const tp=ti=>`${gp}.tokens.${ti}`;
    const cols=col.modes?MODES.map(m=>`<th>${m.label}</th>`).join(""):`<th>${esc(tx("value"))}</th>`;
    return `<section class="grp">${hd()}
    <div class="tw"><table class="tt"><thead><tr><th>${esc(tx("name"))}</th><th>${esc(tx("type"))}</th>${cols}<th>${esc(tx("description"))}</th><th></th></tr></thead><tbody>
    ${rows.map(({t,ti})=>`<tr>
      <td><input class="cin nm" data-f="rename" data-path="${tp(ti)}" value="${esc(t.name)}" aria-label="${esc(tx("name"))}" spellcheck="false"></td>
      <td>${typeSelect(tp(ti)+".type",t.type)}</td>
      ${col.modes?MODES.map(m=>`<td>${valCell(t,tp(ti)+".values."+m.id,m.id)}</td>`).join(""):`<td>${valCell(t,tp(ti)+".value")}</td>`}
      <td><input class="cin ds" data-path="${tp(ti)}.desc" value="${esc(L(t.desc||""))}" placeholder="${esc(tx("whenUse"))}" aria-label="${esc(tx("description"))}"></td>
      <td>${X(gp+".tokens",ti,tx("del",t.name))}</td></tr>`).join("")}
    </tbody></table></div>
    <button class="addrow" data-act="add-token" data-path="${gp}" data-modes="${col.modes?1:""}">${ICON.plus}${esc(tx("newVar"))}</button>${weightAvail(g)}</section>`;
  }
  if(g.kind==="colorscale"){
    const scs=g.config.scales.map((sc,si)=>({sc,si})).filter(x=>match("color-"+x.sc.id)||STEPS.some(s=>match(`color-${x.sc.id}-${s}`)));
    if(q&&!scs.length)return "";
    return `<section class="grp">${hd(1,esc(tx("scaleHint")))}<div class="scales">
    ${scs.map(({sc,si})=>{const steps=genScale(sc.hex);const ns=nearestStep(sc.hex);const sp=`${gp}.config.scales.${si}`;
      return `<div class="scale"><div class="scale-hd">
        <input class="cin" data-path="${sp}.label" value="${esc(sc.label)}" aria-label="${esc(tx("scaleName"))}">
        <code>color-${esc(sc.id)}-50…950</code>
        <span class="hexin"><input type="color" data-path="${sp}.hex" value="${esc(toHex(parseColor(sc.hex)||[136,136,136]))}" aria-label="${esc(tx("baseColor"))}"><input class="cin" data-path="${sp}.hex" value="${esc(sc.hex)}" aria-label="${esc(tx("baseHex"))}" spellcheck="false"></span>
        <button class="x" data-act="del-scale" data-path="${gp}.config.scales" data-i="${si}" aria-label="${esc(tx("delScale"))}">${ICON.x}</button>
      </div><div class="strip">${STEPS.map((s,i)=>`<div class="st"><div class="blk${i===ns?" base":""}" style="background:${steps[i]}" title="color-${esc(sc.id)}-${s}"></div><b>${s}</b><span>${steps[i]}</span></div>`).join("")}</div></div>`;}).join("")}
    </div><button class="addrow" data-act="add-scale" data-path="${gp}">${ICON.plus}${esc(tx("addScale"))}</button></section>`;
  }
  if(g.kind==="alphascale"){
    if(q&&!match("color-white-a")&&!match("color-black-a"))return "";
    const st=g.config.steps;
    return `<section class="grp">${hd(1,"color-white-a{n} · color-black-a{n}")}
      <div class="cfg"><label>${esc(tx("stepsPct"))}<input class="field" style="width:280px;max-width:100%" data-f="alphasteps" data-path="${gp}.config.steps" value="${esc(st.join(", "))}"></label></div>
      <div class="alpha on-dark">${st.map(n=>`<div><div class="blk" style="background:rgba(255,255,255,${n/100})"></div><span>white-a${n}</span></div>`).join("")}</div>
      <div class="alpha on-light" style="margin-top:6px">${st.map(n=>`<div><div class="blk" style="background:rgba(0,0,0,${n/100})"></div><span>black-a${n}</span></div>`).join("")}</div></section>`;
  }
  if(g.kind==="typescale"){
    const c=g.config,cp=`${gp}.config`;
    const rows=c.rows.map((r,ri)=>({r,ri})).filter(x=>match("text-"+x.r.name)||match("type-"+x.r.name));
    if(q&&!rows.length)return "";
    const opts=(pre,cur,type)=>ORDER.filter(t=>type?t.type===type:t.name.startsWith(pre)).map(t=>`<option value="${t.name}"${t.name===cur?" selected":""}>${esc(t.name.replace(pre,""))}</option>`).join("")+(M[cur]?"":`<option selected value="${esc(cur)}">${esc(cur)} (${esc(tx("missing"))})</option>`);
    return `<section class="grp">${hd(1,"text-{name} · .type-{name}")}
    ${fluidCfg(cp,c,true)}
    <div class="tw"><table class="tt"><thead><tr><th>${esc(tx("style"))}</th><th>${esc(tx("step"))}</th><th>${esc(tx("mobile"))}</th><th>${esc(tx("desktop"))}</th><th>${esc(tx("value"))}</th><th>${esc(tx("family"))}</th><th>${esc(tx("weight"))}</th><th>${esc(tx("leading"))}</th><th>${esc(tx("tracking"))}</th><th></th></tr></thead><tbody>
    ${rows.map(({r,ri})=>{const [a,b]=typePx(c,r.step);const rp=`${cp}.rows.${ri}`;return `<tr>
      <td><input class="cin nm" style="min-width:110px" data-f="rename-row" data-prefix="text-" data-path="${rp}.name" value="${esc(r.name)}" aria-label="${esc(tx("styleName"))}" spellcheck="false"></td>
      <td><input class="cin small" type="number" step="1" data-num data-path="${rp}.step" value="${r.step}" aria-label="${esc(tx("stepAria"))}"></td>
      <td class="num">${fmtPx(a)}px</td><td class="num">${fmtPx(b)}px</td>
      <td class="code">${esc(fluid(a,b))}</td>
      <td><select class="cin" data-path="${rp}.family" aria-label="${esc(tx("family"))}">${opts("font-",r.family,"font")}</select></td>
      <td><select class="cin" data-path="${rp}.weight" aria-label="${esc(tx("weight"))}">${opts("font-weight-",r.weight)}</select></td>
      <td><select class="cin" data-path="${rp}.leading" aria-label="${esc(tx("leading"))}">${opts("leading-",r.leading)}</select></td>
      <td><select class="cin" data-path="${rp}.tracking" aria-label="${esc(tx("tracking"))}">${opts("tracking-",r.tracking)}</select></td>
      <td>${X(cp+".rows",ri,tx("delStyle"))}</td></tr>`;}).join("")}
    </tbody></table></div><button class="addrow" data-act="add-type" data-path="${cp}.rows">${ICON.plus}${esc(tx("addStyle"))}</button>${q?"":scalePreview(c)}</section>`;
  }
  if(g.kind==="spacescale"){
    const c=g.config,cp=`${gp}.config`;
    const maxPx=Math.max(...c.rows.map(r=>c.maxBase*r.mult),1);
    const rows=c.rows.map((r,ri)=>({r,ri})).filter(x=>match("spacing-"+x.r.name));
    const pairs=c.pairs.map((p,pi)=>({p,pi})).filter(x=>match(`spacing-${x.p[0]}-${x.p[1]}`));
    if(q&&!rows.length&&!pairs.length)return "";
    const names=c.rows.map(r=>r.name);
    const sel=(path,cur,label)=>`<select class="cin small" style="width:76px" data-path="${path}" aria-label="${esc(label)}">${names.map(n=>`<option${n===cur?" selected":""}>${esc(n)}</option>`).join("")}${names.includes(cur)?"":`<option selected>${esc(cur)}</option>`}</select>`;
    return `<section class="grp">${hd(1,"spacing-{name}")}
    ${spaceCfg(cp,c)}
    <div class="tw"><table class="tt"><thead><tr><th>${esc(tx("name"))}</th><th>${esc(tx("xbase"))}</th><th>${esc(tx("mobile"))}</th><th>${esc(tx("desktop"))}</th><th>${esc(tx("value"))}</th><th style="width:30%">${esc(tx("scaleCol"))}</th><th></th></tr></thead><tbody>
    ${rows.map(({r,ri})=>{const a=c.minBase*r.mult,b=c.maxBase*r.mult;const rp=`${cp}.rows.${ri}`;return `<tr>
      <td><input class="cin nm" style="min-width:90px" data-f="rename-row" data-prefix="spacing-" data-path="${rp}.name" value="${esc(r.name)}" aria-label="${esc(tx("name"))}" spellcheck="false"></td>
      <td><input class="cin small" type="number" step="0.05" min="0" data-num data-path="${rp}.mult" value="${r.mult}" aria-label="${esc(tx("mult"))}"></td>
      <td class="num">${fmtPx(a)}px</td><td class="num">${fmtPx(b)}px</td><td class="code">${esc(fluid(a,b))}</td>
      <td><div class="bar-v" style="width:${Math.max(2,b/maxPx*100)}%"></div></td>
      <td>${X(cp+".rows",ri,tx("del","spacing-"+r.name))}</td></tr>`;}).join("")}
    </tbody></table></div><button class="addrow" data-act="add-space" data-path="${cp}.rows">${ICON.plus}${esc(tx("addStep"))}</button>
    <div class="grp-hd" style="margin-top:18px"><h3>${esc(tx("pairs"))}</h3><span class="hint">${esc(tx("pairsHint"))}</span></div>
    <div class="tw"><table class="tt"><thead><tr><th>${esc(tx("name"))}</th><th>${esc(tx("from"))}</th><th>${esc(tx("to"))}</th><th>${esc(tx("range"))}</th><th>${esc(tx("value"))}</th><th></th></tr></thead><tbody>
    ${pairs.map(({p,pi})=>{const t=M[`spacing-${p[0]}-${p[1]}`];return `<tr><td class="code" style="color:var(--e-fg)">spacing-${esc(p[0])}-${esc(p[1])}</td>
      <td>${sel(`${cp}.pairs.${pi}.0`,p[0],tx("from"))}</td><td>${sel(`${cp}.pairs.${pi}.1`,p[1],tx("to"))}</td>
      <td class="num">${t?pxLabel(t.px):"—"}</td><td class="code">${t?esc(t.value):"—"}</td>
      <td>${X(cp+".pairs",pi,tx("delPair"))}</td></tr>`;}).join("")}
    </tbody></table></div><button class="addrow" data-act="add-pair" data-path="${cp}.pairs">${ICON.plus}${esc(tx("addPair"))}</button></section>`;
  }
  return "";
}
function fontMetaLine(info){
  if(!info)return esc(tx("fontSystem"));
  if(info.custom){return fontState.get(info.name.toLowerCase())==="error"?`<span class="warn-t">${esc(tx("fontNotFound"))}</span>`:esc(tx("fontCustom"));}
  return esc(tx("cat_"+info.cat)+" · "+(info.range?`${info.range[0]}–${info.range[1]} · ${tx("variable")}`:info.weights.join(" · ")));
}
function renderFonts(g,gp){
  const rows=g.tokens.map((t,ti)=>({t,ti})).filter(x=>match(x.t.name));
  if(q&&!rows.length)return "";
  const tp=ti=>`${gp}.tokens.${ti}`;
  const cards=rows.map(({t,ti})=>{
    const stack=resolve(t.value,"base");const info=fontInfo(t.value);const ff=esc(stack);
    return `<div class="fcard">
      <div class="fc-top"><input class="cin nm" data-f="rename" data-path="${tp(ti)}" value="${esc(t.name)}" aria-label="${esc(tx("name"))}" spellcheck="false"><button class="x" data-act="del" data-path="${gp}.tokens" data-i="${ti}" aria-label="${esc(tx("del",t.name))}">${ICON.x}</button></div>
      <button class="fc-spec" data-act="font-pick" data-path="${tp(ti)}.value" data-name="${esc(t.name)}"${RO()?" disabled":""}>
        <span class="fc-aa" style="font-family:${ff}">Aa</span>
        <span class="fc-info"><span class="fc-fam" style="font-family:${ff}">${esc(info?info.name:primaryFamily(stack)||"—")}</span><span class="fc-meta">${fontMetaLine(info)}</span></span>
        <span class="fc-change">${esc(tx("changeFont"))}</span>
      </button>
      <p class="fc-sample" style="font-family:${ff}">${esc(tx("fontSample"))}</p>
      <label class="fc-lbl">${esc(tx("stack"))}<input class="cin fc-stack" data-path="${tp(ti)}.value" value="${esc(t.value)}" spellcheck="false"></label>
      <input class="cin ds" data-path="${tp(ti)}.desc" value="${esc(L(t.desc||""))}" placeholder="${esc(tx("whenUse"))}" aria-label="${esc(tx("description"))}">
    </div>`;}).join("");
  return `<section class="grp"><div class="grp-hd"><h3>${esc(L(g.label))}</h3><span class="tagk auto">Google Fonts</span></div>
    <div class="fcards">${cards}</div>
    <button class="addrow" data-act="add-token" data-path="${gp}">${ICON.plus}${esc(tx("newVar"))}</button>
    ${q?"":pairingsBlock()}</section>`;
}
function pairBtn(d,b,reason){return `<button class="pair" data-act="pair" data-d="${esc(d)}" data-b="${esc(b)}"${RO()?" disabled":""}><span class="pair-d" style="font-family:${esc(stackFor(d))}">${esc(d)}</span><span class="pair-b" style="font-family:${esc(stackFor(b))}">${esc(b)}</span>${reason?`<span class="pair-r">${esc(reason)}</span>`:""}</button>`;}
function pairingsBlock(){
  const ai=sampleFn&&!aiOff&&!RO();
  return `<div class="pairs-wrap"><div class="grp-hd"><h3>${esc(tx("pairings"))}</h3><span class="hint">${esc(tx("pairingsHint"))}</span></div>
    <div class="pairs">${PAIRINGS.map(([d,b])=>pairBtn(d,b)).join("")}</div>
    ${ai?`<div class="ai"><input class="field" id="ai-brief" value="${esc(aiBrief)}" placeholder="${esc(tx("aiBrief"))}" aria-label="${esc(tx("aiBrief"))}"><button class="btn primary" data-act="ai-suggest"${aiBusy?" disabled":""}>${ICON.spark}${esc(aiBusy?tx("aiBusy"):tx("aiBtn"))}</button></div>
      ${aiPairs.length?`<span class="lbl ai-lbl">${esc(tx("aiLabel"))}</span><div class="pairs">${aiPairs.map(p=>pairBtn(p.display,p.body,p.reason)).join("")}</div>`:""}`:""}
  </div>`;
}
function applyPair(d,b){
  const td=M["font-display"],tb=M["font-sans"];
  if(!td||!tb||!td.path||!tb.path){toast(tx("pairMissing"));return;}
  setP(td.path+".value",stackFor(d));setP(tb.path+".value",stackFor(b));loadFont(d);loadFont(b);changed();toast(tx("pairApplied",d,b));
}
async function aiSuggest(){
  const brief=aiBrief.trim();if(!brief){toast(tx("aiEmpty"));return;}
  if(aiBusy||!sampleFn)return;
  aiBusy=true;renderContent();
  const names=FONTS.filter(f=>f.cat!=="m").map(f=>f.name).join(", ");
  const prompt=`You are an expert type designer. Suggest 4 Google Fonts pairings for a website: each has a heading/display font and a body text font, for this brand:
"""${brief.slice(0,600)}"""
Use only families from this list: ${names}.
Body fonts must be very readable at small sizes and have several weights. Make the 4 options clearly different from each other.
Reply with JSON only, no prose: [{"display":"Family","body":"Family","reason":"one short sentence in ${lang==="es"?"Spanish":"English"}"}]`;
  try{
    const r=await sampleFn.json(prompt);
    const arr=(Array.isArray(r)?r:(r&&(r.pairings||r.suggestions))||[]).filter(p=>p&&FONT_BY.has(String(p.display).toLowerCase())&&FONT_BY.has(String(p.body).toLowerCase()))
      .slice(0,4).map(p=>({display:FONT_BY.get(String(p.display).toLowerCase()).name,body:FONT_BY.get(String(p.body).toLowerCase()).name,reason:String(p.reason||"").slice(0,180)}));
    aiPairs=arr;if(!arr.length)toast(tx("aiFail"));
  }catch(e){if(e&&e.code==="not_granted")aiOff=true;else toast(e&&e.code==="rate_limited"?tx("t_wait"):tx("aiFail"));}
  aiBusy=false;if(view==="typography")renderContent();
}
function weightAvail(g){
  if(q||!g.tokens.length||!g.tokens.every(t=>t.name.startsWith("font-weight-")))return "";
  const fams=ORDER.filter(t=>t.type==="font").map(t=>({t,info:fontInfo(t.value)})).filter(x=>x.info);
  if(!fams.length)return "";
  const has=(info,w)=>!info.weights?null:info.range?(w>=info.range[0]&&w<=info.range[1]):info.weights.includes(w);
  return `<div class="grp-hd" style="margin-top:18px"><h3>${esc(tx("avail"))}</h3><span class="hint">${esc(tx("availHint"))}</span></div>
  <div class="tw"><table class="tt avail"><thead><tr><th></th>${fams.map(f=>`<th>${esc(f.t.name)}<br><span class="th-sub">${esc(f.info.name)}</span></th>`).join("")}</tr></thead><tbody>
  ${g.tokens.map(t=>{const w=parseFloat(resolve(t.value,"base"));return `<tr><td class="code" style="color:var(--e-fg)">${esc(t.name)} <span class="th-sub">${isFinite(w)?w:""}</span></td>${fams.map(f=>{const h=has(f.info,w);return `<td class="av ${h===null?"unk":h?"yes":"no"}">${h===null?"?":h?"✓":"—"}</td>`;}).join("")}</tr>`;}).join("")}
  </tbody></table></div>`;
}
function scalePreview(c){
  const {minVw,maxVw}=S.fluid;if(spvVw==null||spvVw<minVw||spvVw>maxVw)spvVw=maxVw;
  const rows=c.rows.slice().sort((a,b)=>b.step-a.step);
  const val=(n,d)=>M[n]?resolve(M[n].value,"base"):d;
  const presets=[minVw,768,1024,maxVw].filter((v,i,a)=>v>=minVw&&v<=maxVw&&a.indexOf(v)===i);
  return `<div class="spv" id="spv"><div class="grp-hd"><h3>${esc(tx("scalePreview"))}</h3><span class="hint">${esc(tx("spvHint"))}</span></div>
    <div class="spv-ctl"><label class="spv-w">${esc(tx("width"))}<b id="spv-out">${spvVw}px</b><input type="range" id="spv-vw" min="${minVw}" max="${maxVw}" step="1" value="${spvVw}"></label>
      <div class="spv-btns">${presets.map(v=>`<button class="btn" data-act="spv-set" data-v="${v}">${v}</button>`).join("")}</div>
      <input class="field spv-text" id="spv-text" value="${esc(spvText)}" placeholder="${esc(tx("spvText"))}" aria-label="${esc(tx("spvText"))}"></div>
    <div class="spv-list">${rows.map(r=>{const [a,b]=typePx(c,r.step);const body=/^(xs|sm|base|lg|xl)$/.test(r.name);
      return `<div class="spv-row"><div class="spv-meta"><b>type-${esc(r.name)}</b><span class="spv-px" data-a="${a}" data-b="${b}"></span></div><div class="spv-txt" data-a="${a}" data-b="${b}" data-body="${body?1:0}" style="font-family:${esc(val(r.family,"inherit"))};font-weight:${esc(val(r.weight,"400"))};line-height:${esc(val(r.leading,"1.3"))};letter-spacing:${esc(val(r.tracking,"0"))}"></div></div>`;}).join("")}</div></div>`;
}
function updateScalePreview(){
  const box=$("#spv");if(!box)return;const {minVw,maxVw}=S.fluid;
  const k=maxVw>minVw?Math.min(1,Math.max(0,(spvVw-minVw)/(maxVw-minVw))):1;
  $("#spv-out").textContent=spvVw+"px";
  box.querySelectorAll(".spv-px").forEach(el=>{el.textContent=fmtPx(+el.dataset.a+(el.dataset.b-el.dataset.a)*k)+"px";});
  box.querySelectorAll(".spv-txt").forEach(el=>{el.style.fontSize=(+el.dataset.a+(el.dataset.b-el.dataset.a)*k)+"px";el.textContent=spvText||(el.dataset.body==="1"?tx("specBody"):tx("specHead"));});
}
/* ---------- components ---------- */
const t2=(es,en)=>lang==="es"?es:en;
const O=(k,t,l,o,d)=>({k,t,l,o,d});
const opt=(v,es,en)=>[v,es,en||es];
const COMP_GROUPS=[["base","Básicos","Basics"],["forms","Formularios","Forms"],["content","Contenido","Content"],["nav","Navegación","Navigation"],["overlay","Capas","Overlays"],["marketing","Marketing","Marketing"]];
const COMPS=[
 {id:"button",g:"base",def:true,cls:".btn",name:["Botón","Button"],desc:["Acciones y CTAs. Variantes por jerarquía y tres tamaños.","Actions and CTAs. Variants by hierarchy and three sizes."],
  opts:[O("variants","multi",["Variantes","Variants"],[opt("primary","Primario","Primary"),opt("secondary","Secundario","Secondary"),opt("ghost","Fantasma","Ghost")],["primary","secondary","ghost"]),
        O("sizes","multi",["Tamaños","Sizes"],[opt("s","S"),opt("m","M"),opt("l","L")],["s","m","l"]),
        O("radius","radius",["Radio","Radius"],null,"radius-m"),O("shadow","shadow",["Sombra","Shadow"],null,"none"),
        O("weight","select",["Peso","Weight"],[opt("medium","Medium"),opt("semibold","Semibold"),opt("bold","Bold")],"medium"),
        O("upper","toggle",["Mayúsculas","Uppercase"],null,false)]},
 {id:"link",g:"base",def:true,cls:".link",name:["Enlace","Link"],desc:["Enlaces dentro de texto.","Links inside text."],
  opts:[O("color","select",["Color","Color"],[opt("brand","Marca","Brand"),opt("foreground","Texto","Text")],"brand"),O("underline","select",["Subrayado","Underline"],[opt("always","Siempre","Always"),opt("hover","Al pasar","On hover")],"always")]},
 {id:"field",g:"forms",def:true,cls:".field · .input",name:["Campos de formulario","Form fields"],desc:["Input, textarea y select con etiqueta, ayuda y estado de error.","Input, textarea and select with label, hint and error state."],
  opts:[O("style","select",["Estilo","Style"],[opt("outline","Borde","Outline"),opt("filled","Relleno","Filled")],"outline"),O("radius","radius",["Radio","Radius"],null,"radius-m")]},
 {id:"choice",g:"forms",def:false,cls:".check · .switch",name:["Checkbox, radio y switch","Checkbox, radio and switch"],desc:["Selección con el color primario.","Selection controls in the primary color."],opts:[]},
 {id:"card",g:"base",def:true,cls:".card",name:["Tarjeta","Card"],desc:["Contenedor de contenido: servicios, artículos, características.","Content container: services, articles, features."],
  opts:[O("radius","radius",["Radio","Radius"],null,"radius-l"),O("shadow","shadow",["Sombra","Shadow"],null,"none"),O("border","toggle",["Borde","Border"],null,true),O("hover","toggle",["Elevar al pasar","Lift on hover"],null,true)]},
 {id:"badge",g:"base",def:true,cls:".badge",name:["Badge / tag","Badge / tag"],desc:["Etiquetas cortas de estado o categoría.","Short status or category labels."],
  opts:[O("shape","select",["Forma","Shape"],[opt("pill","Píldora","Pill"),opt("rounded","Redondeada","Rounded")],"pill")]},
 {id:"alert",g:"content",def:false,cls:".alert",name:["Alerta","Alert"],desc:["Mensajes de información, éxito, aviso y error.","Info, success, warning and error messages."],
  opts:[O("style","select",["Estilo","Style"],[opt("subtle","Suave","Subtle"),opt("outline","Borde","Outline")],"subtle"),O("radius","radius",["Radio","Radius"],null,"radius-m")]},
 {id:"accordion",g:"content",def:false,cls:".accordion",name:["Acordeón (FAQ)","Accordion (FAQ)"],desc:["Preguntas frecuentes con <details>, sin JavaScript.","FAQ with <details>, no JavaScript."],
  opts:[O("style","select",["Estilo","Style"],[opt("divided","Con líneas","Divided"),opt("boxed","En cajas","Boxed")],"divided"),O("radius","radius",["Radio","Radius"],null,"radius-l")]},
 {id:"tabs",g:"content",def:false,cls:".tabs",name:["Pestañas","Tabs"],desc:["Cambiar entre paneles. Necesita un pequeño script o una isla.","Switch between panels. Needs a small script or an island."],
  opts:[O("style","select",["Estilo","Style"],[opt("underline","Subrayado","Underline"),opt("pill","Píldora","Pill")],"underline"),O("radius","radius",["Radio","Radius"],null,"radius-m")]},
 {id:"table",g:"content",def:false,cls:".data-table",name:["Tabla","Table"],desc:["Datos tabulares con scroll horizontal en móvil.","Tabular data with horizontal scroll on mobile."],
  opts:[O("striped","toggle",["Filas alternas","Striped rows"],null,false)],wide:true},
 {id:"avatar",g:"content",def:false,cls:".avatar",name:["Avatar","Avatar"],desc:["Foto o iniciales de una persona, sola o en grupo.","A person's photo or initials, alone or grouped."],
  opts:[O("shape","select",["Forma","Shape"],[opt("circle","Círculo","Circle"),opt("rounded","Redondeado","Rounded")],"circle")]},
 {id:"navbar",g:"nav",def:true,cls:".site-nav",name:["Navbar","Navbar"],desc:["Cabecera con logo, enlaces y CTA.","Header with logo, links and CTA."],
  opts:[O("style","select",["Fondo","Background"],[opt("solid","Sólido","Solid"),opt("transparent","Transparente","Transparent")],"solid"),O("align","select",["Enlaces","Links"],[opt("right","A la derecha","Right"),opt("center","Centrados","Centered")],"right"),O("sticky","toggle",["Fija al hacer scroll","Sticky"],null,true)],wide:true},
 {id:"footer",g:"nav",def:true,cls:".site-footer",name:["Footer","Footer"],desc:["Pie con columnas de enlaces y aviso legal.","Footer with link columns and legal line."],
  opts:[O("cols","select",["Columnas","Columns"],[opt("3","3"),opt("4","4")],"4"),O("theme","select",["Tema","Theme"],[opt("base","Base"),opt("brand","Brand"),opt("dark","Dark")],"dark")],wide:true},
 {id:"breadcrumb",g:"nav",def:false,cls:".breadcrumb",name:["Breadcrumb","Breadcrumb"],desc:["Ruta de navegación.","Navigation trail."],
  opts:[O("sep","select",["Separador","Separator"],[opt("/","/"),opt("›","›"),opt("·","·")],"/")]},
 {id:"pagination",g:"nav",def:false,cls:".pagination",name:["Paginación","Pagination"],desc:["Navegación entre páginas de un listado.","Navigation between pages of a list."],
  opts:[O("radius","radius",["Radio","Radius"],null,"radius-m")]},
 {id:"modal",g:"overlay",def:false,cls:".modal",name:["Modal","Modal"],desc:["Diálogo sobre la página. Mejor con <dialog> nativo.","Dialog over the page. Best with a native <dialog>."],
  opts:[O("radius","radius",["Radio","Radius"],null,"radius-l")]},
 {id:"tooltip",g:"overlay",def:false,cls:".tooltip",name:["Tooltip","Tooltip"],desc:["Ayuda breve al pasar el ratón o enfocar.","Short help on hover or focus."],
  opts:[O("radius","radius",["Radio","Radius"],null,"radius-s")]},
 {id:"testimonial",g:"marketing",def:false,cls:".testimonial",name:["Testimonio","Testimonial"],desc:["Cita de un cliente con nombre y cargo.","Customer quote with name and role."],
  opts:[O("style","select",["Estilo","Style"],[opt("card","Tarjeta","Card"),opt("quote","Cita grande","Large quote")],"card"),O("radius","radius",["Radio","Radius"],null,"radius-l")]},
 {id:"pricing",g:"marketing",def:false,cls:".pricing",name:["Precios","Pricing"],desc:["Planes con precio, características y CTA.","Plans with price, features and CTA."],
  opts:[O("featured","toggle",["Plan destacado","Featured plan"],null,true),O("radius","radius",["Radio","Radius"],null,"radius-l")],wide:true}
];
const COMP_BY=Object.fromEntries(COMPS.map(c=>[c.id,c]));
function compDefaults(){const enabled={},cfg={};COMPS.forEach(c=>{enabled[c.id]=c.def;cfg[c.id]={};c.opts.forEach(o=>cfg[c.id][o.k]=Array.isArray(o.d)?o.d.slice():o.d);});return {enabled,cfg};}
function ensureComps(d){
  const def=compDefaults();d.components=d.components||def;
  COMPS.forEach(c=>{if(d.components.enabled[c.id]===undefined)d.components.enabled[c.id]=c.def;d.components.cfg[c.id]=d.components.cfg[c.id]||{};c.opts.forEach(o=>{if(d.components.cfg[c.id][o.k]===undefined)d.components.cfg[c.id][o.k]=def.cfg[c.id][o.k];});});
}
const compOn=()=>COMPS.filter(c=>S.components&&S.components.enabled[c.id]);
const cfgOf=id=>(S.components&&S.components.cfg[id])||compDefaults().cfg[id];
const spx=px=>`var(--spacing-${nearestRow(px)})`;
const radV=n=>`var(--${n}, 0.5rem)`;
const shV=n=>!n||n==="none"?"none":`var(--${n})`;
const BP=()=>{const t=M["breakpoint-md"];return t?resolve(t.value,"base"):"48rem";};
const TRANS="background-color var(--duration-fast) var(--ease-standard), border-color var(--duration-fast) var(--ease-standard), color var(--duration-fast) var(--ease-standard), box-shadow var(--duration-fast) var(--ease-standard), transform var(--duration-fast) var(--ease-standard)";
const CSS={
 button:o=>{const v=o.variants||[],s=o.sizes||[];return `.btn {
  display: inline-flex; align-items: center; justify-content: center; gap: ${spx(8)};
  padding: var(--spacing-button-y) var(--spacing-button-x);
  border: var(--border-width) solid transparent; border-radius: ${radV(o.radius)};
  font-family: var(--font-sans); font-size: var(--text-base); font-weight: var(--font-weight-${o.weight||"medium"}); line-height: 1.2;${o.upper?`\n  text-transform: uppercase; letter-spacing: var(--tracking-wide);`:""}
  text-decoration: none; cursor: pointer; box-shadow: ${shV(o.shadow)};
  transition: ${TRANS};
}
.btn:focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; }
.btn:disabled, .btn[aria-disabled="true"] { opacity: 0.5; cursor: not-allowed; }
${v.includes("primary")?`.btn--primary { background: var(--primary); color: var(--primary-foreground); }
.btn--primary:hover { background: var(--primary-hover); }
`:""}${v.includes("secondary")?`.btn--secondary { background: var(--secondary); color: var(--secondary-foreground); border-color: var(--secondary-border); }
.btn--secondary:hover { background: var(--secondary-hover); }
`:""}${v.includes("ghost")?`.btn--ghost { background: transparent; color: var(--foreground); }
.btn--ghost:hover { background: var(--accent); color: var(--accent-foreground); }
`:""}${s.includes("s")?`.btn--s { padding: ${spx(6)} ${spx(12)}; font-size: var(--text-sm); }
`:""}${s.includes("l")?`.btn--l { padding: ${spx(16)} ${spx(32)}; font-size: var(--text-lg); }
`:""}`;},
 link:o=>`.link {
  color: var(--${o.color==="foreground"?"foreground":"brand"});
  text-decoration: ${o.underline==="hover"?"none":"underline"}; text-decoration-thickness: 1px; text-underline-offset: 0.2em;
  transition: ${TRANS};
}
.link:hover { ${o.underline==="hover"?"text-decoration: underline;":"text-decoration-thickness: 2px;"} }
.link:focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; border-radius: 2px; }
`,
 field:o=>`.field { display: flex; flex-direction: column; gap: ${spx(6)}; font-family: var(--font-sans); }
.field__label { font-size: var(--text-sm); font-weight: var(--font-weight-medium); color: var(--foreground); }
.field__hint { font-size: var(--text-xs); color: var(--muted-foreground); }
.input {
  width: 100%; box-sizing: border-box; padding: ${spx(10)} ${spx(12)};
  border: var(--border-width) solid ${o.style==="filled"?"transparent":"var(--input)"}; border-radius: ${radV(o.radius)};
  background: ${o.style==="filled"?"var(--muted)":"transparent"}; color: var(--foreground);
  font: inherit; font-size: var(--text-base); transition: ${TRANS};
}
.input::placeholder { color: var(--muted-foreground); }
.input:focus { outline: none; border-color: var(--ring); box-shadow: 0 0 0 3px color-mix(in oklch, var(--ring) 25%, transparent); }
textarea.input { min-height: 6rem; resize: vertical; }
select.input {
  appearance: none; padding-right: 2.5rem;
  background-image: linear-gradient(45deg, transparent 50%, currentColor 50%), linear-gradient(135deg, currentColor 50%, transparent 50%);
  background-position: calc(100% - 1.15rem) 55%, calc(100% - 0.8rem) 55%; background-size: 0.35rem 0.35rem; background-repeat: no-repeat;
}
.field--error .input { border-color: var(--destructive); }
.field--error .field__hint { color: var(--destructive); }
`,
 choice:()=>`.check { display: inline-flex; align-items: center; gap: ${spx(8)}; font-family: var(--font-sans); font-size: var(--text-sm); color: var(--foreground); cursor: pointer; }
.check input { width: 1.1em; height: 1.1em; margin: 0; accent-color: var(--primary); }
.switch { display: inline-flex; align-items: center; gap: ${spx(8)}; font-family: var(--font-sans); font-size: var(--text-sm); color: var(--foreground); cursor: pointer; }
.switch input { appearance: none; position: relative; width: 2.25em; height: 1.25em; margin: 0; border-radius: 999px; background: var(--input); cursor: pointer; transition: ${TRANS}; }
.switch input::before { content: ""; position: absolute; top: 2px; left: 2px; width: calc(1.25em - 4px); height: calc(1.25em - 4px); border-radius: 50%; background: var(--background); box-shadow: var(--shadow-s); transition: transform var(--duration-fast) var(--ease-standard); }
.switch input:checked { background: var(--primary); }
.switch input:checked::before { transform: translateX(1em); }
.check input:focus-visible, .switch input:focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; }
`,
 card:o=>`.card {
  display: flex; flex-direction: column; gap: var(--spacing-stack-m);
  padding: var(--spacing-card); border-radius: ${radV(o.radius)};
  background: var(--card); color: var(--card-foreground);
  border: ${o.border?"var(--border-width) solid var(--border)":"0"}; box-shadow: ${shV(o.shadow)};
  transition: ${TRANS};
}
.card__title { margin: 0; font-family: var(--font-display); font-size: var(--text-h5, var(--text-lg)); line-height: 1.25; }
.card__body { margin: 0; color: var(--muted-foreground); }
${o.hover?`a.card { text-decoration: none; }
a.card:hover, .card--link:hover { transform: translateY(-2px); box-shadow: var(--shadow-m); }
`:""}`,
 badge:o=>{const v=(n,c)=>`.badge--${n} { background: color-mix(in oklch, var(--${c}) 14%, transparent); color: color-mix(in oklch, var(--${c}) 75%, var(--foreground)); }`;return `.badge {
  display: inline-flex; align-items: center; gap: ${spx(4)}; padding: 0.15em 0.65em;
  border-radius: ${o.shape==="pill"?"var(--radius-pill, 999px)":"var(--radius-s, 0.25rem)"};
  background: var(--tag); color: var(--tag-foreground);
  font-family: var(--font-sans); font-size: var(--text-xs); font-weight: var(--font-weight-medium); line-height: 1.5;
}
${v("brand","brand")}
${v("success","success")}
${v("warning","warning")}
${v("destructive","destructive")}
`;},
 alert:o=>{const v=(n,c)=>o.style==="outline"?`.alert--${n} { border-color: var(--${c}); }\n.alert--${n} .alert__title { color: color-mix(in oklch, var(--${c}) 80%, var(--foreground)); }`:`.alert--${n} { background: color-mix(in oklch, var(--${c}) 10%, var(--background)); border-color: color-mix(in oklch, var(--${c}) 35%, transparent); }`;return `.alert {
  display: flex; flex-direction: column; gap: 2px; padding: ${spx(12)} ${spx(16)};
  border: var(--border-width) solid var(--border); border-radius: ${radV(o.radius)};
  background: transparent; color: var(--foreground); font-family: var(--font-sans); font-size: var(--text-sm); line-height: 1.5;
}
.alert__title { margin: 0; font-weight: var(--font-weight-semibold); }
.alert p { margin: 0; color: var(--muted-foreground); }
${v("info","color-info")}
${v("success","success")}
${v("warning","warning")}
${v("destructive","destructive")}
`;},
 accordion:o=>{const boxed=o.style==="boxed";return `.accordion { display: flex; flex-direction: column; gap: ${boxed?spx(8):"0"}; font-family: var(--font-sans); }
.accordion__item { ${boxed?`border: var(--border-width) solid var(--border); border-radius: ${radV(o.radius)}; background: var(--card);`:"border-bottom: var(--border-width) solid var(--divider);"} }
.accordion__item summary {
  display: flex; align-items: center; justify-content: space-between; gap: ${spx(16)};
  padding: ${spx(16)} ${boxed?spx(20):"0"}; list-style: none; cursor: pointer;
  font-size: var(--text-base); font-weight: var(--font-weight-medium); color: var(--foreground);
}
.accordion__item summary::-webkit-details-marker { display: none; }
.accordion__item summary::after { content: "+"; font-size: 1.3em; line-height: 1; color: var(--muted-foreground); transition: transform var(--duration-fast) var(--ease-standard); }
.accordion__item[open] summary::after { transform: rotate(45deg); }
.accordion__item summary:focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; }
.accordion__panel { padding: 0 ${boxed?spx(20):"0"} ${spx(16)}; color: var(--muted-foreground); font-size: var(--text-sm); line-height: 1.6; }
`;},
 tabs:o=>{const pill=o.style==="pill";return `.tabs { font-family: var(--font-sans); }
.tabs__list { display: ${pill?"inline-flex":"flex"}; gap: ${pill?"4px":spx(24)}; ${pill?`padding: 4px; border-radius: ${radV(o.radius)}; background: var(--muted);`:"border-bottom: var(--border-width) solid var(--divider);"} }
.tabs__tab {
  appearance: none; border: 0; background: none; cursor: pointer; font: inherit;
  font-size: var(--text-sm); font-weight: var(--font-weight-medium); color: var(--muted-foreground);
  ${pill?`padding: ${spx(6)} ${spx(14)}; border-radius: ${radV(o.radius)};`:`padding: ${spx(10)} 0; margin-bottom: -1px; border-bottom: 2px solid transparent;`}
  transition: ${TRANS};
}
.tabs__tab:hover { color: var(--foreground); }
.tabs__tab[aria-selected="true"] { color: var(--foreground); ${pill?"background: var(--background); box-shadow: var(--shadow-s);":"border-bottom-color: var(--primary);"} }
.tabs__tab:focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; }
.tabs__panel { padding-top: ${spx(16)}; color: var(--muted-foreground); font-size: var(--text-sm); }
`;},
 table:o=>`.data-table-wrap { overflow-x: auto; }
.data-table { width: 100%; border-collapse: collapse; font-family: var(--font-sans); font-size: var(--text-sm); }
.data-table th { padding: ${spx(10)} ${spx(12)}; text-align: left; font-weight: var(--font-weight-semibold); color: var(--muted-foreground); border-bottom: var(--border-width) solid var(--border); white-space: nowrap; }
.data-table td { padding: ${spx(10)} ${spx(12)}; color: var(--foreground); border-bottom: var(--border-width) solid var(--divider); }
${o.striped?".data-table tbody tr:nth-child(even) td { background: var(--muted); }\n":""}`,
 avatar:o=>`.avatar {
  display: inline-grid; place-items: center; width: 2.5rem; height: 2.5rem; overflow: hidden; flex: none;
  border-radius: ${o.shape==="circle"?"50%":"var(--radius-m, 0.5rem)"}; background: var(--muted); color: var(--foreground);
  font-family: var(--font-sans); font-size: var(--text-sm); font-weight: var(--font-weight-semibold);
}
.avatar img { width: 100%; height: 100%; object-fit: cover; }
.avatar--s { width: 2rem; height: 2rem; font-size: var(--text-xs); }
.avatar--l { width: 3.5rem; height: 3.5rem; font-size: var(--text-base); }
.avatar-group { display: flex; }
.avatar-group .avatar + .avatar { margin-left: -0.5rem; box-shadow: 0 0 0 2px var(--background); }
`,
 navbar:o=>`.site-nav {${o.sticky?" position: sticky; top: 0;":""} z-index: var(--z-header); background: ${o.style==="solid"?"var(--background)":"transparent"};${o.style==="solid"?" border-bottom: var(--border-width) solid var(--divider);":""} font-family: var(--font-sans); }
.site-nav__inner { display: flex; align-items: center; justify-content: space-between; gap: ${spx(24)}; max-width: calc(var(--container-main) + 2 * var(--spacing-gutter)); margin-inline: auto; padding: ${spx(16)} var(--spacing-gutter); }
.site-nav__logo { font-family: var(--font-display); font-size: var(--text-lg); font-weight: var(--font-weight-bold); color: var(--foreground); text-decoration: none; }
.site-nav__links { display: flex; gap: ${spx(24)}; margin: 0; padding: 0; list-style: none;${o.align==="center"?" flex: 1; justify-content: center;":" margin-left: auto;"} }
.site-nav__links a { color: var(--muted-foreground); font-size: var(--text-sm); font-weight: var(--font-weight-medium); text-decoration: none; transition: ${TRANS}; }
.site-nav__links a:hover, .site-nav__links a[aria-current="page"] { color: var(--foreground); }
@media (max-width: ${BP()}) { .site-nav__links { display: none; } }
`,
 footer:o=>`.site-footer { background: var(--background); color: var(--foreground); font-family: var(--font-sans); border-top: var(--border-width) solid var(--divider); }
.site-footer__inner { display: grid; grid-template-columns: repeat(${o.cols||4}, minmax(0, 1fr)); gap: var(--spacing-grid); max-width: calc(var(--container-main) + 2 * var(--spacing-gutter)); margin-inline: auto; padding: var(--spacing-section-s) var(--spacing-gutter) ${spx(24)}; }
.site-footer__title { margin: 0 0 ${spx(12)}; font-size: var(--text-xs); font-weight: var(--font-weight-semibold); letter-spacing: var(--tracking-wide); text-transform: uppercase; color: var(--muted-foreground); }
.site-footer ul { display: flex; flex-direction: column; gap: ${spx(8)}; margin: 0; padding: 0; list-style: none; font-size: var(--text-sm); }
.site-footer a { color: var(--foreground); text-decoration: none; opacity: 0.85; }
.site-footer a:hover { opacity: 1; text-decoration: underline; }
.site-footer__legal { grid-column: 1 / -1; padding-top: ${spx(24)}; border-top: var(--border-width) solid var(--divider); font-size: var(--text-xs); color: var(--muted-foreground); }
@media (max-width: ${BP()}) { .site-footer__inner { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
`,
 breadcrumb:o=>`.breadcrumb ol { display: flex; flex-wrap: wrap; gap: ${spx(8)}; margin: 0; padding: 0; list-style: none; font-family: var(--font-sans); font-size: var(--text-sm); color: var(--muted-foreground); }
.breadcrumb li + li::before { content: "${o.sep||"/"}"; margin-right: ${spx(8)}; color: var(--muted-foreground); }
.breadcrumb a { color: inherit; text-decoration: none; }
.breadcrumb a:hover { color: var(--foreground); text-decoration: underline; }
.breadcrumb [aria-current="page"] { color: var(--foreground); }
`,
 pagination:o=>`.pagination { display: flex; flex-wrap: wrap; gap: ${spx(4)}; margin: 0; padding: 0; list-style: none; font-family: var(--font-sans); }
.pagination a { display: inline-grid; place-items: center; min-width: 2.25rem; height: 2.25rem; padding: 0 ${spx(8)}; border-radius: ${radV(o.radius)}; color: var(--foreground); font-size: var(--text-sm); text-decoration: none; transition: ${TRANS}; }
.pagination a:hover { background: var(--accent); }
.pagination a[aria-current="page"] { background: var(--primary); color: var(--primary-foreground); }
.pagination a:focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; }
`,
 modal:o=>`.modal { position: fixed; inset: 0; z-index: var(--z-modal); display: grid; place-items: center; padding: var(--spacing-gutter); background: color-mix(in oklch, black 50%, transparent); }
.modal__panel { display: flex; flex-direction: column; gap: var(--spacing-stack-m); width: min(100%, var(--container-s)); padding: var(--spacing-card); border-radius: ${radV(o.radius)}; background: var(--card); color: var(--card-foreground); box-shadow: var(--shadow-xl); font-family: var(--font-sans); }
.modal__title { margin: 0; font-family: var(--font-display); font-size: var(--text-h5, var(--text-lg)); }
.modal__panel p { margin: 0; color: var(--muted-foreground); }
.modal__actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: var(--spacing-buttons); }
`,
 tooltip:o=>`.tooltip { position: relative; display: inline-flex; }
.tooltip__bubble { position: absolute; bottom: calc(100% + 8px); left: 50%; transform: translateX(-50%); z-index: var(--z-dropdown); padding: ${spx(6)} ${spx(10)}; border-radius: ${radV(o.radius)}; background: var(--foreground); color: var(--background); font-family: var(--font-sans); font-size: var(--text-xs); white-space: nowrap; box-shadow: var(--shadow-m); opacity: 0; pointer-events: none; transition: opacity var(--duration-fast) var(--ease-standard); }
.tooltip:hover .tooltip__bubble, .tooltip:focus-within .tooltip__bubble, .tooltip--open .tooltip__bubble { opacity: 1; }
`,
 testimonial:o=>{const card=o.style==="card";return `.testimonial { display: flex; flex-direction: column; gap: var(--spacing-stack-m); margin: 0;${card?` padding: var(--spacing-card); border-radius: ${radV(o.radius)}; background: var(--card); border: var(--border-width) solid var(--border);`:""} font-family: var(--font-sans); }
.testimonial__quote { margin: 0; font-family: var(--font-display); font-size: ${card?"var(--text-lg)":"var(--text-h4, var(--text-xl))"}; line-height: 1.35; color: var(--foreground); }
.testimonial__author { display: flex; align-items: center; gap: ${spx(12)}; font-size: var(--text-sm); }
.testimonial__avatar { display: grid; place-items: center; width: 2.5rem; height: 2.5rem; border-radius: 50%; background: var(--muted); font-weight: var(--font-weight-semibold); overflow: hidden; }
.testimonial__name { display: block; font-weight: var(--font-weight-semibold); color: var(--foreground); }
.testimonial__role { display: block; color: var(--muted-foreground); }
`;},
 pricing:o=>`.pricing { display: grid; grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr)); gap: var(--spacing-grid); font-family: var(--font-sans); }
.pricing__plan { display: flex; flex-direction: column; gap: var(--spacing-stack-m); padding: var(--spacing-card); border-radius: ${radV(o.radius)}; border: var(--border-width) solid var(--border); background: var(--card); color: var(--card-foreground); }
${o.featured?".pricing__plan--featured { border-color: var(--primary); box-shadow: var(--shadow-l); }\n":""}.pricing__name { margin: 0; font-size: var(--text-base); font-weight: var(--font-weight-semibold); }
.pricing__price { margin: 0; font-family: var(--font-display); font-size: var(--text-h2, var(--text-xl)); line-height: 1; }
.pricing__price small { font-family: var(--font-sans); font-size: var(--text-sm); color: var(--muted-foreground); }
.pricing__features { display: flex; flex-direction: column; gap: ${spx(8)}; margin: 0; padding: 0; list-style: none; font-size: var(--text-sm); color: var(--muted-foreground); }
.pricing__features li::before { content: "✓"; margin-right: ${spx(8)}; color: var(--primary); }
.pricing__plan .btn { margin-top: auto; }
`
};
const HTML={
 button:o=>{const v=o.variants||[],s=o.sizes||[];const lab={primary:t2("Empezar","Get started"),secondary:t2("Ver más","Learn more"),ghost:t2("Cancelar","Cancel")};
  let h=v.map(x=>`<button class="btn btn--${x}">${lab[x]}</button>`).join("\n");
  if(v[0]&&s.length)h+="\n"+["s","m","l"].filter(z=>z==="m"||s.includes(z)).map(z=>`<button class="btn btn--${v[0]}${z==="m"?"":" btn--"+z}">${z.toUpperCase()}</button>`).join("\n");
  if(v[0])h+=`\n<button class="btn btn--${v[0]}" disabled>${t2("Desactivado","Disabled")}</button>`;return h;},
 link:()=>`<p>${t2("Lee la","Read the")} <a class="link" href="#">${t2("guía completa","full guide")}</a> ${t2("antes de empezar.","before you start.")}</p>`,
 field:()=>`<div class="field">
  <label class="field__label" for="email">Email</label>
  <input class="input" id="email" type="email" placeholder="${t2("nombre@correo.com","name@email.com")}">
  <span class="field__hint">${t2("Nunca compartiremos tu email.","We'll never share your email.")}</span>
</div>
<div class="field">
  <label class="field__label" for="topic">${t2("Asunto","Topic")}</label>
  <select class="input" id="topic"><option>${t2("Presupuesto","Quote")}</option><option>${t2("Soporte","Support")}</option></select>
</div>
<div class="field field--error">
  <label class="field__label" for="msg">${t2("Mensaje","Message")}</label>
  <textarea class="input" id="msg" placeholder="${t2("Cuéntanos tu proyecto","Tell us about your project")}"></textarea>
  <span class="field__hint">${t2("Este campo es obligatorio.","This field is required.")}</span>
</div>`,
 choice:()=>`<label class="check"><input type="checkbox" checked> ${t2("Acepto la política de privacidad","I accept the privacy policy")}</label>
<label class="check"><input type="radio" name="plan" checked> ${t2("Mensual","Monthly")}</label>
<label class="check"><input type="radio" name="plan"> ${t2("Anual","Yearly")}</label>
<label class="switch"><input type="checkbox" role="switch" checked> ${t2("Notificaciones","Notifications")}</label>`,
 card:o=>`<${o.hover?'a class="card" href="#"':'article class="card"'}>
  <h3 class="card__title">${t2("Diseño web","Web design")}</h3>
  <p class="card__body">${t2("Sitios rápidos y accesibles, construidos sobre tu design system.","Fast, accessible sites built on your design system.")}</p>
</${o.hover?"a":"article"}>`,
 badge:()=>`<span class="badge">${t2("Nuevo","New")}</span>
<span class="badge badge--brand">${t2("Destacado","Featured")}</span>
<span class="badge badge--success">${t2("Activo","Active")}</span>
<span class="badge badge--warning">${t2("Pendiente","Pending")}</span>
<span class="badge badge--destructive">${t2("Agotado","Sold out")}</span>`,
 alert:()=>[["info",t2("Información","Info"),t2("Tu cuenta se renueva el 1 de diciembre.","Your plan renews on December 1.")],["success",t2("Enviado","Sent"),t2("Te responderemos en 24 horas.","We'll reply within 24 hours.")],["warning",t2("Atención","Heads up"),t2("Quedan 2 plazas.","Only 2 spots left.")],["destructive","Error",t2("No se pudo enviar el formulario.","The form couldn't be sent.")]].map(([v,a,b])=>`<div class="alert alert--${v}" role="${v==="destructive"?"alert":"status"}"><p class="alert__title">${a}</p><p>${b}</p></div>`).join("\n"),
 accordion:()=>`<div class="accordion">
  <details class="accordion__item" open><summary>${t2("¿Cuánto tarda un proyecto?","How long does a project take?")}</summary><div class="accordion__panel">${t2("Entre 4 y 8 semanas, según el alcance.","Between 4 and 8 weeks, depending on scope.")}</div></details>
  <details class="accordion__item"><summary>${t2("¿Trabajáis con Astro y Next.js?","Do you work with Astro and Next.js?")}</summary><div class="accordion__panel">${t2("Sí, con los dos.","Yes, with both.")}</div></details>
  <details class="accordion__item"><summary>${t2("¿Incluye mantenimiento?","Is maintenance included?")}</summary><div class="accordion__panel">${t2("Los tres primeros meses.","For the first three months.")}</div></details>
</div>`,
 tabs:()=>`<div class="tabs">
  <div class="tabs__list" role="tablist">
    <button class="tabs__tab" role="tab" aria-selected="true">${t2("Diseño","Design")}</button>
    <button class="tabs__tab" role="tab" aria-selected="false">${t2("Desarrollo","Development")}</button>
    <button class="tabs__tab" role="tab" aria-selected="false">SEO</button>
  </div>
  <div class="tabs__panel" role="tabpanel">${t2("Contenido del panel activo.","Content of the active panel.")}</div>
</div>`,
 table:()=>`<div class="data-table-wrap"><table class="data-table">
  <thead><tr><th>${t2("Plan","Plan")}</th><th>${t2("Páginas","Pages")}</th><th>${t2("Precio","Price")}</th></tr></thead>
  <tbody><tr><td>Starter</td><td>5</td><td>1.200 €</td></tr><tr><td>Pro</td><td>12</td><td>2.900 €</td></tr><tr><td>Studio</td><td>${t2("Ilimitadas","Unlimited")}</td><td>${t2("A medida","Custom")}</td></tr></tbody>
</table></div>`,
 avatar:()=>`<span class="avatar avatar--s">AL</span>
<span class="avatar">MR</span>
<span class="avatar avatar--l">JP</span>
<div class="avatar-group"><span class="avatar">AL</span><span class="avatar">MR</span><span class="avatar">+3</span></div>`,
 navbar:()=>`<header class="site-nav">
  <nav class="site-nav__inner" aria-label="${t2("Principal","Main")}">
    <a class="site-nav__logo" href="/">${esc(S.name)}</a>
    <ul class="site-nav__links">
      <li><a href="#" aria-current="page">${t2("Inicio","Home")}</a></li>
      <li><a href="#">${t2("Servicios","Services")}</a></li>
      <li><a href="#">${t2("Proyectos","Work")}</a></li>
      <li><a href="#">${t2("Contacto","Contact")}</a></li>
    </ul>
    <a class="btn btn--primary btn--s" href="#">${t2("Hablemos","Let's talk")}</a>
  </nav>
</header>`,
 footer:o=>{const cols=[[t2("Estudio","Studio"),[t2("Nosotros","About"),t2("Equipo","Team"),t2("Empleo","Careers")]],[t2("Servicios","Services"),[t2("Diseño web","Web design"),"Branding","SEO"]],[t2("Recursos","Resources"),["Blog",t2("Guías","Guides"),"FAQ"]],[t2("Contacto","Contact"),["hola@"+(slug(S.name)||"studio")+".com","Instagram","LinkedIn"]]].slice(0,+o.cols||4);
  return `<footer class="site-footer${o.theme&&o.theme!=="base"?" theme-"+o.theme:""}">
  <div class="site-footer__inner">
${cols.map(([h,l])=>`    <div>\n      <p class="site-footer__title">${h}</p>\n      <ul>${l.map(x=>`<li><a href="#">${x}</a></li>`).join("")}</ul>\n    </div>`).join("\n")}
    <p class="site-footer__legal">© ${new Date().getFullYear()} ${esc(S.name)} · ${t2("Aviso legal · Privacidad","Legal · Privacy")}</p>
  </div>
</footer>`;},
 breadcrumb:()=>`<nav class="breadcrumb" aria-label="Breadcrumb"><ol>
  <li><a href="/">${t2("Inicio","Home")}</a></li><li><a href="#">${t2("Proyectos","Work")}</a></li><li><span aria-current="page">${t2("Casa Verde","Green House")}</span></li>
</ol></nav>`,
 pagination:()=>`<nav aria-label="${t2("Paginación","Pagination")}"><ul class="pagination">
  <li><a href="#" aria-label="${t2("Anterior","Previous")}">‹</a></li><li><a href="#">1</a></li><li><a href="#" aria-current="page">2</a></li><li><a href="#">3</a></li><li><a href="#" aria-label="${t2("Siguiente","Next")}">›</a></li>
</ul></nav>`,
 modal:()=>`<div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
  <div class="modal__panel">
    <h2 class="modal__title" id="modal-title">${t2("¿Eliminar el proyecto?","Delete the project?")}</h2>
    <p>${t2("Esta acción no se puede deshacer.","This action can't be undone.")}</p>
    <div class="modal__actions"><button class="btn btn--secondary">${t2("Cancelar","Cancel")}</button><button class="btn btn--primary">${t2("Eliminar","Delete")}</button></div>
  </div>
</div>`,
 tooltip:()=>`<span class="tooltip tooltip--open"><button class="btn btn--secondary btn--s" aria-describedby="tip-1">${t2("Pasa por aquí","Hover me")}</button><span class="tooltip__bubble" role="tooltip" id="tip-1">${t2("Incluye IVA","Tax included")}</span></span>`,
 testimonial:()=>`<figure class="testimonial">
  <blockquote class="testimonial__quote">${t2("«Pasamos de una web lenta a una que convierte el doble. Y el equipo lo actualiza sin ayuda.»","“We went from a slow site to one that converts twice as much. And the team updates it on their own.”")}</blockquote>
  <figcaption class="testimonial__author"><span class="testimonial__avatar">LM</span><span><span class="testimonial__name">Laura Martín</span><span class="testimonial__role">${t2("Directora de marketing","Head of marketing")}</span></span></figcaption>
</figure>`,
 pricing:o=>{const plan=(n,p,f,feat)=>`  <article class="pricing__plan${feat?" pricing__plan--featured":""}">
    <h3 class="pricing__name">${n}</h3>
    <p class="pricing__price">${p} <small>${t2("/ proyecto","/ project")}</small></p>
    <ul class="pricing__features">${f.map(x=>`<li>${x}</li>`).join("")}</ul>
    <a class="btn ${feat?"btn--primary":"btn--secondary"}" href="#">${t2("Elegir","Choose")}</a>
  </article>`;
  return `<div class="pricing">
${plan("Starter","1.200 €",[t2("5 páginas","5 pages"),t2("Design system","Design system"),t2("1 revisión","1 revision")],false)}
${plan("Pro","2.900 €",[t2("12 páginas","12 pages"),"CMS",t2("3 revisiones","3 revisions")],!!o.featured)}
</div>`;}
};
function compCss(id){return CSS[id](cfgOf(id));}
function compCssAll(){return compOn().map(c=>`/* ${c.name[lang==="es"?0:1]} */\n${compCss(c.id)}`).join("\n");}
function compHtml(id){return HTML[id](cfgOf(id));}
const tokensIn=css=>[...new Set([...css.matchAll(/var\(--([\w-]+)/g)].map(m=>m[1]))];
function componentsCssFile(){
  const tw=S.settings.stack==="tailwind";
  const body=compCssAll();
  return `/* ${S.name} · ${t2("componentes","components")}
 * ${C("gen")} · ${today()}
 * ${t2("Impórtalo después de los tokens. Usa las clases tal cual (.btn, .card…).","Import it after the tokens. Use the classes as they are (.btn, .card…).")}
 */
${tw?`@layer components {\n${body.replace(/^/gm,"  ").replace(/^  $/gm,"")}\n}\n`:body}`;
}
function compDesignSection(){
  const on=compOn();if(!on.length)return "";
  const fw=S.settings.framework,tw=S.settings.stack==="tailwind";
  const path=fw==="next"?"app/components.css":"src/styles/components.css";
  return `## Components

${t2(`Recetas en \`${path}\`. Reglas:`,`Recipes in \`${path}\`. Rules:`)}

- ${t2("Si el componente está en esta lista, usa sus clases tal cual. No lo recrees con utilidades sueltas.","If a component is on this list, use its classes as they are. Don't rebuild it with loose utilities.")}
- ${t2("Para un componente nuevo, propón primero su receta (variantes, estados y tokens) y añádela a `components.css`.","For a new component, propose its recipe first (variants, states and tokens) and add it to `components.css`.")}
- ${t2("En React/JSX, cambia `class` por `className` y `for` por `htmlFor`.","In React/JSX, use `className` for `class` and `htmlFor` for `for`.")}${fw==="next"?`\n- ${t2("Para primitivas de aplicación (dialog, dropdown, combobox) puedes usar shadcn/ui: hereda estos tokens porque comparten nombres.","For app primitives (dialog, dropdown, combobox) you can use shadcn/ui: it inherits these tokens because they share names.")}`:""}${tw?`\n- ${t2("Puedes añadir utilidades de Tailwind para el layout alrededor (márgenes, grid), no para cambiar el aspecto del componente.","You can add Tailwind utilities for the surrounding layout (margins, grid), not to change the component's look.")}`:""}

${on.map(c=>{const o=cfgOf(c.id);const parts=c.opts.filter(x=>x.t!=="radius"&&x.t!=="shadow").map(x=>{const v=o[x.k];const lab=x.l[lang==="es"?0:1];if(x.t==="toggle")return `${lab}: ${v?t2("sí","yes"):"no"}`;if(x.t==="multi")return `${lab}: ${(v||[]).join(", ")}`;const op=(x.o||[]).find(z=>z[0]===String(v));return `${lab}: ${op?(lang==="es"?op[1]:op[2]):v}`;});
  const rr=c.opts.filter(x=>x.t==="radius"||x.t==="shadow").map(x=>`${x.l[lang==="es"?0:1]}: \`${o[x.k]}\``);
  return `### ${c.name[lang==="es"?0:1]} · \`${c.cls}\`

${c.desc[lang==="es"?0:1]}${parts.concat(rr).length?`\n\n${parts.concat(rr).join(" · ")}`:""}

\`\`\`html
${compHtml(c.id)}
\`\`\`

${t2("Tokens","Tokens")}: ${tokensIn(compCss(c.id)).map(n=>"`"+n+"`").join(", ")}
`;}).join("\n")}`;
}
function renderComponents(){
  if(!S.components)ensureComps(S);
  const en=S.components.enabled;
  const fw=S.settings.framework;
  const chips=COMP_GROUPS.map(([g,es,enl])=>{const list=COMPS.filter(c=>c.g===g);return `<div class="cg"><span class="lbl">${esc(lang==="es"?es:enl)}</span><div class="cg-list">${list.map(c=>`<label class="cchip${en[c.id]?" on":""}"><input type="checkbox" data-path="components.enabled.${c.id}"${en[c.id]?" checked":""}${RO()?" disabled":""}><span>${esc(c.name[lang==="es"?0:1])}</span></label>`).join("")}</div></div>`;}).join("");
  const optCtl=(c,x)=>{const o=cfgOf(c.id),path=`components.cfg.${c.id}.${x.k}`,lab=esc(x.l[lang==="es"?0:1]);
    if(x.t==="toggle")return `<label class="copt-tog"><input type="checkbox" data-path="${path}"${o[x.k]?" checked":""}><span>${lab}</span></label>`;
    if(x.t==="multi")return `<div class="copt"><span>${lab}</span><div class="copt-multi">${x.o.map(([v,es,enl])=>`<label class="mchip${(o[x.k]||[]).includes(v)?" on":""}"><input type="checkbox" data-f="cmulti" data-path="${path}" data-v="${esc(v)}"${(o[x.k]||[]).includes(v)?" checked":""}><span>${esc(lang==="es"?es:enl)}</span></label>`).join("")}</div></div>`;
    let ops;
    if(x.t==="radius")ops=ORDER.filter(t=>t.name.startsWith("radius-")).map(t=>[t.name,t.name.replace("radius-","")+" · "+resolve(t.value,"base")]);
    else if(x.t==="shadow")ops=[["none",t2("Ninguna","None")],...ORDER.filter(t=>t.type==="shadow").map(t=>[t.name,t.name.replace("shadow-","")])];
    else ops=x.o.map(([v,es,enl])=>[v,lang==="es"?es:enl]);
    const cur=String(o[x.k]);if(!ops.some(([v])=>v===cur))ops.push([cur,cur]);
    return `<label class="copt"><span>${lab}</span><select class="field" data-path="${path}">${ops.map(([v,l])=>`<option value="${esc(v)}"${v===cur?" selected":""}>${esc(l)}</option>`).join("")}</select></label>`;};
  const cards=compOn().map(c=>`<section class="ccard" id="comp-${c.id}">
    <div class="ccard-hd"><div><h3>${esc(c.name[lang==="es"?0:1])} <code>${esc(c.cls)}</code></h3><p>${esc(c.desc[lang==="es"?0:1])}</p></div></div>
    ${c.opts.length?`<div class="copts">${c.opts.map(x=>optCtl(c,x)).join("")}</div>`:""}
    <div class="cprev${c.wide?" wide":""}">${MODES.map(m=>`<div class="cpanel-wrap"><span class="lbl">${m.label}</span><div class="cpanel theme-${m.id} cp-${c.id}">${compHtml(c.id)}</div></div>`).join("")}</div>
  </section>`).join("");
  return `<div class="pv">
    <div class="cpick">${chips}</div>
    ${fw==="next"?`<p class="cnote">${esc(t2("En Next.js también puedes instalar componentes de shadcn/ui: heredan tus tokens porque usan los mismos nombres. Estas recetas cubren sobre todo los componentes de marketing.","In Next.js you can also install shadcn/ui components: they inherit your tokens because they use the same names. These recipes mainly cover marketing components."))}</p>`:""}
    ${cards||`<div class="empty">${esc(t2("Marca arriba los componentes que necesita este proyecto.","Tick the components this project needs above."))}</div>`}
  </div>`;
}

/* ---------- assistant (step-by-step through the editor's sections) ---------- */
let wz=null;
const WZ_STEPS=["primitives","schemes","typography","spacing","layout","ui","components","summary"];
const WZT={
es:{title:"Asistente",step:(i,n)=>`Paso ${i} de ${n}`,next:"Siguiente",back:"Atrás",finish:"Crear proyecto",cancel:"Cancelar",summary:"Resumen",
  what:"Qué es",preview:"Vista previa",later:"Todo lo que elijas aquí se puede ajustar después en modo manual, sección por sección.",
  ex_primitives:"Son los valores en bruto del sistema: los colores de la marca y sus escalas, del 50 (muy claro) al 950 (muy oscuro). No se usan directamente en la web: son la materia prima del resto de secciones. Aquí solo eliges los colores de partida y las escalas se generan solas.",
  ex_schemes:"Dan un papel a cada color: fondo, texto, bordes, botón principal… Cada papel tiene un valor en cada tema (Base, Brand y Dark), y una sección de la web cambia de tema con una sola clase. Así los componentes no cambian de código cuando cambian de color.",
  ex_typography:"Las familias de letra y la escala de tamaños. Los tamaños son fluidos: crecen entre móvil y desktop sin necesidad de breakpoints. El ratio indica cuánto más grande es cada nivel que el anterior: cuanto más alto, más destacan los títulos.",
  ex_spacing:"Márgenes y separaciones salen de una escala fija en lugar de valores sueltos, para que todo tenga el mismo ritmo. Encima de la escala hay tokens con intención (padding de sección, separación entre título y texto…), que son los que se usan al construir.",
  ex_layout:"El ancho máximo del contenido y el margen lateral de la página. Deciden cuánto respira la web en pantallas grandes y cuánto espacio queda a los lados en móvil.",
  ex_ui:"Los detalles de forma: radio de las esquinas, sombras, grosor de los bordes y velocidad de las animaciones. Son pequeños, pero marcan mucho el carácter.",
  ex_components:"Las piezas que se repiten en la web. Marca las que necesita este proyecto: cada una se exporta como receta para que Claude la construya siempre igual. Sus variantes se ajustan después en la sección Componentes.",
  ex_summary:"Esto es lo que se va a crear. Revisa la vista previa en los tres temas y crea el proyecto.",
  q_name:"Nombre del proyecto",q_brand1:"Color principal de la marca",q_brand1h:"El que identifica a la marca. Se usa en botones, enlaces y detalles.",
  q_brand2:"Segundo color",q_brand2h:"Opcional: un acento para ilustraciones, gráficos o secciones especiales.",q_brand2on:"La marca tiene un segundo color",
  q_neutral:"Tono de los grises",q_neutralh:"Los grises de textos, fondos y bordes. Un toque cálido o frío los acerca a la marca.",n_warm:"Cálido",n_neutral:"Neutro",n_cool:"Frío",
  q_brandMode:"Tema Brand",q_brandModeh:"Para secciones destacadas de la web.",bm_soft:"Suave",bm_softd:"Fondo con un tinte claro de la marca",bm_intense:"Intenso",bm_intensed:"Fondo del color de la marca y texto blanco",
  q_darkMode:"Tema Dark",dm_tinted:"Con tinte de marca",dm_tintedd:"Fondo muy oscuro del color de la marca",dm_neutral:"Neutro",dm_neutrald:"Fondo gris casi negro",
  q_primary:"Botón principal",pr_brand:"Color de marca",pr_dark:"Oscuro",pr_darkd:"Negro en claro, blanco en oscuro",
  contrastOk:"Todos los textos principales son legibles en los tres temas (WCAG AA).",contrastBad:n=>`${n} ${n===1?"combinación no llega":"combinaciones no llegan"} al contraste mínimo. Puedes revisarlas después en Color Schemes.`,
  q_pair:"Combinación de fuentes",q_pairh:"Títulos + texto. Elige una o define las dos abajo.",q_display:"Títulos",q_body:"Texto",
  q_base:"Tamaño del texto en desktop",q_baseh:"En móvil siempre parte de 16px.",q_ratio:"Contraste entre niveles",r_subtle:"Sutil",r_balanced:"Equilibrado",r_marked:"Marcado",r_dramatic:"Dramático",
  q_spSystem:"Sistema de espaciado",q_spNaming:"Cómo se nombran los tokens",q_spFluid:"Que los espacios crezcan de móvil a desktop",
  q_container:"Ancho máximo del contenido",c_narrow:"Estrecho",c_standard:"Estándar",c_wide:"Amplio",c_full:"Muy amplio",
  q_gutter:"Margen lateral",g_compact:"Compacto",g_standard:"Estándar",g_wide:"Amplio",
  q_radius:"Esquinas",q_shadows:"Sombras",q_border:"Grosor de bordes",q_motion:"Animaciones",m_fast:"Rápidas",m_normal:"Normales",m_slow:"Pausadas",
  q_comps:"Componentes del proyecto",created:n=>`«${n}» creado con el asistente`},
en:{title:"Assistant",step:(i,n)=>`Step ${i} of ${n}`,next:"Next",back:"Back",finish:"Create project",cancel:"Cancel",summary:"Summary",
  what:"What it is",preview:"Preview",later:"Everything you choose here can be adjusted later in manual mode, section by section.",
  ex_primitives:"The raw values of the system: the brand colors and their scales, from 50 (very light) to 950 (very dark). They aren't used directly on the site: they're the raw material for the other sections. Here you only pick the starting colors and the scales are generated for you.",
  ex_schemes:"They give each color a role: background, text, borders, primary button… Each role has a value in each theme (Base, Brand and Dark), and a section of the site switches theme with a single class. That way components don't change code when they change color.",
  ex_typography:"The typefaces and the size scale. Sizes are fluid: they grow between mobile and desktop without breakpoints. The ratio says how much bigger each level is than the previous one: the higher it is, the more headings stand out.",
  ex_spacing:"Margins and gaps come from a fixed scale instead of loose values, so everything shares the same rhythm. On top of the scale there are intent-based tokens (section padding, gap between heading and text…), which are the ones used when building.",
  ex_layout:"The maximum content width and the page's side margin. They decide how much the site breathes on large screens and how much room is left at the sides on mobile.",
  ex_ui:"The shape details: corner radius, shadows, border width and animation speed. Small, but they set a lot of the character.",
  ex_components:"The pieces that repeat across the site. Tick the ones this project needs: each one exports as a recipe so Claude always builds it the same way. Their variants are adjusted later in the Components section.",
  ex_summary:"This is what will be created. Check the preview in all three themes and create the project.",
  q_name:"Project name",q_brand1:"Main brand color",q_brand1h:"The one that identifies the brand. Used on buttons, links and details.",
  q_brand2:"Second color",q_brand2h:"Optional: an accent for illustrations, charts or special sections.",q_brand2on:"The brand has a second color",
  q_neutral:"Gray tone",q_neutralh:"The grays for text, backgrounds and borders. A warm or cool touch brings them closer to the brand.",n_warm:"Warm",n_neutral:"Neutral",n_cool:"Cool",
  q_brandMode:"Brand theme",q_brandModeh:"For highlighted sections of the site.",bm_soft:"Soft",bm_softd:"Light brand-tinted background",bm_intense:"Bold",bm_intensed:"Brand-colored background with white text",
  q_darkMode:"Dark theme",dm_tinted:"Brand-tinted",dm_tintedd:"Very dark brand-colored background",dm_neutral:"Neutral",dm_neutrald:"Near-black gray background",
  q_primary:"Primary button",pr_brand:"Brand color",pr_dark:"Dark",pr_darkd:"Black in light themes, white in dark",
  contrastOk:"All main text is readable in all three themes (WCAG AA).",contrastBad:n=>`${n} ${n===1?"pair falls":"pairs fall"} short of minimum contrast. You can review them later in Color Schemes.`,
  q_pair:"Font pairing",q_pairh:"Headings + text. Pick one or set both below.",q_display:"Headings",q_body:"Text",
  q_base:"Desktop text size",q_baseh:"On mobile it always starts at 16px.",q_ratio:"Contrast between levels",r_subtle:"Subtle",r_balanced:"Balanced",r_marked:"Marked",r_dramatic:"Dramatic",
  q_spSystem:"Spacing system",q_spNaming:"How tokens are named",q_spFluid:"Let spacing grow from mobile to desktop",
  q_container:"Maximum content width",c_narrow:"Narrow",c_standard:"Standard",c_wide:"Wide",c_full:"Very wide",
  q_gutter:"Side margin",g_compact:"Compact",g_standard:"Standard",g_wide:"Wide",
  q_radius:"Corners",q_shadows:"Shadows",q_border:"Border width",q_motion:"Animations",m_fast:"Fast",m_normal:"Normal",m_slow:"Relaxed",
  q_comps:"Project components",created:n=>`“${n}” created with the assistant`}};
const WT=(k,...a)=>{const v=(WZT[lang]||WZT.es)[k];return typeof v==="function"?v(...a):v;};
const WZ_NEUTRAL={warm:"#7a756d",neutral:"#787878",cool:"#717780"};
const WZ_GUTTER={compact:"clamp(1rem, 4vw, 2rem)",standard:"clamp(1rem, 5vw, 4rem)",wide:"clamp(1.5rem, 7vw, 6rem)"};
const WZ_MOTION={fast:[100,180,280,500],normal:[150,250,400,700],slow:[200,350,550,900]};
async function openWizard(){
  if(dirty)await doSave();
  const a={name:"",brand1:"#a15a70",brand2on:true,brand2:"#0f3abf",neutral:"neutral",brandMode:"soft",darkMode:"tinted",primaryStyle:"brand",
    pair:"0",display:"Space Grotesk",body:"Inter",baseSize:"18",ratio:"1.25",spSystem:"atom",spNaming:"tshirt",spFluid:true,
    container:"90rem",gutter:"standard",radius:"soft",shadows:"subtle",border:"1px",motion:"normal",theme:"base"};
  COMPS.forEach(c=>a["comp:"+c.id]=c.def);
  wz={step:0,a,prevS:S,prevPid:pid,prevView:view};
  S=template(tx("newProject"));pid=null;build();
  renderWizard();$("#wz").hidden=false;
}
function closeWizard(keep){
  if(!wz)return;
  if(!keep){S=wz.prevS;pid=wz.prevPid;view=wz.prevView;}
  wz=null;$("#wz").hidden=true;$("#wz").innerHTML="";
  if(!keep)afterLoad();
}
function wzTok(name,val){build();const t=M[name];if(t&&t.path)setP(t.path+".value",val);}
function wzSchemes(){
  const a=wz.a;const T0=template("x").collections.find(c=>c.id==="schemes");
  const cur=S.collections.find(c=>c.id==="schemes");
  cur.groups.forEach(g=>{const g0=T0.groups.find(x=>x.id===g.id);if(!g0)return;g.tokens.forEach(t=>{const t0=g0.tokens.find(x=>x.name===t.name);if(t0)t.values=clone(t0.values);});});
  const set=(n,mode,v)=>{for(const g of cur.groups){const t=g.tokens.find(x=>x.name===n);if(t){t.values[mode]=`{${v}}`;return;}}};
  if(a.primaryStyle==="dark"){["base","brand"].forEach(m=>{set("primary",m,"color-neutral-950");set("primary-foreground",m,"color-white");set("primary-hover",m,"color-neutral-800");});set("primary","dark","color-white");set("primary-foreground","dark","color-neutral-950");set("primary-hover","dark","color-neutral-200");}
  else{const b1=parseColor(a.brand1);if(b1&&contrast([255,255,255,1],b1)<4.5){set("primary-foreground","base","color-neutral-950");set("primary-foreground","brand","color-neutral-950");}}
  if(a.brandMode==="intense"){const m="brand";[["background","color-brand-1-700"],["foreground","color-white"],["muted","color-white-a10"],["muted-foreground","color-white-a80"],["card","color-brand-1-800"],["card-foreground","color-white"],["border","color-white-a20"],["divider","color-white-a15"],["input","color-white-a30"],["ring","color-white"],["brand","color-white"],["accent","color-white-a10"],["accent-foreground","color-white"],["tag","color-white-a15"],["tag-foreground","color-white"],["primary","color-white"],["primary-foreground","color-brand-1-800"],["primary-hover","color-brand-1-100"],["secondary-foreground","color-white"],["secondary-border","color-white-a30"],["secondary-hover","color-white-a10"]].forEach(([n,v])=>set(n,m,v));}
  if(a.darkMode==="neutral"){set("background","dark","color-neutral-950");set("card","dark","color-neutral-900");}
}
function wzApply(k){
  const a=wz.a;build();
  const scales=S.collections[0].groups.find(g=>g.kind==="colorscale").config.scales;
  const typo=S.collections.find(c=>c.id==="typography");const tc=typo.groups.find(g=>g.kind==="typescale").config;
  const font=(n,f)=>{wzTok(n,stackFor(f));loadFont(f);};
  switch(k){
    case "name":S.name=String(a.name).trim()||tx("newProject");break;
    case "brand1":{const c=parseColor(a.brand1);if(c)scales.find(x=>x.id==="brand-1").hex=toHex(c);wzSchemes();break;}
    case "brand2":case "brand2on":{let b2=scales.find(x=>x.id==="brand-2");if(a.brand2on){const c=parseColor(a.brand2);if(!b2){b2={id:"brand-2",label:"Brand 2",hex:"#0f3abf"};scales.splice(2,0,b2);}if(c)b2.hex=toHex(c);}else if(b2)scales.splice(scales.indexOf(b2),1);break;}
    case "neutral":scales.find(x=>x.id==="neutral").hex=WZ_NEUTRAL[a.neutral];break;
    case "brandMode":case "darkMode":case "primaryStyle":wzSchemes();break;
    case "pair":{const p=PAIRINGS[+a.pair];if(p){a.display=p[0];a.body=p[1];font("font-display",p[0]);font("font-sans",p[1]);}break;}
    case "display":a.pair="";font("font-display",a.display);break;
    case "body":a.pair="";font("font-sans",a.body);break;
    case "baseSize":tc.maxBase=+a.baseSize;break;
    case "ratio":{const r=+a.ratio;tc.maxRatio=r;const i=RATIOS.findIndex(([v])=>Math.abs(v-r)<1e-4);tc.minRatio=RATIOS[Math.max(0,i-1)][0];break;}
    case "spSystem":{applySpaceSystem(spaceCfgOf(),a.spSystem);a.spFluid=a.spSystem==="atom";break;}
    case "spNaming":renameScale(spaceCfgOf(),a.spNaming);break;
    case "spFluid":{const c=spaceCfgOf();c.maxBase=a.spFluid?r4(c.minBase*1.25):c.minBase;break;}
    case "container":wzTok("container-main",a.container);break;
    case "gutter":wzTok("spacing-gutter",WZ_GUTTER[a.gutter]);break;
    case "radius":Object.entries(RADIUS_SETS[a.radius]).forEach(([s,v])=>wzTok("radius-"+s,v));break;
    case "shadows":Object.entries(SHADOW_SETS[a.shadows]).forEach(([s,v])=>wzTok("shadow-"+s,v));break;
    case "border":wzTok("border-width",a.border);wzTok("divider-width",a.border==="2px"?"1px":a.border);break;
    case "motion":["fast","base","slow","slower"].forEach((n,i)=>wzTok("duration-"+n,WZ_MOTION[a.motion][i]+"ms"));break;
    default:if(k.startsWith("comp:"))S.components.enabled[k.slice(5)]=!!a[k];
  }
  build();
}
function wzSet(k,v,soft){
  if(!wz)return;wz.a[k]=v;wzApply(k);
  if(soft){applyPreviewCss();const p=$("#wz-prev");if(p)p.innerHTML=wzPreview();}else renderWizard();
}
function wzContrastFails(){let n=0;PAIRS.filter(p=>M[p.fg]&&M[p.bg]).forEach(p=>MODES.forEach(m=>{const c=pairContrast(p,m.id);if(c&&c.cls==="bad")n++;}));return n;}
function wzPreview(){
  const a=wz.a,t=a.theme;const btn=S.components.enabled.button;
  const sc=S.collections[0].groups.find(g=>g.kind==="colorscale").config.scales;
  const step=WZ_STEPS[wz.step];
  let extra="";
  if(step==="primitives")extra=`<div class="wz-scales">${sc.map(x=>`<div><b>${esc(x.label)}</b><div class="ref-strip">${genScale(x.hex).map(h=>`<span style="background:${h}"></span>`).join("")}</div></div>`).join("")}</div>`;
  if(step==="typography"){const st=ORDER.filter(x=>x.textStyle&&/^(h1|h3|base|sm)$/.test(x.name.slice(5))).sort((x,y)=>y.textStyle.step-x.textStyle.step);extra=`<div class="wz-ramp theme-base">${st.map(x=>`<div><span>type-${x.name.slice(5)} · ${pxLabel(x.px)}</span><div class="type-${x.name.slice(5)}">${esc(/^(base|sm)$/.test(x.name.slice(5))?tx("specBody"):tx("specHead"))}</div></div>`).join("")}</div>`;}
  if(step==="spacing"){const sem=ORDER.filter(x=>x.col==="spacing"&&!x.gen);extra=`<div class="wz-bars">${ORDER.filter(x=>isScaleTok(x.name)&&!x.pair).map(x=>`<div><code>${x.name}</code><span>${pxLabel(x.px)}</span><i style="width:min(100%,${x.px[1]}px)"></i></div>`).join("")}${sem.slice(0,4).map(x=>`<div><code>${x.name}</code><span>${pxLabel(pxRange(x.value,"base"))}</span><i class="sem" style="width:var(--${x.name})"></i></div>`).join("")}</div>`;}
  return `<div class="wz-tabs">${MODES.map(m=>`<button class="wz-tab" data-act="wz-theme" data-v="${m.id}" aria-pressed="${t===m.id}">${m.label}</button>`).join("")}</div>
  <div class="pv-sec theme-${t}"><div class="pv-section">
    <span class="pv-tag type-xs">${esc(tx("pv_tag"))}</span>
    <div class="pv-head"><p class="pv-eyebrow type-sm">${esc(S.name)}</p><h3 class="pv-h type-h4">${esc(tx("pv_h"))}</h3><p class="pv-p type-base">${esc(tx("pv_p"))}</p></div>
    <div class="pv-btns">${btn?`<button class="btn btn--primary">${esc(tx("pv_b1"))}</button><button class="btn btn--secondary">${esc(tx("pv_b2"))}</button>`:`<button class="pv-btn pv-btn1 type-base">${esc(tx("pv_b1"))}</button><button class="pv-btn pv-btn2 type-base">${esc(tx("pv_b2"))}</button>`}</div>
    <div class="pv-card" style="box-shadow:var(--shadow-m)"><span class="type-h6">${esc(tx("pv_card"))}</span><p class="type-sm">${esc(tx("pv_cardp"))}</p><div class="pv-input type-sm">${esc(tx("pv_mail"))}</div></div>
  </div></div>${extra}`;
}
function wzQ(label,hint,body){return `<div class="wz-q"><div class="wz-ql"><b>${esc(label)}</b>${hint?`<span>${esc(hint)}</span>`:""}</div>${body}</div>`;}
function wzOpts(k,list){return `<div class="wz-opts">${list.map(([v,l,d,vis])=>`<button class="wz-opt${String(wz.a[k])===String(v)?" on":""}" data-act="wz-set" data-k="${k}" data-v="${esc(v)}">${vis||""}<b>${esc(l)}</b>${d?`<span>${esc(d)}</span>`:""}</button>`).join("")}</div>`;}
function wzColor(k){const v=wz.a[k];const c=parseColor(v);return `<div class="wz-color"><input type="color" data-wz="${k}" value="${c?toHex(c):"#888888"}" aria-label="${esc(k)}"><input class="field" data-wz="${k}" data-wzhex="1" value="${esc(v)}" spellcheck="false" aria-label="hex"></div>`;}
function wzStepBody(){
  const a=wz.a,step=WZ_STEPS[wz.step];
  if(step==="primitives")return wzQ(WT("q_name"),"",`<input class="field" data-wz="name" value="${esc(a.name)}" placeholder="${esc(tx("newProject"))}">`)
    +wzQ(WT("q_brand1"),WT("q_brand1h"),wzColor("brand1"))
    +wzQ(WT("q_brand2"),WT("q_brand2h"),`<label class="wz-check"><input type="checkbox" data-wz="brand2on"${a.brand2on?" checked":""}><span>${esc(WT("q_brand2on"))}</span></label>${a.brand2on?wzColor("brand2"):""}`)
    +wzQ(WT("q_neutral"),WT("q_neutralh"),wzOpts("neutral",[["warm",WT("n_warm"),"",`<i class="wz-sw" style="background:${WZ_NEUTRAL.warm}"></i>`],["neutral",WT("n_neutral"),"",`<i class="wz-sw" style="background:${WZ_NEUTRAL.neutral}"></i>`],["cool",WT("n_cool"),"",`<i class="wz-sw" style="background:${WZ_NEUTRAL.cool}"></i>`]]));
  if(step==="schemes"){const f=wzContrastFails();return wzQ(WT("q_brandMode"),WT("q_brandModeh"),wzOpts("brandMode",[["soft",WT("bm_soft"),WT("bm_softd")],["intense",WT("bm_intense"),WT("bm_intensed")]]))
    +wzQ(WT("q_darkMode"),"",wzOpts("darkMode",[["tinted",WT("dm_tinted"),WT("dm_tintedd")],["neutral",WT("dm_neutral"),WT("dm_neutrald")]]))
    +wzQ(WT("q_primary"),"",wzOpts("primaryStyle",[["brand",WT("pr_brand"),"",`<i class="wz-sw" style="background:${esc(a.brand1)}"></i>`],["dark",WT("pr_dark"),WT("pr_darkd"),`<i class="wz-sw" style="background:#181818"></i>`]]))
    +`<div class="wz-note ${f?"bad":"ok"}">${esc(f?WT("contrastBad",f):WT("contrastOk"))}</div>`;}
  if(step==="typography"){const fo=FONTS.filter(x=>x.cat!=="m");const sel=(k)=>`<select class="field" data-wz="${k}">${fo.map(x=>`<option${x.name===a[k]?" selected":""}>${esc(x.name)}</option>`).join("")}</select>`;
    return wzQ(WT("q_pair"),WT("q_pairh"),`<div class="wz-opts pairs-o">${PAIRINGS.map(([d,b],i)=>`<button class="wz-opt${String(a.pair)===String(i)?" on":""}" data-act="wz-set" data-k="pair" data-v="${i}"><b style="font-family:${esc(stackFor(d))};font-size:17px;font-weight:600">${esc(d)}</b><span style="font-family:${esc(stackFor(b))}">${esc(b)}</span></button>`).join("")}</div>
      <div class="wz-row"><label>${esc(WT("q_display"))}${sel("display")}</label><label>${esc(WT("q_body"))}${sel("body")}</label></div>`)
    +wzQ(WT("q_base"),WT("q_baseh"),wzOpts("baseSize",[["16","16px"],["17","17px"],["18","18px"],["20","20px"]]))
    +wzQ(WT("q_ratio"),"",wzOpts("ratio",[["1.2",WT("r_subtle"),"1.2"],["1.25",WT("r_balanced"),"1.25"],["1.333",WT("r_marked"),"1.333"],["1.5",WT("r_dramatic"),"1.5"]]));}
  if(step==="spacing")return wzQ(WT("q_spSystem"),"",wzOpts("spSystem",Object.keys(SPACE_SYSTEMS).map(k=>[k,tx("sys_"+k),tx("sys_"+k+"_d")])))
    +wzQ(WT("q_spNaming"),"",wzOpts("spNaming",NAMINGS.map(k=>[k,tx("nm_"+k),tx("nm_"+k+"_ex")])))
    +wzQ(WT("q_spFluid"),"",`<label class="wz-check"><input type="checkbox" data-wz="spFluid"${a.spFluid?" checked":""}><span>${esc(tx("spFluid"))}</span></label>`);
  if(step==="layout")return wzQ(WT("q_container"),"",wzOpts("container",[["72rem",WT("c_narrow"),"1152px"],["80rem",WT("c_standard"),"1280px"],["90rem",WT("c_wide"),"1440px"],["100rem",WT("c_full"),"1600px"]]))
    +wzQ(WT("q_gutter"),"",wzOpts("gutter",[["compact",WT("g_compact"),"16–32px"],["standard",WT("g_standard"),"16–64px"],["wide",WT("g_wide"),"24–96px"]]));
  if(step==="ui"){const box=(r)=>`<i class="wz-shape" style="border-radius:${RADIUS_SETS[r].m==="999px"?"999px":RADIUS_SETS[r].l}"></i>`;const shb=(s)=>`<i class="wz-shape wz-shadow" style="box-shadow:${SHADOW_SETS[s].m==="none"?"none":SHADOW_SETS[s].m}"></i>`;
    return wzQ(WT("q_radius"),"",wzOpts("radius",["sharp","soft","round","pill"].map(r=>[r,tx("rad_"+r),"",box(r)])))
    +wzQ(WT("q_shadows"),"",wzOpts("shadows",["none","subtle","strong"].map(s=>[s,tx("sh_"+s),"",shb(s)])))
    +wzQ(WT("q_border"),"",wzOpts("border",[["1px","1px"],["1.5px","1.5px"],["2px","2px"]]))
    +wzQ(WT("q_motion"),"",wzOpts("motion",[["fast",WT("m_fast"),"100–500ms"],["normal",WT("m_normal"),"150–700ms"],["slow",WT("m_slow"),"200–900ms"]]));}
  if(step==="components")return wzQ(WT("q_comps"),"",COMP_GROUPS.map(([g,es,enl])=>`<div class="cg"><span class="lbl">${esc(lang==="es"?es:enl)}</span><div class="cg-list">${COMPS.filter(c=>c.g===g).map(c=>`<label class="cchip${a["comp:"+c.id]?" on":""}"><input type="checkbox" data-wz="comp:${c.id}"${a["comp:"+c.id]?" checked":""}><span>${esc(c.name[lang==="es"?0:1])}</span></label>`).join("")}</div></div>`).join(""));
  const sc=spaceCfgOf();
  const rows=[[L("Primitivos"),`Brand 1 ${a.brand1}${a.brand2on?" · Brand 2 "+a.brand2:""} · ${WT("n_"+a.neutral)}`],["Color Schemes",`Brand: ${WT("bm_"+a.brandMode)} · Dark: ${WT("dm_"+a.darkMode)} · ${WT("q_primary")}: ${WT("pr_"+a.primaryStyle)}`],
    [L("Tipografía"),`${a.display} + ${a.body} · ${a.baseSize}px · ${a.ratio}`],[L("Espaciado"),`${tx("sys_"+spaceState(sc))} · ${tx("nm_"+sc.naming)}`],["Layout",`${a.container} · ${WT("g_"+a.gutter)}`],
    [L("Estilos UI"),`${tx("rad_"+a.radius)} · ${tx("sh_"+a.shadows)} · ${a.border} · ${WT("m_"+a.motion)}`],[tx("compNav"),compOn().map(c=>c.name[lang==="es"?0:1]).join(", ")]];
  return `<dl class="wz-sum">${rows.map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl><p class="ref-later">${esc(WT("later"))}</p>`;
}
function renderWizard(){
  if(!wz)return;const step=WZ_STEPS[wz.step],n=WZ_STEPS.length;
  const title=step==="summary"?WT("summary"):step==="components"?tx("compNav"):L((S.collections.find(c=>c.id===step)||{}).label||step);
  applyPreviewCss();
  $("#wz").innerHTML=`<div class="fp-panel wz-panel" role="dialog" aria-modal="true" aria-labelledby="wz-title">
    <div class="fp-hd"><h3 id="wz-title">${ICON.spark} ${esc(WT("title"))}</h3><button class="x" data-act="wz-cancel" aria-label="${esc(WT("cancel"))}">${ICON.x}</button></div>
    <div class="wz-steps">${WZ_STEPS.map((s,i)=>{const lab=s==="summary"?WT("summary"):s==="components"?tx("compNav"):L((S.collections.find(c=>c.id===s)||{}).label||s);return `<button class="wz-pill${i===wz.step?" on":i<wz.step?" done":""}" data-act="wz-go" data-v="${i}"><i>${i+1}</i><span>${esc(lab)}</span></button>`;}).join("")}</div>
    <div class="wz-body">
      <div class="wz-main">
        <span class="lbl">${esc(WT("step",wz.step+1,n))}</span>
        <h2>${esc(title)}</h2>
        <div class="wz-what"><b>${esc(WT("what"))}</b><p>${esc(WT("ex_"+step))}</p></div>
        ${wzStepBody()}
      </div>
      <aside class="wz-side pv"><span class="lbl">${esc(WT("preview"))}</span><div id="wz-prev">${wzPreview()}</div></aside>
    </div>
    <div class="ref-foot"><button class="btn" data-act="wz-cancel">${esc(WT("cancel"))}</button><span class="sp"></span>${wz.step>0?`<button class="btn" data-act="wz-back">${esc(WT("back"))}</button>`:""}${step==="summary"?`<button class="btn primary" data-act="wz-finish">${esc(WT("finish"))}</button>`:`<button class="btn primary" data-act="wz-next">${esc(WT("next"))}</button>`}</div>
  </div>`;
}
function finishWizard(){
  if(!wz)return;const name=S.name;
  closeWizard(true);
  pid=null;delConfirm=false;sharePanel=false;exPanel=false;pendingCreate=true;view="primitives";afterLoad();doSave();
  toast(WT("created",name));
}

/* ---------- new project from a reference image ---------- */
const RADIUS_SETS={sharp:{xs:"0",s:"0.125rem",m:"0.125rem",l:"0.25rem",xl:"0.375rem"},soft:{xs:"0.125rem",s:"0.25rem",m:"0.5rem",l:"1rem",xl:"1.5rem"},round:{xs:"0.25rem",s:"0.5rem",m:"0.75rem",l:"1.25rem",xl:"2rem"},pill:{xs:"0.25rem",s:"0.5rem",m:"999px",l:"1.5rem",xl:"2rem"}};
const SHADOW_SETS={none:{s:"none",m:"none",l:"none",xl:"none"},
  subtle:{s:"0 1px 2px rgb(0 0 0 / 0.06), 0 1px 3px rgb(0 0 0 / 0.08)",m:"0 2px 4px rgb(0 0 0 / 0.06), 0 6px 16px rgb(0 0 0 / 0.08)",l:"0 4px 8px rgb(0 0 0 / 0.06), 0 16px 40px rgb(0 0 0 / 0.12)",xl:"0 8px 16px rgb(0 0 0 / 0.08), 0 32px 64px rgb(0 0 0 / 0.16)"},
  strong:{s:"0 1px 3px rgb(0 0 0 / 0.14), 0 2px 6px rgb(0 0 0 / 0.12)",m:"0 4px 8px rgb(0 0 0 / 0.12), 0 10px 24px rgb(0 0 0 / 0.16)",l:"0 8px 16px rgb(0 0 0 / 0.14), 0 24px 56px rgb(0 0 0 / 0.22)",xl:"0 12px 24px rgb(0 0 0 / 0.16), 0 40px 80px rgb(0 0 0 / 0.28)"}};
const refMax=()=>Math.max(1,Math.min(4,(refCaps&&refCaps.maxCount)||4));
function openRef(){refS={files:[],brief:"",name:"",busy:false,result:null,colors:null};renderRef();$("#ref").hidden=false;}
function closeRef(){if(refS)refS.files.forEach(f=>{try{URL.revokeObjectURL(f.url);}catch(e){}});refS=null;$("#ref").hidden=true;$("#ref").innerHTML="";}
function addRefFiles(list){
  if(!refS||refS.busy)return;
  [...list].filter(f=>/^image\/(jpeg|png|webp|gif)$/.test(f.type)).forEach(f=>{if(refS.files.length<refMax())refS.files.push({blob:f,url:URL.createObjectURL(f)});});
  refS.result=null;refS.colors=null;renderRef();
}
function loadImg(url){return new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=url;});}
async function extractColors(files){
  const bins=new Map();let total=0;
  for(const f of files){
    let img;try{img=await loadImg(f.url);}catch(e){continue;}
    const k=Math.min(1,160/Math.max(img.naturalWidth||1,img.naturalHeight||1));
    const w=Math.max(1,Math.round((img.naturalWidth||1)*k)),h=Math.max(1,Math.round((img.naturalHeight||1)*k));
    const c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d",{willReadFrequently:true});g.drawImage(img,0,0,w,h);
    const d=g.getImageData(0,0,w,h).data;
    for(let i=0;i<d.length;i+=4){if(d[i+3]<200)continue;const key=(d[i]>>3)<<10|(d[i+1]>>3)<<5|(d[i+2]>>3);let b=bins.get(key);if(!b){b=[0,0,0,0];bins.set(key,b);}b[0]++;b[1]+=d[i];b[2]+=d[i+1];b[3]+=d[i+2];total++;}
  }
  const cand=[...bins.values()].sort((a,b)=>b[0]-a[0]).slice(0,400).map(b=>{const r=b[1]/b[0],gg=b[2]/b[0],bb=b[3]/b[0];return {n:b[0],rgb:[r,gg,bb],lab:rgbToOklch(r,gg,bb)};});
  const out=[];
  cand.forEach(cd=>{const near=out.find(o=>{const dl=o.lab.l-cd.lab.l,a1=o.lab.c*Math.cos(o.lab.h*Math.PI/180),b1=o.lab.c*Math.sin(o.lab.h*Math.PI/180),a2=cd.lab.c*Math.cos(cd.lab.h*Math.PI/180),b2=cd.lab.c*Math.sin(cd.lab.h*Math.PI/180);return Math.hypot(dl,a1-a2,b1-b2)<0.07;});if(near)near.n+=cd.n;else out.push(cd);});
  return out.sort((a,b)=>b.n-a.n).slice(0,12).map(o=>({hex:toHex(o.rgb),share:total?Math.round(o.n/total*1000)/10:0,chroma:o.lab.c}));
}
const isHex=v=>typeof v==="string"&&/^#[0-9a-f]{6}$/i.test(v.trim());
function snapRatio(r){r=parseFloat(r);if(!isFinite(r))r=1.25;let best=RATIOS[0][0];RATIOS.forEach(([v])=>{if(Math.abs(v-r)<Math.abs(best-r))best=v;});return best;}
function normProposal(r,colors){
  r=r&&typeof r==="object"?r:{};
  const sat=colors.slice().sort((a,b)=>b.chroma-a.chroma)[0];
  const font=(n,d)=>FONT_BY.has(String(n||"").toLowerCase())?FONT_BY.get(String(n).toLowerCase()).name:d;
  return {
    name:String(r.name||"").slice(0,60).trim(),summary:String(r.summary||"").slice(0,400),
    brand1:isHex(r.brand1)?r.brand1.toLowerCase():(sat?sat.hex:"#a15a70"),
    brand2:isHex(r.brand2)?r.brand2.toLowerCase():null,
    neutral:isHex(r.neutral)?r.neutral.toLowerCase():"#787878",
    display:font(r.display,"Space Grotesk"),body:font(r.body,"Inter"),mono:font(r.mono,"JetBrains Mono"),
    typeRatio:snapRatio(r.typeRatio),
    spacing:SPACE_SYSTEMS[r.spacing]?r.spacing:"8pt",
    radius:RADIUS_SETS[r.radius]?r.radius:"soft",
    shadows:SHADOW_SETS[r.shadows]?r.shadows:"subtle"};
}
/* ---------- import a DESIGN.md ---------- */
function parseFront(md){
  const m=String(md).match(/^﻿?---\s*\n([\s\S]*?)\n---/);if(!m)return null;
  const root={};const stack=[{ind:-1,obj:root}];
  m[1].split("\n").forEach(line=>{
    if(!line.trim()||/^\s*#/.test(line)||/^\s*-/.test(line))return;
    const ind=line.match(/^ */)[0].length;const mm=line.trim().match(/^("[^"]+"|'[^']+'|[^:]+):\s*(.*)$/);if(!mm)return;
    while(stack.length>1&&ind<=stack[stack.length-1].ind)stack.pop();
    const parent=stack[stack.length-1].obj;const key=mm[1].trim().replace(/^["']|["']$/g,"");let val=mm[2].replace(/\s+#.*$/,"").trim();
    if(val===""){parent[key]={};stack.push({ind,obj:parent[key]});}else parent[key]=val.replace(/^["']|["']$/g,"");
  });
  return root;
}
function mdColors(md){
  const counts=new Map();
  (String(md).match(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g)||[]).forEach(h=>{let x=h.toLowerCase();if(x.length===4)x="#"+x[1]+x[1]+x[2]+x[2]+x[3]+x[3];counts.set(x,(counts.get(x)||0)+1);});
  const total=[...counts.values()].reduce((a,b)=>a+b,0)||1;
  return [...counts.entries()].sort((a,b)=>b[1]-a[1]).slice(0,16).map(([hex,n])=>{const c=parseColor(hex)||[0,0,0,1];return {hex,n,share:Math.round(n/total*1000)/10,chroma:rgbToOklch(c[0],c[1],c[2]).c};});
}
function mdFonts(md){const low=String(md).toLowerCase();return FONTS.slice().sort((a,b)=>b.name.length-a.name.length).filter(f=>low.includes(f.name.toLowerCase())).map(f=>f.name);}
function mdLocalProposal(md,colors){
  const fm=parseFront(md)||{};const C=fm.colors||{};
  const pick=(...keys)=>{for(const k of keys){const v=C[k];if(typeof v==="string"){const r=v.match(/^\{colors\.([\w-]+)\}$/);const hv=r?C[r[1]]:v;if(isHex(hv))return hv.toLowerCase();}}return null;};
  const fonts=mdFonts(md);
  const fam=(...keys)=>{const T=fm.typography||{};for(const k of Object.keys(T)){if(keys.some(x=>k.toLowerCase().includes(x))&&T[k]&&T[k].fontFamily){const n=String(T[k].fontFamily).split(",")[0].trim().replace(/^["']|["']$/g,"");if(FONT_BY.has(n.toLowerCase()))return n;}}return null;};
  const R=fm.rounded||{};const rv=fgNum(R.md||R.lg||R.base||"");
  const radius=rv===null?"soft":rv<=3?"sharp":rv<=9?"soft":rv<=20?"round":"pill";
  const display=fam("display","headline","heading","h1")||fonts[0];const body=fam("body","text","paragraph")||fonts.find(f=>f!==display)||fonts[0];
  const chr=h=>{const c=parseColor(h);return c?rgbToOklch(c[0],c[1],c[2]):{l:0.5,c:0,h:0};};
  const vivid=["primary","brand","accent","tertiary","secondary"].map(k=>pick(k)).filter(Boolean);
  const brand1=vivid.find(h=>chr(h).c>0.04)||vivid[0]||null;
  const brand2=vivid.find(h=>h!==brand1&&chr(h).c>0.04)||null;
  let neutral=pick("neutral","gray","grey");
  if(neutral){const o=chr(neutral);if(o.l>0.8||o.l<0.3)neutral=oklchToHex({l:0.56,c:Math.min(o.c,0.02),h:o.h});}
  const sp=Object.values(fm.spacing||{}).map(v=>fgNum(v)).filter(v=>v!==null&&v>0);
  const spacing=sp.length?(sp.every(v=>v%8===0)?"8pt":Math.min(...sp)<=4?"4pt":"8pt"):"8pt";
  return normProposal({name:fm.name||(String(md).match(/^#\s+(.+)$/m)||[])[1]||"",brand1,brand2,neutral,
    display,body,mono:fonts.find(f=>FONT_BY.get(f.toLowerCase()).cat==="m"),typeRatio:1.25,spacing,radius,shadows:/shadow/i.test(md)?"subtle":"none"},colors);
}
function importDesignMd(text,fileName){
  if(dirty)doSave();
  refS={files:[],brief:"",name:"",busy:false,result:null,colors:null,md:{text:String(text),file:fileName}};
  $("#ref").hidden=false;generateRef();
}
async function generateMdRef(){
  const md=refS.md.text;refS.colors=mdColors(md);
  if(!refS.colors.length&&!mdFonts(md).length){refS.busy=false;refS.error=tx("refMdEmpty");renderRef();return;}
  if(!sampleFn){refS.result=mdLocalProposal(md,refS.colors);refS.colorsOnly=true;}
  else{
    const fm=parseFront(md);
    const prompt=`You are a senior design-systems designer. Below is a DESIGN.md (or a similar design document) written for another tool. Convert it into the parameters of our token editor.
Colors mentioned in the file (hex · times mentioned): ${refS.colors.map(c=>`${c.hex} · ${c.n}`).join(", ")||"none"}.
${fm?`Front matter, parsed: ${JSON.stringify(fm).slice(0,4000)}`:""}
Document:
"""${md.slice(0,18000)}"""
Rules:
- brand1: the primary/brand color used for CTAs and highlights. brand2: a secondary accent, or null.
- neutral: a mid gray to generate the neutral scale (if the document lists a gray scale, take its middle step, around 500).
- display (headings), body (text) and mono (code): use the exact family when it is in this list, otherwise the closest one from it: ${FONTS.map(f=>f.name).join(", ")}.
- typeRatio: between 1.125 and 1.5; compute it from the heading sizes if the document gives them.
- spacing: "4pt" for a 4px base, "8pt" for an 8px base, "atom" if spacing is fluid (clamp), "modular" if it grows by a ratio, "hybrid" if small steps then large jumps.
- radius: "sharp", "soft", "round" or "pill" from the corner radius values. shadows: "none", "subtle" or "strong".
- name: the brand or document title.
- summary: two short sentences in ${lang==="es"?"Spanish":"English"} describing the direction, and say which fonts you substituted, if any.
Reply with JSON only, no prose: {"name":"","summary":"","brand1":"#rrggbb","brand2":null,"neutral":"#rrggbb","display":"","body":"","mono":"","typeRatio":1.25,"spacing":"8pt","radius":"soft","shadows":"subtle"}`;
    try{const r=await sampleFn.json(prompt);if(!refS)return;refS.result=normProposal(r,refS.colors.length?refS.colors:[{hex:"#a15a70",chroma:0.1}]);refS.colorsOnly=false;}
    catch(e){if(!refS)return;if(e&&e.code==="not_granted"){refS.result=mdLocalProposal(md,refS.colors);refS.colorsOnly=true;}else{refS.error=e&&e.code==="rate_limited"?tx("t_wait"):tx("refFail");}}
  }
  if(refS&&refS.result)[refS.result.display,refS.result.body,refS.result.mono].forEach(loadFont);
  if(refS){refS.busy=false;renderRef();}
}
async function generateRef(){
  if(refS&&refS.md){if(refS.busy)return;refS.busy=true;refS.result=null;refS.error=null;renderRef();return generateMdRef();}
  if(!refS||refS.busy)return;
  if(!refS.files.length){toast(tx("refNoImg"));return;}
  refS.busy=true;refS.result=null;renderRef();
  try{
    if(!refS.colors)refS.colors=await extractColors(refS.files);
    const withImages=!!refCaps;
    const names=FONTS.map(f=>f.name).join(", ");
    const prompt=`You are a senior brand and UI designer. ${withImages?"The attached images are visual references for a new website (screenshots, moodboard, logo or print).":"You cannot see the reference images; rely on the measured colors and the notes."} Build a design system that matches them.
Colors measured from the images' pixels (hex · share of pixels): ${refS.colors.map(c=>`${c.hex} · ${c.share}%`).join(", ")}.
Notes from the designer: """${(refS.brief||"none").slice(0,600)}"""
Rules:
- brand1: the main brand/accent color for buttons and highlights. Prefer one of the measured colors when one fits. It must be saturated and work as a button background.
- brand2: an optional secondary accent from the reference, or null.
- neutral: a mid gray (lightness around #6b6b6b to #8a8a8a), slightly tinted toward the palette if the reference is clearly warm or cool.
- display (headings), body (text) and mono (code): the closest Google Fonts to the type you see, only from this list: ${names}.
- typeRatio: between 1.125 and 1.5, by how dramatic the heading hierarchy is.
- spacing: "4pt" (dense UI), "8pt" (standard), "hybrid" (product/app), "modular" or "atom" (editorial, airy, large type).
- radius: "sharp", "soft", "round" or "pill". shadows: "none", "subtle" or "strong".
- name: the brand name if it is visible, else "".
- summary: two short sentences in ${lang==="es"?"Spanish":"English"} describing the visual direction you detected.
Reply with JSON only, no prose: {"name":"","summary":"","brand1":"#rrggbb","brand2":null,"neutral":"#rrggbb","display":"","body":"","mono":"","typeRatio":1.25,"spacing":"8pt","radius":"soft","shadows":"subtle"}`;
    const opts=withImages?{images:refS.files.map(f=>f.blob)}:{};
    const r=await sampleFn.json(prompt,opts);
    if(!refS)return;
    refS.result=normProposal(r,refS.colors);refS.colorsOnly=!withImages;
    [refS.result.display,refS.result.body,refS.result.mono].forEach(loadFont);
  }catch(e){
    if(refS){if(e&&e.code==="images_unavailable"){refCaps=null;refS.busy=false;return generateRef();}toast(e&&e.code==="rate_limited"?tx("t_wait"):tx("refFail"));}
  }
  if(refS){refS.busy=false;renderRef();}
}
async function createFromRef(){
  const P=refS&&refS.result;if(!P)return;
  if(dirty)await doSave();
  const name=(refS.name||"").trim()||P.name||tx("newProject");
  S=template(name);build();
  const scales=S.collections[0].groups.find(g=>g.kind==="colorscale").config.scales;
  scales.find(x=>x.id==="neutral").hex=P.neutral;scales.find(x=>x.id==="brand-1").hex=P.brand1;
  const b2=scales.findIndex(x=>x.id==="brand-2");if(P.brand2)scales[b2].hex=P.brand2;else if(b2>=0)scales.splice(b2,1);
  const typo=S.collections.find(c=>c.id==="typography");
  const fam=typo.groups.find(g=>g.id==="families");
  [["font-sans",P.body],["font-display",P.display],["font-mono",P.mono]].forEach(([n,f])=>{const t=fam.tokens.find(x=>x.name===n);if(t)t.value=stackFor(f);});
  const tc=typo.groups.find(g=>g.kind==="typescale").config;
  const ri=RATIOS.findIndex(([v])=>Math.abs(v-P.typeRatio)<0.0005);tc.maxRatio=P.typeRatio;tc.minRatio=RATIOS[Math.max(0,ri-1)][0];
  const ui=S.collections.find(c=>c.id==="ui");
  ui.groups.find(g=>g.id==="radius").tokens.forEach(t=>{const k=t.name.replace("radius-","");if(RADIUS_SETS[P.radius][k]!==undefined)t.value=RADIUS_SETS[P.radius][k];});
  ui.groups.find(g=>g.id==="shadows").tokens.forEach(t=>{const k=t.name.replace("shadow-","");if(SHADOW_SETS[P.shadows][k])t.value=SHADOW_SETS[P.shadows][k];});
  build();
  const sc=spaceCfgOf();if(sc&&P.spacing!=="atom")applySpaceSystem(sc,P.spacing);
  build();
  // readable text on the primary button
  const b1=parseColor(P.brand1);
  if(b1&&contrast([255,255,255,1],b1)<4.5){const pf=S.collections.find(c=>c.id==="schemes").groups.find(g=>g.id==="buttons").tokens.find(t=>t.name==="primary-foreground");if(pf){pf.values.base="{color-neutral-950}";pf.values.brand="{color-neutral-950}";}}
  closeRef();
  pid=null;delConfirm=false;sharePanel=false;exPanel=false;pendingCreate=true;view="primitives";afterLoad();doSave();
  toast(tx("refCreated",name));
}
function renderRef(){
  const el=$("#ref");if(!refS){el.innerHTML="";return;}
  const P=refS.result;
  const thumbs=refS.files.map((f,i)=>`<div class="ref-thumb"><img src="${f.url}" alt=""><button class="x" data-act="ref-rm" data-i="${i}" aria-label="${esc(tx("refRemove"))}"${refS.busy?" disabled":""}>${ICON.x}</button></div>`).join("");
  let body;
  const isMd=!!refS.md;
  if(!P&&isMd){
    body=`<p class="ref-intro">${esc(tx("refMdIntro"))}</p>
      <div class="ref-file">${ICON.file}<span>${esc(refS.md.file)}</span></div>
      ${refS.error?`<div class="wz-note bad">${esc(refS.error)}</div>`:""}`;
  }else if(!P){
    body=`<p class="ref-intro">${esc(tx("refIntro"))}</p>
      <div class="ref-tip">${esc(tx("refUrlTip"))}</div>
      ${refS.files.length<refMax()&&!refS.busy?`<label class="ref-drop" id="ref-drop"><input type="file" id="ref-file" accept="image/jpeg,image/png,image/webp,image/gif" multiple hidden><span>${esc(tx("refDrop"))}</span><span class="btn">${esc(tx("refPick"))}</span><small>${esc(tx("refMax",refMax()))}</small></label>`:""}
      ${thumbs?`<div class="ref-thumbs">${thumbs}</div>`:""}
      <div class="ref-fields"><input class="field" id="ref-name" value="${esc(refS.name)}" placeholder="${esc(tx("refName"))}" aria-label="${esc(tx("refName"))}"${refS.busy?" disabled":""}>
      <textarea class="field ref-brief" id="ref-brief" rows="2" placeholder="${esc(tx("refBrief"))}" aria-label="${esc(tx("refBrief"))}"${refS.busy?" disabled":""}>${esc(refS.brief)}</textarea></div>`;
  }else{
    const st=genScale(P.brand1),ns=genScale(P.neutral);
    const btnFg=contrast([255,255,255,1],parseColor(P.brand1)||[0,0,0,1])>=4.5?"#ffffff":ns[10];
    const rad=RADIUS_SETS[P.radius];
    body=`${refS.colorsOnly?`<div class="ref-tip">${esc(isMd?tx("refMdLocal"):tx("refColorsOnly"))}</div>`:""}
      ${P.summary?`<p class="ref-sum">${esc(P.summary)}</p>`:""}
      <div class="ref-grid">
        <div class="ref-col">
          <span class="lbl">${esc(isMd?tx("refMdPalette"):tx("refPalette"))}</span>
          <div class="ref-measured">${(refS.colors||[]).map(c=>`<span title="${c.hex} · ${c.share}%" style="background:${c.hex};flex-grow:${Math.max(1,c.share)}"></span>`).join("")}</div>
          <span class="lbl">${esc(tx("refProposal"))}</span>
          <div class="ref-scales">
            <div><b>Brand 1</b><code>${P.brand1}</code><div class="ref-strip">${st.map(h=>`<span style="background:${h}"></span>`).join("")}</div></div>
            ${P.brand2?`<div><b>Brand 2</b><code>${P.brand2}</code><div class="ref-strip">${genScale(P.brand2).map(h=>`<span style="background:${h}"></span>`).join("")}</div></div>`:""}
            <div><b>Neutral</b><code>${P.neutral}</code><div class="ref-strip">${ns.map(h=>`<span style="background:${h}"></span>`).join("")}</div></div>
          </div>
          <dl class="ref-dl">
            <dt>${esc(tx("refFonts"))}</dt><dd><span style="font-family:${esc(stackFor(P.display))}">${esc(P.display)}</span> + <span style="font-family:${esc(stackFor(P.body))}">${esc(P.body)}</span> · ${esc(P.mono)}</dd>
            <dt>${esc(tx("ratioDesk"))}</dt><dd>${P.typeRatio}</dd>
            <dt>${esc(tx("refSpacing"))}</dt><dd>${esc(tx("sys_"+P.spacing))}</dd>
            <dt>${esc(tx("refRadius"))}</dt><dd>${esc(tx("rad_"+P.radius))}</dd>
            <dt>${esc(tx("refShadows"))}</dt><dd>${esc(tx("sh_"+P.shadows))}</dd>
          </dl>
        </div>
        <div class="ref-col">
          <span class="lbl">${esc(tx("refMock"))}</span>
          <div class="ref-mock" style="background:${st[0]};border-radius:${rad.xl==="0"?"0":rad.l}">
            <span style="font-family:${esc(stackFor(P.body))};color:${st[7]};font-size:13px">${esc(P.name||refS.name||S.name)}</span>
            <h3 style="font-family:${esc(stackFor(P.display))};color:${ns[10]};font-size:${Math.min(40,Math.round(16*Math.pow(P.typeRatio,3)))}px">${esc(tx("pv_h"))}</h3>
            <p style="font-family:${esc(stackFor(P.body))};color:${ns[6]}">${esc(tx("refMockP"))}</p>
            <div class="ref-mock-btns"><span style="background:${P.brand1};color:${btnFg};border-radius:${rad.m};font-family:${esc(stackFor(P.body))};box-shadow:${SHADOW_SETS[P.shadows].s}">${esc(tx("pv_b1"))}</span><span style="border:1px solid rgba(0,0,0,.2);color:${ns[10]};border-radius:${rad.m};font-family:${esc(stackFor(P.body))}">${esc(tx("pv_b2"))}</span></div>
            <div class="ref-mock-card" style="border-radius:${rad.l};box-shadow:${SHADOW_SETS[P.shadows].m};font-family:${esc(stackFor(P.body))};color:${ns[8]}">${esc(tx("pv_cardp"))}</div>
          </div>
          <p class="ref-later">${esc(tx("refLater"))}</p>
          ${thumbs?`<div class="ref-thumbs small">${thumbs}</div>`:""}
        </div>
      </div>`;
  }
  const foot=refS.busy?`<span class="ref-busy"><i></i>${esc(isMd?tx("refMdBusy"):tx("refBusy"))}</span>`
    :isMd?`<button class="btn" data-act="ref-close">${esc(tx("cancel"))}</button>${P||refS.error?`<button class="btn" data-act="ref-gen">${esc(P?tx("refAgain"):tx("refRetry"))}</button>`:""}${P?`<button class="btn primary" data-act="ref-create">${esc(tx("refCreate"))}</button>`:""}`
    :P?`<button class="btn" data-act="ref-back">${esc(tx("refBack"))}</button><button class="btn" data-act="ref-gen">${esc(tx("refAgain"))}</button><button class="btn primary" data-act="ref-create">${esc(tx("refCreate"))}</button>`
    :`<button class="btn" data-act="ref-close">${esc(tx("cancel"))}</button><button class="btn primary" data-act="ref-gen"${refS.files.length?"":" disabled"}>${ICON.spark}${esc(tx("refGen"))}</button>`;
  el.innerHTML=`<div class="fp-panel ref-panel" role="dialog" aria-modal="true" aria-labelledby="ref-title">
    <div class="fp-hd"><h3 id="ref-title">${esc(isMd?tx("refTitleMd"):tx("refTitle"))}</h3><button class="x" data-act="ref-close" aria-label="${esc(tx("cancel"))}">${ICON.x}</button></div>
    <div class="ref-body">${body}</div>
    <div class="ref-foot">${foot}</div></div>`;
}
/* font picker */
function openFontPicker(btn){fp={path:btn.dataset.path,name:btn.dataset.name,q:"",cat:"all"};closePop();renderFP();$("#fp").hidden=false;setTimeout(()=>{const i=$("#fp-q");if(i&&!matchMedia("(pointer:coarse)").matches)i.focus();},0);}
function closeFP(){fp=null;$("#fp").hidden=true;$("#fp").innerHTML="";if(fpObs){fpObs.disconnect();fpObs=null;}}
function renderFP(){
  $("#fp").innerHTML=`<div class="fp-panel" role="dialog" aria-modal="true" aria-labelledby="fp-title">
    <div class="fp-hd"><h3 id="fp-title">${esc(tx("fontPickTitle",fp.name))}</h3><button class="x" data-act="fp-close" aria-label="${esc(tx("cancel"))}">${ICON.x}</button></div>
    <div class="fp-search"><label class="search">${ICON.search}<input class="field" id="fp-q" type="search" value="${esc(fp.q)}" placeholder="${esc(tx("searchFonts"))}" autocomplete="off" spellcheck="false"></label>
      <div class="fp-cats">${["all","s","r","d","h","m"].map(c=>`<button class="fp-cat" data-act="fp-cat" data-v="${c}" aria-pressed="${fp.cat===c}">${esc(tx("cat_"+c))}</button>`).join("")}</div></div>
    <div class="fp-list" id="fp-list"></div></div>`;
  renderFPList();
}
function renderFPList(){
  const qq=fp.q.trim().toLowerCase();const cur=fontInfo(getP(fp.path));
  const list=FONTS.filter(f=>(fp.cat==="all"||f.cat===fp.cat)&&(!qq||f.name.toLowerCase().includes(qq)));
  let html="";
  if(qq&&!FONT_BY.has(qq))html+=`<button class="fp-custom" data-act="fp-pick" data-v="${esc(fp.q.trim())}"><b>${esc(tx("useCustom",fp.q.trim()))}</b><span>${esc(tx("customHint"))}</span></button>`;
  html+=list.map(f=>`<button class="fp-item${cur&&cur.name===f.name?" on":""}" data-act="fp-pick" data-v="${esc(f.name)}"><span class="fp-name" style="font-family:${esc(stackFor(f.name))}">${esc(f.name)}</span><span class="fp-meta">${esc(tx("cat_"+f.cat))} · ${esc(f.range?tx("variable")+" "+f.range[0]+"–"+f.range[1]:tx("weightsN",f.weights.length))}</span></button>`).join("");
  html+=`<p class="fp-count">${esc(tx("fontsCount",list.length))}</p>`;
  const el=$("#fp-list");el.innerHTML=html;el.scrollTop=0;
  if(fpObs)fpObs.disconnect();
  const items=el.querySelectorAll(".fp-item");
  if("IntersectionObserver" in window){
    fpObs=new IntersectionObserver(ents=>ents.forEach(en=>{if(en.isIntersecting){loadPreviewFont(en.target.dataset.v);fpObs.unobserve(en.target);}}),{root:el,rootMargin:"200px"});
    items.forEach(i=>fpObs.observe(i));
  }else items.forEach((i,n)=>{if(n<40)loadPreviewFont(i.dataset.v);});
}
let spConfirm=null;
function spaceCfg(cp,c){
  const st=spaceState(c),fluidOn=Math.abs(c.maxBase-c.minBase)>1e-4,nm=c.naming||"tshirt";
  const sysOpts=Object.keys(SPACE_SYSTEMS).map(k=>`<option value="${k}"${st===k?" selected":""}>${esc(tx("sys_"+k))}</option>`).join("")+(st==="custom"?`<option value="custom" selected>${esc(tx("sys_custom"))} · ${esc(tx("sys_"+(c.system||"atom")))}</option>`:"");
  const rsel=`<label>${esc(tx("spRatio"))}<select class="field" id="sp-ratio">${RATIOS.map(([v,l])=>`<option value="${v}"${Math.abs(v-(c.ratio||1.5))<0.0005?" selected":""}>${l}</option>`).join("")}</select></label>`;
  return `<div class="sys">
    <div class="cfg sys-cfg">
      <label>${esc(tx("spSystem"))}<select class="field" id="sp-sys">${sysOpts}</select></label>
      <label>${esc(tx("spNaming"))}<select class="field" id="sp-name">${NAMINGS.map(k=>`<option value="${k}"${nm===k?" selected":""}>${esc(tx("nm_"+k))}</option>`).join("")}</select></label>
      ${(c.system==="modular")?rsel:""}
      <label class="sys-tog"><input type="checkbox" id="sp-fluid"${fluidOn?" checked":""}><span>${esc(tx("spFluid"))}</span></label>
      ${fluidOn?`<label>${esc(tx("vpMin"))}<input class="field" type="number" min="200" data-num data-path="fluid.minVw" value="${S.fluid.minVw}"></label>
      <label>${esc(tx("vpMax"))}<input class="field" type="number" min="400" data-num data-path="fluid.maxVw" value="${S.fluid.maxVw}"></label>
      <label>${esc(tx("baseMob"))}<input class="field" type="number" step="0.5" min="1" data-num data-path="${cp}.minBase" value="${c.minBase}"></label>
      <label>${esc(tx("baseDesk"))}<input class="field" type="number" step="0.5" min="1" data-num data-path="${cp}.maxBase" value="${c.maxBase}"></label>`
      :`<label>${esc(tx("spUnit"))}<input class="field" type="number" step="0.5" min="1" data-f="spbase" data-path="${cp}.minBase" value="${c.minBase}"></label>`}
      <button class="btn" data-act="sp-reset">${esc(tx("spReset"))}</button>
    </div>
    ${spConfirm?`<div class="confirm sys-confirm">${esc(tx("spConfirm"))}<div><button class="btn danger" data-act="sp-confirm">${esc(tx("apply"))}: ${esc(tx("sys_"+spConfirm))}</button><button class="btn" data-act="sp-cancel">${esc(tx("cancel"))}</button></div></div>`:""}
    <div class="sys-info">
      <div class="sys-card"><span class="lbl">${esc(tx("spSystem"))}</span><b>${esc(tx("sys_"+st))}</b><p>${esc(tx("sys_"+st+"_d"))}</p></div>
      <div class="sys-card"><span class="lbl">${esc(tx("spNaming"))}</span><b>${esc(tx("nm_"+nm))}</b><code>${esc(tx("nm_"+nm+"_ex"))}</code><p><span class="pro">${esc(tx("pros"))}:</span> ${esc(tx("nm_"+nm+"_p"))}</p><p><span class="con">${esc(tx("cons"))}:</span> ${esc(tx("nm_"+nm+"_c"))}</p></div>
    </div></div>`;
}
function fluidCfg(cp,c,isType){
  const rsel=(path,cur,label)=>`<label>${esc(label)}<select class="field" data-num data-path="${path}">${RATIOS.map(([v,l])=>`<option value="${v}"${Math.abs(v-cur)<0.0005?" selected":""}>${l}</option>`).join("")}${RATIOS.some(([v])=>Math.abs(v-cur)<0.0005)?"":`<option value="${cur}" selected>${cur}</option>`}</select></label>`;
  return `<div class="cfg">
    <label>${esc(tx("vpMin"))}<input class="field" type="number" min="200" data-num data-path="fluid.minVw" value="${S.fluid.minVw}"></label>
    <label>${esc(tx("vpMax"))}<input class="field" type="number" min="400" data-num data-path="fluid.maxVw" value="${S.fluid.maxVw}"></label>
    <label>${esc(tx("baseMob"))}<input class="field" type="number" step="0.5" min="1" data-num data-path="${cp}.minBase" value="${c.minBase}"></label>
    <label>${esc(tx("baseDesk"))}<input class="field" type="number" step="0.5" min="1" data-num data-path="${cp}.maxBase" value="${c.maxBase}"></label>
    ${isType?rsel(cp+".minRatio",c.minRatio,tx("ratioMob"))+rsel(cp+".maxRatio",c.maxRatio,tx("ratioDesk")):""}
    <span class="note">${esc(tx("fluidNote",S.fluid.minVw,S.fluid.maxVw,isType?tx("theSpacing"):tx("theType")))}</span>
  </div>`;
}
function renderContrast(){
  if(q)return "";
  return `<section class="grp"><div class="grp-hd"><h3>${esc(tx("contrast"))}</h3><span class="hint">${esc(tx("contrastHint"))}</span></div>
  <div class="tw"><table class="tt ctr"><thead><tr><th>${esc(tx("pair"))}</th>${MODES.map(m=>`<th>${m.label}</th>`).join("")}<th>${esc(tx("minimum"))}</th></tr></thead><tbody>
  ${PAIRS.filter(p=>M[p.fg]&&M[p.bg]).map(p=>`<tr><td class="code" style="color:var(--e-fg)">${p.fg} / ${p.bg}</td>${MODES.map(m=>{const c=pairContrast(p,m.id);if(!c)return "<td>—</td>";return `<td><div class="cc"><span class="smp" style="background:${rgbStr(c.bg)};color:${rgbStr(c.fg)}">Aa</span><span class="r">${c.ratio.toFixed(2)}</span><span class="badge ${c.cls}">${esc(c.badge)}</span></div></td>`;}).join("")}<td class="num">${p.min}:1</td></tr>`).join("")}
  </tbody></table></div></section>`;
}
function applyPreviewCss(){
  const sp=px=>`var(--spacing-${nearestRow(px)}, ${px/16}rem)`;
  const css=cssCore(".pv")+"\n"+textStyleRules(n=>".pv .type-"+n)+`
.pv{background:transparent}
.pv .pv-section{padding:${sp(32)} ${sp(24)};display:flex;flex-direction:column;gap:var(--spacing-stack-l, 1.5rem);font-family:var(--font-sans);min-height:100%}
.pv .pv-head{display:flex;flex-direction:column;gap:var(--spacing-stack-m, 1rem)}
.pv .pv-eyebrow{color:var(--brand);margin:0}
.pv .pv-h{margin:0;text-wrap:balance}
.pv .pv-p{margin:0;color:var(--muted-foreground)}
.pv .pv-tag{align-self:flex-start;display:inline-flex;padding:${sp(4)} ${sp(12)};border-radius:var(--radius-pill, 999px);background:var(--tag);color:var(--tag-foreground)}
.pv .pv-btns{display:flex;flex-wrap:wrap;gap:var(--spacing-buttons, .75rem)}
.pv .pv-btn{display:inline-flex;align-items:center;padding:var(--spacing-button-y, .75rem) var(--spacing-button-x, 1.5rem);border-radius:var(--radius-m, .5rem);font-weight:var(--font-weight-medium, 500);cursor:pointer;border:var(--border-width, 1px) solid transparent;transition:background-color var(--duration-fast, .15s) var(--ease-standard, ease);font-family:var(--font-sans)}
.pv .pv-btn1{background:var(--primary);color:var(--primary-foreground)}
.pv .pv-btn1:hover{background:var(--primary-hover)}
.pv .pv-btn2{background:var(--secondary);color:var(--secondary-foreground);border-color:var(--secondary-border)}
.pv .pv-btn2:hover{background:var(--secondary-hover)}
.pv .pv-btn:focus-visible{outline:2px solid var(--ring);outline-offset:2px}
.pv .pv-card{display:flex;flex-direction:column;gap:var(--spacing-stack-s, .75rem);padding:var(--spacing-card, 1.5rem);border-radius:var(--radius-l, 1rem);background:var(--card);color:var(--card-foreground);border:var(--border-width, 1px) solid var(--border)}
.pv .pv-card p{margin:0;color:var(--muted-foreground)}
.pv .pv-div{height:var(--divider-width, 1px);background:var(--divider)}
.pv .pv-input{height:2.75rem;border-radius:var(--radius-m, .5rem);border:var(--border-width, 1px) solid var(--input);background:transparent;padding:0 ${sp(12)};color:var(--muted-foreground);display:flex;align-items:center}
.pv .pv-row{display:flex;gap:${sp(12)};align-items:center;flex-wrap:wrap}
.pv .pv-dot{width:.5rem;height:.5rem;border-radius:999px}
`;
  $("#pv-css").textContent=css+`
.pv{
${compCssAll()}
}
.pv .modal{position:relative;inset:auto;z-index:auto;min-height:15rem;border-radius:8px}
.pv .site-nav{position:relative}
.pv .tooltip{margin-top:2.75rem}
.pv .cpanel{display:flex;flex-direction:column;gap:12px;padding:20px;border-radius:10px;min-width:0;overflow:hidden;font-family:var(--font-sans)}
.pv .cp-button,.pv .cp-badge,.pv .cp-avatar,.pv .cp-choice{flex-direction:row;flex-wrap:wrap;align-items:center}
.pv .cp-navbar,.pv .cp-footer,.pv .cp-modal{padding:0}
.pv .cpanel p{margin:0}
`;
}
function renderPreview(){
  const styles=ORDER.filter(t=>t.textStyle);
  const col=m=>`<div class="pv-colwrap"><span class="lbl">${m.label} · .theme-${m.id}</span><div class="pv-sec theme-${m.id}"><div class="pv-section">
    <span class="pv-tag type-xs">${esc(tx("pv_tag"))}</span>
    <div class="pv-head"><p class="pv-eyebrow type-sm">${esc(tx("pv_eyebrow"))}</p><h3 class="pv-h type-h4">${esc(tx("pv_h"))}</h3><p class="pv-p type-base">${esc(tx("pv_p"))}</p></div>
    <div class="pv-btns"><button class="pv-btn pv-btn1 type-base">${esc(tx("pv_b1"))}</button><button class="pv-btn pv-btn2 type-base">${esc(tx("pv_b2"))}</button></div>
    <div class="pv-div"></div>
    <div class="pv-card"><span class="type-h6">${esc(tx("pv_card"))}</span><p class="type-sm">${esc(tx("pv_cardp"))}</p><div class="pv-input type-sm">${esc(tx("pv_mail"))}</div>
      <div class="pv-row type-xs"><span class="pv-dot" style="background:var(--success)"></span>${esc(tx("pv_ok"))}<span class="pv-dot" style="background:var(--warning)"></span>${esc(tx("pv_pend"))}<span class="pv-dot" style="background:var(--destructive)"></span>${esc(tx("pv_err"))}</div></div>
  </div></div></div>`;
  const radii=ORDER.filter(t=>t.name.startsWith("radius-")),shadows=ORDER.filter(t=>t.type==="shadow");
  return `<div class="pv"><div class="pv-grid">${MODES.map(col).join("")}</div>
  <div class="grp"><div class="grp-hd"><h3>${esc(tx("typeScale"))}</h3><span class="hint">${esc(tx("typeHint",window.innerWidth))}</span></div>
  <div class="pv-specimen theme-base">${styles.map(t=>`<div class="spec-row"><div class="spec-meta"><b>.type-${esc(t.name.slice(5))}</b>${pxLabel(t.px)}</div><div class="spec-txt type-${esc(t.name.slice(5))}">${esc(/^(xs|sm|base|lg|xl)$/.test(t.name.slice(5))?tx("specBody"):tx("specHead"))}</div></div>`).join("")}</div></div>
  <div class="grp"><div class="grp-hd"><h3>${esc(tx("radShadow"))}</h3></div>
  <div class="tiles theme-base" style="padding:16px;border-radius:12px">${radii.map(t=>`<div class="tile"><div class="demo" style="border-radius:var(--${t.name});background:var(--muted);border:1px solid var(--border)"></div>${esc(t.name)}</div>`).join("")}${shadows.map(t=>`<div class="tile"><div class="demo" style="border-radius:var(--radius-l, 1rem);background:var(--card);box-shadow:var(--${t.name})"></div>${esc(t.name)}</div>`).join("")}</div></div>
  </div>`;
}
let expTab="tokens",sbTab="sb-readme",fgTab="fg-readme";
/* ---------- Figma export (native variables import: DTCG JSON, one file per mode) ---------- */
const FG_GROUP={surface:"surface",brandg:"brand",buttons:"button",states:"state"};
function fgColor(c){if(!c)c=[0,0,0,0];return {colorSpace:"srgb",components:c.slice(0,3).map(v=>+(v/255).toFixed(4)),alpha:+(+c[3]).toFixed(4),hex:toHex(c).toUpperCase()};}
function fgSet(tree,path,node){const parts=path.split("/");let o=tree;parts.slice(0,-1).forEach(p=>{if(!o[p]||o[p].$type)o[p]={};o=o[p];});o[parts[parts.length-1]]=node;}
const fgRef=path=>"{"+path.split("/").join(".")+"}";
function fgScaleIds(){const ids=[];S.collections.forEach(c=>c.groups.forEach(g=>{if(g.kind==="colorscale")g.config.scales.forEach(x=>ids.push(x.id));}));return ids.sort((a,b)=>b.length-a.length);}
function fgPrimPath(name){
  const m=name.match(/^color-(white|black)-a(\d+)$/);if(m)return `color/${m[1]}-alpha/${m[2]}`;
  for(const id of fgScaleIds()){if(name===`color-${id}`)return `color/${id}/default`;const pre=`color-${id}-`;if(name.startsWith(pre)&&/^\d+$/.test(name.slice(pre.length)))return `color/${id}/${name.slice(pre.length)}`;}
  return "color/"+name.replace(/^color-/,"");
}
const fgPath=name=>{const i=name.indexOf("-");return i<0?name:name.slice(0,i)+"/"+name.slice(i+1);};
function fgSchemePath(t){return `${FG_GROUP[t.gid]||slug(t.gid)}/${t.name}`;}
function fgNum(v){const s=String(resolve(v,"base")).trim();const m=s.match(/^(-?[\d.]+)(px|rem|ms|s)?$/);if(!m)return null;const n=+m[1];return m[2]==="rem"?n*16:m[2]==="s"?n*1000:n;}
const fgRound=n=>Math.round(n*100)/100;
function fgDoc(mode,tree){return JSON.stringify(Object.assign(tree,{$extensions:{"com.figma.modeName":mode}}),null,2)+"\n";}
const FG_SIZES=t=>t.textStyle||t.name.startsWith("spacing-")||t.name.startsWith("container-");
const FG_UI=t=>/^(radius-|border-|divider-|icon-|z-|duration-|grid-|breakpoint-)/.test(t.name)&&!FG_SIZES(t);
function fgSkipped(){return ORDER.filter(t=>{if(t.type==="color"||t.type==="font"||t.name.startsWith("font-weight-")||t.name.startsWith("leading-")||t.name.startsWith("tracking-"))return false;if(FG_SIZES(t))return !pxRange(t.value||rawOf(t,"base"),"base")&&!isAlias(t.value);if(FG_UI(t))return fgNum(t.value)===null&&!isAlias(t.value);return true;}).map(t=>t.name);}
function fgPrimitives(){
  const tree={};
  ORDER.filter(t=>t.col==="primitives"&&t.type==="color").forEach(t=>{
    const node={$type:"color"};const v=t.value;
    if(isAlias(v)&&M[v.slice(1,-1)]&&M[v.slice(1,-1)].col==="primitives")node.$value=fgRef(fgPrimPath(v.slice(1,-1)));else node.$value=fgColor(colorOf(v,"base"));
    if(t.desc)node.$description=t.desc;fgSet(tree,fgPrimPath(t.name),node);});
  return fgDoc("Value",tree);
}
function fgSchemes(mode){
  const tree={};
  moded().filter(t=>t.type==="color").forEach(t=>{
    const v=String(rawOf(t,mode.id)).trim();const node={$type:"color"};
    if(isAlias(v)){const n=v.slice(1,-1),tg=M[n];
      if(tg&&tg.moded)node.$value=fgRef(fgSchemePath(tg));
      else{node.$value=fgColor(colorOf(v,mode.id));if(tg&&tg.col==="primitives")node.$extensions={"com.figma.aliasData":{targetVariableSetName:"Primitives",targetVariableName:fgPrimPath(n)}};}
    }else node.$value=fgColor(colorOf(v,mode.id));
    if(t.desc)node.$description=t.desc;fgSet(tree,fgSchemePath(t),node);});
  return fgDoc(mode.label,tree);
}
function fgTypography(){
  const tree={};
  ORDER.filter(t=>t.type==="font").forEach(t=>fgSet(tree,fgPath(t.name),{$type:"string",$value:primaryFamily(resolve(t.value,"base"))||"system-ui",...(t.desc?{$description:t.desc}:{})}));
  ORDER.filter(t=>t.name.startsWith("font-weight-")).forEach(t=>{const n=fgNum(t.value);if(n!==null)fgSet(tree,"font-weight/"+t.name.slice(12),{$type:"number",$value:n});});
  ORDER.filter(t=>t.name.startsWith("leading-")).forEach(t=>{const n=parseFloat(resolve(t.value,"base"));if(isFinite(n))fgSet(tree,fgPath(t.name),{$type:"number",$value:fgRound(n*100),$description:t2("Interlineado en %","Line height in %")});});
  ORDER.filter(t=>t.name.startsWith("tracking-")).forEach(t=>{const n=parseFloat(resolve(t.value,"base"));if(isFinite(n))fgSet(tree,fgPath(t.name),{$type:"number",$value:fgRound(n*100),$description:t2("Espaciado entre letras en %","Letter spacing in %")});});
  return fgDoc("Value",tree);
}
function fgSizes(which){
  const tree={};const inSizes=ORDER.filter(FG_SIZES);const names=new Set(inSizes.map(t=>t.name));
  inSizes.forEach(t=>{const v=t.value;let node;
    if(isAlias(v)&&names.has(v.slice(1,-1)))node={$type:"number",$value:fgRef(fgPath(v.slice(1,-1)))};
    else{const r=pxRange(v,"base");if(!r)return;node={$type:"number",$value:fgRound(which==="Mobile"?r[0]:r[1])};}
    if(t.desc)node.$description=t.desc;fgSet(tree,fgPath(t.name),node);});
  return fgDoc(which,tree);
}
function fgUI(){
  const tree={};const list=ORDER.filter(FG_UI);const names=new Set(list.map(t=>t.name));
  list.forEach(t=>{const v=t.value;let node;
    if(isAlias(v)&&names.has(v.slice(1,-1)))node={$type:"number",$value:fgRef(fgPath(v.slice(1,-1)))};
    else{const n=fgNum(v);if(n===null)return;node={$type:"number",$value:fgRound(n)};}
    if(t.desc)node.$description=t.desc;fgSet(tree,fgPath(t.name),node);});
  return fgDoc("Value",tree);
}
function fgReadme(){
  const sk=fgSkipped();
  return t2(`# Figma · ${S.name}

Variables listas para la importación nativa de Figma (JSON en formato DTCG, un archivo por modo).

## Orden de importación

Crea en Figma cada colección con este nombre exacto e importa sus archivos. Empieza por Primitives: Color Schemes busca sus colores en una colección llamada "Primitives".

| Colección | Archivos | Modos |
| --- | --- | --- |
| Primitives | Primitives.tokens.json | Value |
| Color Schemes | Base.tokens.json, Brand.tokens.json, Dark.tokens.json | Base, Brand, Dark |
| Typography | Typography.tokens.json | Value |
| Sizes | Mobile.tokens.json, Desktop.tokens.json | Mobile, Desktop |
| UI | UI.tokens.json | Value |

## Pasos

1. Abre el panel de variables de Figma (sin nada seleccionado, en el panel derecho).
2. Crea la colección "Primitives" e importa Primitives.tokens.json.
3. Crea "Color Schemes" e importa a la vez Base, Brand y Dark: cada archivo se convierte en un modo.
4. Repite con Typography, Sizes (Mobile y Desktop a la vez) y UI.

## Qué hay que saber

- Los tamaños fluidos (\`clamp()\`) no existen en Figma: van en la colección Sizes con un modo Mobile (${S.fluid.minVw}px) y otro Desktop (${S.fluid.maxVw}px). Cambia el modo de un frame para ver cada versión.
- Los colores de Color Schemes quedan enlazados a Primitives, como en el código.
- Interlineado y espaciado entre letras van en %, que es como los usa Figma.
- No se exportan porque Figma no los admite como variables: sombras y easings (créalos como Effect styles si los necesitas), estilos de texto (crea los Text styles enlazando estas variables) y componentes.${sk.length?`\n- Tokens que no se han podido convertir: ${sk.map(n=>"`"+n+"`").join(", ")}.`:""}
- Si la importación nativa da errores, prueba con un plugin que importe DTCG (por ejemplo, Styleframe o TokensBrücke) usando los mismos archivos.
`,`# Figma · ${S.name}

Variables ready for Figma's native import (DTCG JSON, one file per mode).

## Import order

In Figma, create each collection with this exact name and import its files. Start with Primitives: Color Schemes looks up its colors in a collection named "Primitives".

| Collection | Files | Modes |
| --- | --- | --- |
| Primitives | Primitives.tokens.json | Value |
| Color Schemes | Base.tokens.json, Brand.tokens.json, Dark.tokens.json | Base, Brand, Dark |
| Typography | Typography.tokens.json | Value |
| Sizes | Mobile.tokens.json, Desktop.tokens.json | Mobile, Desktop |
| UI | UI.tokens.json | Value |

## Steps

1. Open Figma's variables panel (with nothing selected, in the right sidebar).
2. Create the "Primitives" collection and import Primitives.tokens.json.
3. Create "Color Schemes" and import Base, Brand and Dark together: each file becomes a mode.
4. Repeat with Typography, Sizes (Mobile and Desktop together) and UI.

## Good to know

- Fluid sizes (\`clamp()\`) don't exist in Figma: they live in the Sizes collection with a Mobile mode (${S.fluid.minVw}px) and a Desktop mode (${S.fluid.maxVw}px). Switch a frame's mode to see each version.
- Color Schemes colors stay linked to Primitives, as in code.
- Line height and letter spacing are in %, which is how Figma uses them.
- Not exported because Figma doesn't support them as variables: shadows and easings (create Effect styles if needed), text styles (create Text styles bound to these variables) and components.${sk.length?`\n- Tokens that couldn't be converted: ${sk.map(n=>"`"+n+"`").join(", ")}.`:""}
- If the native import fails, try a plugin that imports DTCG (for example Styleframe or TokensBrücke) with the same files.
`);
}
function figmaFiles(){
  const L=[{id:"fg-readme",label:t2("Guía","Guide"),path:"FIGMA.md",file:"FIGMA.md",get:fgReadme},
    {id:"fg-prim",label:"Primitives",path:"Primitives · Primitives.tokens.json",file:"Primitives.tokens.json",get:fgPrimitives},
    ...MODES.map(m=>({id:"fg-cs-"+m.id,label:"Color Schemes · "+m.label,path:`Color Schemes · ${m.label}.tokens.json`,file:`${m.label}.tokens.json`,get:()=>fgSchemes(m)})),
    {id:"fg-typo",label:"Typography",path:"Typography · Typography.tokens.json",file:"Typography.tokens.json",get:fgTypography},
    {id:"fg-mob",label:"Sizes · Mobile",path:"Sizes · Mobile.tokens.json",file:"Mobile.tokens.json",get:()=>fgSizes("Mobile")},
    {id:"fg-desk",label:"Sizes · Desktop",path:"Sizes · Desktop.tokens.json",file:"Desktop.tokens.json",get:()=>fgSizes("Desktop")},
    {id:"fg-ui",label:"UI",path:"UI · UI.tokens.json",file:"UI.tokens.json",get:fgUI}];
  L.forEach(f=>f.group="fg");return L;
}
/* ---------- Storybook export ---------- */
const SBT={
es:{readmeTitle:"Storybook",intro:n=>`Documentación del design system «${n}» en Storybook: tokens (colores, tipografía, espaciado, UI) con selector de tema, y un componente de ejemplo.`,
  steps:"Pasos",install:"Instala Storybook en el proyecto (el asistente detecta el framework):",addons:"Añade los addons de temas y accesibilidad:",
  replace:"Copia los archivos de esta exportación en las rutas indicadas (sustituye los que crea el asistente).",
  run:"Arráncalo:",publish:"Publícalo como web estática (carpeta `storybook-static`) en Vercel, Netlify o Chromatic:",
  astroReact:"En Astro, los componentes que quieras documentar se escriben en React y se usan como islas (`npx astro add react`).",
  astroNative:"En Astro se usa `storybook-astro`, un framework de la comunidad que renderiza archivos `.astro`. Es experimental: si algo falla, cambia a islas React.",
  files:"Archivos",rule:"Regla para Claude: cada componente nuevo lleva su story al lado (`Componente.stories.tsx`), con una story por variante y estado.",
  colors:"Colores",semantic:"Semánticos",semanticP:"Los componentes usan solo estos tokens. Cada color muestra sus tres modos: Base, Brand y Dark.",
  primitives:"Primitivos",primitivesP:"Valores crudos: no se usan directamente en componentes.",contrast:"Contraste (WCAG 2.x)",
  typo:"Tipografía",families:"Familias",styles:"Estilos de texto",stylesP:"Tamaños fluidos: cambia el ancho de la ventana para verlos crecer.",specimen:"Sistema de diseño",body:"Los tokens convierten decisiones de diseño en código que Claude puede seguir.",
  spacing:"Espaciado",scale:"Escala",semTok:"Tokens semánticos",ui:"Estilos UI",radii:"Radios",shadows:"Sombras",motion:"Motion",layout:"Layout",token:"Token",value:"Valor",use:"Uso",
  btn1:"Empezar",btn2:"Ver ejemplos",
  dsH:"Storybook",ds1:"Cada componente nuevo lleva su story junto al archivo del componente, con una story por variante y estado (hover, disabled…).",
  ds2:"Las stories usan `args` para el contenido y nunca valores de color o tamaño sueltos.",ds3:"La documentación de tokens (`Tokens/*`) se regenera desde Token Studio: no la edites a mano.",
  ds4:"Revisa cada componente en los tres temas con el selector de la barra de Storybook."},
en:{readmeTitle:"Storybook",intro:n=>`Storybook documentation for the “${n}” design system: tokens (colors, typography, spacing, UI) with a theme switcher, plus an example component.`,
  steps:"Steps",install:"Install Storybook in the project (the wizard detects the framework):",addons:"Add the themes and accessibility addons:",
  replace:"Copy the files from this export to the paths shown (they replace the ones the wizard creates).",
  run:"Run it:",publish:"Publish it as a static site (`storybook-static` folder) on Vercel, Netlify or Chromatic:",
  astroReact:"In Astro, components you want to document are written in React and used as islands (`npx astro add react`).",
  astroNative:"In Astro this uses `storybook-astro`, a community framework that renders `.astro` files. It is experimental: if something breaks, switch to React islands.",
  files:"Files",rule:"Rule for Claude: every new component ships with its story next to it (`Component.stories.tsx`), with one story per variant and state.",
  colors:"Colors",semantic:"Semantic",semanticP:"Components use only these tokens. Each color shows its three modes: Base, Brand and Dark.",
  primitives:"Primitives",primitivesP:"Raw values: not used directly in components.",contrast:"Contrast (WCAG 2.x)",
  typo:"Typography",families:"Families",styles:"Text styles",stylesP:"Fluid sizes: resize the window to see them grow.",specimen:"Design system",body:"Tokens turn design decisions into code that Claude can follow.",
  spacing:"Spacing",scale:"Scale",semTok:"Semantic tokens",ui:"UI styles",radii:"Radii",shadows:"Shadows",motion:"Motion",layout:"Layout",token:"Token",value:"Value",use:"Use",
  btn1:"Get started",btn2:"See examples",
  dsH:"Storybook",ds1:"Every new component ships with its story next to the component file, with one story per variant and state (hover, disabled…).",
  ds2:"Stories use `args` for content and never loose color or size values.",ds3:"The token docs (`Tokens/*`) are regenerated from Token Studio: don't edit them by hand.",
  ds4:"Check every component in all three themes with the Storybook toolbar switcher."}};
const SB=(k,...a)=>{const v=(SBT[lang]||SBT.es)[k];return typeof v==="function"?v(...a):v;};
const mdxT=x=>String(x??"").replace(/[{}<>]/g,c=>({"{":"&#123;","}":"&#125;","<":"&lt;",">":"&gt;"}[c]));
const jsStr=x=>JSON.stringify(String(x??""));
function colStr(v,mode){const c=colorOf(v,mode);if(!c)return "transparent";return c[3]<1?rgbStr(c):toHex(c);}
function sbCtx(){
  const fw=S.settings.framework,tw=S.settings.stack==="tailwind";
  const native=fw==="astro"&&S.settings.sbAstro==="astro";
  const pkg=fw==="next"?"@storybook/nextjs-vite":native?"storybook-astro":"@storybook/react-vite";
  const docs=fw==="next"?"stories/tokens":"src/stories/tokens";
  const comp=fw==="next"?"components/ui":"src/components/ui";
  return {fw,tw,native,pkg,docs,comp,css:cssPathFor()};
}
function sbMain(){
  const c=sbCtx();
  const stories=c.fw==="next"?`["../stories/**/*.mdx", "../components/**/*.stories.@(ts|tsx)", "../app/**/*.stories.@(ts|tsx)"]`:`["../src/**/*.mdx", "../src/**/*.stories.@(ts|tsx)"]`;
  const addons=`["@storybook/addon-docs", "@storybook/addon-themes", "@storybook/addon-a11y"]`;
  if(c.native)return `// .storybook/main.ts · ${S.name}
const config = {
  stories: ${stories},
  addons: ${addons},
  framework: {
    name: "storybook-astro",
    options: {
      stylesheets: ["/${c.css}"],
    },
  },
};

export default config;
`;
  if(c.fw==="next")return `// .storybook/main.ts · ${S.name}
import type { StorybookConfig } from "@storybook/nextjs-vite";

const config: StorybookConfig = {
  stories: ${stories},
  addons: ${addons},
  framework: { name: "@storybook/nextjs-vite", options: {} },
  staticDirs: ["../public"],
};

export default config;
`;
  return `// .storybook/main.ts · ${S.name}
import type { StorybookConfig } from "@storybook/react-vite";
import { mergeConfig } from "vite";${c.tw?`\nimport tailwindcss from "@tailwindcss/vite";`:""}

const config: StorybookConfig = {
  stories: ${stories},
  addons: ${addons},
  framework: { name: "@storybook/react-vite", options: {} },
  async viteFinal(config) {
    return mergeConfig(config, {${c.tw?`\n      plugins: [tailwindcss()],`:""}
    });
  },
};

export default config;
`;
}
function sbPreview(){
  const c=sbCtx();
  const typeImp=c.native?"":`import type { Preview } from "${c.pkg}";\n`;
  return `// .storybook/preview.ts · ${S.name}
${typeImp}import { withThemeByClassName } from "@storybook/addon-themes";
import "../${c.css}";${compOn().length?`\nimport "../${c.fw==="next"?"app/components.css":"src/styles/components.css"}";`:""}

const preview${c.native?"":": Preview"} = {
  parameters: {
    layout: "padded",
    controls: { matchers: { color: /(background|color)$/i } },
    backgrounds: { disable: true },
  },
  decorators: [
    withThemeByClassName({
      themes: { Base: "theme-base", Brand: "theme-brand", Dark: "theme-dark" },
      defaultTheme: "Base",
    }),
  ],
};

export default preview;
`;
}
function sbHead(){
  const fs=exportFonts();
  if(!fs.length)return `<!-- .storybook/preview-head.html · ${S.name} -->\n`;
  return `<!-- .storybook/preview-head.html · ${S.name} -->
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link rel="stylesheet" href="${gfUrl(fs).replace(/&/g,"&amp;")}" />
`;
}
function sbColors(){
  let out=`import { Meta, ColorPalette, ColorItem } from "@storybook/addon-docs/blocks";

<Meta title="Tokens/${SB("colors")}" />

# ${SB("colors")} · ${mdxT(S.name)}

## ${SB("semantic")}

${SB("semanticP")}
`;
  const groups=new Map();moded().forEach(t=>{if(t.type!=="color")return;if(!groups.has(t.gLabel))groups.set(t.gLabel,[]);groups.get(t.gLabel).push(t);});
  groups.forEach((list,g)=>{out+=`\n### ${mdxT(g)}\n\n<ColorPalette>\n`+list.map(t=>`  <ColorItem title=${jsStr(t.name)} subtitle=${jsStr(t.desc?t.desc:"--"+t.name)} colors={{ ${MODES.map(m=>`${m.label}: ${jsStr(colStr(rawOf(t,m.id),m.id))}`).join(", ")} }} />`).join("\n")+`\n</ColorPalette>\n`;});
  out+=`\n## ${SB("primitives")}\n\n${SB("primitivesP")}\n\n<ColorPalette>\n`;
  S.collections.forEach(col=>col.groups.forEach(g=>{if(g.kind==="colorscale")g.config.scales.forEach(sc=>{const st=genScale(sc.hex);out+=`  <ColorItem title=${jsStr(sc.label)} subtitle=${jsStr(`color-${sc.id}-*`)} colors={{ ${STEPS.map((n,i)=>`"${n}": ${jsStr(st[i])}`).join(", ")} }} />\n`;});}));
  const flatColors=flat().filter(t=>t.type==="color"&&!t.gen);
  if(flatColors.length)out+=`  <ColorItem title="Base" subtitle="color-*" colors={{ ${flatColors.map(t=>`${jsStr(t.name.replace(/^color-/,""))}: ${jsStr(colStr(t.value,"base"))}`).join(", ")} }} />\n`;
  out+=`</ColorPalette>\n\n## ${SB("contrast")}\n\n${mdxT(mdTable([W("pair"),...MODES.map(m=>m.label),W("min")],contrastRows()))}`;
  return out;
}
function sbTypography(){
  const fams=ORDER.filter(t=>t.type==="font");
  const styles=ORDER.filter(t=>t.textStyle).slice().sort((a,b)=>b.textStyle.step-a.textStyle.step);
  return `import { Meta, Unstyled } from "@storybook/addon-docs/blocks";

<Meta title="Tokens/${SB("typo")}" />

# ${SB("typo")}

## ${SB("families")}

${mdxT(mdTable([SB("token"),SB("value"),SB("use")],fams.map(t=>["`"+t.name+"`","`"+resolve(t.value,"base")+"`",t.desc||""])))}
<Unstyled>
<div style={{ display: "grid", gap: "1rem", marginBottom: "2rem" }}>
${fams.map(t=>`  <div style={{ fontFamily: "var(--${t.name})", fontSize: "1.75rem" }}>${mdxT(fontInfo(t.value)?fontInfo(t.value).name:t.name)} · Aa Bb Cc 0123456789</div>`).join("\n")}
</div>
</Unstyled>

## ${SB("styles")}

${SB("stylesP")}

<Unstyled>
<div style={{ display: "grid", gap: "1.5rem" }}>
${styles.map(t=>{const r=t.textStyle,n=t.name.slice(5),body=/^(xs|sm|base|lg|xl)$/.test(n);return `  <div>
    <div style={{ fontFamily: "monospace", fontSize: "12px", opacity: 0.6, marginBottom: "4px" }}>type-${n} · ${pxLabel(t.px)} · ${r.family} · ${r.weight.replace("font-weight-","")}</div>
    <div className="type-${n}">${mdxT(body?SB("body"):SB("specimen"))}</div>
  </div>`;}).join("\n")}
</div>
</Unstyled>
`;
}
function sbSpacing(){
  const c=spaceCfgOf();const scale=ORDER.filter(t=>isScaleTok(t.name));const sem=ORDER.filter(t=>t.col==="spacing"&&!t.gen);
  const row=t=>`  <div style={{ display: "grid", gridTemplateColumns: "220px 110px 1fr", gap: "1rem", alignItems: "center" }}>
    <code>${t.name}</code><span style={{ fontFamily: "monospace", fontSize: "12px", opacity: 0.7 }}>${pxLabel(t.px||pxRange(t.value,"base"))||mdxT(resolve(t.value,"base"))}</span>
    <div style={{ width: "var(--${t.name})", maxWidth: "100%", height: "0.75rem", borderRadius: "2px", background: "var(--primary)" }} />
  </div>`;
  return `import { Meta, Unstyled } from "@storybook/addon-docs/blocks";

<Meta title="Tokens/${SB("spacing")}" />

# ${SB("spacing")}

${c?mdxT(W("spSys",tx("sys_"+spaceState(c)),tx("nm_"+(c.naming||"tshirt")))):""}

## ${SB("scale")}

<Unstyled>
<div style={{ display: "grid", gap: "0.5rem" }}>
${scale.map(row).join("\n")}
</div>
</Unstyled>

## ${SB("semTok")}

${mdxT(mdTable([SB("token"),SB("value"),SB("use")],sem.map(t=>["`"+t.name+"`",isAlias(t.value)?"`"+t.value.slice(1,-1)+"`":"`"+t.value+"`",t.desc||""])))}
<Unstyled>
<div style={{ display: "grid", gap: "0.5rem" }}>
${sem.map(row).join("\n")}
</div>
</Unstyled>
`;
}
function sbUI(){
  const radii=ORDER.filter(t=>t.name.startsWith("radius-")),shadows=ORDER.filter(t=>t.type==="shadow");
  const motion=ORDER.filter(t=>t.type==="duration"||t.type==="easing"),lay=ORDER.filter(t=>t.col==="layout");
  const tile=(t,style)=>`  <div style={{ display: "grid", gap: "0.5rem", fontFamily: "monospace", fontSize: "12px" }}><div style={{ height: "72px", ${style} }} />${t.name}</div>`;
  return `import { Meta, Unstyled } from "@storybook/addon-docs/blocks";

<Meta title="Tokens/${SB("ui")}" />

# ${SB("ui")}

## ${SB("radii")}

<Unstyled>
<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: "1rem" }}>
${radii.map(t=>tile(t,`borderRadius: "var(--${t.name})", background: "var(--muted)", border: "1px solid var(--border)"`)).join("\n")}
</div>
</Unstyled>

## ${SB("shadows")}

<Unstyled>
<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: "1.5rem", padding: "1rem" }}>
${shadows.map(t=>tile(t,`borderRadius: "var(--radius-l)", background: "var(--card)", boxShadow: "var(--${t.name})"`)).join("\n")}
</div>
</Unstyled>

## ${SB("motion")}

${mdxT(mdTable([SB("token"),SB("value"),SB("use")],motion.map(t=>["`"+t.name+"`","`"+t.value+"`",t.desc||""])))}
## ${SB("layout")}

${mdxT(mdTable([SB("token"),SB("value"),SB("use")],lay.map(t=>["`"+t.name+"`","`"+(isAlias(t.value)?t.value.slice(1,-1):t.value)+"`",t.desc||""])))}`;
}
function sbButton(){
  const c=sbCtx();
  if(c.native)return `---
// ${c.comp}/Button.astro · ${S.name}
// ${t2("Usa las clases de components.css","Uses the classes from components.css")}
interface Props {
  variant?: "primary" | "secondary" | "ghost";
  label: string;
  href?: string;
}
const { variant = "primary", label, href } = Astro.props;
const Tag = href ? "a" : "button";
---
<Tag href={href} class:list={["btn", \`btn--\${variant}\`]}>{label}</Tag>
`;
  return `// ${c.comp}/Button.tsx · ${S.name}
// ${t2("Usa las clases de components.css","Uses the classes from components.css")}
import type { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
  size?: "s" | "m" | "l";
};

export function Button({ variant = "primary", size = "m", className = "", ...props }: Props) {
  const classes = ["btn", \`btn--\${variant}\`, size !== "m" ? \`btn--\${size}\` : "", className].filter(Boolean).join(" ");
  return <button className={classes} {...props} />;
}
`;
}
function sbButtonCss(){
  return `/* ${sbCtx().comp}/Button.css · ${S.name} */
.button { display: inline-flex; align-items: center; gap: var(--spacing-${nearestRow(8)}); padding: var(--spacing-button-y) var(--spacing-button-x); border-radius: var(--radius-m); border: var(--border-width) solid transparent; font: inherit; font-weight: var(--font-weight-medium); cursor: pointer; transition: background-color var(--duration-fast) var(--ease-standard); }
.button--primary { background: var(--primary); color: var(--primary-foreground); }
.button--primary:hover { background: var(--primary-hover); }
.button--secondary { background: var(--secondary); color: var(--secondary-foreground); border-color: var(--secondary-border); }
.button--secondary:hover { background: var(--secondary-hover); }
.button:focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; }
.button:disabled { opacity: 0.5; cursor: not-allowed; }
`;
}
function sbButtonStory(){
  const c=sbCtx();
  if(c.native)return `// ${c.comp}/Button.stories.ts · ${S.name}
import Button from "./Button.astro";

export default {
  title: "Components/Button",
  component: Button,
  args: { label: ${jsStr(SB("btn1"))}, variant: "primary" },
  argTypes: { variant: { control: "inline-radio", options: ["primary", "secondary"] } },
};

export const Primary = { args: { variant: "primary" } };
export const Secondary = { args: { variant: "secondary", label: ${jsStr(SB("btn2"))} } };
`;
  return `// ${c.comp}/Button.stories.tsx · ${S.name}
import type { Meta, StoryObj } from "${c.pkg}";
import { Button } from "./Button";

const meta = {
  title: "Components/Button",
  component: Button,
  args: { children: ${jsStr(SB("btn1"))}, variant: "primary", size: "m" },
  argTypes: {
    variant: { control: "inline-radio", options: ["primary", "secondary", "ghost"] },
    size: { control: "inline-radio", options: ["s", "m", "l"] },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = { args: { variant: "primary" } };
export const Secondary: Story = { args: { variant: "secondary", children: ${jsStr(SB("btn2"))} } };
export const Disabled: Story = { args: { disabled: true } };
`;
}
function sbReadme(files){
  const c=sbCtx();
  const deps=c.native?"npm i -D storybook storybook-astro @storybook/addon-docs @storybook/addon-themes @storybook/addon-a11y":"npm i -D @storybook/addon-themes @storybook/addon-a11y";
  return `# ${SB("readmeTitle")} · ${S.name}

${SB("intro",S.name)}

${c.fw==="astro"?(c.native?SB("astroNative"):SB("astroReact")):""}

## ${SB("steps")}

${c.native?"":`1. ${SB("install")}

   \`\`\`bash
   ${c.fw==="astro"?"npx astro add react\n   ":""}npm create storybook@latest
   \`\`\`

`}${c.native?"1":"2"}. ${SB("addons")}

   \`\`\`bash
   ${deps}
   \`\`\`

${c.native?"2":"3"}. ${SB("replace")}
${c.native?"3":"4"}. ${SB("run")}

   \`\`\`bash
   ${c.native?"npx storybook dev -p 6006":"npm run storybook"}
   \`\`\`

${c.native?"4":"5"}. ${SB("publish")}

   \`\`\`bash
   ${c.native?"npx storybook build":"npm run build-storybook"}
   npx chromatic --project-token=<token>
   \`\`\`

## ${SB("files")}

${files.filter(f=>f.id!=="sb-readme"&&f.id!=="sb-all").map(f=>"- `"+f.path+"`").join("\n")}

${SB("rule")}
`;
}
function sbFiles(){
  const c=sbCtx();
  const L=[
    {id:"sb-readme",label:"STORYBOOK.md",path:"STORYBOOK.md",file:"STORYBOOK.md"},
    {id:"sb-main",label:"main.ts",path:".storybook/main.ts",file:"main.ts",get:sbMain},
    {id:"sb-preview",label:"preview.ts",path:".storybook/preview.ts",file:"preview.ts",get:sbPreview},
    {id:"sb-head",label:"preview-head.html",path:".storybook/preview-head.html",file:"preview-head.html",get:sbHead},
    {id:"sb-colors",label:"Colors.mdx",path:c.docs+"/Colors.mdx",file:"Colors.mdx",get:sbColors},
    {id:"sb-type",label:"Typography.mdx",path:c.docs+"/Typography.mdx",file:"Typography.mdx",get:sbTypography},
    {id:"sb-space",label:"Spacing.mdx",path:c.docs+"/Spacing.mdx",file:"Spacing.mdx",get:sbSpacing},
    {id:"sb-ui",label:"UI.mdx",path:c.docs+"/UI.mdx",file:"UI.mdx",get:sbUI},
    {id:"sb-btn",label:c.native?"Button.astro":"Button.tsx",path:c.comp+(c.native?"/Button.astro":"/Button.tsx"),file:c.native?"Button.astro":"Button.tsx",get:sbButton}
  ];
  if(compOn().length)L.push({id:"sb-comps",label:"Components.mdx",path:c.docs+"/Components.mdx",file:"Components.mdx",get:sbComponents});
  L.push({id:"sb-story",label:c.native?"Button.stories.ts":"Button.stories.tsx",path:c.comp+(c.native?"/Button.stories.ts":"/Button.stories.tsx"),file:c.native?"Button.stories.ts":"Button.stories.tsx",get:sbButtonStory});
  L[0].get=()=>sbReadme(L);
  L.forEach(f=>f.group="sb");
  L.push({id:"sb-all",group:"sb",label:tx("sbAll"),path:tx("sbAllPath"),file:"storybook-files.md",get:()=>L.filter(f=>f.id!=="sb-all").map(f=>`=== ${f.path} ===\n${f.get().trim()}\n`).join("\n")});
  return L;
}
function sbComponents(){
  return `import { Meta, Unstyled } from "@storybook/addon-docs/blocks";

<Meta title="Tokens/${t2("Componentes","Components")}" />

# ${t2("Componentes","Components")}

${t2("Recetas de `components.css`, en los tres temas. Para documentar un componente con props y controles, crea su story junto al componente.","Recipes from `components.css`, in all three themes. To document a component with props and controls, create its story next to the component.")}

${compOn().map(c=>`## ${mdxT(c.name[lang==="es"?0:1])}

${mdxT(c.desc[lang==="es"?0:1])}

<Unstyled>
<div style={{ display: "grid", gridTemplateColumns: "${c.wide?"1fr":"repeat(auto-fit, minmax(260px, 1fr))"}", gap: "1rem", marginBottom: "2rem" }}>
${MODES.map(m=>`  <div className="theme-${m.id}" style={{ padding: "${["navbar","footer","modal"].includes(c.id)?"0":"20px"}", borderRadius: "10px", display: "flex", flexDirection: "${["button","badge","avatar","choice"].includes(c.id)?"row":"column"}", flexWrap: "wrap", gap: "12px", alignItems: "${["button","badge","avatar","choice"].includes(c.id)?"center":"stretch"}", position: "relative", overflow: "hidden" }} dangerouslySetInnerHTML={{ __html: ${JSON.stringify(compHtml(c.id).replace(/class="modal"/,'class="modal" style="position:relative;inset:auto;min-height:15rem"').replace(/class="site-nav"/,'class="site-nav" style="position:relative"'))} }} />`).join("\n")}
</div>
</Unstyled>
`).join("\n")}`;
}
function sbDesignSection(){
  return `### Storybook

- ${SB("ds1")}
- ${SB("ds2")}
- ${SB("ds3")}
- ${SB("ds4")}
`;
}
function exportFiles(){
  const tw=S.settings.stack==="tailwind",fw=S.settings.framework;
  const s=slug(S.name)||"design-system";
  return [
    {id:"tokens",label:tw?(fw==="next"?"globals.css":"global.css"):"tokens.css",path:cssPathFor(),file:tw?(fw==="next"?"globals.css":"global.css"):"tokens.css",get:()=>withExport(()=>tw?tailwindExport():cssExport())},
    ...(compOn().length?[{id:"comps",label:tx("fileComps"),path:fw==="next"?"app/components.css":"src/styles/components.css",file:"components.css",get:componentsCssFile}]:[]),
    {id:"fonts",label:tx("fontsTab"),path:fw==="next"?"app/layout.tsx":tx("pathFontsAstro"),file:fw==="next"?"layout.tsx":"fonts.html",get:fontsSnippet},
    {id:"design",label:"DESIGN.md",path:tx("pathDesign"),file:"DESIGN.md",get:designMd},
    {id:"claude",label:"CLAUDE.md",path:tx("pathClaude"),file:"CLAUDE.md",get:claudeMd},
    {id:"json",label:tx("projJson"),path:tx("pathJson"),file:s+".tokens.json",get:jsonExport},
    ...sbFiles(),
    ...figmaFiles()
  ];
}
function renderExport(){
  const all=exportFiles();const files=all.filter(x=>!x.group);
  const isSb=expTab==="storybook",isFg=expTab==="figma";
  const sbf=all.filter(x=>x.group===(isFg?"fg":"sb"));
  const isSub=isSb||isFg;
  const f=isSub?(sbf.find(x=>x.id===(isFg?fgTab:sbTab))||sbf[0]):(files.find(x=>x.id===expTab)||files[0]);
  const tw=S.settings.stack==="tailwind",fw=S.settings.framework;
  return `<div class="exp-set">
    <label><span class="lbl">${esc(tx("framework"))}</span><select class="field" id="set-fw" data-path="settings.framework"><option value="astro"${fw==="astro"?" selected":""}>Astro</option><option value="next"${fw==="next"?" selected":""}>Next.js</option></select></label>
    <label><span class="lbl">${esc(tx("styles"))}</span><select class="field" id="set-stack" data-path="settings.stack"><option value="tailwind"${tw?" selected":""}>${esc(tx("twRec"))}</option><option value="css"${!tw?" selected":""}>${esc(tx("cssPure"))}</option></select></label>
    ${fw==="astro"?`<label><span class="lbl">${esc(tx("sbAstro"))}</span><select class="field" id="set-sb" data-path="settings.sbAstro"><option value="react"${S.settings.sbAstro!=="astro"?" selected":""}>${esc(tx("sbAstroReact"))}</option><option value="astro"${S.settings.sbAstro==="astro"?" selected":""}>${esc(tx("sbAstroNative"))}</option></select></label>`:""}
  </div>
  <div class="howto"><b>${esc(tx("howto"))}</b><ol>
    <li>${tx("how1",esc(files[0].label),esc(files[0].path),tw)}</li>
    ${compOn().length?`<li>${tx("how_comps")}</li>`:""}
    <li>${tx("how_fonts")}</li>
    <li>${tx("how2")}</li>
    <li>${esc(tx("how3"))}</li>
    <li>${tx("how_sb")}</li>
    <li>${t2("Para Figma, importa los archivos de la pestaña <b>Figma</b> como variables siguiendo su guía.","For Figma, import the files in the <b>Figma</b> tab as variables, following its guide.")}</li>
  </ol></div>
  <div class="tabs" role="tablist">${files.map(x=>`<button class="tab" role="tab" aria-selected="${!isSub&&x.id===f.id}" data-act="tab" data-v="${x.id}">${esc(x.label)}</button>`).join("")}<button class="tab" role="tab" aria-selected="${isSb}" data-act="tab" data-v="storybook">${esc(tx("sbTab"))}</button><button class="tab" role="tab" aria-selected="${isFg}" data-act="tab" data-v="figma">Figma</button></div>
  ${isSub?`<div class="subtabs">${sbf.map(x=>`<button class="subtab${x.id==="sb-all"?" all":""}" data-act="${isFg?"fgtab":"sbtab"}" data-v="${x.id}" aria-pressed="${x.id===f.id}">${esc(x.label)}</button>`).join("")}</div>`:""}
  <div class="codebar"><span class="path">${esc(f.path)}</span>
    <button class="btn" data-act="copy" data-v="${f.id}">${ICON.copy}${esc(tx("copy"))}</button>
    ${dl?`<button class="btn primary" data-act="download" data-v="${f.id}">${ICON.dl}${esc(tx("download",f.file))}</button>`:""}</div>
  <pre class="code" id="code">${esc(f.get())}</pre>`;
}

/* ---------- popover ---------- */
let popT=null;
function openPop(btn){
  popT={path:btn.dataset.path,type:btn.dataset.type,name:btn.dataset.name,mode:btn.dataset.mode,q:""};
  const cur=getP(popT.path)??"";
  const pop=$("#pop");
  const modeLabel=popT.mode?" · "+MODES.find(m=>m.id===popT.mode).label:"";
  const c=popT.type==="color"?colorOf(cur,popT.mode||"base"):null;
  pop.innerHTML=`<div class="pop-hd"><b>${esc(popT.name)}</b>${esc(modeLabel)}</div>
  <div class="pop-raw">${popT.type==="color"?`<input type="color" id="pop-color" value="${c?toHex(c):"#888888"}" aria-label="${esc(tx("pickColor"))}">`:""}<input class="field" id="pop-input" value="${esc(cur)}" spellcheck="false" aria-label="${esc(tx("value"))}"><button class="btn primary" data-act="pop-apply">OK</button></div>
  <div class="pop-q"><input class="field" id="pop-q" placeholder="${esc(tx("useVar"))}" autocomplete="off" spellcheck="false"></div>
  <div class="pop-list" id="pop-list"></div>`;
  pop.hidden=false;renderPopList();
  const r=btn.getBoundingClientRect();const pw=pop.offsetWidth,ph=pop.offsetHeight;
  let left=Math.min(r.left,window.innerWidth-pw-12);left=Math.max(12,left);
  let top=r.bottom+6;if(top+ph>window.innerHeight-12)top=Math.max(12,r.top-ph-6);
  pop.style.left=left+"px";pop.style.top=top+"px";
  setTimeout(()=>{const i=$("#pop-q");if(i&&!matchMedia("(pointer:coarse)").matches)i.focus();},0);
}
function renderPopList(){
  if(!popT)return;
  const cur=String(getP(popT.path)??"").trim();
  const opts=ORDER.filter(t=>t.type===popT.type&&t.name!==popT.name&&!t.moded&&(!popT.q||t.name.includes(popT.q.toLowerCase())));
  let html="",last="";
  opts.slice(0,400).forEach(t=>{
    const g=t.colLabel+" · "+t.gLabel;if(g!==last){html+=`<div class="pop-g">${esc(g)}</div>`;last=g;}
    const sw=t.type==="color"?`<span class="sw" style="--c:${rgbStr(colorOf(t.value,"base"))}"></span>`:"";
    html+=`<button class="opt${cur===`{${t.name}}`?" on":""}" data-act="pop-pick" data-v="{${esc(t.name)}}">${sw}<span>${esc(t.name)}</span><span class="v">${esc(t.type==="color"?"":(pxLabel(t.px||pxRange(t.value,"base"))||resolve(t.value,"base")))}</span></button>`;
  });
  $("#pop-list").innerHTML=html||`<div class="pop-g">${esc(tx("noMatch"))}</div>`;
}
function closePop(){popT=null;$("#pop").hidden=true;}
function applyVal(v){if(!popT||RO())return;if(/\.value$/.test(popT.path)){const tk=getP(popT.path.replace(/\.value$/,""));if(tk&&tk.intent)delete tk.intent;}setP(popT.path,String(v).trim());closePop();changed();}

/* ---------- mutations ---------- */
function changed(full){build();if(full)renderAll();else{renderContent();renderSide();}scheduleSave();loadFonts();}
function walkRename(o,old,nw){
  if(Array.isArray(o)){o.forEach((v,i)=>{if(typeof v==="string")o[i]=v.split(`{${old}}`).join(`{${nw}}`);else if(v&&typeof v==="object")walkRename(v,old,nw);});return;}
  for(const k in o){const v=o[k];
    if(typeof v==="string"){o[k]=v.split(`{${old}}`).join(`{${nw}}`);if(["family","weight","leading","tracking"].includes(k)&&v===old)o[k]=nw;}
    else if(v&&typeof v==="object")walkRename(v,old,nw);}
}
function renameToken(old,nw){
  nw=slug(nw);
  if(!nw||nw===old)return false;
  if(M[nw]){toast(tx("t_exists",nw));return false;}
  walkRename(S,old,nw);return nw;
}
function uniqueName(base){let n=base,i=2;while(M[n])n=base+"-"+i++;return n;}
async function copyText(txt,okMsg,selectEl){
  try{await navigator.clipboard.writeText(txt);toast(okMsg);}
  catch(err){if(selectEl){const rng=document.createRange();rng.selectNodeContents(selectEl);const s=getSelection();s.removeAllRanges();s.addRange(rng);}toast(tx("t_selected"));}
}

document.addEventListener("change",e=>{
  const el=e.target;
  if(el.dataset&&el.dataset.wz){if(!wz)return;const k=el.dataset.wz;let v=el.type==="checkbox"?el.checked:el.value;
    if(el.dataset.wzhex&&!parseColor(v)){toast(tx("t_badColor"));renderWizard();return;}
    wzSet(k,v,false);return;}
  if(el.id==="proj-sel"){
    const p=projects.find(x=>x.id===el.value);
    if(p){if(dirty)doSave();loadProject(p);delConfirm=false;sharePanel=false;exPanel=false;renderSide();}
    return;
  }
  if(el.id==="proj-name"){if(RO())return;S.name=el.value.trim()||"—";scheduleSave();renderSide();if(view==="export")renderContent();return;}
  if(el.id==="file-in"){importFile(el.files&&el.files[0]);el.value="";return;}
  if(el.id==="ref-file"){addRefFiles(el.files||[]);return;}
  if(el.id==="ref-name"||el.id==="ref-brief")return;
  if(el.id==="pop-color"){$("#pop-input").value=el.value;applyVal(el.value);return;}
  if(["pop-input","q","pop-q","spv-vw","spv-text","fp-q","ai-brief"].includes(el.id))return;
  if(["sp-sys","sp-name","sp-ratio","sp-fluid"].includes(el.id)){
    if(RO()){renderContent();return;}
    const c=spaceCfgOf();if(!c)return;
    if(el.id==="sp-sys"){const sys=el.value;if(!SPACE_SYSTEMS[sys]){renderContent();return;}
      if(spaceState(c)==="custom"){spConfirm=sys;renderContent();return;}
      applySpaceSystem(c,sys);changed(true);toast(tx("spChanged",tx("sys_"+sys)));return;}
    if(el.id==="sp-name"){renameScale(c,el.value);changed(true);toast(tx("spRenamed",tx("nm_"+el.value)));return;}
    if(el.id==="sp-ratio"){c.ratio=parseFloat(el.value);applySpaceSystem(c,"modular");changed(true);return;}
    if(el.id==="sp-fluid"){c.maxBase=el.checked?r4(c.minBase*1.25):c.minBase;changed(true);return;}
  }
  const path=el.dataset.path;if(!path)return;
  const isSetting=path.startsWith("settings.");
  if(RO()&&!isSetting){renderContent();return;}
  if(el.dataset.f==="cmulti"){const arr=(getP(path)||[]).slice();const v=el.dataset.v;const i=arr.indexOf(v);if(el.checked&&i<0)arr.push(v);if(!el.checked&&i>=0)arr.splice(i,1);setP(path,arr);changed();return;}
  if(el.type==="checkbox"){setP(path,el.checked);changed(true);return;}
  if(el.dataset.f==="rename"){
    const t=getP(path);const nw=renameToken(t.name,el.value);
    if(nw){t.name=nw;changed();}else el.value=t.name;return;
  }
  if(el.dataset.f==="rename-row"){
    const old=getP(path);const nw=slug(el.value);
    if(!nw||nw===old){el.value=old;return;}
    const pre=el.dataset.prefix;
    if(M[pre+nw]){toast(tx("t_exists",pre+nw));el.value=old;return;}
    walkRename(S,pre+old,pre+nw);
    if(pre==="spacing-"){
      const cfg=getP(path.split(".").slice(0,-3).join("."));
      cfg.pairs.map(p=>p.slice()).forEach(([a,b])=>{if(a===old||b===old)walkRename(S,`spacing-${a}-${b}`,`spacing-${a===old?nw:a}-${b===old?nw:b}`);});
      cfg.pairs.forEach(p=>{if(p[0]===old)p[0]=nw;if(p[1]===old)p[1]=nw;});
    }
    setP(path,nw);changed();return;
  }
  if(el.dataset.f==="spbase"){const v=parseFloat(el.value);if(!(v>0)){renderContent();return;}const c=getP(path.replace(/\.minBase$/,""));c.minBase=v;c.maxBase=v;changed();return;}
  if(el.dataset.f==="alphasteps"){
    const steps=[...new Set(el.value.split(/[^0-9]+/).map(Number).filter(n=>n>0&&n<100))].sort((a,b)=>a-b);
    if(!steps.length){el.value=getP(path).join(", ");return;}
    setP(path,steps);changed();return;
  }
  let v=el.value;
  if(el.dataset.num!=null){v=parseFloat(v);if(!isFinite(v)){renderContent();return;}}
  if(path.endsWith(".hex")){const c=parseColor(v);if(!c){toast(tx("t_badColor"));renderContent();return;}if(!/^#/.test(v))v=toHex(c);}
  if(path.endsWith(".desc")&&L(v)===L(getP(path)))return;
  setP(path,v);
  if(isSetting){scheduleSave();renderContent();return;}
  changed();
});
document.addEventListener("input",e=>{
  const el=e.target;
  if(el.dataset&&el.dataset.wz&&el.type==="color"&&wz){const h=el.parentNode.querySelector("[data-wzhex]");if(h)h.value=el.value;wzSet(el.dataset.wz,el.value,true);return;}
  if(el.id==="q"){q=el.value;renderContent();return;}
  if(el.id==="pop-q"&&popT){popT.q=el.value;renderPopList();return;}
  if(el.id==="spv-vw"){spvVw=+el.value;updateScalePreview();return;}
  if(el.id==="spv-text"){spvText=el.value;updateScalePreview();return;}
  if(el.id==="fp-q"&&fp){fp.q=el.value;renderFPList();return;}
  if(el.id==="ai-brief"){aiBrief=el.value;return;}
  if(el.id==="ref-name"&&refS){refS.name=el.value;return;}
  if(el.id==="ref-brief"&&refS){refS.brief=el.value;return;}
});
document.addEventListener("keydown",e=>{
  if(e.key==="Escape"&&refS&&!refS.busy){closeRef();return;}
  if(e.key==="Escape"&&fp){closeFP();return;}
  if(e.key==="Escape"&&popT){closePop();return;}
  if(e.key==="Enter"&&e.target.id==="ai-brief"){aiSuggest();return;}
  if(e.key==="Enter"&&e.target.id==="fp-q"){const f=$("#fp-list .fp-custom")||$("#fp-list .fp-item");if(f)f.click();return;}
  if(e.key==="Enter"&&e.target.id==="pop-input"){applyVal(e.target.value);return;}
  if(e.key==="Enter"&&e.target.id==="pop-q"){const f=$("#pop-list .opt");if(f)applyVal(f.dataset.v);return;}
  if(e.key==="Enter"&&e.target.classList.contains("cin")&&e.target.tagName==="INPUT")e.target.blur();
});
document.addEventListener("mousedown",e=>{if(popT&&!e.target.closest("#pop")&&!e.target.closest(".val"))closePop();});
window.addEventListener("resize",()=>{if(popT)closePop();});
document.addEventListener("paste",e=>{if(!refS||refS.busy||refS.result)return;const fs=e.clipboardData&&e.clipboardData.files;if(fs&&fs.length){e.preventDefault();addRefFiles(fs);}});
document.addEventListener("dragover",e=>{const d=e.target.closest&&e.target.closest("#ref-drop");if(d){e.preventDefault();d.classList.add("over");}});
document.addEventListener("dragleave",e=>{const d=e.target.closest&&e.target.closest("#ref-drop");if(d)d.classList.remove("over");});
document.addEventListener("drop",e=>{const d=e.target.closest&&e.target.closest("#ref-drop");if(d){e.preventDefault();addRefFiles(e.dataTransfer.files||[]);}else if(refS)e.preventDefault();});

const EDIT_ACTS=new Set(["sp-reset","sp-confirm","font-pick","fp-pick","pair","edit","pop-apply","pop-pick","del","del-scale","add-token","add-scale","add-type","add-space","add-pair"]);
document.addEventListener("click",async e=>{
  if(e.target.id==="fp"){closeFP();return;}
  if(e.target.id==="ref"&&refS&&!refS.busy){closeRef();return;}
  const b=e.target.closest("[data-act]");if(!b)return;
  const act=b.dataset.act,path=b.dataset.path;
  if(RO()&&EDIT_ACTS.has(act))return;
  if(client&&act.startsWith("p-"))return;
  switch(act){
    case "nav":if(missing)return;view=b.dataset.v;q="";closePop();renderAll();$("#content").scrollTop=0;if(view==="preview")loadFonts();break;
    case "theme":{const r=document.documentElement;const dark=r.dataset.theme?r.dataset.theme==="dark":matchMedia("(prefers-color-scheme: dark)").matches;r.dataset.theme=dark?"light":"dark";store("token-studio-theme",r.dataset.theme);break;}
    case "lang":if(fp)closeFP();lang=b.dataset.v;if(refS)renderRef();if(wz){renderWizard();break;}store("token-studio-lang",lang);closePop();build();renderAll();setStatus();break;
    case "edit":if(popT&&popT.path===path)closePop();else openPop(b);break;
    case "font-pick":openFontPicker(b);break;
    case "ref-open":openRef();break;
    case "wz-open":openWizard();break;
    case "wz-cancel":closeWizard(false);break;
    case "wz-next":if(wz&&wz.step<WZ_STEPS.length-1){wz.step++;renderWizard();const m=document.querySelector(".wz-main");if(m)m.scrollTop=0;}break;
    case "wz-back":if(wz&&wz.step>0){wz.step--;renderWizard();}break;
    case "wz-go":if(wz){wz.step=+b.dataset.v;renderWizard();}break;
    case "wz-set":wzSet(b.dataset.k,b.dataset.v,false);break;
    case "wz-theme":if(wz){wz.a.theme=b.dataset.v;const pv=$("#wz-prev");if(pv)pv.innerHTML=wzPreview();}break;
    case "wz-finish":finishWizard();break;
    case "ref-close":if(refS&&!refS.busy)closeRef();break;
    case "ref-rm":if(refS&&!refS.busy){const f=refS.files.splice(+b.dataset.i,1)[0];if(f)URL.revokeObjectURL(f.url);refS.result=null;refS.colors=null;renderRef();}break;
    case "ref-gen":generateRef();break;
    case "ref-back":if(refS){refS.result=null;renderRef();}break;
    case "ref-create":createFromRef();break;
    case "fp-close":closeFP();break;
    case "fp-cat":if(fp){fp.cat=b.dataset.v;renderFP();}break;
    case "fp-pick":{if(!fp)return;const v=b.dataset.v;setP(fp.path,stackFor(v));closeFP();loadFont(v);changed();break;}
    case "pair":applyPair(b.dataset.d,b.dataset.b);break;
    case "ai-suggest":aiSuggest();break;
    case "spv-set":{spvVw=+b.dataset.v;const r=$("#spv-vw");if(r)r.value=spvVw;updateScalePreview();break;}
    case "pop-apply":applyVal($("#pop-input").value);break;
    case "pop-pick":applyVal(b.dataset.v);break;
    case "del":{const arr=getP(path);arr.splice(+b.dataset.i,1);changed();break;}
    case "del-scale":{const arr=getP(path);arr.splice(+b.dataset.i,1);changed(true);break;}
    case "add-token":{
      const g=getP(path);const type=g.type||"color";
      const pre={color:"color-",size:"",number:"",font:"font-",shadow:"shadow-",duration:"duration-",easing:"ease-"}[type]||"";
      const base=g.tokens.length?g.tokens[g.tokens.length-1].name.replace(/-[^-]+$/,""):pre+"token";
      const name=uniqueName(base+"-new");
      const def={color:"#888888",size:"1rem",number:"1",font:"system-ui, sans-serif",shadow:"0 1px 2px rgb(0 0 0 / 0.1)",duration:"200ms",easing:"ease"}[type];
      g.tokens.push(b.dataset.modes?{name,type,values:{base:def,brand:def,dark:def},desc:""}:{name,type,value:def,desc:""});
      changed(true);
      setTimeout(()=>{const ins=document.querySelectorAll(`input.nm[data-path^="${path}.tokens."]`);const last=ins[ins.length-1];if(last){last.focus();last.select();}},0);
      break;}
    case "add-scale":{const arr=getP(path+".config.scales");let i=1,id;do{id="brand-"+i++;}while(arr.some(s=>s.id===id));arr.push({id,label:"Brand "+(i-1),hex:"#2f8f83"});changed(true);break;}
    case "add-type":{const arr=getP(path);const last=arr[arr.length-1]||{step:0,family:"font-sans",weight:"font-weight-regular",leading:"leading-normal",tracking:"tracking-normal"};arr.push({...last,name:uniqueName("text-style").slice(5),step:(last.step||0)+1});changed(true);break;}
    case "add-space":{const arr=getP(path);const c=getP(path.replace(/\.rows$/,""));const last=arr[arr.length-1]||{mult:1};arr.push({name:"",mult:r4(last.mult*1.5)});const nn=rowNames(c);const want=nn[nn.length-1];arr[arr.length-1].name=M["spacing-"+want]?uniqueName("spacing-"+want).slice(8):want;changed(true);break;}
    case "sp-reset":{const c=spaceCfgOf();if(!c)return;spConfirm=null;applySpaceSystem(c,c.system&&SPACE_SYSTEMS[c.system]?c.system:"atom");changed(true);toast(tx("spChanged",tx("sys_"+c.system)));break;}
    case "sp-confirm":{const c=spaceCfgOf();if(!c||!spConfirm)return;const sys=spConfirm;spConfirm=null;applySpaceSystem(c,sys);changed(true);toast(tx("spChanged",tx("sys_"+sys)));break;}
    case "sp-cancel":spConfirm=null;renderContent();break;
    case "add-pair":{const arr=getP(path);const rows=getP(path.replace(/pairs$/,"rows"));if(rows.length<2)return;arr.push([rows[0].name,rows[rows.length-1].name]);changed(true);break;}
    case "tab":expTab=b.dataset.v;renderContent();break;
    case "sbtab":sbTab=b.dataset.v;renderContent();break;
    case "fgtab":fgTab=b.dataset.v;renderContent();break;
    case "copy":{const f=exportFiles().find(x=>x.id===b.dataset.v);copyText(f.get(),tx("t_copied",f.label),$("#code"));break;}
    case "copy-link":{const url=projLink(b.dataset.v==="view");copyText(url,tx("t_linkCopied"),b.closest(".share-opt").querySelector("code"));break;}
    case "download":{const f=exportFiles().find(x=>x.id===b.dataset.v);
      try{await dl.save({filename:f.file,data:f.get()});toast(tx("t_downloaded",f.file));}catch(err){if(err&&err.code==="declined")return;toast(err&&err.code==="rate_limited"?tx("t_wait"):tx("t_dlfail"));}
      break;}
    case "exit-client":client=null;missing=false;writeDenied=false;history.replaceState(null,"",location.pathname+location.search);openInitial();break;
    case "p-new":if(dirty)await doSave();S=template(tx("newProject"));pid=null;delConfirm=false;sharePanel=false;exPanel=false;pendingCreate=true;view="primitives";afterLoad();doSave();toast(tx("t_created"));break;
    case "p-dup":if(dirty)await doSave();S=clone(S);S.name=S.name+" "+tx("copySuffix");pid=null;delConfirm=false;sharePanel=false;exPanel=false;pendingCreate=true;afterLoad();doSave();toast(tx("t_dup"));break;
    case "p-import":$("#file-in").click();break;
    case "p-examples":exPanel=!exPanel;delConfirm=false;sharePanel=false;renderSide();break;
    case "p-example":{
      const id=b.dataset.v;
      try{
        const r=await fetch(`/examples/${id}.json`);if(!r.ok)throw 0;
        const d=await r.json();if(!d||!Array.isArray(d.collections))throw 0;
        if(dirty)await doSave();
        S=normalize(d);S.name=tx("ex_"+id);pid=null;exPanel=false;pendingCreate=true;view="preview";afterLoad();doSave();toast(tx("t_imported",S.name));
      }catch(err){toast(tx("t_exFail"));}
      break;}
    case "p-share":sharePanel=!sharePanel;delConfirm=false;exPanel=false;if(dirty)doSave();renderSide();break;
    case "p-del":delConfirm=true;sharePanel=false;exPanel=false;renderSide();break;
    case "p-del-no":delConfirm=false;renderSide();break;
    case "p-del-yes":{
      delConfirm=false;const id=pid;
      if(storeMode!=="local"&&db){try{await db.doc("projects/"+id).delete();}catch(err){toast(tx("t_delfail"));renderSide();return;}projects=projects.filter(p=>p.id!==id);}
      else{const all=localAll();delete all[id];store(LS_KEY,JSON.stringify(all));localList();}
      const p=projects[0];if(p)loadProject(p);else{pid=null;S=template("Atom");dirty=false;afterLoad();doSave();}
      toast(tx("t_deleted"));break;}
  }
});
function importFile(file){
  if(!file)return;const rd=new FileReader();
  rd.onload=()=>{
    const txt=String(rd.result||"");
    if(/\.(md|markdown|txt)$/i.test(file.name)||!/^\s*\{/.test(txt)){importDesignMd(txt,file.name);return;}
    try{const d=JSON.parse(rd.result);if(!d||!Array.isArray(d.collections))throw 0;
    S=normalize(d);pid=null;pendingCreate=true;S.name=S.name||file.name.replace(/\.json$/,"");afterLoad();doSave();toast(tx("t_imported",S.name));}
    catch(err){toast(tx("t_badfile"));}};
  rd.readAsText(file);
}

/* ---------- boot ---------- */
try{const th=store("token-studio-theme");if(th==="dark"||th==="light")document.documentElement.dataset.theme=th;}catch(e){}
build();renderAll();setStatus();
initStore();
})();
