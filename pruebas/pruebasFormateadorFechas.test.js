import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatearFecha } from '../js/utilidades/formateadorFechas.js';

test('formatea la fecha como dd/mm/aaaa hh:mm en la zona indicada', () => {
  assert.equal(formatearFecha('2026-11-27T20:05:00.000Z', 'UTC'), '27/11/2026 20:05');
  assert.equal(formatearFecha('2026-11-27T20:05:00.000Z', 'America/Mexico_City'), '27/11/2026 14:05');
});

test('usa la hora en formato de 24 horas, incluida la medianoche', () => {
  assert.equal(formatearFecha('2026-01-02T00:00:00.000Z', 'UTC'), '02/01/2026 00:00');
});

test('devuelve un guion cuando no hay fecha o no es valida', () => {
  for (const valor of [null, undefined, '', 'no es fecha']) {
    assert.equal(formatearFecha(valor), '-');
  }
});
