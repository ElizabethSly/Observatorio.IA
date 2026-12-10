// @ts-check
import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import markdoc from '@astrojs/markdoc';
import keystatic from '@keystatic/astro';

// El panel de carga solo se activa cuando trabajás en tu computadora
const esDesarrollo = process.argv.includes('dev');

// Direcciones viejas que siguen funcionando: redirigen a la nueva.
// Las fichas de organismos internacionales antes vivían en /reguladores/<id>.
const { items } = JSON.parse(
  readFileSync(new URL('./src/data/reguladores.json', import.meta.url), 'utf8')
);

/** @type {Record<string, string>} */
const redirects = {
  '/Org_internacionales': '/organismos-internacionales',
};

for (const organismo of items) {
  if (organismo.tipo !== 'regulador') {
    redirects[`/reguladores/${organismo.id}`] = `/organismos-internacionales/${organismo.id}`;
  }
}

// https://astro.build/config
export default defineConfig({
  integrations: esDesarrollo ? [react(), markdoc(), keystatic()] : [],
  output: 'static',
  redirects,
});
