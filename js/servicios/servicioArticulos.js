import { solicitar } from '../clienteApi.js';
import { articuloDesdeBackend, articuloHaciaBackend, estadoArticuloHaciaBackend, filtrosArticulosHaciaBackend } from '../adaptadorBackend.js';

export function construirRutaArticulos(filtros = {}) {
  const consulta = new URLSearchParams(filtrosArticulosHaciaBackend(filtros)).toString();
  return `/articulos${consulta ? `?${consulta}` : ''}`;
}

export async function listarArticulos(filtros, opciones) {
  const respuesta = await solicitar('GET', construirRutaArticulos(filtros), undefined, opciones);
  return respuesta.data.map(articuloDesdeBackend);
}

export async function obtenerArticulo(idArticulo, opciones) {
  const respuesta = await solicitar('GET', `/articulos/${encodeURIComponent(idArticulo)}`, undefined, opciones);
  return articuloDesdeBackend(respuesta.data);
}

export async function registrarArticulo(datos, opciones) {
  const respuesta = await solicitar('POST', '/articulos', articuloHaciaBackend(datos), opciones);
  return articuloDesdeBackend(respuesta.data);
}

export async function reemplazarArticulo(idArticulo, datos, opciones) {
  const respuesta = await solicitar('PUT', `/articulos/${encodeURIComponent(idArticulo)}`, articuloHaciaBackend(datos), opciones);
  return articuloDesdeBackend(respuesta.data);
}

export async function cambiarEstadoArticulo(idArticulo, { estado, verificado } = {}, opciones) {
  const cuerpo = {};
  if (estado !== undefined) cuerpo.estado = estadoArticuloHaciaBackend(estado);
  if (verificado !== undefined) cuerpo.verificado = Boolean(verificado);
  const respuesta = await solicitar('PATCH', `/articulos/${encodeURIComponent(idArticulo)}/estado`, cuerpo, opciones);
  return articuloDesdeBackend(respuesta.data);
}
