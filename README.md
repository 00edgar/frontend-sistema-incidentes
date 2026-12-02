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

1. Crea un archivo `.env` en esta carpeta (no se sube a git) con la clave del backend:
   ```
   API_KEY=la-misma-API_KEY-del-backend
   URL_BACKEND=http://localhost:3000
   PUERTO_FRONTEND=5500
   ```
2. Ejecuta `npm run iniciar` y abre http://localhost:5500.

`servidorDesarrollo.js` sirve los archivos y reenvia todo `/api/...` al backend agregando el encabezado `x-api-key`. Asi el navegador habla con su mismo origen (sin CORS) y la clave nunca llega al codigo del navegador. Sin `API_KEY`, las consultas funcionan y los registros responden 401.

## Contrato con el backend
`js/configuracionApi.js` apunta a `/api/v1`. `js/adaptadorBackend.js` traduce entre los nombres del frontend y los del backend; las paginas y componentes solo ven los del frontend.

| Frontend | Backend |
|---|---|
| `idCategoria`, `idUsuarioResponsable`, `fechaCreacion`, `fechaResolucion` | `categoria_id`, `usuario_id`, `fecha_creacion`, `fecha_resolucion` |
| Estados `Abierto`, `En progreso`, `Resuelto`, `Cerrado` | `ABIERTO`, `EN_PROGRESO`, `RESUELTO`, `CERRADO` |
| Prioridades `Baja`, `Media`, `Alta`, `Critica` | `BAJA`, `MEDIA`, `ALTA`, `CRITICA` |
| Filtros `idCategoria`, `prioridad`, `estado`, `fechaDesde`, `fechaHasta` | `categoria_id`, `prioridad`, `estado`, `desde`, `hasta` (+ `limit=100`) |

| Metodo y ruta | Uso |
|---|---|
| `GET /categorias`, `GET /usuarios` | Listas del formulario y de los filtros (`id`, `nombre`) |
| `GET /incidentes` | Listado con filtros; el backend responde `{ data, pagination }` |
| `POST /incidentes` | Registro; responde `{ data }` con el incidente creado |

Los errores del backend llegan como `{ error, detalles }` y se muestran con una linea por detalle.

Pendiente en el backend: indicadores del dashboard (`/indicadores/...`) y el asistente (`/incidentes/:id/asistencias`). El historial y la calificacion ya existen como `GET /incidentes/:id/consultas-ia` y `POST /consultas-ia/:id/calificaciones`.

Cada archivo indica su responsable y su historia de ClickUp en la cabecera. Normas en `docs/convenciones.md`.
