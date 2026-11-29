export function simularFetch(manejador) {
  const llamadas = [];
  const fetchOriginal = globalThis.fetch;
  globalThis.fetch = async (url, opciones = {}) => {
    llamadas.push({ url, opciones, cuerpo: opciones.body ? JSON.parse(opciones.body) : undefined });
    return manejador(url, opciones);
  };
  return {
    llamadas,
    restaurar: () => {
      globalThis.fetch = fetchOriginal;
    },
  };
}

export function respuestaJson(codigo, datos) {
  return {
    ok: codigo >= 200 && codigo < 300,
    status: codigo,
    text: async () => (datos === undefined ? '' : JSON.stringify(datos)),
  };
}

export function respuestaTexto(codigo, texto) {
  return { ok: codigo >= 200 && codigo < 300, status: codigo, text: async () => texto };
}
