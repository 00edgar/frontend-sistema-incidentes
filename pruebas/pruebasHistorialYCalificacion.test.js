import assert from 'node:assert/strict';
import { test } from 'node:test';
import { validarCalificacion } from '../js/componentes/widgetCalificacion.js';
import { calificarRespuesta, obtenerHistorial } from '../js/servicios/servicioHistorialYCalificacion.js';

function crearOpciones(codigo = 200, cuerpo = { data: [] }) {
  const llamadas = [];
  const solicitarHttp = async (url, opciones) => {
    llamadas.push({ url, metodo: opciones.method, cuerpo: opciones.body ? JSON.parse(opciones.body) : null });
    return { ok: codigo < 400, status: codigo, text: async () => JSON.stringify(cuerpo) };
  };
  return { opciones: { solicitarHttp, urlBase: 'http://api.local' }, llamadas };
}

test('obtenerHistorial consulta /consultas-ia y adapta consultas, respuestas y calificaciones', async () => {
  const { opciones, llamadas } = crearOpciones(200, {
    data: [
      {
        id: 4,
        incidente_id: 12,
        pregunta: 'Como restablezco la VPN',
        fecha_consulta: '2026-10-19T09:00:00.000Z',
        estado: 'RESPONDIDA',
        respuestas: [
          {
            id: 7,
            respuesta: 'Actualice el perfil',
            fecha_respuesta: '2026-10-19T09:00:05.000Z',
            calificaciones: [{ id: 1, puntuacion: 4, comentario: 'Funciono', creado_en: '2026-10-19T10:00:00.000Z' }],
          },
        ],
      },
    ],
  });
  const historial = await obtenerHistorial(12, opciones);
  assert.deepEqual(llamadas, [{ url: 'http://api.local/incidentes/12/consultas-ia', metodo: 'GET', cuerpo: null }]);
  assert.equal(historial[0].estado, 'Respondida');
  assert.equal(historial[0].fecha, '2026-10-19T09:00:00.000Z');
  assert.equal(historial[0].respuesta.id, 7);
  assert.deepEqual(historial[0].respuesta.fuentes, []);
  assert.deepEqual(historial[0].respuesta.calificacion, { id: 1, puntuacion: 4, comentario: 'Funciono', fecha: '2026-10-19T10:00:00.000Z' });
});

test('calificarRespuesta envia respuesta_id, puntuacion y comentario recortado a la consulta', async () => {
  const { opciones, llamadas } = crearOpciones(201, { data: { id: 1 } });
  await calificarRespuesta(4, '7', 4, '  Util  ', opciones);
  assert.equal(llamadas[0].url, 'http://api.local/consultas-ia/4/calificaciones');
  assert.deepEqual(llamadas[0].cuerpo, { respuesta_id: 7, puntuacion: 4, comentario: 'Util' });
});

test('calificarRespuesta omite el comentario vacio', async () => {
  const { opciones, llamadas } = crearOpciones(201, { data: { id: 1 } });
  await calificarRespuesta(4, 7, 5, '   ', opciones);
  assert.deepEqual(llamadas[0].cuerpo, { respuesta_id: 7, puntuacion: 5 });
});

test('calificarRespuesta propaga el 404 cuando la respuesta no pertenece a la consulta', async () => {
  const { opciones } = crearOpciones(404, { error: 'La respuesta no pertenece a la consulta.' });
  await assert.rejects(() => calificarRespuesta(4, 99, 3, '', opciones), (error) => error.estado === 404);
});

test('validarCalificacion acepta solo enteros de 1 a 5', () => {
  for (const valida of [1, 2, 3, 4, 5]) assert.equal(validarCalificacion(valida), '');
  for (const invalida of [0, 6, 2.5, null, NaN]) assert.notEqual(validarCalificacion(invalida), '');
});
