// @ts-check
import { readdirSync } from 'node:fs';
import { defineConfig } from 'astro/config';

// Direcciones viejas que siguen funcionando: redirigen a la nueva.
/** @type {Record<string, string>} */
const redirects = {
  '/reguladores': '/organismos',
  '/organismos-internacionales': '/organismos#otro',
  '/Org_internacionales': '/organismos#otro',
  '/aplicaciones': '/iniciativas',
  '/evolucion': '/cronologia',
  '/contexto': '/cronologia',
  '/acerca-del-observatorio': '/acerca',
};

// Las fichas antes vivían en /reguladores/<id> y /organismos-internacionales/<id>.
// Hay un archivo por organismo: su nombre (sin .yaml) es el id.
const organismos = readdirSync(new URL('./src/content/organismos', import.meta.url))
  .filter((archivo) => archivo.endsWith('.yaml'))
  .map((archivo) => archivo.replace(/\.yaml$/, ''));

for (const id of organismos) {
  redirects[`/reguladores/${id}`] = `/organismos/${id}`;
  redirects[`/organismos-internacionales/${id}`] = `/organismos/${id}`;
}

// https://astro.build/config
export default defineConfig({
  site: 'https://observatorio-ia-nuclear.netlify.app',
  output: 'static',
  redirects,
});
