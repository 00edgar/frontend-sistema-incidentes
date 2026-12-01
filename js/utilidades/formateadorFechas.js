const PATRON_FECHA_SIN_HORA = /^\d{4}-\d{2}-\d{2}$/;

export function formatearFecha(fechaIso, zonaHoraria) {
  if (!fechaIso) {
    return '-';
  }
  if (PATRON_FECHA_SIN_HORA.test(fechaIso)) {
    const fechaLocal = new Date(`${fechaIso}T00:00:00`);
    if (Number.isNaN(fechaLocal.getTime())) {
      return '-';
    }
    return new Intl.DateTimeFormat('es', { day: '2-digit', month: 'short', year: 'numeric' }).format(fechaLocal);
  }
  const fecha = new Date(fechaIso);
  if (Number.isNaN(fecha.getTime())) {
    return '-';
  }
  return new Intl.DateTimeFormat('es-MX', {
    dateStyle: 'short',
    timeStyle: 'short',
    hour12: false,
    timeZone: zonaHoraria,
  }).format(fecha);
}
