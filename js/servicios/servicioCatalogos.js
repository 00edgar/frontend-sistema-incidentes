import { solicitar } from '../clienteApi.js';
import { extraerLista } from '../utilidades/extractorListas.js';

export async function listarUsuarios() {
  return extraerLista(await solicitar('GET', '/usuarios'), ['usuarios']);
}

export async function listarCategorias() {
  return extraerLista(await solicitar('GET', '/categorias'), ['categorias']);
}
