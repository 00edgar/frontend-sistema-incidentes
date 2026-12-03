import { solicitar } from '../clienteApi.js';
import {
  estadoHaciaBackend,
  filtrosHaciaBackend,
  incidenteDesdeBackend,
  incidenteHaciaBackend,
} from '../adaptadorBackend.js';

export const LIMITE_LISTADO = 100;
export const PAGINAS_MAXIMAS = 50;

export function construirRutaListado(filtros = {}, pagina = 1) {
  const parametros = new URLSearchParams(filtrosHaciaBackend(filtros));
  if (pagina > 1) parametros.set('page', String(pagina));
  parametros.set('limit', String(LIMITE_LISTADO));
  return `/incidentes?${parametros.toString()}`;
}

export async function registrarIncidente(datos, opciones) {
  const respuesta = await solicitar('POST', '/incidentes', incidenteHaciaBackend(datos), opciones);
  return incidenteDesdeBackend(respuesta.data);
}

export async function listarIncidentes(filtros, opciones) {
  const incidentes = [];
  let pagina = 1;
  let totalPaginas = 1;
  do {
    const respuesta = await solicitar('GET', construirRutaListado(filtros, pagina), undefined, opciones);
    incidentes.push(...respuesta.data.map(incidenteDesdeBackend));
    totalPaginas = Number(respuesta.pagination?.total_pages ?? 1);
    pagina += 1;
  } while (pagina <= totalPaginas && pagina <= PAGINAS_MAXIMAS);
  return incidentes;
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
