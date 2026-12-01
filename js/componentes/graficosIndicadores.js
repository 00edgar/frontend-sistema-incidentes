/**
 * Crea los graficos Chart.js de los 7 indicadores. Las cifras vienen siempre del backend (SQL real).
 *
 * Responsable: Dev2 | Historia ClickUp: 3.3.2 | RF07
 *
 * TODO: Una funcion por indicador: graficoTotalPorPeriodo, graficoPorCategoria, graficoTendencia, graficoTasaResolucion, graficoTiempoPromedio, graficoCategoriaMasRecurrente, graficoPorPrioridad.
 */

import { formatearFecha } from '../utilidades/formateadorFechas.js';

const graficosActivos = new Map();

function destruirGrafico(idLienzo) {
  const graficoAnterior = graficosActivos.get(idLienzo);
  if (graficoAnterior) {
    graficoAnterior.destroy();
    graficosActivos.delete(idLienzo);
  }
}

function crearGrafico(idLienzo, configuracion) {
  destruirGrafico(idLienzo);
  const lienzo = document.getElementById(idLienzo);
  if (!lienzo || typeof Chart === 'undefined') return null;
  const grafico = new Chart(lienzo, configuracion);
  graficosActivos.set(idLienzo, grafico);
  return grafico;
}

export function graficoTotalPorPeriodo(lienzo, datos) {
  const elemento = document.getElementById('indicadorTotalIncidentes');
  if (elemento) elemento.textContent = String(datos?.totalIncidentes ?? 0);
  return lienzo;
}

export function graficoPorCategoria(lienzo, datos) {
  const filas = Array.isArray(datos) ? datos : [];
  return crearGrafico(lienzo, {
    type: 'doughnut',
    data: {
      labels: filas.map((fila) => fila.nombre),
      datasets: [{
        data: filas.map((fila) => Number(fila.cantidad || 0)),
        backgroundColor: ['#1f3a5f', '#4e79a7', '#59a14f', '#edc948', '#e15759', '#76b7b2', '#b07aa1']
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'bottom' },
        tooltip: {
          callbacks: {
            label: (contexto) => {
              const fila = filas[contexto.dataIndex];
              return `${contexto.label}: ${contexto.parsed} (${Number(fila?.porcentaje || 0)}%)`;
            }
          }
        }
      }
    }
  });
}

export function graficoTendencia(lienzo, datos, agrupacion = 'dia') {
  const filas = Array.isArray(datos) ? datos : [];
  const etiquetas = filas.map((fila) => agrupacion === 'semana'
    ? formatearFecha(fila.inicioSemana)
    : formatearFecha(fila.fecha));
  return crearGrafico(lienzo, {
    type: 'line',
    data: {
      labels: etiquetas,
      datasets: [{
        label: agrupacion === 'semana' ? 'Incidentes por semana' : 'Incidentes por dia',
        data: filas.map((fila) => Number(fila.cantidad || 0)),
        borderColor: '#1f3a5f',
        backgroundColor: 'rgba(31, 58, 95, 0.15)',
        fill: true,
        tension: 0.25
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: { y: { beginAtZero: true, ticks: { precision: 0 } } }
    }
  });
}

export function graficoTasaResolucion(lienzo, datos) {
  const elemento = document.getElementById('indicadorTasaResolucion');
  if (elemento) elemento.textContent = `${Number(datos?.tasaResolucion || 0)}%`;
  return lienzo;
}

export function graficoTiempoPromedio(lienzo, datos) {
  const filas = Array.isArray(datos) ? datos : [];
  return crearGrafico(lienzo, {
    type: 'bar',
    data: {
      labels: filas.map((fila) => fila.nombre),
      datasets: [{
        label: 'Horas promedio',
        data: filas.map((fila) => Number(fila.promedioHoras || 0)),
        backgroundColor: '#4e79a7'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: { y: { beginAtZero: true, title: { display: true, text: 'Horas' } } }
    }
  });
}

export function graficoCategoriaMasRecurrente(lienzo, datos) {
  const elemento = document.getElementById('indicadorCategoriaRecurrente');
  if (elemento) {
    elemento.textContent = datos?.nombre
      ? `${datos.nombre} (${Number(datos.cantidad || 0)})`
      : 'Sin datos';
  }
  return lienzo;
}

export function graficoPorPrioridad(lienzo, datos) {
  const filas = Array.isArray(datos) ? datos : [];
  return crearGrafico(lienzo, {
    type: 'bar',
    data: {
      labels: filas.map((fila) => fila.prioridad),
      datasets: [{
        label: 'Cantidad',
        data: filas.map((fila) => Number(fila.cantidad || 0)),
        backgroundColor: '#e15759'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        tooltip: {
          callbacks: {
            label: (contexto) => {
              const fila = filas[contexto.dataIndex];
              return `${contexto.dataset.label}: ${contexto.parsed.y} (${Number(fila?.porcentaje || 0)}%)`;
            }
          }
        }
      },
      scales: { y: { beginAtZero: true, ticks: { precision: 0 } } }
    }
  });
}
