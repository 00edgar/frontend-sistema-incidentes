export const ESTADOS_ARTICULO = ['Activo', 'Inactivo'];
export const LONGITUD_MAXIMA_TITULO_ARTICULO = 200;
export const CAMPOS_TEXTO_ARTICULO = ['problema', 'sintomas', 'causa', 'solucion'];

const NOMBRES_CAMPOS = { problema: 'el problema', sintomas: 'los sintomas', causa: 'la causa', solucion: 'la solucion' };

export function validarArticulo(valores) {
  const errores = {};
  const titulo = String(valores.titulo ?? '').trim();
  if (!titulo) {
    errores.titulo = 'Ingrese el titulo';
  } else if (titulo.length > LONGITUD_MAXIMA_TITULO_ARTICULO) {
    errores.titulo = `El titulo admite hasta ${LONGITUD_MAXIMA_TITULO_ARTICULO} caracteres`;
  }
  for (const campo of CAMPOS_TEXTO_ARTICULO) {
    if (!String(valores[campo] ?? '').trim()) errores[campo] = `Ingrese ${NOMBRES_CAMPOS[campo]}`;
  }
  if (!ESTADOS_ARTICULO.includes(valores.estado)) errores.estado = 'Seleccione un estado';
  return errores;
}

export function normalizarArticulo(valores) {
  return {
    titulo: String(valores.titulo).trim(),
    problema: String(valores.problema).trim(),
    sintomas: String(valores.sintomas).trim(),
    causa: String(valores.causa).trim(),
    solucion: String(valores.solucion).trim(),
    estado: valores.estado,
    verificado: Boolean(valores.verificado),
  };
}
