import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { ErrorApi, construirCadenaConsulta, solicitar } from '../js/clienteApi.js';
import { URL_BASE_API } from '../js/configuracionApi.js';
import { respuestaJson, respuestaTexto, simularFetch } from './ayudantesDePruebas.js';

let simulacion;
afterEach(() => simulacion?.restaurar());

test('la direccion base apunta al backend y no a n8n, Qdrant ni al proveedor de IA', () => {
  assert.equal(URL_BASE_API, 'http://localhost:3000/api');
});

test('construirCadenaConsulta omite valores vacios y codifica los demas', () => {
  assert.equal(construirCadenaConsulta({}), '');
  assert.equal(construirCadenaConsulta({ prioridad: '', estado: undefined, idCategoria: null }), '');
  assert.equal(
    construirCadenaConsulta({ prioridad: 'Alta', estado: 'En progreso', idCategoria: 3, vacio: '   ' }),
    '?prioridad=Alta&estado=En+progreso&idCategoria=3',
  );
});

test('solicitar hace GET sin cuerpo y devuelve el JSON', async () => {
  simulacion = simularFetch(() => respuestaJson(200, [{ id: 1 }]));
  const datos = await solicitar('GET', '/incidentes?estado=Abierto');
  assert.deepEqual(datos, [{ id: 1 }]);
  assert.equal(simulacion.llamadas[0].url, `${URL_BASE_API}/incidentes?estado=Abierto`);
  assert.equal(simulacion.llamadas[0].opciones.method, 'GET');
  assert.equal(simulacion.llamadas[0].opciones.body, undefined);
});

test('solicitar envia el cuerpo como JSON con la cabecera correspondiente', async () => {
  simulacion = simularFetch(() => respuestaJson(201, { id: 9 }));
  const datos = await solicitar('POST', '/incidentes', { titulo: 'Equipo lento' });
  assert.deepEqual(datos, { id: 9 });
  assert.equal(simulacion.llamadas[0].opciones.headers['content-type'], 'application/json');
  assert.deepEqual(simulacion.llamadas[0].cuerpo, { titulo: 'Equipo lento' });
});

test('una respuesta vacia o que no es JSON devuelve null cuando es exitosa', async () => {
  simulacion = simularFetch(() => respuestaJson(204));
  assert.equal(await solicitar('PATCH', '/x', {}), null);
  simulacion.restaurar();
  simulacion = simularFetch(() => respuestaTexto(200, '<html>no es json</html>'));
  assert.equal(await solicitar('GET', '/x'), null);
});

test('convierte el error del backend en ErrorApi con mensaje, codigo y detalles', async () => {
  simulacion = simularFetch(() => respuestaJson(400, {
    error: { codigo: 'VALIDACION_FALLIDA', mensaje: 'Datos de entrada invalidos', detalles: [{ campo: 'titulo', mensaje: 'Requerido' }] },
  }));
  await assert.rejects(
    solicitar('POST', '/incidentes', {}),
    (error) => error instanceof ErrorApi
      && error.message === 'Datos de entrada invalidos'
      && error.codigoHttp === 400
      && error.codigoError === 'VALIDACION_FALLIDA'
      && error.detalles[0].campo === 'titulo',
  );
});

test('un error sin el formato esperado usa un mensaje con el codigo HTTP', async () => {
  simulacion = simularFetch(() => respuestaTexto(500, 'Internal Server Error'));
  await assert.rejects(solicitar('GET', '/x'), (error) => error instanceof ErrorApi && /500/.test(error.message) && error.detalles === null);
});

test('un 501 del esqueleto del backend se informa como error legible', async () => {
  simulacion = simularFetch(() => respuestaJson(501, { error: { codigo: 'NO_IMPLEMENTADO', mensaje: 'Pendiente de implementar' } }));
  await assert.rejects(solicitar('GET', '/incidentes'), (error) => error.codigoHttp === 501 && error.message === 'Pendiente de implementar');
});

test('si el backend esta apagado informa que no se pudo conectar', async () => {
  simulacion = simularFetch(() => {
    throw new TypeError('fetch failed');
  });
  await assert.rejects(
    solicitar('GET', '/incidentes'),
    (error) => error instanceof ErrorApi && /No se pudo conectar/.test(error.message) && error.codigoHttp === null,
  );
});
