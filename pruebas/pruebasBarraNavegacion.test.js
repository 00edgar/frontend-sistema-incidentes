import assert from 'node:assert/strict';
import { test } from 'node:test';
import { construirHtmlNavegacion } from '../js/componentes/barraNavegacion.js';

test('desde la raiz los enlaces apuntan a paginas/ y marca Inicio como actual', () => {
  const html = construirHtmlNavegacion('/');
  assert.match(html, /href="index.html" aria-current="page"/);
  assert.match(html, /href="paginas\/gestionIncidentes.html"/);
  assert.equal((html.match(/aria-current/g) ?? []).length, 1);
});

test('desde una pagina interna los enlaces suben un nivel y marca la pagina actual', () => {
  const html = construirHtmlNavegacion('/paginas/gestionIncidentes.html');
  assert.match(html, /href="\.\.\/index.html"/);
  assert.match(html, /href="\.\.\/paginas\/gestionIncidentes.html" aria-current="page"/);
  assert.equal((html.match(/aria-current/g) ?? []).length, 1);
});

test('incluye los cinco destinos del sistema', () => {
  const html = construirHtmlNavegacion('/index.html');
  for (const texto of ['Inicio', 'Incidentes', 'Asistente IA', 'Historial', 'Dashboard']) {
    assert.match(html, new RegExp(`>${texto}<`));
  }
});
