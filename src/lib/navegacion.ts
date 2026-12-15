// Secciones del sitio. El menú de arriba y el pie de página salen de esta
// lista: para agregar o renombrar una sección se toca solo acá.

export interface Enlace {
	href: string;
	label: string;
	descripcion?: string;
}

export const secciones: Enlace[] = [
	{
		href: "/organismos",
		label: "Organismos",
		descripcion: "Quiénes son y qué hace cada uno.",
	},
	{
		href: "/iniciativas",
		label: "Iniciativas",
		descripcion: "Estrategias, usos, criterios regulatorios y proyectos.",
	},
	{
		href: "/documentos",
		label: "Documentos",
		descripcion: "Planes, guías e informes para leer.",
	},
	{
		href: "/cronologia",
		label: "Cronología",
		descripcion: "Cómo fue avanzando el tema, año por año.",
	},
];

export const acercaDe: Enlace = { href: "/acerca", label: "Acerca" };

export const NOMBRE_SITIO = "Observatorio de IA y Regulación Nuclear";
