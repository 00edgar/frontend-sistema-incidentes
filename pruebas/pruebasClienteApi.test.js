import assert from 'node:assert/strict';
import { test } from 'node:test';
import { solicitar, ErrorApi } from '../js/clienteApi.js';

function respuestaFalsa(estado, cuerpo) {
  const texto = cuerpo === undefined ? '' : typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo);
  return { ok: estado >= 200 && estado < 300, status: estado, text: async () => texto };
}

function crearSolicitudHttpFalsa(respuesta) {
  const llamadas = [];
  const solicitarHttp = async (url, opciones) => {
    llamadas.push({ url, opciones });
    if (respuesta instanceof Error) throw respuesta;
    return respuesta;
  };
  return { solicitarHttp, llamadas };
}

test('envia el metodo, la ruta y el cuerpo JSON con la direccion base', async () => {
  const { solicitarHttp, llamadas } = crearSolicitudHttpFalsa(respuestaFalsa(201, { id: 4 }));
  const resultado = await solicitar('POST', '/incidentes', { titulo: 'a' }, { solicitarHttp, urlBase: 'http://api.local' });
  assert.deepEqual(resultado, { id: 4 });
  assert.equal(llamadas[0].url, 'http://api.local/incidentes');
  assert.equal(llamadas[0].opciones.method, 'POST');
  assert.equal(llamadas[0].opciones.headers['content-type'], 'application/json');
  assert.equal(llamadas[0].opciones.body, JSON.stringify({ titulo: 'a' }));
  assert.ok(llamadas[0].opciones.signal);
});

test('una peticion sin cuerpo no envia content-type ni body', async () => {
  const { solicitarHttp, llamadas } = crearSolicitudHttpFalsa(respuestaFalsa(200, []));
  await solicitar('GET', '/categorias', undefined, { solicitarHttp, urlBase: 'http://api.local' });
  assert.equal(llamadas[0].opciones.headers['content-type'], undefined);
  assert.equal(llamadas[0].opciones.body, undefined);
});

test('una respuesta 204 sin contenido devuelve null', async () => {
  const { solicitarHttp } = crearSolicitudHttpFalsa(respuestaFalsa(204));
  assert.equal(await solicitar('PATCH', '/x', {}, { solicitarHttp, urlBase: '' }), null);
});

test('un error 400 conserva el mensaje, el codigo y los detalles del backend', async () => {
  const cuerpo = { error: { codigo: 'VALIDACION_FALLIDA', mensaje: 'Datos de entrada invalidos', detalles: [{ campo: 'titulo', mensaje: 'Required' }] } };
  const { solicitarHttp } = crearSolicitudHttpFalsa(respuestaFalsa(400, cuerpo));
  await assert.rejects(solicitar('POST', '/incidentes', {}, { solicitarHttp, urlBase: '' }), (error) => {
    assert.ok(error instanceof ErrorApi);
    assert.equal(error.message, 'Datos de entrada invalidos');
    assert.equal(error.estado, 400);
    assert.equal(error.codigo, 'VALIDACION_FALLIDA');
    assert.deepEqual(error.detalles, [{ campo: 'titulo', mensaje: 'Required' }]);
    return true;
  });
});

test('un error 501 muestra el mensaje del backend', async () => {
  const cuerpo = { error: { codigo: 'NO_IMPLEMENTADO', mensaje: 'Pendiente de implementar' } };
  const { solicitarHttp } = crearSolicitudHttpFalsa(respuestaFalsa(501, cuerpo));
  await assert.rejects(solicitar('GET', '/incidentes', undefined, { solicitarHttp, urlBase: '' }), (error) => {
    assert.equal(error.estado, 501);
    assert.equal(error.message, 'Pendiente de implementar');
    assert.deepEqual(error.detalles, []);
    return true;
  });
});

test('un error sin cuerpo JSON usa un mensaje con el codigo HTTP', async () => {
  const { solicitarHttp } = crearSolicitudHttpFalsa(respuestaFalsa(502, '<html>Bad Gateway</html>'));
  await assert.rejects(solicitar('GET', '/x', undefined, { solicitarHttp, urlBase: '' }), (error) => {
    assert.equal(error.message, 'El servidor respondio 502');
    return true;
  });
});

test('una respuesta correcta con cuerpo que no es JSON devuelve null', async () => {
  const { solicitarHttp } = crearSolicitudHttpFalsa(respuestaFalsa(200, 'texto'));
  assert.equal(await solicitar('GET', '/x', undefined, { solicitarHttp, urlBase: '' }), null);
});

test('si no hay conexion lanza un error legible sin codigo HTTP', async () => {
  const { solicitarHttp } = crearSolicitudHttpFalsa(new TypeError('fetch failed'));
  await assert.rejects(solicitar('GET', '/x', undefined, { solicitarHttp, urlBase: '' }), (error) => {
    assert.equal(error.message, 'No se pudo conectar con el servidor');
    assert.equal(error.estado, 0);
    return true;
  });
});

test('si se agota el tiempo lanza un error de espera', async () => {
  const errorDeTiempo = new DOMException('timeout', 'TimeoutError');
  const { solicitarHttp } = crearSolicitudHttpFalsa(errorDeTiempo);
  await assert.rejects(solicitar('GET', '/x', undefined, { solicitarHttp, urlBase: '' }), (error) => {
    assert.equal(error.message, 'El servidor tardo demasiado en responder');
    return true;
  });
});

test('un error del backend con texto y detalles se conserva', async () => {
  const cuerpo = { error: 'Validación fallida.', detalles: ['descripcion es obligatoria.', 'usuario_id debe ser un entero positivo.'] };
  const { solicitarHttp } = crearSolicitudHttpFalsa(respuestaFalsa(400, cuerpo));
  await assert.rejects(solicitar('POST', '/incidentes', {}, { solicitarHttp, urlBase: '' }), (error) => {
    assert.equal(error.message, 'Validación fallida.');
    assert.equal(error.estado, 400);
    assert.deepEqual(error.detalles, cuerpo.detalles);
    return true;
  });
});
