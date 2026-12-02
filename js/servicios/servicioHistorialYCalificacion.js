import { solicitar } from '../clienteApi.js';
import { consultaDesdeBackend } from '../adaptadorBackend.js';

export async function obtenerHistorial(idIncidente, opciones) {
  const respuesta = await solicitar(
    'GET',
    `/incidentes/${encodeURIComponent(idIncidente)}/consultas-ia`,
    undefined,
    opciones,
  );
  return respuesta.data.map(consultaDesdeBackend);
}

export function calificarRespuesta(idConsulta, idRespuesta, puntuacion, comentario, opciones) {
  const cuerpo = { respuesta_id: Number(idRespuesta), puntuacion };
  if (comentario && comentario.trim() !== '') cuerpo.comentario = comentario.trim();
  return solicitar('POST', `/consultas-ia/${encodeURIComponent(idConsulta)}/calificaciones`, cuerpo, opciones);
}
