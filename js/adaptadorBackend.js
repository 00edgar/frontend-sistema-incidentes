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
