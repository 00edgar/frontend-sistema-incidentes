import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { URL_BASE_API } from '../js/configuracionApi.js';
import { listarCategorias, listarUsuarios } from '../js/servicios/servicioCatalogos.js';
import {
  actualizarEstadoIncidente,
  listarIncidentes,
  obtenerIncidente,
  registrarIncidente,
} from '../js/servicios/servicioIncidentes.js';
import { extraerLista } from '../js/utilidades/extractorListas.js';
import { respuestaJson, simularFetch } from './ayudantesDePruebas.js';

let simulacion;
afterEach(() => simulacion?.restaurar());

test('extraerLista acepta un arreglo o un objeto con la lista en una clave conocida', () => {
  assert.deepEqual(extraerLista([1, 2]), [1, 2]);
  assert.deepEqual(extraerLista({ datos: [1] }), [1]);
  assert.deepEqual(extraerLista({ items: [2] }), [2]);
  assert.deepEqual(extraerLista({ incidentes: [3], total: 1 }, ['incidentes']), [3]);
  for (const invalida of [null, undefined, 'texto', 5, {}, { datos: 'no es lista' }]) {
    assert.throws(() => extraerLista(invalida), /formato de lista/);
  }
});

test('listarCategorias y listarUsuarios consumen los catalogos del backend', async () => {
  simulacion = simularFetch((url) => respuestaJson(200, url.endsWith('/categorias') ? [{ id: 1, nombre: 'Hardware' }] : { datos: [{ id: 2, nombre: 'Ana' }] }));
  assert.deepEqual(await listarCategorias(), [{ id: 1, nombre: 'Hardware' }]);
  assert.deepEqual(await listarUsuarios(), [{ id: 2, nombre: 'Ana' }]);
  assert.deepEqual(simulacion.llamadas.map((llamada) => llamada.url), [`${URL_BASE_API}/categorias`, `${URL_BASE_API}/usuarios`]);
});

test('registrarIncidente hace POST /incidentes con el cuerpo recibido', async () => {
  const incidente = { titulo: 'Sin internet', descripcion: 'x', idCategoria: 3, prioridad: 'Alta', idUsuarioResponsable: 2 };
  simulacion = simularFetch(() => respuestaJson(201, { id: 15, ...incidente, estado: 'Abierto' }));
  const creado = await registrarIncidente(incidente);
  assert.equal(creado.id, 15);
  assert.equal(simulacion.llamadas[0].opciones.method, 'POST');
  assert.equal(simulacion.llamadas[0].url, `${URL_BASE_API}/incidentes`);
  assert.deepEqual(simulacion.llamadas[0].cuerpo, incidente);
});

test('listarIncidentes envia solo los filtros permitidos y con valor', async () => {
  simulacion = simularFetch(() => respuestaJson(200, []));
  await listarIncidentes({ idCategoria: '3', prioridad: 'Alta', estado: '', fechaDesde: '2026-11-01', fechaHasta: '2026-11-30', intruso: 'x', pagina: 2 });
  assert.equal(
    simulacion.llamadas[0].url,
    `${URL_BASE_API}/incidentes?idCategoria=3&prioridad=Alta&fechaDesde=2026-11-01&fechaHasta=2026-11-30&pagina=2`,
  );
  await listarIncidentes();
  assert.equal(simulacion.llamadas[1].url, `${URL_BASE_API}/incidentes`);
});

test('listarIncidentes acepta una lista simple o un objeto con la lista', async () => {
  simulacion = simularFetch(() => respuestaJson(200, { incidentes: [{ id: 1 }], total: 1 }));
  assert.deepEqual(await listarIncidentes(), [{ id: 1 }]);
  simulacion.restaurar();
  simulacion = simularFetch(() => respuestaJson(200, [{ id: 2 }]));
  assert.deepEqual(await listarIncidentes(), [{ id: 2 }]);
});

test('obtenerIncidente y actualizarEstadoIncidente usan las rutas del contrato', async () => {
  simulacion = simularFetch(() => respuestaJson(200, { id: 4, estado: 'Resuelto' }));
  await obtenerIncidente(4);
  await actualizarEstadoIncidente(4, 'Resuelto');
  assert.equal(simulacion.llamadas[0].url, `${URL_BASE_API}/incidentes/4`);
  assert.equal(simulacion.llamadas[1].url, `${URL_BASE_API}/incidentes/4/estado`);
  assert.equal(simulacion.llamadas[1].opciones.method, 'PATCH');
  assert.deepEqual(simulacion.llamadas[1].cuerpo, { estado: 'Resuelto' });
});

test('ningun servicio llama a n8n, Qdrant ni al proveedor de IA', async () => {
  simulacion = simularFetch(() => respuestaJson(200, []));
  await listarIncidentes();
  await listarCategorias();
  await listarUsuarios();
  for (const { url } of simulacion.llamadas) {
    assert.ok(url.startsWith(URL_BASE_API), url);
    assert.doesNotMatch(url, /5678|6333|11434|webhook|qdrant|n8n/i);
  }
});
