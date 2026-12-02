import { solicitar } from '../clienteApi.js';

export function solicitarAsistencia(idIncidente, pregunta, opciones) {
  return solicitar('POST', `/incidentes/${encodeURIComponent(idIncidente)}/asistencias`, { pregunta }, opciones);
}
