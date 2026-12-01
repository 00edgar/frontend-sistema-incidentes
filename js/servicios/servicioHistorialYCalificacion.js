import { solicitar } from '../clienteApi.js';

export function obtenerHistorial(idIncidente, opciones) {
  return solicitar('GET', `/incidentes/${encodeURIComponent(idIncidente)}/asistencias`, undefined, opciones);
}

export function calificarRespuesta(idRespuestaAsistente, puntuacion, comentario, opciones) {
  const cuerpo = { puntuacion };
  if (comentario && comentario.trim() !== '') cuerpo.comentario = comentario.trim();
  return solicitar('POST', `/respuestas/${encodeURIComponent(idRespuestaAsistente)}/calificaciones`, cuerpo, opciones);
}
