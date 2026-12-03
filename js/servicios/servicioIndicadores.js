/**
 * Llamadas a los endpoints de indicadores.
 *
 * Responsable: Dev2 | Historia ClickUp: 3.3.2 | RF07
 */

import { solicitar } from '../clienteApi.js';

export async function obtenerIndicador(nombreIndicador, filtros = {}, opciones) {
  const parametros = new URLSearchParams();
  const filtrosHaciaBackend = [
    ['fechaInicio', 'desde'],
    ['fechaFin', 'hasta'],
    ['categoriaId', 'categoria_id'],
    ['prioridad', 'prioridad'],
  ];

  for (const [nombreFrontend, nombreBackend] of filtrosHaciaBackend) {
    const valor = filtros[nombreFrontend];
    if (valor !== undefined && valor !== null && String(valor).trim() !== '') {
      parametros.append(nombreBackend, String(valor).trim());
    }
  }

  const consulta = parametros.toString();
  const ruta = `/indicadores/${encodeURIComponent(nombreIndicador)}${consulta ? `?${consulta}` : ''}`;
  const respuesta = await solicitar('GET', ruta, undefined, opciones);
  return respuesta.data;
}
