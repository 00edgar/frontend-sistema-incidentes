import assert from 'node:assert/strict';
import { test } from 'node:test';
import { validarIncidente, normalizarIncidente, validarFiltros, LONGITUD_MAXIMA_TITULO } from '../js/utilidades/validadorIncidente.js';

const valoresValidos = { titulo: ' Monitor parpadea ', descripcion: ' Se corta ', idCategoria: '2', prioridad: 'Alta', idUsuarioResponsable: '1' };

test('un incidente completo no tiene errores', () => {
  assert.deepEqual(validarIncidente(valoresValidos), {});
});

test('un formulario vacio reporta los cinco campos', () => {
  const errores = validarIncidente({ titulo: '', descripcion: '', idCategoria: '', prioridad: '', idUsuarioResponsable: '' });
  assert.deepEqual(Object.keys(errores), ['titulo', 'descripcion', 'idCategoria', 'prioridad', 'idUsuarioResponsable']);
});

test('titulo y descripcion solo con espacios se rechazan', () => {
  const errores = validarIncidente({ ...valoresValidos, titulo: '   ', descripcion: '\n ' });
  assert.deepEqual(Object.keys(errores), ['titulo', 'descripcion']);
});

test('el titulo no puede superar el limite de la base de datos', () => {
  assert.deepEqual(validarIncidente({ ...valoresValidos, titulo: 'a'.repeat(LONGITUD_MAXIMA_TITULO) }), {});
  assert.ok(validarIncidente({ ...valoresValidos, titulo: 'a'.repeat(LONGITUD_MAXIMA_TITULO + 1) }).titulo);
});

test('prioridad fuera del catalogo y ids no positivos se rechazan', () => {
  const errores = validarIncidente({ ...valoresValidos, prioridad: 'Urgente', idCategoria: '0', idUsuarioResponsable: '-3' });
  assert.deepEqual(Object.keys(errores), ['idCategoria', 'prioridad', 'idUsuarioResponsable']);
  assert.ok(validarIncidente({ ...valoresValidos, idCategoria: '1.5' }).idCategoria);
});

test('normalizar recorta textos y convierte los ids a numero', () => {
  assert.deepEqual(normalizarIncidente(valoresValidos), {
    titulo: 'Monitor parpadea',
    descripcion: 'Se corta',
    idCategoria: 2,
    prioridad: 'Alta',
    idUsuarioResponsable: 1,
  });
});

test('un rango de fechas invertido se rechaza y los demas casos se aceptan', () => {
  assert.match(validarFiltros({ fechaDesde: '2026-12-01', fechaHasta: '2026-11-01' }), /fecha inicial/);
  assert.equal(validarFiltros({ fechaDesde: '2026-11-01', fechaHasta: '2026-11-01' }), null);
  assert.equal(validarFiltros({ fechaDesde: '2026-11-01', fechaHasta: '' }), null);
  assert.equal(validarFiltros({ fechaDesde: '', fechaHasta: '' }), null);
});
