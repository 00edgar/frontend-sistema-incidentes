import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  construirRutaListado,
  registrarIncidente,
  listarIncidentes,
  obtenerIncidente,
  actualizarEstadoIncidente,
} from '../js/servicios/servicioIncidentes.js';
import { listarCategorias, listarUsuarios } from '../js/servicios/servicioCatalogos.js';
import { obtenerIndicador } from '../js/servicios/servicioIndicadores.js';

const FILA_BACKEND = {
  id: 7,
  titulo: 'Falla de VPN',
  descripcion: 'Expira la conexion',
  categoria_id: 1,
  prioridad: 'ALTA',
  estado: 'EN_PROGRESO',
  usuario_id: 2,
  fecha_creacion: '2026-11-30T10:00:00.000Z',
  fecha_resolucion: null,
};

function crearOpciones(cuerpoRespuesta) {
  const llamadas = [];
  const solicitarHttp = async (url, opciones) => {
    llamadas.push({ url, metodo: opciones.method, cuerpo: opciones.body });
    return { ok: true, status: 200, text: async () => JSON.stringify(cuerpoRespuesta) };
  };
  return { opciones: { solicitarHttp, urlBase: 'http://api.local' }, llamadas };
}

test('el listado sin filtros solo pide el limite', () => {
  assert.equal(construirRutaListado(), '/incidentes?limit=100');
  assert.equal(
    construirRutaListado({ idCategoria: '', prioridad: '  ', estado: undefined, fechaDesde: null }),
    '/incidentes?limit=100',
  );
});

test('el listado traduce los filtros a los nombres y valores del backend', () => {
  const ruta = construirRutaListado({
    estado: 'En progreso',
    idCategoria: '3',
    fechaHasta: '2026-11-28',
    fechaDesde: '2026-11-26',
    prioridad: 'Critica',
  });
  assert.equal(
    ruta,
    '/incidentes?categoria_id=3&prioridad=CRITICA&estado=EN_PROGRESO&desde=2026-11-26&hasta=2026-11-28&limit=100',
  );
});

test('el listado ignora filtros desconocidos y codifica los valores', () => {
  const ruta = construirRutaListado({ otro: 'x', prioridad: 'a&b=c' });
  assert.equal(ruta, '/incidentes?prioridad=a%26b%3Dc&limit=100');
});

test('cada funcion llama al endpoint y metodo del contrato', async () => {
  const { opciones, llamadas } = crearOpciones({ data: FILA_BACKEND });
  await registrarIncidente(
    { titulo: 'a', descripcion: 'b', idCategoria: 1, prioridad: 'Alta', idUsuarioResponsable: 2 },
    opciones,
  );
  await obtenerIncidente(7, opciones);
  await actualizarEstadoIncidente(7, 'Resuelto', opciones);
  assert.deepEqual(
    llamadas.map(({ metodo, url, cuerpo }) => [metodo, url.replace('http://api.local', ''), cuerpo ?? null]),
    [
      ['POST', '/incidentes', '{"titulo":"a","descripcion":"b","categoria_id":1,"prioridad":"ALTA","usuario_id":2}'],
      ['GET', '/incidentes/7', null],
      ['PATCH', '/incidentes/7/estado', '{"estado":"RESUELTO"}'],
    ],
  );
});

test('las respuestas del backend se entregan con los nombres del frontend', async () => {
  const { opciones } = crearOpciones({ data: [FILA_BACKEND], pagination: { page: 1, limit: 100, total: 1 } });
  const [incidente] = await listarIncidentes({ prioridad: 'Alta' }, opciones);
  assert.deepEqual(incidente, {
    id: 7,
    titulo: 'Falla de VPN',
    descripcion: 'Expira la conexion',
    idCategoria: 1,
    prioridad: 'Alta',
    estado: 'En progreso',
    idUsuarioResponsable: 2,
    fechaCreacion: '2026-11-30T10:00:00.000Z',
    fechaResolucion: null,
  });
});

test('los catalogos devuelven la lista que viene en data', async () => {
  const { opciones, llamadas } = crearOpciones({ data: [{ id: 1, nombre: 'Redes' }] });
  assert.deepEqual(await listarCategorias(opciones), [{ id: 1, nombre: 'Redes' }]);
  assert.deepEqual(await listarUsuarios(opciones), [{ id: 1, nombre: 'Redes' }]);
  assert.deepEqual(
    llamadas.map(({ url }) => url.replace('http://api.local', '')),
    ['/categorias', '/usuarios'],
  );
});

test('los indicadores traducen filtros, consumen data y omiten filtros no admitidos', async () => {
  const { opciones, llamadas } = crearOpciones({
    data: [{ periodo: '2026-11', total: 4 }],
  });
  const indicador = await obtenerIndicador('total-por-periodo', {
    fechaInicio: '2026-11-01',
    fechaFin: '2026-11-30',
    categoriaId: '3',
    prioridad: 'ALTA',
    agrupacion: 'semana',
  }, opciones);

  assert.deepEqual(indicador, [{ periodo: '2026-11', total: 4 }]);
  assert.equal(
    llamadas[0].url.replace('http://api.local', ''),
    '/indicadores/total-por-periodo?desde=2026-11-01&hasta=2026-11-30&categoria_id=3&prioridad=ALTA',
  );
});
