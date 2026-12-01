import assert from 'node:assert/strict';
import { test } from 'node:test';
import { validarCalificacion } from '../js/componentes/widgetCalificacion.js';
import { calificarRespuesta, obtenerHistorial } from '../js/servicios/servicioHistorialYCalificacion.js';

function crearOpciones(codigo = 200, cuerpo = []) {
  const llamadas = [];
  const solicitarHttp = async (url, opciones) => {
    llamadas.push({ url, metodo: opciones.method, cuerpo: opciones.body ? JSON.parse(opciones.body) : null });
    return { ok: codigo < 400, status: codigo, text: async () => JSON.stringify(cuerpo) };
  };
  return { opciones: { solicitarHttp, urlBase: 'http://api.local' }, llamadas };
}

test('obtenerHistorial consulta las asistencias del incidente', async () => {
  const { opciones, llamadas } = crearOpciones();
  await obtenerHistorial(12, opciones);
  assert.deepEqual(llamadas, [{ url: 'http://api.local/incidentes/12/asistencias', metodo: 'GET', cuerpo: null }]);
});

test('calificarRespuesta envia puntuacion y comentario recortado', async () => {
  const { opciones, llamadas } = crearOpciones(201, { id: 1 });
  await calificarRespuesta(9, 4, '  Util  ', opciones);
  assert.deepEqual(llamadas[0].cuerpo, { puntuacion: 4, comentario: 'Util' });
  assert.equal(llamadas[0].url, 'http://api.local/respuestas/9/calificaciones');
});

test('calificarRespuesta omite el comentario vacio', async () => {
  const { opciones, llamadas } = crearOpciones(201, { id: 1 });
  await calificarRespuesta(9, 5, '   ', opciones);
  assert.deepEqual(llamadas[0].cuerpo, { puntuacion: 5 });
});

test('calificarRespuesta propaga el conflicto de una respuesta ya calificada', async () => {
  const { opciones } = crearOpciones(409, { error: { codigo: 'CONFLICTO_DE_DATOS', mensaje: 'La respuesta ya tiene una calificacion.' } });
  await assert.rejects(() => calificarRespuesta(9, 3, '', opciones), (error) => error.estado === 409);
});

test('validarCalificacion acepta solo enteros de 1 a 5', () => {
  for (const valida of [1, 2, 3, 4, 5]) assert.equal(validarCalificacion(valida), '');
  for (const invalida of [0, 6, 2.5, null, NaN]) assert.notEqual(validarCalificacion(invalida), '');
});
