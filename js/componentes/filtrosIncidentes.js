import { validarFiltros } from '../utilidades/validadorIncidente.js';

const IDENTIFICADORES_FILTROS = {
  idCategoria: 'filtroCategoria',
  prioridad: 'filtroPrioridad',
  estado: 'filtroEstado',
  fechaDesde: 'filtroFechaDesde',
  fechaHasta: 'filtroFechaHasta',
};

export function leerFiltros() {
  return Object.fromEntries(
    Object.entries(IDENTIFICADORES_FILTROS).map(([nombre, identificador]) => [nombre, document.getElementById(identificador).value]),
  );
}

export function mostrarMensajeListado(texto, esError = true) {
  const mensaje = document.getElementById('mensajeListado');
  mensaje.textContent = texto;
  mensaje.className = `mensajeEstado ${texto ? (esError ? 'mensajeError' : 'mensajeExito') : ''}`.trim();
}

export function conectarFiltrosIncidentes({ alFiltrar }) {
  const formulario = document.getElementById('formularioFiltros');
  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const filtros = leerFiltros();
    const problema = validarFiltros(filtros);
    if (problema) {
      mostrarMensajeListado(problema);
      return;
    }
    mostrarMensajeListado('');
    alFiltrar(filtros);
  });
  document.getElementById('botonLimpiarFiltros').addEventListener('click', () => {
    formulario.reset();
    mostrarMensajeListado('');
    alFiltrar(leerFiltros());
  });
}
