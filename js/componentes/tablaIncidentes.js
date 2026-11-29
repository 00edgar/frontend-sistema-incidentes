import { formatearFecha } from '../utilidades/formateadorFechas.js';

const REEMPLAZOS_HTML = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function escaparHtml(valor) {
  return String(valor ?? '').replace(/[&<>"']/g, (caracter) => REEMPLAZOS_HTML[caracter]);
}

function aClaseCss(prefijo, valor) {
  const sufijo = String(valor ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .map((palabra) => palabra[0].toUpperCase() + palabra.slice(1).toLowerCase())
    .join('');
  return `${prefijo}${sufijo}`;
}

function nombreDeCategoria(incidente, nombresCategorias) {
  return incidente.categoria?.nombre ?? nombresCategorias[incidente.idCategoria] ?? `Categoria ${incidente.idCategoria}`;
}

function nombreDeResponsable(incidente, nombresUsuarios) {
  return incidente.usuarioResponsable?.nombre ?? nombresUsuarios[incidente.idUsuarioResponsable] ?? `Usuario ${incidente.idUsuarioResponsable}`;
}

function construirFila(incidente, nombresCategorias, nombresUsuarios, zonaHoraria) {
  return `
      <tr>
        <td>${escaparHtml(incidente.id)}</td>
        <td><strong>${escaparHtml(incidente.titulo)}</strong><span class="descripcionCorta">${escaparHtml(incidente.descripcion)}</span></td>
        <td>${escaparHtml(nombreDeCategoria(incidente, nombresCategorias))}</td>
        <td><span class="etiqueta ${aClaseCss('prioridad', incidente.prioridad)}">${escaparHtml(incidente.prioridad)}</span></td>
        <td><span class="etiqueta ${aClaseCss('estado', incidente.estado)}">${escaparHtml(incidente.estado)}</span></td>
        <td>${escaparHtml(nombreDeResponsable(incidente, nombresUsuarios))}</td>
        <td>${escaparHtml(formatearFecha(incidente.fechaCreacion, zonaHoraria))}</td>
      </tr>`;
}

export function construirHtmlTablaIncidentes(incidentes, { nombresCategorias = {}, nombresUsuarios = {}, zonaHoraria } = {}) {
  if (!incidentes || incidentes.length === 0) {
    return '<p class="mensajeVacio">No hay incidentes que coincidan con los filtros.</p>';
  }
  const filas = incidentes.map((incidente) => construirFila(incidente, nombresCategorias, nombresUsuarios, zonaHoraria)).join('');
  return `
    <div class="contenedorTabla">
      <table class="tablaDatos">
        <thead>
          <tr>
            <th scope="col">Id</th>
            <th scope="col">Incidente</th>
            <th scope="col">Categoria</th>
            <th scope="col">Prioridad</th>
            <th scope="col">Estado</th>
            <th scope="col">Responsable</th>
            <th scope="col">Creado</th>
          </tr>
        </thead>
        <tbody>${filas}
        </tbody>
      </table>
    </div>
    <p class="totalRegistros">${incidentes.length} ${incidentes.length === 1 ? 'incidente' : 'incidentes'}</p>`;
}

export function dibujarTablaIncidentes(contenedor, incidentes, catalogos) {
  contenedor.innerHTML = construirHtmlTablaIncidentes(incidentes, catalogos);
}
