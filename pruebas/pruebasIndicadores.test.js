import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calcularIndicadores, inicioSemanaUtc } from '../js/utilidades/calculadoraIndicadores.js';
import { filtrosDashboardHaciaListado, obtenerIndicadores } from '../js/servicios/servicioIndicadores.js';

const CATEGORIAS = new Map([
  [1, 'Redes'],
  [2, 'Software'],
]);

const INCIDENTES = [
  { id: 1, idCategoria: 1, prioridad: 'Alta', estado: 'Resuelto', fechaCreacion: '2026-11-30T10:00:00.000Z', fechaResolucion: '2026-11-30T14:00:00.000Z' },
  { id: 2, idCategoria: 1, prioridad: 'Critica', estado: 'Abierto', fechaCreacion: '2026-12-01T09:00:00.000Z', fechaResolucion: null },
  { id: 3, idCategoria: 2, prioridad: 'Baja', estado: 'Cerrado', fechaCreacion: '2026-12-01T12:00:00.000Z', fechaResolucion: '2026-12-02T12:00:00.000Z' },
  { id: 4, idCategoria: 1, prioridad: 'Alta', estado: 'En progreso', fechaCreacion: '2026-12-02T08:00:00.000Z', fechaResolucion: null },
];

test('calcularIndicadores obtiene los siete indicadores a partir de los incidentes', () => {
  const indicadores = calcularIndicadores(INCIDENTES, CATEGORIAS, 'dia');
  assert.deepEqual(indicadores.total, { totalIncidentes: 4 });
  assert.deepEqual(indicadores.porCategoria.map(({ nombre, cantidad, porcentaje }) => [nombre, cantidad, porcentaje]), [
    ['Redes', 3, 75],
    ['Software', 1, 25],
  ]);
  assert.deepEqual(indicadores.tendencia, [
    { fecha: '2026-11-30', cantidad: 1 },
    { fecha: '2026-12-01', cantidad: 2 },
    { fecha: '2026-12-02', cantidad: 1 },
  ]);
  assert.equal(indicadores.tasaResolucion.tasaResolucion, 50);
  assert.deepEqual(indicadores.tiempoPromedio.map(({ nombre, promedioHoras }) => [nombre, promedioHoras]), [
    ['Software', 24],
    ['Redes', 4],
  ]);
  assert.equal(indicadores.categoriaMasRecurrente.nombre, 'Redes');
  assert.deepEqual(indicadores.porPrioridad.map(({ prioridad, cantidad }) => [prioridad, cantidad]), [
    ['Baja', 1],
    ['Media', 0],
    ['Alta', 2],
    ['Critica', 1],
  ]);
});

test('la tendencia semanal agrupa desde el lunes', () => {
  assert.equal(inicioSemanaUtc('2026-12-02T08:00:00.000Z'), '2026-11-30');
  assert.equal(inicioSemanaUtc('2026-11-29T23:00:00.000Z'), '2026-11-23');
  const { tendencia } = calcularIndicadores(INCIDENTES, CATEGORIAS, 'semana');
  assert.deepEqual(tendencia, [{ inicioSemana: '2026-11-30', cantidad: 4 }]);
});

test('sin incidentes los indicadores quedan en cero', () => {
  const indicadores = calcularIndicadores([], CATEGORIAS);
  assert.equal(indicadores.total.totalIncidentes, 0);
  assert.equal(indicadores.tasaResolucion.tasaResolucion, 0);
  assert.equal(indicadores.categoriaMasRecurrente, null);
});

test('los filtros del dashboard se traducen a los del listado de incidentes', () => {
  assert.deepEqual(filtrosDashboardHaciaListado({ fechaInicio: '2026-11-01', fechaFin: '2026-11-30', categoriaId: '2', prioridad: 'Alta' }), {
    fechaDesde: '2026-11-01',
    fechaHasta: '2026-11-30',
    idCategoria: '2',
    prioridad: 'Alta',
  });
});

test('obtenerIndicadores recorre todas las paginas de /incidentes con los filtros del backend', async () => {
  const urls = [];
  const fila = (id) => ({ id, titulo: 't', descripcion: 'd', categoria_id: 1, prioridad: 'ALTA', estado: 'ABIERTO', usuario_id: 1, fecha_creacion: '2026-12-01T00:00:00.000Z', fecha_resolucion: null });
  const solicitarHttp = async (url) => {
    urls.push(url);
    if (url.includes('/categorias')) return { ok: true, status: 200, text: async () => JSON.stringify({ data: [{ id: 1, nombre: 'Redes' }] }) };
    const pagina = url.includes('page=2') ? 2 : 1;
    return {
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ data: pagina === 1 ? [fila(1), fila(2)] : [fila(3)], pagination: { page: pagina, limit: 100, total: 3, total_pages: 2 } }),
    };
  };
  const indicadores = await obtenerIndicadores({ prioridad: 'Alta', fechaInicio: '2026-11-01' }, { solicitarHttp, urlBase: 'http://api.local' });
  assert.equal(indicadores.total.totalIncidentes, 3);
  assert.ok(urls.includes('http://api.local/incidentes?prioridad=ALTA&desde=2026-11-01&limit=100'));
  assert.ok(urls.includes('http://api.local/incidentes?prioridad=ALTA&desde=2026-11-01&page=2&limit=100'));
  assert.equal(indicadores.porCategoria[0].nombre, 'Redes');
});
