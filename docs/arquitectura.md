# Arquitectura del frontend

HTML, CSS y JavaScript sin framework ni paso de compilacion. Consume solo la API del repositorio `backend-sistema-incidentes`.

## Capas
| Capa | Carpeta | Regla |
|---|---|---|
| Paginas | `paginas/`, `js/paginas/` | Un HTML y un modulo por pagina; arma la pantalla con servicios y componentes |
| Componentes | `js/componentes/` | Dibujan datos recibidos; no llaman a la API |
| Servicios | `js/servicios/` | Una funcion por endpoint; usan `clienteApi.js` |
| Cliente HTTP | `js/clienteApi.js` | Unico lugar con `fetch` y manejo de errores del API |
| Configuracion | `js/configuracionApi.js` | Direccion del backend |
| Utilidades | `js/utilidades/` | Funciones puras |

Flujo: `pagina -> servicio -> clienteApi -> backend`.

## Reglas
1. El frontend solo llama al backend. Nunca a n8n, Qdrant ni al proveedor de modelos.
2. Ningun componente ni pagina usa `fetch` directo.
3. Los errores del API (`{ error: { codigo, mensaje } }`) se muestran siempre desde `clienteApi.js`.
4. Los estados y prioridades se muestran con los valores del backend (ver `docs/convenciones.md`).

## Decisiones tecnicas
| Decision | Motivo |
|---|---|
| Sin framework | Menos dependencias y arranque inmediato con `npm run iniciar` |
| Un unico cliente HTTP | Errores y direccion del backend en un solo lugar |
| Graficos con Chart.js | Los indicadores del dashboard son graficas estandar |
| Puerto 5500 | El backend lo permite en CORS (`ORIGEN_PERMITIDO_FRONTEND`) |
