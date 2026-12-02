import { createServer, request as solicitudHttp } from 'node:http';
import { request as solicitudHttps } from 'node:https';
import { readFile, stat } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = resolve(fileURLToPath(new URL('.', import.meta.url)));
const PREFIJO_API = '/api/';

const TIPOS_CONTENIDO = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
};

export function leerArchivoEntorno(ruta, entorno = process.env) {
  if (!existsSync(ruta)) return;
  for (const linea of readFileSync(ruta, 'utf8').split(/\r?\n/)) {
    const coincidencia = /^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/.exec(linea);
    if (coincidencia && entorno[coincidencia[1]] === undefined) {
      entorno[coincidencia[1]] = coincidencia[2];
    }
  }
}

export function resolverArchivo(rutaUrl, raiz = RAIZ) {
  let ruta;
  try {
    ruta = decodeURIComponent(rutaUrl.split('?')[0]);
  } catch {
    return null;
  }
  if (ruta.includes('\0')) return null;
  const relativa = normalize(ruta).replace(/^([/\\])+/, '');
  const absoluta = resolve(join(raiz, relativa));
  if (absoluta !== raiz && !absoluta.startsWith(raiz + sep)) return null;
  const partes = relativa.split(/[/\\]/);
  if (partes.some((parte) => parte.startsWith('.') && parte !== '')) return null;
  return absoluta;
}

async function servirArchivo(peticion, respuesta, raiz) {
  let archivo = resolverArchivo(peticion.url, raiz);
  if (!archivo) {
    respuesta.writeHead(404).end('No encontrado');
    return;
  }
  try {
    if ((await stat(archivo)).isDirectory()) archivo = join(archivo, 'index.html');
    const contenido = await readFile(archivo);
    respuesta.writeHead(200, {
      'content-type': TIPOS_CONTENIDO[extname(archivo).toLowerCase()] ?? 'application/octet-stream',
      'cache-control': 'no-cache',
    });
    respuesta.end(peticion.method === 'HEAD' ? undefined : contenido);
  } catch {
    respuesta.writeHead(404).end('No encontrado');
  }
}

function reenviarAlBackend(peticion, respuesta, urlBackend, claveApi) {
  const destino = new URL(peticion.url, urlBackend);
  const encabezados = { ...peticion.headers, host: destino.host };
  delete encabezados['x-api-key'];
  if (claveApi) encabezados['x-api-key'] = claveApi;
  const solicitar = destino.protocol === 'https:' ? solicitudHttps : solicitudHttp;
  const salida = solicitar(destino, { method: peticion.method, headers: encabezados }, (entrada) => {
    respuesta.writeHead(entrada.statusCode ?? 502, entrada.headers);
    entrada.pipe(respuesta);
  });
  salida.on('error', () => {
    if (!respuesta.headersSent) {
      respuesta.writeHead(502, { 'content-type': 'application/json; charset=utf-8' });
    }
    respuesta.end(JSON.stringify({ error: 'No se pudo conectar con el backend.' }));
  });
  peticion.pipe(salida);
}

export function crearServidor({ urlBackend, claveApi, raiz = RAIZ }) {
  return createServer((peticion, respuesta) => {
    if (peticion.url.startsWith(PREFIJO_API)) {
      reenviarAlBackend(peticion, respuesta, urlBackend, claveApi);
      return;
    }
    if (peticion.method !== 'GET' && peticion.method !== 'HEAD') {
      respuesta.writeHead(405).end('Metodo no permitido');
      return;
    }
    servirArchivo(peticion, respuesta, raiz);
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  leerArchivoEntorno(join(RAIZ, '.env'));
  const puerto = Number(process.env.PUERTO_FRONTEND || 5500);
  const urlBackend = process.env.URL_BACKEND || 'http://localhost:3000';
  const claveApi = process.env.API_KEY || '';
  if (!claveApi) {
    console.warn('API_KEY no esta definida: el backend rechazara los registros y cambios.');
  }
  crearServidor({ urlBackend, claveApi }).listen(puerto, () => {
    console.log(`Frontend en http://localhost:${puerto} (API reenviada a ${urlBackend})`);
  });
}
