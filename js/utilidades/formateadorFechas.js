export function formatearFecha(fechaIso, zonaHoraria) {
  const fecha = new Date(fechaIso);
  if (!fechaIso || Number.isNaN(fecha.getTime())) {
    return '-';
  }
  return new Intl.DateTimeFormat('es-MX', {
    dateStyle: 'short',
    timeStyle: 'short',
    hour12: false,
    timeZone: zonaHoraria,
  }).format(fecha);
}
