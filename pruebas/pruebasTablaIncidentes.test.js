import assert from 'node:assert/strict';
import { test } from 'node:test';
import { construirHtmlTablaIncidentes, dibujarTablaIncidentes, escaparHtml } from '../js/componentes/tablaIncidentes.js';

const incidente = {
  id: 7,
  titulo: 'Impresora atascada',
  descripcion: 'Papel arrugado',
  idCategoria: 2,
  prioridad: 'Critica',
  estado: 'En progreso',
  fechaCreacion: '2026-11-27T20:05:00.000Z',
  idUsuarioResponsable: 5,
};

test('escaparHtml neutraliza los caracteres peligrosos', () => {
  assert.equal(escaparHtml('<script>alert("x")</script> & \'y\''), '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; &#39;y&#39;');
  assert.equal(escaparHtml(null), '');
});

test('sin incidentes muestra un mensaje en lugar de la tabla', () => {
  for (const vacio of [[], null, undefined]) {
    const html = construirHtmlTablaIncidentes(vacio);
    assert.match(html, /No hay incidentes que coincidan/);
    assert.doesNotMatch(html, /<table/);
  }
});

test('dibuja una fila por incidente con etiquetas de prioridad y estado', () => {
  const html = construirHtmlTablaIncidentes([incidente, { ...incidente, id: 8, prioridad: 'Baja', estado: 'Abierto' }], {
    nombresCategorias: { 2: 'Hardware' },
    nombresUsuarios: { 5: 'Ana Perez' },
    zonaHoraria: 'UTC',
  });
  assert.equal((html.match(/<tr>/g) ?? []).length, 3);
  assert.match(html, /prioridadCritica/);
  assert.match(html, /estadoEnProgreso/);
  assert.match(html, /prioridadBaja/);
  assert.match(html, /estadoAbierto/);
  assert.match(html, />Hardware</);
  assert.match(html, />Ana Perez</);
  assert.match(html, /27\/11\/2026 20:05/);
  assert.match(html, /2 incidentes/);
});

test('usa los nombres anidados de la API y, si faltan, el identificador', () => {
  const anidado = construirHtmlTablaIncidentes([{ ...incidente, categoria: { nombre: 'Redes' }, usuarioResponsable: { nombre: 'Luis' } }]);
  assert.match(anidado, />Redes</);
  assert.match(anidado, />Luis</);
  assert.match(anidado, /1 incidente</);
  const sinCatalogos = construirHtmlTablaIncidentes([incidente]);
  assert.match(sinCatalogos, />Categoria 2</);
  assert.match(sinCatalogos, />Usuario 5</);
});

test('escapa el contenido que viene del servidor para evitar inyeccion de HTML', () => {
  const html = construirHtmlTablaIncidentes([{ ...incidente, titulo: '<img src=x onerror=alert(1)>', descripcion: '"><script>x</script>' }]);
  assert.doesNotMatch(html, /<img/);
  assert.doesNotMatch(html, /<script>/);
  assert.match(html, /&lt;img src=x onerror=alert\(1\)&gt;/);
});

test('dibujarTablaIncidentes escribe el resultado en el contenedor', () => {
  const contenedor = { innerHTML: '' };
  dibujarTablaIncidentes(contenedor, [incidente], { nombresCategorias: { 2: 'Hardware' } });
  assert.match(contenedor.innerHTML, /Impresora atascada/);
});
