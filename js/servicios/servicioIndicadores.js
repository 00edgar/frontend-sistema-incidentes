import { calcularIndicadores } from '../utilidades/calculadoraIndicadores.js';
import { listarCategorias } from './servicioCatalogos.js';
import { listarIncidentes } from './servicioIncidentes.js';

export function filtrosDashboardHaciaListado(filtros = {}) {
  return {
    fechaDesde: filtros.fechaInicio,
    fechaHasta: filtros.fechaFin,
    idCategoria: filtros.categoriaId,
    prioridad: filtros.prioridad,
  };
}

export async function obtenerIndicadores(filtros = {}, opciones) {
  const [incidentes, categorias] = await Promise.all([
    listarIncidentes(filtrosDashboardHaciaListado(filtros), opciones),
    listarCategorias(opciones),
  ]);
  const nombresCategorias = new Map(categorias.map((categoria) => [categoria.id, categoria.nombre]));
  return calcularIndicadores(incidentes, nombresCategorias, filtros.agrupacion === 'semana' ? 'semana' : 'dia');
}
