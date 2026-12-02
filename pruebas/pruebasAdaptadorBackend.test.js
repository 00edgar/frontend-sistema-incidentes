import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  estadoDesdeBackend,
  estadoHaciaBackend,
  prioridadDesdeBackend,
  prioridadHaciaBackend,
  filtrosHaciaBackend,
} from '../js/adaptadorBackend.js';
import { ESTADOS_INCIDENTE, PRIORIDADES_INCIDENTE } from '../js/utilidades/validadorIncidente.js';

test('cada estado y prioridad del frontend tiene su valor en el backend y vuelve igual', () => {
  for (const estado of ESTADOS_INCIDENTE) {
    assert.match(estadoHaciaBackend(estado), /^[A-Z_]+$/);
    assert.equal(estadoDesdeBackend(estadoHaciaBackend(estado)), estado);
  }
  for (const prioridad of PRIORIDADES_INCIDENTE) {
    assert.match(prioridadHaciaBackend(prioridad), /^[A-Z]+$/);
    assert.equal(prioridadDesdeBackend(prioridadHaciaBackend(prioridad)), prioridad);
  }
});

test('un valor desconocido pasa sin cambios para que el backend lo valide', () => {
  assert.equal(estadoHaciaBackend('Otro'), 'Otro');
  assert.equal(prioridadDesdeBackend('URGENTE'), 'URGENTE');
});

test('los filtros vacios se omiten', () => {
  assert.deepEqual(filtrosHaciaBackend({ idCategoria: '', fechaDesde: '2026-11-01' }), { desde: '2026-11-01' });
});
