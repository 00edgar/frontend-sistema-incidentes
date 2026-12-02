import assert from 'node:assert/strict';
import { test } from 'node:test';
import { solicitarAsistencia } from '../js/servicios/servicioAsistenteInteligente.js';

test('solicitarAsistencia envia la pregunta al endpoint del incidente', async () => {
  const llamadas = [];
  const solicitarHttp = async (url, opciones) => {
    llamadas.push({ url, metodo: opciones.method, cuerpo: JSON.parse(opciones.body) });
    return { ok: true, status: 201, text: async () => JSON.stringify({ estado: 'Respondida' }) };
  };
  const resultado = await solicitarAsistencia(7, 'equipo lento', { solicitarHttp, urlBase: 'http://api.local' });
  assert.equal(resultado.estado, 'Respondida');
  assert.deepEqual(llamadas, [{ url: 'http://api.local/incidentes/7/asistencias', metodo: 'POST', cuerpo: { pregunta: 'equipo lento' } }]);
});

test('solicitarAsistencia propaga el error del backend con su mensaje', async () => {
  const solicitarHttp = async () => ({
    ok: false,
    status: 502,
    text: async () => JSON.stringify({ error: { codigo: 'SERVICIO_EXTERNO', mensaje: 'El flujo no respondio' } }),
  });
  await assert.rejects(
    () => solicitarAsistencia(1, 'x', { solicitarHttp, urlBase: 'http://api.local' }),
    (error) => error.estado === 502 && error.codigo === 'SERVICIO_EXTERNO' && error.message === 'El flujo no respondio',
  );
});
