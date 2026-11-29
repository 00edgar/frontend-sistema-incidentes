const CLAVES_POSIBLES_DE_LISTA = ['datos', 'items', 'resultados'];

export function extraerLista(respuesta, clavesAdicionales = []) {
  if (Array.isArray(respuesta)) return respuesta;
  if (respuesta && typeof respuesta === 'object') {
    for (const clave of [...clavesAdicionales, ...CLAVES_POSIBLES_DE_LISTA]) {
      if (Array.isArray(respuesta[clave])) return respuesta[clave];
    }
  }
  throw new Error('La respuesta del servidor no tiene el formato de lista esperado');
}
