# Observatorio de IA y Regulación Nuclear

Sitio de consulta sobre lo que hacen los organismos reguladores nucleares con la
inteligencia artificial: cómo se organizan, para qué la usan, qué criterios
regulatorios fijan y qué documentos publican. Cada registro lleva sus fuentes.

Publicado en https://observatorio-ia-nuclear.netlify.app (se actualiza solo con
cada cambio en la rama `main`).

## Cómo correrlo

Hace falta Node 22.12 o superior.

```sh
npm install
npm run dev       # http://localhost:4321
npm run build     # arma el sitio en dist/ y valida todo el contenido
```

## Cómo está organizado

El sitio responde una pregunta, **¿qué hace cada organismo con la IA?**, y la
ordena en cuatro categorías:

| Categoría | Qué registra |
| :-- | :-- |
| Estrategia y gobernanza | Planes, políticas, hojas de ruta, equipos |
| Uso de IA en el organismo | Herramientas que el propio organismo prueba o usa |
| Regulación de la IA | Criterios y guías sobre IA en actividades reguladas |
| Investigación y cooperación | Proyectos de I+D, grupos internacionales, eventos |

Secciones: **Inicio** (las cuatro categorías y la tabla comparativa por organismo),
**Organismos** (una ficha por cada uno), **Iniciativas** (el listado con
filtros), **Documentos** (la biblioteca) y **Cronología** (iniciativas y hechos
de contexto en una sola línea de tiempo).

## Dónde está el contenido

Cada registro es un archivo `.yaml` en `src/content/`. El nombre del archivo es
su identificador y aparece en la dirección de la página.

| Carpeta | Qué es | Ejemplo |
| :-- | :-- | :-- |
| `organismos/` | Reguladores y otros organismos (todo lo que no es regulador) | `nrc.yaml` → `/organismos/nrc` |
| `iniciativas/` | Lo que hace cada organismo. Es el corazón del relevamiento | `/iniciativas/<archivo>` |
| `documentos/` | Planes, guías e informes, con enlace al original | se listan en `/documentos` |
| `contexto/` | Hechos internacionales que dan marco (normas, eventos) | aparecen en `/cronologia` |

Las iniciativas y los documentos nombran a sus organismos por identificador
(`organismos: [nrc, onr]`); una iniciativa puede ser de varios a la vez.

Una iniciativa tiene dos formas de respaldarse, y conviene no confundirlas:

- **Fuentes** (`fuentes`): de dónde salió el dato. Una noticia, una página del
  organismo, un comunicado. Van dentro de la iniciativa, como título y enlace.
- **Documentos** (`documentos`): material que vale la pena leer por sí mismo (un
  plan, una guía, un informe). Se cargan aparte, en `documentos/`, y la iniciativa
  los vincula por identificador. Así un documento puede estar en la biblioteca
  sin iniciativa, o respaldar a varias; en la biblioteca cada uno muestra qué
  iniciativas lo citan.

### Cargar o editar

Hay dos formas, y escriben los mismos archivos:

- **Panel de carga** (Sveltia CMS): https://observatorio-ia-nuclear.netlify.app/admin/.
  Se entra con una cuenta de GitHub que tenga permiso de escritura en el repo.
  Cada "Save" es un commit en `main` y se publica solo. En la vista previa de un
  pull request, guarda en la rama de ese PR.
- **A mano**: copiar un `.yaml` existente de la misma carpeta y editarlo.

Al guardar, el contenido se valida. Si falta un dato obligatorio, una categoría
no existe o se nombra un organismo que no está cargado, `npm run build` falla e
indica el archivo y el campo.

### Borradores

Un registro con `borrador: true` se ve trabajando en local (con una etiqueta
"Borrador") y **no se publica** en el sitio. Sirve para cargar y revisar antes de
mostrar. Para publicarlo: verificar las fuentes, completar `verificado` con la
fecha y pasar `borrador` a `false`.

## Dónde está cada cosa en el código

| Archivo | Para qué |
| :-- | :-- |
| `src/lib/taxonomia.ts` | Las listas de opciones (categorías, estados, tipos). Única fuente: de acá las toman la validación, el panel y las etiquetas del sitio |
| `src/content.config.ts` | Qué campos tiene cada colección y cómo se validan |
| `src/pages/admin/config.json.ts` | Los formularios del panel de carga |
| `src/lib/datos.ts` | Acceso a los datos para las páginas: resuelve relaciones, oculta borradores, ordena |
| `src/lib/navegacion.ts` | Las secciones del menú y del pie |
| `src/styles/global.css` | Variables de diseño (colores, tipografías) y piezas compartidas |
| `src/components/Filtros.astro` | Los filtros de los listados; quedan en la URL para poder compartir una vista |
| `astro.config.mjs` | Redirecciones de las direcciones viejas |

Para agregar un campo nuevo a una colección hay que tocarlo en
`content.config.ts` (validación) y en `src/pages/admin/config.json.ts` (formulario).

### Panel de carga

Para probarlo en local, con `npm run dev` abierto, entrar con Chrome o Edge a
http://localhost:4321/admin/index.html, elegir "Trabajar con un repositorio
local" y seleccionar la carpeta del proyecto. Guarda en los archivos, sin commit.

El ingreso con GitHub se configura una sola vez:

1. En GitHub, Settings > Developer settings > OAuth Apps, registrar una
   aplicación con `https://api.netlify.com/auth/done` como Redirect URI y
   "Expire user access tokens" destildado. Generar el Client Secret.
2. En Netlify, Project configuration > Security > OAuth > Install Provider,
   elegir GitHub y pegar el Client ID y el Client Secret.
