import { solicitar } from '../clienteApi.js';
import {
  estadoHaciaBackend,
  filtrosHaciaBackend,
  incidenteDesdeBackend,
  incidenteHaciaBackend,
} from '../adaptadorBackend.js';

export const LIMITE_LISTADO = 100;

export function construirRutaListado(filtros = {}) {
  const parametros = new URLSearchParams(filtrosHaciaBackend(filtros));
  parametros.set('limit', String(LIMITE_LISTADO));
  return `/incidentes?${parametros.toString()}`;
}

export async function registrarIncidente(datos, opciones) {
  const respuesta = await solicitar('POST', '/incidentes', incidenteHaciaBackend(datos), opciones);
  return incidenteDesdeBackend(respuesta.data);
}

export async function listarIncidentes(filtros, opciones) {
  const respuesta = await solicitar('GET', construirRutaListado(filtros), undefined, opciones);
  return respuesta.data.map(incidenteDesdeBackend);
}

export async function obtenerIncidente(idIncidente, opciones) {
  const respuesta = await solicitar('GET', `/incidentes/${encodeURIComponent(idIncidente)}`, undefined, opciones);
  return incidenteDesdeBackend(respuesta.data);
}

export async function actualizarEstadoIncidente(idIncidente, estado, opciones) {
  const respuesta = await solicitar(
    'PATCH',
    `/incidentes/${encodeURIComponent(idIncidente)}/estado`,
    { estado: estadoHaciaBackend(estado) },
    opciones,
  );
  return incidenteDesdeBackend(respuesta.data);
}
