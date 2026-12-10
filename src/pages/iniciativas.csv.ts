// /iniciativas.csv: todas las iniciativas publicadas, para abrir en Excel.
// Se genera al construir el sitio, igual que una página.
import type { APIRoute } from "astro";
import { cuando, formatearFecha, iniciativas } from "../lib/datos";
import { AREAS, ESTADOS, categoria, etiqueta } from "../lib/taxonomia";

const columnas = [
	"Título",
	"Organismos",
	"Países",
	"Categoría",
	"Área",
	"Estado",
	"Fecha",
	"Resumen",
	"Fuentes",
	"Verificado",
	"Página",
];

// Excel en español separa con punto y coma; las comillas se duplican.
const celda = (valor: unknown) => `"${String(valor ?? "").replace(/"/g, '""')}"`;

export const GET: APIRoute = ({ site, url }) => {
	const base = site ?? url;

	const filas = iniciativas.map((i) => [
		i.titulo,
		i.organismos.map((o) => o.corto).join(", "),
		[...new Set(i.organismos.map((o) => o.pais))].join(", "),
		categoria(i.categoria).label,
		i.area === "ninguna" ? "" : etiqueta(AREAS, i.area),
		etiqueta(ESTADOS, i.estado),
		cuando(i),
		i.resumen,
		i.fuentes.map((f) => f.url ?? f.titulo).join(" | "),
		formatearFecha(i.verificado),
		new URL(i.ruta, base).href,
	]);

	const csv = [columnas, ...filas].map((fila) => fila.map(celda).join(";")).join("\r\n");

	// El BOM inicial le indica a Excel que el archivo está en UTF-8 (acentos)
	return new Response(`﻿${csv}\r\n`, {
		headers: { "Content-Type": "text/csv; charset=utf-8" },
	});
};
