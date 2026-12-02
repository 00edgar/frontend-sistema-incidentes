import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createServer } from 'node:http';
import { join, resolve } from 'node:path';
import { crearServidor, resolverArchivo } from '../servidorDesarrollo.js';

function escuchar(servidor) {
  return new Promise((resolver) => servidor.listen(0, '127.0.0.1', () => resolver(servidor.address().port)));
}

test('resolverArchivo no sale de la carpeta del frontend', () => {
  const raiz = resolve('/srv/app');
  assert.equal(resolverArchivo('/../../etc/passwd', raiz), join(raiz, 'etc', 'passwd'));
  assert.equal(resolverArchivo('/%2e%2e/%2e%2e/secreto', raiz), join(raiz, 'secreto'));
  assert.equal(resolverArchivo('/.env', raiz), null);
  assert.equal(resolverArchivo('/.git/config', raiz), null);
  assert.equal(resolverArchivo('/%E0%A4%A', raiz), null);
  assert.equal(resolverArchivo('/paginas/a.html?x=1', raiz), join(raiz, 'paginas', 'a.html'));
});

test('reenvia /api al backend con la clave del servidor y no la del navegador', async () => {
  let recibida;
  const backend = createServer((peticion, respuesta) => {
    recibida = { url: peticion.url, metodo: peticion.method, clave: peticion.headers['x-api-key'] };
    respuesta.writeHead(201, { 'content-type': 'application/json' }).end('{"data":{"id":1}}');
  });
  const puertoBackend = await escuchar(backend);
  const frontend = crearServidor({ urlBackend: `http://127.0.0.1:${puertoBackend}`, claveApi: 'clave-servidor' });
  const puertoFrontend = await escuchar(frontend);
  try {
    const respuesta = await fetch(`http://127.0.0.1:${puertoFrontend}/api/v1/incidentes?limit=5`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': 'clave-falsa' },
      body: '{}',
    });
    assert.equal(respuesta.status, 201);
    assert.deepEqual(await respuesta.json(), { data: { id: 1 } });
    assert.deepEqual(recibida, { url: '/api/v1/incidentes?limit=5', metodo: 'POST', clave: 'clave-servidor' });
  } finally {
    frontend.close();
    backend.close();
  }
});

test('responde 502 si el backend no esta disponible', async () => {
  const frontend = crearServidor({ urlBackend: 'http://127.0.0.1:1', claveApi: '' });
  const puerto = await escuchar(frontend);
  try {
    const respuesta = await fetch(`http://127.0.0.1:${puerto}/api/v1/health`);
    assert.equal(respuesta.status, 502);
  } finally {
    frontend.close();
  }
});

test('sirve index.html y rechaza escrituras fuera de /api', async () => {
  const frontend = crearServidor({ urlBackend: 'http://127.0.0.1:1', claveApi: '' });
  const puerto = await escuchar(frontend);
  try {
    const inicio = await fetch(`http://127.0.0.1:${puerto}/`);
    assert.equal(inicio.status, 200);
    assert.match(inicio.headers.get('content-type'), /text\/html/);
    assert.equal((await fetch(`http://127.0.0.1:${puerto}/index.html`, { method: 'POST' })).status, 405);
    assert.equal((await fetch(`http://127.0.0.1:${puerto}/.env`)).status, 404);
  } finally {
    frontend.close();
  }
});
