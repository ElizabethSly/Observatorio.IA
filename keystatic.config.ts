// Panel de carga (http://localhost:4321/keystatic, solo en local).
//
// Cada colección del panel escribe un archivo .yaml por registro dentro de
// src/content/<colección>/. Son los mismos archivos que el sitio valida y
// lee en src/content.config.ts: si acá se agrega un campo, allá también.
// Las listas de opciones salen de src/lib/taxonomia.ts.
import { collection, config, fields } from '@keystatic/core';
import {
  AREAS,
  CATEGORIAS,
  CATEGORIAS_CONTEXTO,
  ESTADOS,
  TIPOS_DOCUMENTO,
  TIPOS_ORGANISMO,
} from './src/lib/taxonomia';

const borrador = fields.checkbox({
  label: 'Borrador',
  description: 'Mientras esté marcado, el registro se ve en tu computadora pero no se publica en el sitio.',
  defaultValue: true,
});

const organismos = fields.multiRelationship({
  label: 'Organismos',
  description: 'Uno o más. Si falta alguno, primero hay que crearlo en "Organismos".',
  collection: 'organismos',
  validation: { length: { min: 1 } },
});

export default config({
  storage: { kind: 'local' },

  ui: {
    brand: { name: 'Observatorio IA · Carga' },
    navigation: {
      Relevamiento: ['iniciativas', 'documentos', 'contexto'],
      Base: ['organismos'],
    },
  },

  collections: {
    organismos: collection({
      label: 'Organismos',
      path: 'src/content/organismos/*',
      format: { data: 'yaml' },
      slugField: 'nombre',
      columns: ['sigla', 'pais', 'tipo'],
      schema: {
        nombre: fields.slug({
          name: { label: 'Nombre completo', validation: { isRequired: true } },
          slug: {
            label: 'Identificador',
            description: 'Va en la dirección de la ficha. Conviene usar la sigla en minúsculas (ej: nrc).',
          },
        }),
        sigla: fields.text({ label: 'Sigla' }),
        pais: fields.text({
          label: 'País',
          description: 'Para organismos que no son de un país: "Internacional".',
          validation: { isRequired: true },
        }),
        tipo: fields.select({
          label: 'Tipo de organismo',
          options: TIPOS_ORGANISMO,
          defaultValue: 'regulador',
        }),
        descripcion: fields.text({
          label: 'Descripción',
          description: 'Qué es el organismo, en una o dos oraciones.',
          multiline: true,
        }),
        sitioWeb: fields.url({ label: 'Sitio web oficial' }),
        sintesis: fields.text({
          label: 'Síntesis: dónde está parado en IA',
          description: 'Un párrafo que resuma la postura y el grado de avance del organismo. Aparece destacado en su ficha.',
          multiline: true,
        }),
        ultimaRevision: fields.date({ label: 'Última revisión de la ficha' }),
      },
    }),

    iniciativas: collection({
      label: 'Iniciativas',
      path: 'src/content/iniciativas/*',
      format: { data: 'yaml' },
      slugField: 'titulo',
      columns: ['categoria', 'estado', 'anio'],
      schema: {
        titulo: fields.slug({
          name: { label: 'Título', validation: { isRequired: true } },
          slug: { label: 'Identificador', description: 'Va en la dirección de la página. Se completa solo.' },
        }),
        organismos,
        categoria: fields.select({
          label: 'Categoría',
          description: CATEGORIAS.map((c) => `${c.label}: ${c.descripcion}`).join(' — '),
          options: CATEGORIAS,
          defaultValue: 'estrategia',
        }),
        area: fields.select({
          label: 'Área de aplicación',
          description: 'Sobre todo para la categoría "Uso de IA en el organismo".',
          options: AREAS,
          defaultValue: 'ninguna',
        }),
        estado: fields.select({
          label: 'Estado',
          options: ESTADOS,
          defaultValue: 'en-desarrollo',
        }),
        anio: fields.integer({ label: 'Año' }),
        fecha: fields.date({
          label: 'Fecha exacta',
          description: 'Solo si se conoce el día. Si no, alcanza con el año.',
        }),
        resumen: fields.text({
          label: 'Resumen',
          description: 'Una o dos oraciones. Es lo que se lee en los listados.',
          multiline: true,
          validation: { isRequired: true },
        }),
        detalle: fields.text({
          label: 'Detalle',
          description: 'Desarrollo más largo (opcional). Dejar una línea en blanco entre párrafos.',
          multiline: true,
        }),
        observaciones: fields.text({
          label: 'Observaciones',
          description: 'Comentarios propios del relevamiento: qué resulta de interés, qué falta confirmar (opcional).',
          multiline: true,
        }),
        fuentes: fields.array(
          fields.object({
            titulo: fields.text({ label: 'Título de la fuente', validation: { isRequired: true } }),
            url: fields.url({ label: 'Enlace' }),
          }),
          {
            label: 'Fuentes',
            description: 'De dónde sale el dato: una noticia, una página del organismo, un comunicado. Al menos una. Si el material vale la pena leerlo por sí mismo (un plan, una guía, un informe), cargarlo además en "Documentos" y vincularlo abajo.',
            itemLabel: (props) => props.fields.titulo.value || 'Nueva fuente',
          }
        ),
        documentos: fields.multiRelationship({
          label: 'Documentos relacionados',
          description: 'Documentos de la biblioteca que respaldan o desarrollan esta iniciativa. Se muestran en su página, y en la biblioteca cada documento indica qué iniciativas lo citan. Si falta alguno, primero hay que crearlo en "Documentos".',
          collection: 'documentos',
        }),
        verificado: fields.date({
          label: 'Verificado el',
          description: 'Última vez que se contrastó el registro con sus fuentes.',
        }),
        borrador,
      },
    }),

    documentos: collection({
      label: 'Documentos',
      path: 'src/content/documentos/*',
      format: { data: 'yaml' },
      slugField: 'titulo',
      columns: ['tipo', 'anio'],
      schema: {
        titulo: fields.slug({
          name: { label: 'Título', description: 'Tal como figura en el documento.', validation: { isRequired: true } },
          slug: { label: 'Identificador', description: 'Se completa solo.' },
        }),
        organismos,
        tipo: fields.select({
          label: 'Tipo',
          options: TIPOS_DOCUMENTO,
          defaultValue: 'informe',
        }),
        anio: fields.integer({ label: 'Año' }),
        idioma: fields.text({ label: 'Idioma', defaultValue: 'Inglés' }),
        resumen: fields.text({ label: 'Resumen', multiline: true }),
        url: fields.url({ label: 'Enlace al documento' }),
        archivo: fields.file({
          label: 'Archivo (PDF, Word, Excel, etc.)',
          description: 'Solo si no hay un enlace estable al original.',
          directory: 'public/archivos',
          publicPath: '/archivos/',
        }),
        borrador,
      },
    }),

    contexto: collection({
      label: 'Contexto internacional',
      path: 'src/content/contexto/*',
      format: { data: 'yaml' },
      slugField: 'titulo',
      columns: ['fecha', 'categoria'],
      schema: {
        titulo: fields.slug({
          name: { label: 'Título', validation: { isRequired: true } },
          slug: { label: 'Identificador', description: 'Se completa solo.' },
        }),
        fecha: fields.date({ label: 'Fecha', validation: { isRequired: true } }),
        categoria: fields.select({
          label: 'Categoría',
          options: CATEGORIAS_CONTEXTO,
          defaultValue: 'otra',
        }),
        descripcion: fields.text({ label: 'Descripción breve', multiline: true }),
        enlace: fields.url({ label: 'Enlace a la fuente' }),
        borrador,
      },
    }),
  },
});
