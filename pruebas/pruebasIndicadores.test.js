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

test('sin /indicadores en el backend, obtenerIndicadores calcula con todas las paginas de /incidentes', async () => {
  const urls = [];
  const fila = (id) => ({ id, titulo: 't', descripcion: 'd', categoria_id: 1, prioridad: 'ALTA', estado: 'ABIERTO', usuario_id: 1, fecha_creacion: '2026-12-01T00:00:00.000Z', fecha_resolucion: null });
  const solicitarHttp = async (url) => {
    urls.push(url);
    if (url.includes('/categorias')) return { ok: true, status: 200, text: async () => JSON.stringify({ data: [{ id: 1, nombre: 'Redes' }] }) };
    if (url.includes('/indicadores/')) return { ok: false, status: 404, text: async () => JSON.stringify({ error: 'Ruta no encontrada.' }) };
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

test('con /indicadores en el backend, obtenerIndicadores usa sus agregados con los filtros traducidos', async () => {
  const urls = [];
  const RESPUESTAS = {
    'total-por-periodo': [{ periodo: '2026-11', total: 3 }, { periodo: '2026-12', total: 1 }],
    'por-categoria': [{ categoria_id: 1, categoria: 'Redes', total: 3 }, { categoria_id: 2, categoria: 'Software', total: 1 }],
    tendencia: [{ periodo: '2026-11-30', total: 1 }, { periodo: '2026-12-01', total: 2 }, { periodo: '2026-12-02', total: 1 }],
    'tasa-resolucion': { total: 4, resueltos: 2, tasa_porcentaje: 50 },
    'categoria-mas-recurrente': { categoria_id: 1, categoria: 'Redes', total: 3 },
    'por-prioridad': [{ prioridad: 'CRITICA', total: 1 }, { prioridad: 'ALTA', total: 2 }, { prioridad: 'BAJA', total: 1 }],
  };
  const solicitarHttp = async (url) => {
    urls.push(url);
    const ruta = new URL(url);
    if (ruta.pathname === '/categorias') {
      return { ok: true, status: 200, text: async () => JSON.stringify({ data: [{ id: 1, nombre: 'Redes' }, { id: 2, nombre: 'Software' }] }) };
    }
    const nombre = ruta.pathname.replace('/indicadores/', '');
    let data = RESPUESTAS[nombre];
    if (nombre === 'tiempo-promedio') {
      data = ruta.searchParams.get('categoria_id') === '1' ? { total_resueltos: 1, horas_promedio: 4 } : { total_resueltos: 0, horas_promedio: null };
    }
    return { ok: true, status: 200, text: async () => JSON.stringify({ data }) };
  };
  const indicadores = await obtenerIndicadores(
    { fechaInicio: '2026-11-01', prioridad: 'Alta', agrupacion: 'semana' },
    { solicitarHttp, urlBase: 'http://api.local' },
  );
  assert.ok(urls.includes('http://api.local/indicadores/por-categoria?desde=2026-11-01&prioridad=ALTA'));
  assert.ok(urls.includes('http://api.local/indicadores/tiempo-promedio?desde=2026-11-01&prioridad=ALTA&categoria_id=2'));
  assert.ok(!urls.some((url) => url.includes('/incidentes')));
  assert.equal(indicadores.total.totalIncidentes, 4);
  assert.deepEqual(indicadores.porCategoria.map(({ nombre, cantidad, porcentaje }) => [nombre, cantidad, porcentaje]), [
    ['Redes', 3, 75],
    ['Software', 1, 25],
  ]);
  assert.deepEqual(indicadores.tendencia, [{ inicioSemana: '2026-11-30', cantidad: 4 }]);
  assert.equal(indicadores.tasaResolucion.tasaResolucion, 50);
  assert.deepEqual(indicadores.tiempoPromedio.map(({ nombre, promedioHoras }) => [nombre, promedioHoras]), [['Redes', 4]]);
  assert.equal(indicadores.categoriaMasRecurrente.nombre, 'Redes');
  assert.deepEqual(indicadores.porPrioridad.map(({ prioridad, cantidad }) => [prioridad, cantidad]), [
    ['Baja', 1],
    ['Media', 0],
    ['Alta', 2],
    ['Critica', 1],
  ]);
});

test('obtenerIndicadores propaga los errores distintos de 404', async () => {
  const solicitarHttp = async (url) =>
    url.includes('/categorias')
      ? { ok: true, status: 200, text: async () => JSON.stringify({ data: [] }) }
      : { ok: false, status: 400, text: async () => JSON.stringify({ error: 'Validacion fallida.', detalles: ['desde no puede ser posterior a hasta.'] }) };
  await assert.rejects(
    () => obtenerIndicadores({}, { solicitarHttp, urlBase: 'http://api.local' }),
    (error) => error.estado === 400 && error.detalles.length === 1,
  );
});
