import assert from 'node:assert/strict';
import { test } from 'node:test';
import { esperarRespuestaConsulta, solicitarAsistencia } from '../js/servicios/servicioAsistenteInteligente.js';

const CONSULTA_BACKEND = {
  id: 9,
  incidente_id: 7,
  pregunta: 'equipo lento',
  fecha_consulta: '2026-12-02T15:00:00.000Z',
  estado: 'PENDIENTE',
};

test('solicitarAsistencia registra la pregunta en /consultas-ia y adapta la consulta', async () => {
  const llamadas = [];
  const solicitarHttp = async (url, opciones) => {
    llamadas.push({ url, metodo: opciones.method, cuerpo: JSON.parse(opciones.body) });
    return { ok: true, status: 201, text: async () => JSON.stringify({ data: CONSULTA_BACKEND }) };
  };
  const consulta = await solicitarAsistencia(7, 'equipo lento', { solicitarHttp, urlBase: 'http://api.local' });
  assert.deepEqual(llamadas, [{ url: 'http://api.local/incidentes/7/consultas-ia', metodo: 'POST', cuerpo: { pregunta: 'equipo lento' } }]);
  assert.equal(consulta.id, 9);
  assert.equal(consulta.estado, 'Pendiente');
  assert.equal(consulta.respuesta, null);
});

test('solicitarAsistencia propaga el error del backend con sus detalles', async () => {
  const solicitarHttp = async () => ({
    ok: false,
    status: 404,
    text: async () => JSON.stringify({ error: 'Incidente no encontrado.' }),
  });
  await assert.rejects(
    () => solicitarAsistencia(1, 'x', { solicitarHttp, urlBase: 'http://api.local' }),
    (error) => error.estado === 404 && error.message === 'Incidente no encontrado.',
  );
});

test('esperarRespuestaConsulta consulta el historial hasta que la consulta tiene respuesta', async () => {
  const estados = ['PENDIENTE', 'RESPONDIDA'];
  let llamadas = 0;
  const solicitarHttp = async (url) => {
    assert.equal(url, 'http://api.local/incidentes/7/consultas-ia');
    const estado = estados[Math.min(llamadas, estados.length - 1)];
    llamadas += 1;
    const respuestas = estado === 'RESPONDIDA' ? [{ id: 3, respuesta: 'Reinicie', fecha_respuesta: '2026-12-02T15:01:00.000Z', calificaciones: [] }] : [];
    return { ok: true, status: 200, text: async () => JSON.stringify({ data: [{ ...CONSULTA_BACKEND, estado, respuestas }] }) };
  };
  const consulta = await esperarRespuestaConsulta(7, 9, {
    intentos: 5,
    esperar: async () => {},
    opciones: { solicitarHttp, urlBase: 'http://api.local' },
  });
  assert.equal(llamadas, 2);
  assert.equal(consulta.estado, 'Respondida');
  assert.equal(consulta.respuesta.respuesta, 'Reinicie');
});

test('esperarRespuestaConsulta devuelve la consulta pendiente al agotar los intentos', async () => {
  const solicitarHttp = async () => ({
    ok: true,
    status: 200,
    text: async () => JSON.stringify({ data: [{ ...CONSULTA_BACKEND, respuestas: [] }] }),
  });
  const consulta = await esperarRespuestaConsulta(7, 9, {
    intentos: 3,
    esperar: async () => {},
    opciones: { solicitarHttp, urlBase: 'http://api.local' },
  });
  assert.equal(consulta.estado, 'Pendiente');
});
