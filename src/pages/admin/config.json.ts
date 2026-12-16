// Configuración del panel de carga (/admin/index.html, Sveltia CMS).
//
// Cada colección escribe un .yaml por registro en src/content/<colección>/,
// los mismos archivos que valida src/content.config.ts: si acá se agrega un
// campo, allá también. Las opciones salen de src/lib/taxonomia.ts.
import type { APIRoute } from "astro";
import { getSecret } from "astro:env/server";
import {
	AREAS,
	CATEGORIAS,
	CATEGORIAS_CONTEXTO,
	ESTADOS,
	TIPOS_DOCUMENTO,
	TIPOS_ORGANISMO,
} from "../../lib/taxonomia";

type Campo = Record<string, unknown>;

const opciones = (lista: readonly { value: string; label: string }[]) =>
	lista.map(({ value, label }) => ({ value, label }));

const opcional = (campo: Campo): Campo => ({ ...campo, required: false });

const texto = (name: string, label: string): Campo => ({ name, label, widget: "string" });
const parrafo = (name: string, label: string): Campo => ({ name, label, widget: "text" });
const enlace = (name: string, label: string): Campo => ({ ...texto(name, label), type: "url" });
const fecha = (name: string, label: string): Campo => ({
	name,
	label,
	widget: "datetime",
	type: "date",
});
const anio: Campo = {
	name: "anio",
	label: "Año",
	widget: "number",
	value_type: "int",
	min: 1950,
	max: 2100,
	required: false,
};
const lista = (
	name: string,
	label: string,
	valores: readonly { value: string; label: string }[],
	porDefecto?: string
): Campo => ({
	name,
	label,
	widget: "select",
	options: opciones(valores),
	...(porDefecto && { default: porDefecto }),
});
const organismos: Campo = {
	name: "organismos",
	label: "Organismos",
	widget: "relation",
	collection: "organismos",
	value_field: "{{slug}}",
	display_fields: ["nombre"],
	search_fields: ["nombre", "sigla", "pais"],
	multiple: true,
	min: 1,
};
const borrador: Campo = {
	name: "borrador",
	label: "Borrador",
	widget: "boolean",
	default: false,
	required: false,
	hint: "No se muestra en el sitio.",
};

// Un archivo .yaml por registro. El identificador es parte de la dirección
// de la página, por eso solo se puede elegir al crear.
const coleccion = (name: string, label: string, singular: string, resto: Campo) => ({
	name,
	label,
	label_singular: singular,
	folder: `src/content/${name}`,
	extension: "yaml",
	format: "yaml",
	identifier_field: "titulo",
	summary: "{{titulo}}",
	slug: { template: "{{titulo}}", editable: ["create"] },
	...resto,
});

// En la vista previa de un pull request el panel guarda en la rama de ese PR,
// no en main: se puede probar sin tocar el sitio publicado. Las dos variables
// las define Netlify al compilar.
const esVistaPrevia = getSecret("CONTEXT") === "deploy-preview";
const rama = (esVistaPrevia && getSecret("HEAD")) || "main";

const config = {
	backend: {
		name: "github",
		repo: "ElizabethSly/Observatorio.IA",
		branch: rama,
		site_domain: "observatorio-ia-nuclear.netlify.app",
	},
	site_url: "https://observatorio-ia-nuclear.netlify.app",
	media_folder: "public/archivos",
	public_folder: "/archivos",
	slug: { encoding: "ascii", clean_accents: true, maxlength: 70 },
	output: { omit_empty_optional_fields: true },
	editor: { preview: false },

	collections: [
		coleccion("iniciativas", "Iniciativas", "iniciativa", {
			sortable_fields: ["titulo", "anio", "verificado"],
			view_groups: [{ label: "Categoría", field: "categoria" }],
			view_filters: [{ label: "Borradores", field: "borrador", pattern: true }],
			fields: [
				texto("titulo", "Título"),
				organismos,
				lista("categoria", "Categoría", CATEGORIAS),
				lista("estado", "Estado", ESTADOS),
				lista("area", "Área", AREAS, "ninguna"),
				anio,
				opcional(fecha("fecha", "Fecha exacta")),
				{ ...parrafo("resumen", "Resumen"), hint: "Una o dos oraciones." },
				opcional(parrafo("detalle", "Detalle")),
				opcional(parrafo("observaciones", "Observaciones")),
				{
					name: "fuentes",
					label: "Fuentes",
					label_singular: "fuente",
					widget: "list",
					required: false,
					summary: "{{titulo}}",
					fields: [texto("titulo", "Título"), opcional(enlace("url", "Enlace"))],
				},
				{
					name: "documentos",
					label: "Documentos",
					widget: "relation",
					collection: "documentos",
					value_field: "{{slug}}",
					display_fields: ["titulo"],
					multiple: true,
					required: false,
				},
				opcional(fecha("verificado", "Verificado el")),
				borrador,
			],
		}),

		coleccion("documentos", "Documentos", "documento", {
			sortable_fields: ["titulo", "anio"],
			view_filters: [{ label: "Borradores", field: "borrador", pattern: true }],
			fields: [
				texto("titulo", "Título"),
				organismos,
				lista("tipo", "Tipo", TIPOS_DOCUMENTO),
				anio,
				opcional({ ...texto("idioma", "Idioma"), default: "Inglés" }),
				opcional(parrafo("resumen", "Resumen")),
				opcional(enlace("url", "Enlace")),
				{
					name: "archivo",
					label: "Archivo",
					widget: "file",
					choose_url: false,
					required: false,
					hint: "Solo si no hay enlace al original.",
				},
				borrador,
			],
		}),

		coleccion("contexto", "Contexto internacional", "hecho", {
			sortable_fields: ["fecha", "titulo"],
			fields: [
				texto("titulo", "Título"),
				fecha("fecha", "Fecha"),
				lista("categoria", "Categoría", CATEGORIAS_CONTEXTO, "otra"),
				opcional(parrafo("descripcion", "Descripción")),
				opcional(enlace("enlace", "Enlace")),
				borrador,
			],
		}),

		coleccion("organismos", "Organismos", "organismo", {
			identifier_field: "nombre",
			summary: "{{nombre}}",
			slug: { template: "{{sigla}}", editable: ["create"] },
			sortable_fields: ["nombre", "pais"],
			view_groups: [{ label: "Tipo", field: "tipo" }],
			// Las iniciativas y los documentos apuntan al organismo: si se borra,
			// el sitio deja de compilar.
			delete: false,
			fields: [
				texto("nombre", "Nombre"),
				opcional(texto("sigla", "Sigla")),
				texto("pais", "País"),
				lista("tipo", "Tipo", TIPOS_ORGANISMO, "regulador"),
				opcional(parrafo("descripcion", "Descripción")),
				opcional(enlace("sitioWeb", "Sitio web")),
				opcional(parrafo("sintesis", "Síntesis")),
				opcional(fecha("ultimaRevision", "Última revisión")),
			],
		}),
	],
};

export const GET: APIRoute = () =>
	new Response(JSON.stringify(config, null, "\t"), {
		headers: { "Content-Type": "application/json; charset=utf-8" },
	});
