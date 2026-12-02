/**
 * Logica del dashboard.
 *
 * Responsable: Dev2 | Historia ClickUp: 3.3.1 | RF07
 */

import { dibujarBarraNavegacion } from '../componentes/barraNavegacion.js';
import { listarCategorias } from '../servicios/servicioCatalogos.js';
import { obtenerIndicador } from '../servicios/servicioIndicadores.js';
import {
  graficoTotalPorPeriodo,
  graficoPorCategoria,
  graficoTendencia,
  graficoTasaResolucion,
  graficoTiempoPromedio,
  graficoCategoriaMasRecurrente,
  graficoPorPrioridad
} from '../componentes/graficosIndicadores.js';

dibujarBarraNavegacion();

const elementoEstado = document.getElementById('estadoDashboard');
const selectCategoria = document.getElementById('categoriaId');
const campoFechaInicio = document.getElementById('fechaInicio');
const campoFechaFin = document.getElementById('fechaFin');
const selectPrioridad = document.getElementById('prioridad');
const botonAplicar = document.getElementById('botonAplicarFiltros');
const botonLimpiar = document.getElementById('botonLimpiarFiltros');

function leerFiltros() {
  return {
    fechaInicio: campoFechaInicio.value,
    fechaFin: campoFechaFin.value,
    categoriaId: selectCategoria.value,
    prioridad: selectPrioridad.value
  };
}

function mostrarEstado(mensaje, clase = '') {
  elementoEstado.textContent = mensaje;
  elementoEstado.className = `estadoDashboard ${clase}`.trim();
}

async function cargarCategorias() {
  try {
    const categorias = await listarCategorias();
    const filas = Array.isArray(categorias) ? categorias : [];
    selectCategoria.innerHTML = '<option value="">Todas las categorias</option>';
    for (const categoria of filas) {
      const idCategoria = categoria.id ?? categoria.categoriaId;
      const nombreCategoria = categoria.nombre;
      if (idCategoria === undefined || !nombreCategoria) continue;
      const opcion = document.createElement('option');
      opcion.value = String(idCategoria);
      opcion.textContent = nombreCategoria;
      selectCategoria.append(opcion);
    }
  } catch (error) {
    mostrarEstado('No fue posible cargar las categorias. Verifique que el backend responda.', 'error');
  }
}

function actualizarTiempoDestacado(datosPromedio) {
  const elemento = document.getElementById('indicadorTiempoPromedio');
  if (!elemento) return;
  if (!datosPromedio?.total_resueltos || datosPromedio.horas_promedio === null) {
    elemento.textContent = 'Sin datos';
    return;
  }
  elemento.textContent = `${Number(datosPromedio.horas_promedio)} h`;
}

async function cargarIndicadores() {
  mostrarEstado('Cargando datos...', 'cargando');

  const filtros = leerFiltros();

  try {
    const [
      total,
      categorias,
      tendencia,
      tasa,
      promedios,
      recurrente,
      prioridades
    ] = await Promise.all([
      obtenerIndicador('total-por-periodo', filtros),
      obtenerIndicador('por-categoria', filtros),
      obtenerIndicador('tendencia', filtros),
      obtenerIndicador('tasa-resolucion', filtros),
      obtenerIndicador('tiempo-promedio', filtros),
      obtenerIndicador('categoria-mas-recurrente', filtros),
      obtenerIndicador('por-prioridad', filtros)
    ]);

    graficoTotalPorPeriodo(null, total);
    graficoTasaResolucion(null, tasa);
    graficoCategoriaMasRecurrente(null, recurrente);
    actualizarTiempoDestacado(promedios);
    graficoPorCategoria('graficoPorCategoria', categorias);
    graficoTendencia('graficoTendencia', tendencia);
    graficoTiempoPromedio('graficoTiempoPromedio', promedios);
    graficoPorPrioridad('graficoPorPrioridad', prioridades);

    const totalIncidentes = total.reduce((suma, fila) => suma + Number(fila.total), 0);
    if (totalIncidentes === 0) {
      mostrarEstado('No se encontraron datos para los filtros aplicados', 'vacio');
    } else {
      mostrarEstado('Datos actualizados.', 'exito');
    }
  } catch (error) {
    mostrarEstado(`No fue posible obtener los datos del backend: ${error.message}`, 'error');
  }
}

botonAplicar.addEventListener('click', () => {
  if (campoFechaInicio.value && campoFechaFin.value && campoFechaInicio.value > campoFechaFin.value) {
    mostrarEstado('La fecha inicio no puede ser mayor que la fecha fin.', 'error');
    return;
  }
  cargarIndicadores();
});

botonLimpiar.addEventListener('click', () => {
  campoFechaInicio.value = '';
  campoFechaFin.value = '';
  selectCategoria.value = '';
  selectPrioridad.value = '';
  cargarIndicadores();
});

cargarCategorias();
cargarIndicadores();
