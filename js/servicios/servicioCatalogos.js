import { solicitar } from '../clienteApi.js';

export function listarUsuarios(opciones) {
  return solicitar('GET', '/usuarios', undefined, opciones);
}

export function listarCategorias(opciones) {
  return solicitar('GET', '/categorias', undefined, opciones);
}
