import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const leer = (ruta) => fs.readFileSync(path.join(raiz, ruta), 'utf8');

test('todo id que busca la logica de gestion de incidentes existe en el HTML', () => {
  const html = leer('paginas/gestionIncidentes.html');
  const logica = leer('js/paginas/paginaGestionIncidentes.js');
  const idsBuscados = [...logica.matchAll(/getElementById\('([^']+)'\)/g)].map((coincidencia) => coincidencia[1]);
  assert.ok(idsBuscados.length >= 6);
  for (const id of idsBuscados) {
    assert.match(html, new RegExp(`id="${id}"`), `falta el id ${id}`);
  }
});

test('los campos del formulario coinciden con los que valida y envia el cliente', () => {
  const html = leer('paginas/gestionIncidentes.html');
  for (const nombre of ['titulo', 'descripcion', 'idCategoria', 'prioridad', 'idUsuarioResponsable']) {
    assert.match(html, new RegExp(`name="${nombre}"`), `falta el campo ${nombre}`);
    assert.match(html, new RegExp(`data-error-de="${nombre}"`), `falta el mensaje de error de ${nombre}`);
  }
  for (const nombre of ['idCategoria', 'prioridad', 'estado', 'fechaDesde', 'fechaHasta']) {
    assert.match(html, new RegExp(`name="${nombre}"`), `falta el filtro ${nombre}`);
  }
});

test('cada campo del formulario tiene una etiqueta asociada', () => {
  const html = leer('paginas/gestionIncidentes.html');
  const idsDeCampos = [...html.matchAll(/<(?:input|select|textarea)[^>]*\sid="([^"]+)"/g)].map((coincidencia) => coincidencia[1]);
  assert.ok(idsDeCampos.length >= 10);
  for (const id of idsDeCampos) {
    assert.match(html, new RegExp(`<label for="${id}"`), `el campo ${id} no tiene etiqueta`);
  }
});

test('las paginas cargan la hoja de estilos y su modulo con rutas relativas correctas', () => {
  assert.match(leer('index.html'), /href="css\/estilosGlobales.css"[\s\S]*src="js\/paginas\/paginaInicio.js"/);
  assert.match(leer('paginas/gestionIncidentes.html'), /href="\.\.\/css\/estilosGlobales.css"[\s\S]*src="\.\.\/js\/paginas\/paginaGestionIncidentes.js"/);
});

test('el codigo de la maqueta no contiene comentarios ni pendientes', () => {
  const archivos = [
    'js/clienteApi.js',
    'js/configuracionApi.js',
    'js/componentes/barraNavegacion.js',
    'js/componentes/tablaIncidentes.js',
    'js/paginas/paginaInicio.js',
    'js/paginas/paginaGestionIncidentes.js',
    'js/servicios/servicioCatalogos.js',
    'js/servicios/servicioIncidentes.js',
    'js/utilidades/formateadorFechas.js',
    'js/utilidades/validadorIncidente.js',
    'js/utilidades/extractorListas.js',
    'js/constantes/opcionesIncidente.js',
    'css/estilosGlobales.css',
    'index.html',
    'paginas/gestionIncidentes.html',
  ];
  for (const archivo of archivos) {
    const contenido = leer(archivo);
    assert.doesNotMatch(contenido, /^\s*\/\//m, `${archivo}: comentario de linea`);
    assert.doesNotMatch(contenido, /\/\*|<!--/, `${archivo}: comentario de bloque`);
    assert.doesNotMatch(contenido, /TODO|Pendiente de implementar/, `${archivo}: pendiente`);
  }
});
