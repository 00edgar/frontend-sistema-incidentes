import { URL_BASE_API, TIEMPO_LIMITE_MILISEGUNDOS } from './configuracionApi.js';

export class ErrorApi extends Error {
  constructor(mensaje, { estado = 0, codigo = null, detalles = [] } = {}) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.estado = estado;
    this.codigo = codigo;
    this.detalles = detalles;
  }
}

async function leerCuerpoJson(respuesta) {
  const texto = await respuesta.text();
  if (!texto) {
    return null;
  }
  try {
    return JSON.parse(texto);
  } catch {
    return null;
  }
}

function crearErrorDeRespuesta(respuesta, cuerpo) {
  if (typeof cuerpo?.error === 'string') {
    return new ErrorApi(cuerpo.error, {
      estado: respuesta.status,
      detalles: Array.isArray(cuerpo.detalles) ? cuerpo.detalles : [],
    });
  }
  const errorDelBackend = cuerpo?.error ?? {};
  const detalles = Array.isArray(errorDelBackend.detalles) ? errorDelBackend.detalles : [];
  return new ErrorApi(errorDelBackend.mensaje ?? cuerpo?.mensaje ?? `El servidor respondio ${respuesta.status}`, {
    estado: respuesta.status,
    codigo: errorDelBackend.codigo ?? null,
    detalles,
  });
}

export async function solicitar(
  metodo,
  ruta,
  cuerpo,
  { solicitarHttp = fetch, urlBase = URL_BASE_API, tiempoLimite = TIEMPO_LIMITE_MILISEGUNDOS } = {},
) {
  const opciones = {
    method: metodo,
    headers: { accept: 'application/json' },
    signal: AbortSignal.timeout(tiempoLimite),
  };
  if (cuerpo !== undefined) {
    opciones.headers['content-type'] = 'application/json';
    opciones.body = JSON.stringify(cuerpo);
  }
  let respuesta;
  try {
    respuesta = await solicitarHttp(`${urlBase}${ruta}`, opciones);
  } catch (error) {
    const mensaje =
      error?.name === 'TimeoutError'
        ? 'El servidor tardo demasiado en responder'
        : 'No se pudo conectar con el servidor';
    throw new ErrorApi(mensaje);
  }
  const cuerpoRespuesta = await leerCuerpoJson(respuesta);
  if (!respuesta.ok) {
    throw crearErrorDeRespuesta(respuesta, cuerpoRespuesta);
  }
  return cuerpoRespuesta;
}
