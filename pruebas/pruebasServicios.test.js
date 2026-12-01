import assert from 'node:assert/strict';
import { test } from 'node:test';
import { construirRutaListado, registrarIncidente, listarIncidentes, obtenerIncidente, actualizarEstadoIncidente } from '../js/servicios/servicioIncidentes.js';
import { listarCategorias, listarUsuarios } from '../js/servicios/servicioCatalogos.js';

function crearOpciones(cuerpoRespuesta = []) {
  const llamadas = [];
  const solicitarHttp = async (url, opciones) => {
    llamadas.push({ url, metodo: opciones.method, cuerpo: opciones.body });
    return { ok: true, status: 200, text: async () => JSON.stringify(cuerpoRespuesta) };
  };
  return { opciones: { solicitarHttp, urlBase: 'http://api.local' }, llamadas };
}

test('el listado sin filtros consulta /incidentes sin parametros', () => {
  assert.equal(construirRutaListado(), '/incidentes');
  assert.equal(construirRutaListado({ idCategoria: '', prioridad: '  ', estado: undefined, fechaDesde: null }), '/incidentes');
});

test('el listado incluye solo los filtros con valor y en orden estable', () => {
  const ruta = construirRutaListado({ estado: 'Resuelto', idCategoria: '3', fechaHasta: '2026-11-28', fechaDesde: '2026-11-26', prioridad: 'Alta' });
  assert.equal(ruta, '/incidentes?idCategoria=3&prioridad=Alta&estado=Resuelto&fechaDesde=2026-11-26&fechaHasta=2026-11-28');
});

test('el listado ignora filtros desconocidos y codifica los valores', () => {
  const ruta = construirRutaListado({ estado: 'En progreso', otro: 'x', prioridad: 'a&b=c' });
  assert.equal(ruta, '/incidentes?prioridad=a%26b%3Dc&estado=En+progreso');
});

test('cada funcion llama al endpoint y metodo del contrato', async () => {
  const { opciones, llamadas } = crearOpciones({ id: 1 });
  await registrarIncidente({ titulo: 'a' }, opciones);
  await listarIncidentes({ prioridad: 'Alta' }, opciones);
  await obtenerIncidente(7, opciones);
  await actualizarEstadoIncidente(7, 'Resuelto', opciones);
  await listarCategorias(opciones);
  await listarUsuarios(opciones);
  assert.deepEqual(
    llamadas.map(({ metodo, url, cuerpo }) => [metodo, url.replace('http://api.local', ''), cuerpo ?? null]),
    [
      ['POST', '/incidentes', '{"titulo":"a"}'],
      ['GET', '/incidentes?prioridad=Alta', null],
      ['GET', '/incidentes/7', null],
      ['PATCH', '/incidentes/7/estado', '{"estado":"Resuelto"}'],
      ['GET', '/categorias', null],
      ['GET', '/usuarios', null],
    ],
  );
});
