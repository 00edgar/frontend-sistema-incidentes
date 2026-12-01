export const PRIORIDADES_INCIDENTE = ['Baja', 'Media', 'Alta', 'Critica'];
export const ESTADOS_INCIDENTE = ['Abierto', 'En progreso', 'Resuelto', 'Cerrado'];
export const LONGITUD_MAXIMA_TITULO = 160;

export function validarIncidente(valores) {
  const errores = {};
  const titulo = String(valores.titulo ?? '').trim();
  if (!titulo) {
    errores.titulo = 'Ingrese el titulo';
  } else if (titulo.length > LONGITUD_MAXIMA_TITULO) {
    errores.titulo = `El titulo admite hasta ${LONGITUD_MAXIMA_TITULO} caracteres`;
  }
  if (!String(valores.descripcion ?? '').trim()) {
    errores.descripcion = 'Ingrese la descripcion';
  }
  if (!Number.isInteger(Number(valores.idCategoria)) || Number(valores.idCategoria) <= 0) {
    errores.idCategoria = 'Seleccione una categoria';
  }
  if (!PRIORIDADES_INCIDENTE.includes(valores.prioridad)) {
    errores.prioridad = 'Seleccione una prioridad';
  }
  if (!Number.isInteger(Number(valores.idUsuarioResponsable)) || Number(valores.idUsuarioResponsable) <= 0) {
    errores.idUsuarioResponsable = 'Seleccione un responsable';
  }
  return errores;
}

export function normalizarIncidente(valores) {
  return {
    titulo: String(valores.titulo).trim(),
    descripcion: String(valores.descripcion).trim(),
    idCategoria: Number(valores.idCategoria),
    prioridad: valores.prioridad,
    idUsuarioResponsable: Number(valores.idUsuarioResponsable),
  };
}

export function validarFiltros(filtros) {
  if (filtros.fechaDesde && filtros.fechaHasta && filtros.fechaDesde > filtros.fechaHasta) {
    return 'La fecha inicial no puede ser posterior a la fecha final';
  }
  return null;
}
