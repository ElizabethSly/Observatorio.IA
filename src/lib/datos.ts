// Acceso único a los datos del observatorio.
//
// Las páginas importan desde acá y nunca leen el contenido directamente.
// Acá se resuelven las relaciones (una iniciativa trae sus organismos ya
// "joineados"), se ocultan los borradores al publicar y se define el orden.
// Corre una sola vez al construir el sitio: no hay consultas en el navegador.
//
// Si mañana el contenido viene de un CMS o una base de datos, cambia el
// loader en content.config.ts y este archivo sigue igual.
import { getCollection } from "astro:content";
import type {
	Area,
	Categoria,
	CategoriaContexto,
	Estado,
	TipoDocumento,
	TipoOrganismo,
} from "./taxonomia";
import { CATEGORIAS, TIPOS_ORGANISMO } from "./taxonomia";

export interface Organismo {
	id: string;
	nombre: string;
	sigla?: string;
	/** La sigla si tiene; si no, el nombre. Para etiquetas cortas. */
	corto: string;
	pais: string;
	tipo: TipoOrganismo;
	descripcion?: string;
	sitioWeb?: string;
	sintesis?: string;
	ultimaRevision?: Date;
	ruta: string;
}

export interface Fuente {
	titulo: string;
	url?: string;
}

export interface Documento {
	id: string;
	titulo: string;
	organismos: Organismo[];
	tipo: TipoDocumento;
	anio?: number;
	idioma?: string;
	resumen?: string;
	url?: string;
	archivo?: string;
	borrador: boolean;
	ruta: string;
}

export interface Iniciativa {
	id: string;
	titulo: string;
	organismos: Organismo[];
	categoria: Categoria;
	area: Area;
	estado: Estado;
	anio?: number;
	fecha?: Date;
	resumen: string;
	detalle?: string;
	observaciones?: string;
	fuentes: Fuente[];
	documentos: Documento[];
	verificado?: Date;
	borrador: boolean;
	ruta: string;
	/** Clave para ordenar por fecha ("2024-09-01", "2023-00-00" o ""). */
	orden: string;
}

export interface Hecho {
	id: string;
	titulo: string;
	fecha: Date;
	categoria: CategoriaContexto;
	descripcion?: string;
	enlace?: string;
	borrador: boolean;
}

/** Trabajando en local se ven los borradores; en el sitio publicado, no. */
export const MODO_EDICION = import.meta.env.DEV;
const visible = (e: { data: { borrador: boolean } }) => MODO_EDICION || !e.data.borrador;

const porTexto = (a = "", b = "") => a.localeCompare(b, "es");
const iso = (d: Date) => d.toISOString().slice(0, 10);

// ── Organismos ──────────────────────────────────────────────────

export const organismos: Organismo[] = (await getCollection("organismos"))
	.map(({ id, data }) => ({
		id,
		...data,
		nombre: data.nombre,
		corto: data.sigla || data.nombre,
		ruta: `/organismos/${id}`,
	}))
	.sort((a, b) => porTexto(a.pais, b.pais) || porTexto(a.nombre, b.nombre));

const organismoPorId = new Map(organismos.map((o) => [o.id, o]));

/** Convierte referencias en organismos; avisa claro si una apunta a nada. */
function resolverOrganismos(refs: { id: string }[], origen: string): Organismo[] {
	return refs.map(({ id }) => {
		const organismo = organismoPorId.get(id);
		if (!organismo) {
			throw new Error(
				`"${origen}" menciona el organismo "${id}", que no existe en src/content/organismos/.`
			);
		}
		return organismo;
	});
}

export const reguladores = organismos.filter((o) => o.tipo === "regulador");

/** Organismos agrupados por tipo, en el orden de la taxonomía. */
export const organismosPorTipo = TIPOS_ORGANISMO.map((tipo) => ({
	tipo,
	organismos: organismos.filter((o) => o.tipo === tipo.value),
})).filter((grupo) => grupo.organismos.length > 0);

