import { URL_BASE_API } from './configuracionApi.js';

export class ErrorApi extends Error {
  constructor(mensaje, { codigoHttp = null, codigoError = null, detalles = null } = {}) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.codigoHttp = codigoHttp;
    this.codigoError = codigoError;
    this.detalles = detalles;
  }
}

export function construirCadenaConsulta(filtros = {}) {
  const parametros = new URLSearchParams();
  for (const [clave, valor] of Object.entries(filtros)) {
    if (valor === undefined || valor === null) continue;
    const texto = String(valor).trim();
    if (texto !== '') parametros.append(clave, texto);
  }
  const cadena = parametros.toString();
  return cadena ? `?${cadena}` : '';
}

async function leerCuerpoJson(respuesta) {
  const texto = await respuesta.text();
  if (!texto) return null;
  try {
    return JSON.parse(texto);
  } catch {
    return null;
  }
}

export async function solicitar(metodo, ruta, cuerpo) {
  const opciones = { method: metodo, headers: { accept: 'application/json' } };
  if (cuerpo !== undefined) {
    opciones.headers['content-type'] = 'application/json';
    opciones.body = JSON.stringify(cuerpo);
  }

  let respuesta;
  try {
    respuesta = await fetch(`${URL_BASE_API}${ruta}`, opciones);
  } catch {
    throw new ErrorApi('No se pudo conectar con el servidor. Verifique que el backend este en ejecucion.');
  }

  const datos = await leerCuerpoJson(respuesta);
  if (!respuesta.ok) {
    throw new ErrorApi(datos?.error?.mensaje ?? `El servidor respondio con el codigo ${respuesta.status}`, {
      codigoHttp: respuesta.status,
      codigoError: datos?.error?.codigo ?? null,
      detalles: datos?.error?.detalles ?? null,
    });
  }
  return datos;
}
