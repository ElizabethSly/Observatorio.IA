// Clasificaciones del observatorio: tipos de organismo, categorías de
// iniciativa, estados, áreas, tipos de documento y de hecho de contexto.
//
// Es la única lista: de acá salen la validación del contenido
// (content.config.ts), los desplegables del panel de carga
// (src/pages/admin/config.json.ts) y las etiquetas que se ven en el sitio.
// Para sumar una opción se agrega una línea acá y nada más.
//
// "value" es lo que queda guardado en los archivos de contenido (sin
// acentos ni espacios, también se usa en las URLs); "label" es lo que se lee.

export const TIPOS_ORGANISMO = [
	{
		value: "regulador",
		label: "Regulador nuclear",
		plural: "Reguladores nucleares",
		descripcion: "Autoridades nacionales que regulan y fiscalizan la actividad nuclear.",
	},
	// Todo lo que no es un regulador. En la primera versión del sitio este
	// grupo se llamaba "organismos internacionales", pero incluye también
	// instituciones nacionales (CNEA, GRS, DOE): el criterio es "no regulador".
	{
		value: "otro",
		label: "Otro organismo",
		plural: "Otros organismos",
		descripcion:
			"Organismos que no son reguladores pero cuyo trabajo sobre IA sirve de referencia: internacionales, de apoyo técnico, de investigación y de gobierno.",
	},
] as const;

export const CATEGORIAS = [
	{
		value: "estrategia",
		label: "Estrategia y gobernanza",
		corto: "Estrategia",
		pregunta: "¿Cómo se organizan frente a la IA?",
		descripcion: "Planes, políticas, hojas de ruta y equipos con los que cada organismo encara la IA.",
	},
	{
		value: "aplicacion",
		label: "Uso de IA en el organismo",
		corto: "Uso propio",
		pregunta: "¿Para qué la usan puertas adentro?",
		descripcion: "Herramientas de IA que el propio organismo explora, prueba o usa en su trabajo.",
	},
	{
		value: "regulacion",
		label: "Regulación de la IA",
		corto: "Regulación",
		pregunta: "¿Qué esperan de quien usa IA en una instalación?",
		descripcion: "Criterios, guías y posiciones sobre el uso de IA en actividades reguladas.",
	},
	{
		value: "cooperacion",
		label: "Investigación y cooperación",
		corto: "Cooperación",
		pregunta: "¿Con quién y en qué trabajan?",
		descripcion: "Proyectos de investigación, grupos de trabajo internacionales y eventos.",
	},
] as const;

export const ESTADOS = [
	{ value: "anunciada", label: "Anunciada" },
	{ value: "en-desarrollo", label: "En desarrollo" },
	{ value: "piloto", label: "Piloto" },
	{ value: "implementada", label: "Implementada" },
	{ value: "finalizada", label: "Finalizada" },
] as const;

// Área de la actividad regulatoria a la que se aplica (sobre todo para la
// categoría "Uso de IA en el organismo"). "ninguna" no se muestra.
export const AREAS = [
	{ value: "ninguna", label: "No aplica" },
	{ value: "licenciamiento", label: "Licenciamiento" },
	{ value: "inspeccion", label: "Inspección" },
	{ value: "evaluacion-seguridad", label: "Evaluación de seguridad" },
	{ value: "gestion-documental", label: "Gestión documental y del conocimiento" },
	{ value: "otra", label: "Otra área" },
] as const;

export const TIPOS_DOCUMENTO = [
	{ value: "estrategia", label: "Estrategia o plan" },
	{ value: "guia", label: "Guía" },
	{ value: "informe", label: "Informe" },
	{ value: "norma", label: "Norma" },
	{ value: "articulo", label: "Artículo técnico" },
	{ value: "comunicado", label: "Comunicado" },
] as const;

export const CATEGORIAS_CONTEXTO = [
	{ value: "normativa", label: "Normativa" },
	{ value: "tecnologia", label: "Tecnología" },
	{ value: "evento", label: "Evento" },
	{ value: "publicacion", label: "Publicación" },
	{ value: "otra", label: "Otra" },
] as const;

export type TipoOrganismo = (typeof TIPOS_ORGANISMO)[number]["value"];
export type Categoria = (typeof CATEGORIAS)[number]["value"];
export type Estado = (typeof ESTADOS)[number]["value"];
export type Area = (typeof AREAS)[number]["value"];
export type TipoDocumento = (typeof TIPOS_DOCUMENTO)[number]["value"];
export type CategoriaContexto = (typeof CATEGORIAS_CONTEXTO)[number]["value"];

type Opcion = { readonly value: string; readonly label: string };

/** Los "value" de una lista, con el tipo que necesita z.enum(). */
export const valores = <T extends readonly Opcion[]>(lista: T) =>
	lista.map((o) => o.value) as [T[number]["value"], ...T[number]["value"][]];

/** Texto para mostrar de un valor ("en-desarrollo" → "En desarrollo"). */
export const etiqueta = (lista: readonly Opcion[], value?: string | null) =>
	lista.find((o) => o.value === value)?.label ?? value ?? "";

export const categoria = (value: string) => CATEGORIAS.find((c) => c.value === value)!;
export const tipoOrganismo = (value: string) => TIPOS_ORGANISMO.find((t) => t.value === value)!;
