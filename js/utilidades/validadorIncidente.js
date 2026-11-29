import { PRIORIDADES_INCIDENTE } from '../constantes/opcionesIncidente.js';

const LONGITUD_MAXIMA_TITULO = 150;

function esEnteroPositivo(valor) {
  return /^[1-9]\d*$/.test(String(valor ?? '').trim());
}

export function normalizarDatosIncidente(valores) {
  return {
    titulo: String(valores.titulo ?? '').trim(),
    descripcion: String(valores.descripcion ?? '').trim(),
    idCategoria: String(valores.idCategoria ?? '').trim(),
    prioridad: String(valores.prioridad ?? '').trim(),
    idUsuarioResponsable: String(valores.idUsuarioResponsable ?? '').trim(),
  };
}

export function validarDatosIncidente(valores) {
  const datos = normalizarDatosIncidente(valores);
  const errores = {};

  if (!datos.titulo) {
    errores.titulo = 'Escriba un titulo para el incidente.';
  } else if (datos.titulo.length > LONGITUD_MAXIMA_TITULO) {
    errores.titulo = `El titulo admite como maximo ${LONGITUD_MAXIMA_TITULO} caracteres.`;
  }
  if (!datos.descripcion) errores.descripcion = 'Describa el incidente.';
  if (!esEnteroPositivo(datos.idCategoria)) errores.idCategoria = 'Seleccione una categoria.';
  if (!PRIORIDADES_INCIDENTE.includes(datos.prioridad)) errores.prioridad = 'Seleccione una prioridad.';
  if (!esEnteroPositivo(datos.idUsuarioResponsable)) errores.idUsuarioResponsable = 'Seleccione un responsable.';

  return { valido: Object.keys(errores).length === 0, errores, datos };
}

export function convertirDatosParaApi(datos) {
  return {
    titulo: datos.titulo,
    descripcion: datos.descripcion,
    idCategoria: Number(datos.idCategoria),
    prioridad: datos.prioridad,
    idUsuarioResponsable: Number(datos.idUsuarioResponsable),
  };
}
