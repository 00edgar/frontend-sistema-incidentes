import { PRIORIDADES_INCIDENTE } from './validadorIncidente.js';

const ESTADOS_RESUELTOS = ['Resuelto', 'Cerrado'];
const MILISEGUNDOS_POR_HORA = 3600000;

function redondear(valor, decimales = 1) {
  const factor = 10 ** decimales;
  return Math.round(valor * factor) / factor;
}

function porcentaje(parte, total) {
  return total > 0 ? redondear((parte / total) * 100) : 0;
}

export function diaUtc(fechaIso) {
  return String(fechaIso ?? '').slice(0, 10);
}

export function inicioSemanaUtc(fechaIso) {
  const fecha = new Date(`${diaUtc(fechaIso)}T00:00:00Z`);
  if (Number.isNaN(fecha.getTime())) return '';
  const desplazamiento = (fecha.getUTCDay() + 6) % 7;
  fecha.setUTCDate(fecha.getUTCDate() - desplazamiento);
  return fecha.toISOString().slice(0, 10);
}

function contarPor(incidentes, obtenerClave) {
  const conteo = new Map();
  for (const incidente of incidentes) {
    const clave = obtenerClave(incidente);
    if (clave === '' || clave === undefined || clave === null) continue;
    conteo.set(clave, (conteo.get(clave) ?? 0) + 1);
  }
  return conteo;
}

export function calcularPorCategoria(incidentes, nombresCategorias) {
  const total = incidentes.length;
  return [...contarPor(incidentes, (incidente) => incidente.idCategoria)]
    .map(([idCategoria, cantidad]) => ({
      idCategoria,
      nombre: nombresCategorias.get(idCategoria) ?? `Categoria ${idCategoria}`,
      cantidad,
      porcentaje: porcentaje(cantidad, total),
    }))
    .sort((a, b) => b.cantidad - a.cantidad || a.nombre.localeCompare(b.nombre));
}

export function calcularTendencia(incidentes, agrupacion = 'dia') {
  const porSemana = agrupacion === 'semana';
  const conteo = contarPor(incidentes, (incidente) =>
    porSemana ? inicioSemanaUtc(incidente.fechaCreacion) : diaUtc(incidente.fechaCreacion),
  );
  return [...conteo]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([clave, cantidad]) => (porSemana ? { inicioSemana: clave, cantidad } : { fecha: clave, cantidad }));
}

export function calcularTasaResolucion(incidentes) {
  const resueltos = incidentes.filter((incidente) => ESTADOS_RESUELTOS.includes(incidente.estado)).length;
  return { totalIncidentes: incidentes.length, resueltos, tasaResolucion: porcentaje(resueltos, incidentes.length) };
}

export function calcularTiempoPromedio(incidentes, nombresCategorias) {
  const acumulado = new Map();
  for (const incidente of incidentes) {
    if (!incidente.fechaResolucion) continue;
    const horas = (new Date(incidente.fechaResolucion) - new Date(incidente.fechaCreacion)) / MILISEGUNDOS_POR_HORA;
    if (!Number.isFinite(horas) || horas < 0) continue;
    const actual = acumulado.get(incidente.idCategoria) ?? { suma: 0, cantidad: 0 };
    actual.suma += horas;
    actual.cantidad += 1;
    acumulado.set(incidente.idCategoria, actual);
  }
  return [...acumulado]
    .map(([idCategoria, { suma, cantidad }]) => ({
      idCategoria,
      nombre: nombresCategorias.get(idCategoria) ?? `Categoria ${idCategoria}`,
      promedioHoras: redondear(suma / cantidad),
      cantidadResueltos: cantidad,
    }))
    .sort((a, b) => b.promedioHoras - a.promedioHoras);
}

export function calcularPorPrioridad(incidentes) {
  const conteo = contarPor(incidentes, (incidente) => incidente.prioridad);
  return PRIORIDADES_INCIDENTE.map((prioridad) => ({
    prioridad,
    cantidad: conteo.get(prioridad) ?? 0,
    porcentaje: porcentaje(conteo.get(prioridad) ?? 0, incidentes.length),
  }));
}

export function calcularIndicadores(incidentes, nombresCategorias = new Map(), agrupacion = 'dia') {
  const porCategoria = calcularPorCategoria(incidentes, nombresCategorias);
  return {
    total: { totalIncidentes: incidentes.length },
    porCategoria,
    tendencia: calcularTendencia(incidentes, agrupacion),
    tasaResolucion: calcularTasaResolucion(incidentes),
    tiempoPromedio: calcularTiempoPromedio(incidentes, nombresCategorias),
    categoriaMasRecurrente: porCategoria[0] ?? null,
    porPrioridad: calcularPorPrioridad(incidentes),
  };
}
