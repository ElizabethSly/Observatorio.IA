// Secciones del sitio. El menú de arriba y el pie de página salen de esta
// lista: para agregar o renombrar una sección se toca solo acá.
// "corto" es el nombre que se usa en el menú cuando el completo no entra.

export interface Enlace {
	href: string;
	label: string;
	corto?: string;
}

export const secciones: Enlace[] = [
	{ href: "/reguladores", label: "Reguladores" },
	{ href: "/organismos-internacionales", label: "Organismos internacionales", corto: "Internacionales" },
	{ href: "/aplicaciones", label: "Aplicaciones e iniciativas", corto: "Aplicaciones" },
	{ href: "/evolucion", label: "Evolución" },
	{ href: "/documentos", label: "Documentos" },
	{ href: "/contexto", label: "Contexto internacional", corto: "Contexto" },
];

export const acercaDe: Enlace = {
	href: "/acerca-del-observatorio",
	label: "Acerca del Observatorio",
	corto: "Acerca de",
};

export const NOMBRE_SITIO = "Observatorio de IA y Regulación Nuclear";
