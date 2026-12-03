import { solicitar } from '../clienteApi.js';
import { filtrosIndicadoresHaciaBackend, indicadoresDesdeBackend } from '../adaptadorBackend.js';
import { calcularIndicadores } from '../utilidades/calculadoraIndicadores.js';
import { listarCategorias } from './servicioCatalogos.js';
import { listarIncidentes } from './servicioIncidentes.js';

export const INDICADORES_BACKEND = [
  'total-por-periodo',
  'por-categoria',
  'tendencia',
  'tasa-resolucion',
  'tiempo-promedio',
  'categoria-mas-recurrente',
  'por-prioridad',
];

export function construirRutaIndicador(nombreIndicador, filtrosBackend = {}) {
  const consulta = new URLSearchParams(filtrosBackend).toString();
  return `/indicadores/${encodeURIComponent(nombreIndicador)}${consulta ? `?${consulta}` : ''}`;
}

export async function obtenerIndicador(nombreIndicador, filtrosBackend, opciones) {
  const respuesta = await solicitar('GET', construirRutaIndicador(nombreIndicador, filtrosBackend), undefined, opciones);
  return respuesta.data;
}

export function filtrosDashboardHaciaListado(filtros = {}) {
  return {
    fechaDesde: filtros.fechaInicio,
    fechaHasta: filtros.fechaFin,
    idCategoria: filtros.categoriaId,
    prioridad: filtros.prioridad,
  };
}

async function obtenerDesdeBackend(filtros, categorias, opciones) {
  const filtrosBackend = filtrosIndicadoresHaciaBackend(filtros);
  const [totalPorPeriodo, porCategoria, tendencia, tasaResolucion, categoriaMasRecurrente, porPrioridad] = await Promise.all(
    ['total-por-periodo', 'por-categoria', 'tendencia', 'tasa-resolucion', 'categoria-mas-recurrente', 'por-prioridad'].map(
      (nombre) => obtenerIndicador(nombre, filtrosBackend, opciones),
    ),
  );
  const categoriasConsultadas = filtrosBackend.categoria_id
    ? categorias.filter((categoria) => String(categoria.id) === String(filtrosBackend.categoria_id))
    : categorias;
  const tiempoPromedio = await Promise.all(
    categoriasConsultadas.map(async (categoria) => ({
      idCategoria: categoria.id,
      nombre: categoria.nombre,
      valor: await obtenerIndicador('tiempo-promedio', { ...filtrosBackend, categoria_id: String(categoria.id) }, opciones),
    })),
  );
  return indicadoresDesdeBackend(
    { totalPorPeriodo, porCategoria, tendencia, tasaResolucion, tiempoPromedio, categoriaMasRecurrente, porPrioridad },
    filtros.agrupacion === 'semana' ? 'semana' : 'dia',
  );
}

async function calcularEnElNavegador(filtros, categorias, opciones) {
  const incidentes = await listarIncidentes(filtrosDashboardHaciaListado(filtros), opciones);
  const nombresCategorias = new Map(categorias.map((categoria) => [categoria.id, categoria.nombre]));
  return calcularIndicadores(incidentes, nombresCategorias, filtros.agrupacion === 'semana' ? 'semana' : 'dia');
}

export async function obtenerIndicadores(filtros = {}, opciones) {
  const categorias = await listarCategorias(opciones);
  try {
    return await obtenerDesdeBackend(filtros, categorias, opciones);
  } catch (error) {
    if (error.estado !== 404) throw error;
    return calcularEnElNavegador(filtros, categorias, opciones);
  }
}
