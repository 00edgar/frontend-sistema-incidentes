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

const PRIORIDADES_EN_ORDEN = Object.keys(PRIORIDADES_HACIA_BACKEND);

function porcentajeDe(parte, total) {
  return total > 0 ? Math.round((parte / total) * 1000) / 10 : 0;
}

function lunesUtc(fecha) {
  const dia = new Date(`${String(fecha).slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(dia.getTime())) return '';
  dia.setUTCDate(dia.getUTCDate() - ((dia.getUTCDay() + 6) % 7));
  return dia.toISOString().slice(0, 10);
}

export function filtrosIndicadoresHaciaBackend(filtros = {}) {
  const resultado = {};
  const pares = [
    ['fechaInicio', 'desde', (valor) => valor],
    ['fechaFin', 'hasta', (valor) => valor],
    ['categoriaId', 'categoria_id', (valor) => valor],
    ['prioridad', 'prioridad', prioridadHaciaBackend],
  ];
  for (const [nombre, nombreBackend, convertir] of pares) {
    const valor = filtros[nombre];
    if (valor !== undefined && valor !== null && String(valor).trim() !== '') {
      resultado[nombreBackend] = convertir(String(valor).trim());
    }
  }
  return resultado;
}

export function indicadoresDesdeBackend(datos, agrupacion = 'dia') {
  const filasCategoria = Array.isArray(datos.porCategoria) ? datos.porCategoria : [];
  const totalCategorias = filasCategoria.reduce((suma, fila) => suma + Number(fila.total), 0);
  const porCategoria = filasCategoria.map((fila) => ({
    idCategoria: fila.categoria_id,
    nombre: fila.categoria,
    cantidad: Number(fila.total),
    porcentaje: porcentajeDe(Number(fila.total), totalCategorias),
  }));

  const tendenciaDiaria = (Array.isArray(datos.tendencia) ? datos.tendencia : []).map((fila) => ({
    fecha: fila.periodo,
    cantidad: Number(fila.total),
  }));
  let tendencia = tendenciaDiaria;
  if (agrupacion === 'semana') {
    const semanas = new Map();
    for (const { fecha, cantidad } of tendenciaDiaria) {
      const inicio = lunesUtc(fecha);
      semanas.set(inicio, (semanas.get(inicio) ?? 0) + cantidad);
    }
    tendencia = [...semanas]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([inicioSemana, cantidad]) => ({ inicioSemana, cantidad }));
  }

  const conteoPrioridad = new Map(
    (Array.isArray(datos.porPrioridad) ? datos.porPrioridad : []).map((fila) => [prioridadDesdeBackend(fila.prioridad), Number(fila.total)]),
  );
  const totalPrioridad = [...conteoPrioridad.values()].reduce((suma, valor) => suma + valor, 0);

  const totalIncidentes = (Array.isArray(datos.totalPorPeriodo) ? datos.totalPorPeriodo : []).reduce(
    (suma, fila) => suma + Number(fila.total),
    0,
  );
  const tasa = datos.tasaResolucion ?? {};
  const recurrente = datos.categoriaMasRecurrente;

  return {
    total: { totalIncidentes },
    porCategoria,
    tendencia,
    tasaResolucion: {
      totalIncidentes: Number(tasa.total ?? 0),
      resueltos: Number(tasa.resueltos ?? 0),
      tasaResolucion: Number(tasa.tasa_porcentaje ?? 0),
    },
    tiempoPromedio: (datos.tiempoPromedio ?? [])
      .filter(({ valor }) => valor && valor.total_resueltos > 0 && valor.horas_promedio !== null)
      .map(({ idCategoria, nombre, valor }) => ({
        idCategoria,
        nombre,
        promedioHoras: Number(valor.horas_promedio),
        cantidadResueltos: Number(valor.total_resueltos),
      }))
      .sort((a, b) => b.promedioHoras - a.promedioHoras),
    categoriaMasRecurrente: recurrente ? { idCategoria: recurrente.categoria_id, nombre: recurrente.categoria, cantidad: Number(recurrente.total) } : null,
    porPrioridad: PRIORIDADES_EN_ORDEN.map((prioridad) => ({
      prioridad,
      cantidad: conteoPrioridad.get(prioridad) ?? 0,
      porcentaje: porcentajeDe(conteoPrioridad.get(prioridad) ?? 0, totalPrioridad),
    })),
  };
}
