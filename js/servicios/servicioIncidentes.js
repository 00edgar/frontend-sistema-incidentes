import { construirCadenaConsulta, solicitar } from '../clienteApi.js';
import { extraerLista } from '../utilidades/extractorListas.js';

export const FILTROS_PERMITIDOS_INCIDENTES = ['idCategoria', 'prioridad', 'estado', 'fechaDesde', 'fechaHasta', 'pagina', 'tamanoPagina'];

export async function registrarIncidente(datos) {
  return solicitar('POST', '/incidentes', datos);
}

export async function listarIncidentes(filtros = {}) {
  const filtrosPermitidos = Object.fromEntries(
    Object.entries(filtros).filter(([nombre]) => FILTROS_PERMITIDOS_INCIDENTES.includes(nombre)),
  );
  const respuesta = await solicitar('GET', `/incidentes${construirCadenaConsulta(filtrosPermitidos)}`);
  return extraerLista(respuesta, ['incidentes']);
}

export async function obtenerIncidente(idIncidente) {
  return solicitar('GET', `/incidentes/${encodeURIComponent(idIncidente)}`);
}

export async function actualizarEstadoIncidente(idIncidente, estado) {
  return solicitar('PATCH', `/incidentes/${encodeURIComponent(idIncidente)}/estado`, { estado });
}
