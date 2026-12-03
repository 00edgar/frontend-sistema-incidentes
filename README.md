# frontend-sistema-incidentes

Interfaz web (HTML, CSS y JavaScript) del sistema inteligente de analisis de incidentes. Consume unicamente la API del repositorio `backend-sistema-incidentes`; **nunca** llama a n8n, Qdrant ni al proveedor de modelos.

## Estructura
```
index.html           pagina de inicio
paginas/             gestionIncidentes, asistenteRag, historialYCalificacion, dashboardAnalitico
css/                 estilosGlobales.css, estilosDashboard.css
js/configuracionApi.js   direccion del backend
js/clienteApi.js         unico cliente HTTP
js/servicios/            una funcion por endpoint
js/componentes/          tabla, respuesta del asistente, calificacion, graficos (Chart.js)
js/paginas/              logica de cada pagina
```

## Puesta en marcha
Requiere Node.js 20 o superior y el backend corriendo (por defecto en http://localhost:3000).

1. Copia `.env.example` como `.env` (no se sube a git) y escribe la `API_KEY` del backend.
2. Ejecuta `npm run iniciar` y abre http://localhost:5500.
3. Pruebas: `npm run probar`.

`servidorDesarrollo.js` sirve los archivos y reenvia todo `/api/...` al backend agregando el encabezado `x-api-key`. Asi el navegador habla con su mismo origen (sin CORS) y la clave nunca llega al codigo del navegador. Sin `API_KEY`, las consultas funcionan y los registros responden 401.

El backend (desde la version con `/indicadores`) rechaza con 403 "El origen no esta permitido" toda peticion cuyo encabezado `Origin` no este en su variable `CORS_ORIGINS`. Los navegadores envian `Origin` en los registros y cambios (POST, PUT, PATCH), y el servidor de desarrollo lo reenvia tal cual. Por eso el backend debe incluir el origen del frontend, por ejemplo `CORS_ORIGINS=http://localhost:5500,http://127.0.0.1:5500` (los valores de su `.env.example`). Si el frontend se sirve en otro puerto o dominio, agrega ese origen.

En el entorno local con Docker (`sistema-incidentes/docker-compose.yml`) este frontend corre en http://localhost:5500 con `URL_BACKEND=http://backend:3000`.

## Contrato con el backend
`js/configuracionApi.js` apunta a `/api/v1`. `js/adaptadorBackend.js` traduce entre los nombres del frontend y los del backend; las paginas y componentes solo ven los del frontend.

| Frontend | Backend |
|---|---|
| `idCategoria`, `idUsuarioResponsable`, `fechaCreacion`, `fechaResolucion` | `categoria_id`, `usuario_id`, `fecha_creacion`, `fecha_resolucion` |
| Estados `Abierto`, `En progreso`, `Resuelto`, `Cerrado` | `ABIERTO`, `EN_PROGRESO`, `RESUELTO`, `CERRADO` |
| Prioridades `Baja`, `Media`, `Alta`, `Critica` | `BAJA`, `MEDIA`, `ALTA`, `CRITICA` |
| Filtros `idCategoria`, `prioridad`, `estado`, `fechaDesde`, `fechaHasta` | `categoria_id`, `prioridad`, `estado`, `desde`, `hasta` (+ `page`, `limit=100`) |
| Consulta `fecha`, estados `Pendiente`, `Respondida`, `Sin resultados`, `Error` | `fecha_consulta`, `PENDIENTE`, `RESPONDIDA`, `SIN_RESULTADOS`, `ERROR` |
| Articulo `estado` `Activo`/`Inactivo`, `verificado` booleano | `ACTIVO`/`INACTIVO`, `verificado` |

| Metodo y ruta | Pagina | Uso |
|---|---|---|
| `GET /categorias`, `GET /usuarios` | Incidentes, Dashboard | Listas del formulario y de los filtros |
| `GET /incidentes` | Incidentes, Asistente, Historial, Dashboard | Listado con filtros; se recorren todas las paginas (`pagination.total_pages`) |
| `POST /incidentes` | Incidentes | Registro |
| `PATCH /incidentes/:id/estado` | Incidentes | Columna "Cambiar estado" de la tabla |
| `POST /incidentes/:id/consultas-ia` | Asistente | Registra la pregunta (queda `Pendiente`); la pagina consulta el historial durante 30 s para mostrar la respuesta si llega |
| `GET /incidentes/:id/consultas-ia` | Historial, Asistente | Consultas con sus respuestas y calificaciones |
| `POST /consultas-ia/:id/calificaciones` | Historial | Cuerpo `{ respuesta_id, puntuacion, comentario? }` |
| `GET /articulos`, `POST /articulos`, `PUT /articulos/:id`, `PATCH /articulos/:id/estado` | Base de conocimiento | Listado con filtros, alta, edicion, activacion y verificacion |
| `GET /indicadores/:nombre` | Dashboard | Los siete indicadores calculados en SQL por el backend |

Los errores del backend llegan como `{ error, detalles }` y se muestran con una linea por detalle.

### Indicadores del dashboard
`js/servicios/servicioIndicadores.js` consulta `GET /indicadores/:nombre` (`total-por-periodo`, `por-categoria`, `tendencia`, `tasa-resolucion`, `tiempo-promedio`, `categoria-mas-recurrente`, `por-prioridad`) con los filtros `desde`, `hasta`, `categoria_id` y `prioridad`. `tiempo-promedio` se pide una vez por categoria para dibujar el grafico por categoria, y la tendencia semanal se agrupa en el navegador (semanas desde el lunes). `indicadoresDesdeBackend` en `js/adaptadorBackend.js` convierte las respuestas al formato de los graficos.

Si el backend responde 404 (versiones sin `/indicadores`), el dashboard descarga los incidentes con `GET /incidentes` y `js/utilidades/calculadoraIndicadores.js` calcula los mismos siete indicadores.

### Limitaciones del backend actual
- Las respuestas del asistente las escribe el flujo externo de n8n; mientras ese flujo no exista, las consultas quedan en `Pendiente`.
- El backend no expone las fuentes (`fuente_respuesta`) de cada respuesta, por eso no se muestran.

Cada archivo indica su responsable y su historia de ClickUp en la cabecera. Normas en `docs/convenciones.md`.
