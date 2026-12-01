# Uso de IA - Tarea 3.3

## Participacion de IA

Se utilizo asistencia de IA para desarrollar el Dashboard analitico de la Tarea 3.3 (Dev2).

## Archivos trabajados

- `js/clienteApi.js`: implementacion del unico cliente HTTP para consumir el backend.
- `js/servicios/servicioIndicadores.js`: consultas parametrizadas a los siete indicadores reales.
- `js/servicios/servicioCatalogos.js`: carga real de categorias desde el backend.
- `paginas/dashboardAnalitico.html`: filtros, tarjetas KPI, estados y contenedores de graficos.
- `css/estilosDashboard.css`: estilos responsivos del dashboard y sus graficos.
- `js/componentes/graficosIndicadores.js`: creacion y actualizacion de graficos Chart.js con destruccion previa.
- `js/paginas/paginaDashboardAnalitico.js`: carga inicial, validacion, filtros y refresco de datos.
- `js/utilidades/formateadorFechas.js`: formato de fechas mostrado en español.

## Decisiones tecnicas

- El frontend consume exclusivamente `backend-sistema-incidentes` mediante `clienteApi.js` y `configuracionApi.js`.
- Los filtros vacios se omiten de las consultas.
- Los siete nombres de endpoint corresponden al contrato real del backend.
- No se queman cifras ni datos de incidentes en el codigo; todas las cifras provienen de respuestas HTTP.
- Las prioridades usan los valores del dominio del backend.
- La tendencia admite agrupacion diaria y semanal.
