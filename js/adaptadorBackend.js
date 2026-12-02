const ESTADOS_HACIA_BACKEND = {
  Abierto: 'ABIERTO',
  'En progreso': 'EN_PROGRESO',
  Resuelto: 'RESUELTO',
  Cerrado: 'CERRADO',
};

const PRIORIDADES_HACIA_BACKEND = {
  Baja: 'BAJA',
  Media: 'MEDIA',
  Alta: 'ALTA',
  Critica: 'CRITICA',
};

function invertir(mapa) {
  return Object.fromEntries(Object.entries(mapa).map(([clave, valor]) => [valor, clave]));
}

const ESTADOS_DESDE_BACKEND = invertir(ESTADOS_HACIA_BACKEND);
const PRIORIDADES_DESDE_BACKEND = invertir(PRIORIDADES_HACIA_BACKEND);

export function estadoHaciaBackend(estado) {
  return ESTADOS_HACIA_BACKEND[estado] ?? estado;
}

export function estadoDesdeBackend(estado) {
  return ESTADOS_DESDE_BACKEND[estado] ?? estado;
}

export function prioridadHaciaBackend(prioridad) {
  return PRIORIDADES_HACIA_BACKEND[prioridad] ?? prioridad;
}

export function prioridadDesdeBackend(prioridad) {
  return PRIORIDADES_DESDE_BACKEND[prioridad] ?? prioridad;
}

export function incidenteDesdeBackend(fila) {
  return {
    id: fila.id,
    titulo: fila.titulo,
    descripcion: fila.descripcion,
    idCategoria: fila.categoria_id,
    prioridad: prioridadDesdeBackend(fila.prioridad),
    estado: estadoDesdeBackend(fila.estado),
    idUsuarioResponsable: fila.usuario_id,
    fechaCreacion: fila.fecha_creacion,
    fechaResolucion: fila.fecha_resolucion,
  };
}

export function incidenteHaciaBackend(datos) {
  return {
    titulo: datos.titulo,
    descripcion: datos.descripcion,
    categoria_id: datos.idCategoria,
    prioridad: prioridadHaciaBackend(datos.prioridad),
    usuario_id: datos.idUsuarioResponsable,
  };
}

const FILTROS_HACIA_BACKEND = [
  ['idCategoria', 'categoria_id', (valor) => valor],
  ['prioridad', 'prioridad', prioridadHaciaBackend],
  ['estado', 'estado', estadoHaciaBackend],
  ['fechaDesde', 'desde', (valor) => valor],
  ['fechaHasta', 'hasta', (valor) => valor],
];

export function filtrosHaciaBackend(filtros = {}) {
  const resultado = {};
  for (const [nombre, nombreBackend, convertir] of FILTROS_HACIA_BACKEND) {
    const valor = filtros[nombre];
    if (valor !== undefined && valor !== null && String(valor).trim() !== '') {
      resultado[nombreBackend] = convertir(String(valor).trim());
    }
  }
  return resultado;
}

const ESTADOS_CONSULTA_DESDE_BACKEND = {
  PENDIENTE: 'Pendiente',
  RESPONDIDA: 'Respondida',
  SIN_RESULTADOS: 'Sin resultados',
  ERROR: 'Error',
};

const ESTADOS_ARTICULO_HACIA_BACKEND = {
  Activo: 'ACTIVO',
  Inactivo: 'INACTIVO',
};

const ESTADOS_ARTICULO_DESDE_BACKEND = invertir(ESTADOS_ARTICULO_HACIA_BACKEND);

export function estadoConsultaDesdeBackend(estado) {
  return ESTADOS_CONSULTA_DESDE_BACKEND[estado] ?? estado;
}

export function estadoArticuloHaciaBackend(estado) {
  return ESTADOS_ARTICULO_HACIA_BACKEND[estado] ?? estado;
}

export function estadoArticuloDesdeBackend(estado) {
  return ESTADOS_ARTICULO_DESDE_BACKEND[estado] ?? estado;
}

export function calificacionDesdeBackend(fila) {
  return {
    id: fila.id,
    puntuacion: fila.puntuacion,
    comentario: fila.comentario ?? '',
    fecha: fila.creado_en,
  };
}

export function respuestaDesdeBackend(fila) {
  const calificaciones = (fila.calificaciones ?? []).map(calificacionDesdeBackend);
  return {
    id: fila.id,
    respuesta: fila.respuesta,
    fecha: fila.fecha_respuesta,
    fuentes: Array.isArray(fila.fuentes) ? fila.fuentes : [],
    calificaciones,
    calificacion: calificaciones.at(-1) ?? null,
  };
}

export function consultaDesdeBackend(fila) {
  const respuestas = (fila.respuestas ?? []).map(respuestaDesdeBackend);
  return {
    id: fila.id,
    idIncidente: fila.incidente_id,
    pregunta: fila.pregunta,
    fecha: fila.fecha_consulta,
    estado: estadoConsultaDesdeBackend(fila.estado),
    respuestas,
    respuesta: respuestas.at(-1) ?? null,
  };
}

export function articuloDesdeBackend(fila) {
  return {
    id: fila.id,
    titulo: fila.titulo,
    problema: fila.problema,
    sintomas: fila.sintomas,
    causa: fila.causa,
    solucion: fila.solucion,
    fechaCreacion: fila.fecha_creacion,
    estado: estadoArticuloDesdeBackend(fila.estado),
    verificado: Boolean(fila.verificado),
  };
}

export function articuloHaciaBackend(datos) {
  return {
    titulo: datos.titulo,
    problema: datos.problema,
    sintomas: datos.sintomas,
    causa: datos.causa,
    solucion: datos.solucion,
    estado: estadoArticuloHaciaBackend(datos.estado),
    verificado: Boolean(datos.verificado),
  };
}

export function filtrosArticulosHaciaBackend(filtros = {}) {
  const resultado = {};
  if (filtros.estado) resultado.estado = estadoArticuloHaciaBackend(filtros.estado);
  if (filtros.verificado === 'true' || filtros.verificado === 'false') resultado.verificado = filtros.verificado;
  return resultado;
}
