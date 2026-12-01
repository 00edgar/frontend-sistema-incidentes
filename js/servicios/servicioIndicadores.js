/**
 * Llamadas a los endpoints de indicadores.
 *
 * Responsable: Dev2 | Historia ClickUp: 3.3.2 | RF07
 */

import { solicitar } from '../clienteApi.js';

export async function obtenerIndicador(nombreIndicador, filtros) {
  const parametros = new URLSearchParams();
  const filtrosLimpios = filtros || {};
  const nombresPermitidos = ['fechaInicio', 'fechaFin', 'categoriaId', 'prioridad', 'agrupacion'];

  for (const nombreParametro of nombresPermitidos) {
    const valor = filtrosLimpios[nombreParametro];
    if (valor !== undefined && valor !== null && String(valor).trim() !== '') {
      parametros.append(nombreParametro, String(valor).trim());
    }
  }

  const consulta = parametros.toString();
  const ruta = `/indicadores/${encodeURIComponent(nombreIndicador)}${consulta ? `?${consulta}` : ''}`;
  return solicitar('GET', ruta);
}
