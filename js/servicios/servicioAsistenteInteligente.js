import { solicitar } from '../clienteApi.js';
import { consultaDesdeBackend } from '../adaptadorBackend.js';
import { obtenerHistorial } from './servicioHistorialYCalificacion.js';

export const ESTADOS_FINALES_CONSULTA = ['Respondida', 'Sin resultados', 'Error'];

export async function solicitarAsistencia(idIncidente, pregunta, opciones) {
  const respuesta = await solicitar(
    'POST',
    `/incidentes/${encodeURIComponent(idIncidente)}/consultas-ia`,
    { pregunta },
    opciones,
  );
  return consultaDesdeBackend(respuesta.data);
}

const esperarMilisegundos = (milisegundos) => new Promise((resolver) => setTimeout(resolver, milisegundos));

export async function esperarRespuestaConsulta(
  idIncidente,
  idConsulta,
  { intentos = 10, intervalo = 3000, esperar = esperarMilisegundos, opciones } = {},
) {
  let consulta = null;
  for (let intento = 0; intento < intentos; intento += 1) {
    await esperar(intervalo);
    const historial = await obtenerHistorial(idIncidente, opciones);
    consulta = historial.find((elemento) => elemento.id === idConsulta) ?? consulta;
    if (consulta && ESTADOS_FINALES_CONSULTA.includes(consulta.estado)) return consulta;
  }
  return consulta;
}
