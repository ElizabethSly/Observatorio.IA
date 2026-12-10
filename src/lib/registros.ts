// Casos de aplicación y hechos de contexto, con sus tipos.
// Sin esto TypeScript ve los JSON vacíos como listas "de nada" y marca
// error en cada propiedad que se usa en las páginas.
import aplicaciones from "../data/aplicaciones.json";
import contexto from "../data/contexto.json";

export interface Caso {
	titulo: string;
	organismo?: string;
	area?: string;
	descripcion?: string;
	anio?: number | null;
	estado?: string;
	enlace?: string | null;
}

export interface Hecho {
	fecha: string;
	titulo: string;
	descripcion?: string;
	categoria?: string;
	enlace?: string | null;
}

export const casos = aplicaciones.items as Caso[];
export const hechos = contexto.items as Hecho[];