// ── Documentos ──────────────────────────────────────────────────

export const documentos: Documento[] = (await getCollection("documentos", visible))
	.map(({ id, data }) => ({
		id,
		...data,
		organismos: resolverOrganismos(data.organismos, `documentos/${id}`),
		ruta: `/documentos#${id}`,
	}))
	.sort((a, b) => (b.anio ?? 0) - (a.anio ?? 0) || porTexto(a.titulo, b.titulo));

const documentoPorId = new Map(documentos.map((d) => [d.id, d]));

// ── Iniciativas ─────────────────────────────────────────────────

export const iniciativas: Iniciativa[] = (await getCollection("iniciativas", visible))
	.map(({ id, data }) => {
		const anio = data.anio ?? data.fecha?.getUTCFullYear();
		return {
			id,
			...data,
			anio,
			organismos: resolverOrganismos(data.organismos, `iniciativas/${id}`),
			// Un documento en borrador no se publica: la iniciativa simplemente no lo lista.
			documentos: data.documentos.flatMap((ref) => documentoPorId.get(ref.id) ?? []),
			ruta: `/iniciativas/${id}`,
			orden: data.fecha ? iso(data.fecha) : anio ? `${anio}-00-00` : "",
		};
	})
	.sort((a, b) => b.orden.localeCompare(a.orden) || porTexto(a.titulo, b.titulo));

// ── Contexto ────────────────────────────────────────────────────

export const hechos: Hecho[] = (await getCollection("contexto", visible))
	.map(({ id, data }) => ({ id, ...data }))
	.sort((a, b) => b.fecha.getTime() - a.fecha.getTime());

// ── Consultas ───────────────────────────────────────────────────

export const iniciativasDe = (o: Organismo) =>
	iniciativas.filter((i) => i.organismos.some((x) => x.id === o.id));

export const documentosDe = (o: Organismo) =>
	documentos.filter((d) => d.organismos.some((x) => x.id === o.id));

/** Iniciativas que citan un documento. */
export const iniciativasQueCitan = (d: Documento) =>
	iniciativas.filter((i) => i.documentos.some((x) => x.id === d.id));

/** Cuántas iniciativas tiene un organismo en cada categoría. */
export const conteoPorCategoria = (o: Organismo) => {
	const propias = iniciativasDe(o);
	return CATEGORIAS.map((categoria) => ({
		categoria,
		cantidad: propias.filter((i) => i.categoria === categoria.value).length,
	}));
};

export const cantidadBorradores =
	iniciativas.filter((i) => i.borrador).length +
	documentos.filter((d) => d.borrador).length +
	hechos.filter((h) => h.borrador).length;

// ── Formato ─────────────────────────────────────────────────────

// Las fechas del contenido no tienen hora: se leen siempre en UTC para que
// "2024-08-01" no se convierta en 31 de julio por el huso horario.
const formato = (opciones: Intl.DateTimeFormatOptions) =>
	new Intl.DateTimeFormat("es-AR", { timeZone: "UTC", ...opciones });

const fechaLarga = formato({ day: "numeric", month: "long", year: "numeric" });
const diaYMes = formato({ day: "numeric", month: "long" });

/** "9 de octubre de 2026" */
export const formatearFecha = (d?: Date) => (d ? fechaLarga.format(d) : "");

/** "9 de octubre" */
export const formatearDia = (d?: Date) => (d ? diaYMes.format(d) : "");

/** Cuándo ocurrió una iniciativa, con la precisión que se tenga. */
export const cuando = (i: Iniciativa) =>
	i.fecha ? formatearFecha(i.fecha) : i.anio ? String(i.anio) : "";

/** Separa un texto largo en párrafos (línea en blanco entre uno y otro). */
export const parrafos = (texto?: string) =>
	(texto ?? "")
		.split(/\n\s*\n/)
		.map((p) => p.trim())
		.filter(Boolean);

export const plural = (n: number, uno: string, muchos: string) =>
	`${n} ${n === 1 ? uno : muchos}`;
