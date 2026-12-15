// Modelo de contenido del observatorio.
//
// Cada registro es un archivo .yaml dentro de src/content/<colección>/ y el
// nombre del archivo es su identificador (nrc.yaml → "nrc"). Al construir el
// sitio, cada archivo se valida contra el esquema de su colección: si falta
// un dato obligatorio o un valor no existe, el build falla diciendo dónde.
//
// Equivalencia para quien viene de una base de datos: cada colección es una
// tabla, cada archivo una fila, y reference() una clave foránea.
import { defineCollection, reference } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import {
	AREAS,
	CATEGORIAS,
	CATEGORIAS_CONTEXTO,
	ESTADOS,
	TIPOS_DOCUMENTO,
	TIPOS_ORGANISMO,
	valores,
} from "./lib/taxonomia";

// El panel de carga guarda los campos vacíos como "" o null: se tratan
// igual que un campo que no está.
const vacioComoAusente = (v: unknown) =>
	v === null || (typeof v === "string" && v.trim() === "") ? undefined : v;

const texto = z.preprocess(vacioComoAusente, z.string().trim().optional());
const fecha = z.preprocess(vacioComoAusente, z.coerce.date().optional());
const anio = z.preprocess(vacioComoAusente, z.number().int().min(1950).max(2100).optional());
const enlace = z.preprocess(
	vacioComoAusente,
	z
		.string()
		.trim()
		.regex(/^https?:\/\//, "El enlace tiene que empezar con http:// o https://")
		.optional()
);

const yaml = (carpeta: string) =>
	glob({ pattern: "*.yaml", base: `./src/content/${carpeta}` });

const organismos = defineCollection({
	loader: yaml("organismos"),
	schema: z.object({
		nombre: z.string().trim().min(1),
		sigla: texto,
		pais: z.string().trim().min(1),
		tipo: z.enum(valores(TIPOS_ORGANISMO)),
		descripcion: texto,
		sitioWeb: enlace,
		/** Dónde está parado el organismo respecto de la IA, en un párrafo. */
		sintesis: texto,
		ultimaRevision: fecha,
	}),
});

const iniciativas = defineCollection({
	loader: yaml("iniciativas"),
	schema: z.object({
		titulo: z.string().trim().min(1),
		organismos: z.array(reference("organismos")).min(1),
		categoria: z.enum(valores(CATEGORIAS)),
		area: z.enum(valores(AREAS)).default("ninguna"),
		estado: z.enum(valores(ESTADOS)),
		anio,
		/** Fecha exacta, si se conoce. Si está, tiene prioridad sobre el año. */
		fecha,
		/** Una o dos oraciones: es lo que se lee en los listados. */
		resumen: z.string().trim().min(1),
		/** Desarrollo más largo; los párrafos se separan con una línea en blanco. */
		detalle: texto,
		observaciones: texto,
		fuentes: z
			.array(z.object({ titulo: z.string().trim().min(1), url: enlace }))
			.default([]),
		documentos: z.array(reference("documentos")).default([]),
		/** Última vez que se contrastó el registro con sus fuentes. */
		verificado: fecha,
		/** Los borradores se ven al trabajar en local y no se publican. */
		borrador: z.boolean().default(false),
	}),
});

const documentos = defineCollection({
	loader: yaml("documentos"),
	schema: z.object({
		titulo: z.string().trim().min(1),
		organismos: z.array(reference("organismos")).min(1),
		tipo: z.enum(valores(TIPOS_DOCUMENTO)),
		anio,
		idioma: texto,
		resumen: texto,
		url: enlace,
		/** Archivo propio subido a public/archivos (cuando no hay enlace estable). */
		archivo: texto,
		borrador: z.boolean().default(false),
	}),
});

const contexto = defineCollection({
	loader: yaml("contexto"),
	schema: z.object({
		titulo: z.string().trim().min(1),
		fecha: z.coerce.date(),
		categoria: z.enum(valores(CATEGORIAS_CONTEXTO)).default("otra"),
		descripcion: texto,
		enlace,
		borrador: z.boolean().default(false),
	}),
});

export const collections = { organismos, iniciativas, documentos, contexto };
