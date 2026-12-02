import { solicitar } from '../clienteApi.js';

export async function listarUsuarios(opciones) {
  const respuesta = await solicitar('GET', '/usuarios', undefined, opciones);
  return respuesta.data;
}

export async function listarCategorias(opciones) {
  const respuesta = await solicitar('GET', '/categorias', undefined, opciones);
  return respuesta.data;
}
