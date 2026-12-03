import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  cambiarEstadoArticulo,
  construirRutaArticulos,
  listarArticulos,
  reemplazarArticulo,
  registrarArticulo,
} from '../js/servicios/servicioArticulos.js';
import { normalizarArticulo, validarArticulo } from '../js/utilidades/validadorArticulo.js';

const FILA = {
  id: 2,
  titulo: 'VPN',
  problema: 'p',
  sintomas: 's',
  causa: 'c',
  solucion: 'x',
  fecha_creacion: '2026-10-01T09:00:00.000Z',
  estado: 'ACTIVO',
  verificado: 1,
};

function crearOpciones(cuerpo) {
  const llamadas = [];
  const solicitarHttp = async (url, opciones) => {
    llamadas.push({ url, metodo: opciones.method, cuerpo: opciones.body ? JSON.parse(opciones.body) : null });
    return { ok: true, status: 200, text: async () => JSON.stringify(cuerpo) };
  };
  return { opciones: { solicitarHttp, urlBase: 'http://api.local' }, llamadas };
}

test('construirRutaArticulos traduce estado y verificado', () => {
  assert.equal(construirRutaArticulos(), '/articulos');
  assert.equal(construirRutaArticulos({ estado: 'Activo', verificado: 'true' }), '/articulos?estado=ACTIVO&verificado=true');
  assert.equal(construirRutaArticulos({ estado: '', verificado: 'otro' }), '/articulos');
});

test('listarArticulos adapta estado y verificado del backend', async () => {
  const { opciones } = crearOpciones({ data: [FILA] });
  const [articulo] = await listarArticulos({}, opciones);
  assert.equal(articulo.estado, 'Activo');
  assert.equal(articulo.verificado, true);
  assert.equal(articulo.fechaCreacion, FILA.fecha_creacion);
});

test('registrar, reemplazar y cambiar estado usan el metodo y cuerpo del contrato', async () => {
  const { opciones, llamadas } = crearOpciones({ data: FILA });
  const datos = { titulo: 'VPN', problema: 'p', sintomas: 's', causa: 'c', solucion: 'x', estado: 'Inactivo', verificado: false };
  await registrarArticulo(datos, opciones);
  await reemplazarArticulo(2, datos, opciones);
  await cambiarEstadoArticulo(2, { verificado: true }, opciones);
  await cambiarEstadoArticulo(2, { estado: 'Inactivo' }, opciones);
  assert.deepEqual(
    llamadas.map(({ metodo, url }) => `${metodo} ${url}`),
    [
      'POST http://api.local/articulos',
      'PUT http://api.local/articulos/2',
      'PATCH http://api.local/articulos/2/estado',
      'PATCH http://api.local/articulos/2/estado',
    ],
  );
  assert.deepEqual(llamadas[0].cuerpo, { ...datos, estado: 'INACTIVO' });
  assert.deepEqual(llamadas[2].cuerpo, { verificado: true });
  assert.deepEqual(llamadas[3].cuerpo, { estado: 'INACTIVO' });
});

test('validarArticulo exige titulo, textos y estado', () => {
  const errores = validarArticulo({ titulo: ' ', problema: '', sintomas: 's', causa: 'c', solucion: '', estado: 'Otro' });
  assert.deepEqual(Object.keys(errores).sort(), ['estado', 'problema', 'solucion', 'titulo']);
  assert.deepEqual(validarArticulo({ titulo: 'a'.repeat(200), problema: 'p', sintomas: 's', causa: 'c', solucion: 'x', estado: 'Activo' }), {});
  assert.ok(validarArticulo({ titulo: 'a'.repeat(201), problema: 'p', sintomas: 's', causa: 'c', solucion: 'x', estado: 'Activo' }).titulo);
  assert.deepEqual(normalizarArticulo({ titulo: ' t ', problema: ' p', sintomas: 's ', causa: 'c', solucion: 'x', estado: 'Activo', verificado: 1 }), {
    titulo: 't',
    problema: 'p',
    sintomas: 's',
    causa: 'c',
    solucion: 'x',
    estado: 'Activo',
    verificado: true,
  });
});
