# Alertas de Obras Públicas Paralizadas

**Repositorio de prueba de la nueva página de inicio.** La publicación del aplicativo original permanece separada. La portada de prueba solicita a los buscadores que no la indexen.

Copia de evaluación del dashboard de GFP Subnacional y de su nueva portada. Permite revisar el diseño y la navegación en GitHub Pages antes de trasladar los cambios al repositorio original.

## Contenido

- `index.html`: página de inicio que presenta la herramienta, sus usos, metodología y equipo.
- `aplicativo.html`: dashboard interactivo; acepta `?seccion=paralizadas`, `?vista=descargables` y los enlaces a obras `?obra=...`.
- `assets/encabezado.css`: estilo común de la portada y del aplicativo, basado en el encabezado azul del dashboard. La casita «Inicio» vuelve a la portada.
- `assets/inicio/`: estilos, mapa ligero, fotografías del equipo extraídas de los dos estudios y capturas reales del aplicativo. Ver su archivo de procedencia.
- `assets/`: datos del mapa, fechas declaradas, geometrías, logos y capturas históricas verificadas.
- `BD_OBRAS_PARALIZADAS_SEPTIEMBRE_2026.xlsx`: base vigente, 1.121 obras y 58 columnas; solo base mensual y Diccionario.
- `ALERTAS-OP-MAY26.xlsx` y `base_op_julio_final.xlsx`: bases históricas.
- `ranking_50_setiembre_2026.csv`: ranking de las 50 obras de mayor costo actualizado.
- `VALIDACION_SETIEMBRE_2026.md`: criterios de validación y fuentes de los indicadores.
- `metodologia_op.pdf`: metodologia de trabajo descargable.
- `wp_op_mayo.pdf`: documento de trabajo descargable.
- `Informe OP Mayo 2026.pdf`: reporte de alertas de mayo 2026.
- `Informe OP Julio 2026.pdf`: reporte de alertas de julio 2026.

## Funcionalidades

- Mapa interactivo y responsivo con obras distribuidas en los 25 departamentos.
- Filtros por palabra clave, departamento, nivel de gobierno, sector, causa, costo, tiempo paralizado y Alerta predictiva (campo `modelo_predictivo`).
- Indicadores clave que se actualizan según los filtros activos.
- Panel de obra con datos generales, ejecución física y financiera, enlaces a INFOBRAS, Invierte.pe y SSI, y opciones para compartir.
- Seguimiento satelital con Google, capturas históricas verificadas de Google Earth e imágenes históricas Esri cuando existen versiones diferenciables.
- La sección de priorización de las 50 obras de mayor costo se conserva oculta en esta versión de prueba.
- Sección Descargables con documentos de referencia e historial mensual de bases y reportes.

## Uso

La URL principal abre la portada. Sus botones llevan al aplicativo; allí, «Inicio» permite volver. Los enlaces antiguos a obras compartidas desde la raíz redirigen automáticamente a su ficha en `aplicativo.html`. La rama `main` contiene la única versión vigente para publicación.

## Corte vigente

Setiembre de 2026. Se conservan las 1.121 obras originales. El mapa muestra las 1.121 obras: 1.113 puntos dentro del distrito, seis referencias aproximadas de localidad INEI, uno a menos de 50 m del límite y uno respaldado por tres registros oficiales con discrepancia cartográfica documentada. Las referencias de localidad están identificadas en el mapa y en cada ficha. Las cifras financieras se consolidan sin duplicar CUI. La población es una aproximación distrital con datos válidos para 635 obras, contrastada con INEI 2026. Los importes exactos están disponibles al pasar el puntero sobre cada indicador.
