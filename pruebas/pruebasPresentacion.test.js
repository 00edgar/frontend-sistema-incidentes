import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatearFecha } from '../js/utilidades/formateadorFechas.js';
import { describirCantidad } from '../js/componentes/tablaIncidentes.js';
import { describirErrorDeApi } from '../js/componentes/formularioIncidente.js';
import { ErrorApi } from '../js/clienteApi.js';

test('formatearFecha muestra dia, mes, anio y hora en la zona indicada', () => {
  assert.equal(formatearFecha('2026-11-27T18:10:00.000Z', 'UTC'), '27/11/26, 18:10');
  assert.equal(formatearFecha('2026-11-27T18:10:00.000Z', 'America/Mexico_City'), '27/11/26, 12:10');
});

test('formatearFecha muestra solo dia, mes y anio cuando la fecha no trae hora', () => {
  assert.match(formatearFecha('2026-11-05'), /^05 nov\.? 2026$/);
  assert.equal(formatearFecha('2026-13-45'), '-');
});

test('formatearFecha devuelve un guion con valores vacios o invalidos', () => {
  assert.equal(formatearFecha(undefined), '-');
  assert.equal(formatearFecha(null), '-');
  assert.equal(formatearFecha(''), '-');
  assert.equal(formatearFecha('no es fecha'), '-');
});

test('describirCantidad usa singular y plural', () => {
  assert.equal(describirCantidad(1), '1 incidente');
  assert.equal(describirCantidad(0), '0 incidentes');
  assert.equal(describirCantidad(12), '12 incidentes');
});

test('describirErrorDeApi agrega una linea por cada detalle de validacion', () => {
  const error = new ErrorApi('Datos de entrada invalidos', { estado: 400, detalles: [{ campo: 'titulo', mensaje: 'Required' }, { campo: 'prioridad', mensaje: 'Invalid' }] });
  assert.equal(
    describirErrorDeApi(error, 'No se pudo registrar el incidente'),
    'No se pudo registrar el incidente: Datos de entrada invalidos\ntitulo: Required\nprioridad: Invalid',
  );
  assert.equal(describirErrorDeApi(new ErrorApi('Sin conexion'), 'Fallo'), 'Fallo: Sin conexion');
});

test('describirErrorDeApi muestra los detalles que llegan como texto', () => {
  const error = new ErrorApi('Validación fallida.', { estado: 400, detalles: ['descripcion es obligatoria.'] });
  assert.equal(
    describirErrorDeApi(error, 'No se pudo registrar el incidente'),
    'No se pudo registrar el incidente: Validación fallida.\ndescripcion es obligatoria.',
  );
});
