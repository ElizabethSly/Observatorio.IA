// Acceso único a los datos de organismos.
// Las páginas importan desde acá en vez de leer el JSON directamente, así
// las reglas (qué es un regulador, cuál es la URL de su ficha, cómo se
// ordenan) están escritas una sola vez.
import datos from "../data/reguladores.json";

export interface Iniciativa {
	titulo: string;
	descripcion?: string;
	anio?: number | null;
	enlace?: string | null;
	estado?: string;
}

export interface Documento {
	titulo: string;
	anio?: number | null;
	enlace?: string | null;
	archivo?: string | null;
	tipo?: string;
}

export interface Organismo {
	id: string;
	nombre: string;
	sigla?: string;
	pais?: string;
	tipo: string;
	descripcion?: string;
	sitioWeb?: string | null;
	iniciativas?: Iniciativa[];
	documentos?: Documento[];
	ultimaActualizacion?: string | null;
}

const porTexto = (a = "", b = "") => a.localeCompare(b, "es");

export const organismos = datos.items as Organismo[];

export const esRegulador = (o: Organismo) => o.tipo === "regulador";

/** Reguladores ordenados por país y, dentro del país, por nombre. */
export const reguladores = organismos
	.filter(esRegulador)
	.sort((a, b) => porTexto(a.pais, b.pais) || porTexto(a.nombre, b.nombre));

/** Organismos internacionales ordenados por nombre. */
export const internacionales = organismos
	.filter((o) => !esRegulador(o))
	.sort((a, b) => porTexto(a.nombre, b.nombre));

/** Sección a la que pertenece un organismo (para URLs y migas de pan). */
export const seccionDe = (o: Organismo) =>
	esRegulador(o)
		? { href: "/reguladores", label: "Reguladores" }
		: { href: "/organismos-internacionales", label: "Organismos internacionales" };

/** URL de la ficha de un organismo. */
export const rutaOrganismo = (o: Organismo) => `${seccionDe(o).href}/${o.id}`;

export const etiquetaTipo = (o: Organismo) =>
	esRegulador(o) ? "Regulador" : "Organismo internacional";

/** "2026-10-09" → "9 de octubre de 2026" */
export function formatearFecha(fecha?: string | null) {
	if (!fecha) return "";
	const d = new Date(`${fecha}T00:00:00`);
	if (Number.isNaN(d.getTime())) return fecha;
	return d.toLocaleDateString("es-AR", { day: "numeric", month: "long", year: "numeric" });
}
