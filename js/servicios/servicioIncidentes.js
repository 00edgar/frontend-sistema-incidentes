import { solicitar } from '../clienteApi.js';

const FILTROS_PERMITIDOS = ['idCategoria', 'prioridad', 'estado', 'fechaDesde', 'fechaHasta'];

export function construirRutaListado(filtros = {}) {
  const parametros = new URLSearchParams();
  for (const nombre of FILTROS_PERMITIDOS) {
    const valor = filtros[nombre];
    if (valor !== undefined && valor !== null && String(valor).trim() !== '') {
      parametros.set(nombre, String(valor).trim());
    }
  }
  const consulta = parametros.toString();
  return consulta ? `/incidentes?${consulta}` : '/incidentes';
}

export function registrarIncidente(datos, opciones) {
  return solicitar('POST', '/incidentes', datos, opciones);
}

export function listarIncidentes(filtros, opciones) {
  return solicitar('GET', construirRutaListado(filtros), undefined, opciones);
}

export function obtenerIncidente(idIncidente, opciones) {
  return solicitar('GET', `/incidentes/${encodeURIComponent(idIncidente)}`, undefined, opciones);
}

export function actualizarEstadoIncidente(idIncidente, estado, opciones) {
  return solicitar('PATCH', `/incidentes/${encodeURIComponent(idIncidente)}/estado`, { estado }, opciones);
}
