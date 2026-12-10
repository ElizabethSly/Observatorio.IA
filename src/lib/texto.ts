// Lo usan tanto el build (para armar los índices) como los scripts del
// navegador (para comparar lo que escribe la persona).

/** Minúsculas y sin acentos, para que "energia" encuentre "Energía". */
export const normalizar = (texto: unknown) =>
	String(texto ?? "")
		.toLowerCase()
		.normalize("NFD")
		.replace(/[̀-ͯ]/g, "");
