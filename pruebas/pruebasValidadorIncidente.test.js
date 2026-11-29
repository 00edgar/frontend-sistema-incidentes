import assert from 'node:assert/strict';
import { test } from 'node:test';
import { convertirDatosParaApi, validarDatosIncidente } from '../js/utilidades/validadorIncidente.js';

const valoresValidos = {
  titulo: '  Equipo no enciende ',
  descripcion: ' Al presionar el boton no hay luces ',
  idCategoria: '2',
  prioridad: 'Alta',
  idUsuarioResponsable: '5',
};

test('acepta datos completos, recorta espacios y los convierte al formato de la API', () => {
  const { valido, errores, datos } = validarDatosIncidente(valoresValidos);
  assert.equal(valido, true);
  assert.deepEqual(errores, {});
  assert.equal(datos.titulo, 'Equipo no enciende');
  assert.deepEqual(convertirDatosParaApi(datos), {
    titulo: 'Equipo no enciende',
    descripcion: 'Al presionar el boton no hay luces',
    idCategoria: 2,
    prioridad: 'Alta',
    idUsuarioResponsable: 5,
  });
});

test('reporta un error por cada campo faltante', () => {
  const { valido, errores } = validarDatosIncidente({});
  assert.equal(valido, false);
  assert.deepEqual(Object.keys(errores).sort(), ['descripcion', 'idCategoria', 'idUsuarioResponsable', 'prioridad', 'titulo']);
});

test('rechaza textos con solo espacios, prioridades desconocidas e ids no positivos', () => {
  const resultado = validarDatosIncidente({ titulo: '   ', descripcion: '\n', idCategoria: '0', prioridad: 'Urgente', idUsuarioResponsable: 'abc' });
  assert.deepEqual(Object.keys(resultado.errores).sort(), ['descripcion', 'idCategoria', 'idUsuarioResponsable', 'prioridad', 'titulo']);
});

test('limita la longitud del titulo', () => {
  assert.equal(validarDatosIncidente({ ...valoresValidos, titulo: 'a'.repeat(150) }).valido, true);
  assert.match(validarDatosIncidente({ ...valoresValidos, titulo: 'a'.repeat(151) }).errores.titulo, /150/);
});

test('acepta las cuatro prioridades del sistema', () => {
  for (const prioridad of ['Baja', 'Media', 'Alta', 'Critica']) {
    assert.equal(validarDatosIncidente({ ...valoresValidos, prioridad }).valido, true, prioridad);
  }
});
