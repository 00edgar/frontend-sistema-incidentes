/**
 * Formatea fechas ISO para mostrarlas al usuario.
 *
 * Responsable: Dev1 | Historia ClickUp: 2.3.2 | RF01
 *
 * TODO: Implementar formatearFecha(fechaIso).
 */

export function formatearFecha(fechaIso) {
  if (!fechaIso) return '';
  const fecha = new Date(fechaIso.length === 10 ? `${fechaIso}T00:00:00` : fechaIso);
  if (Number.isNaN(fecha.getTime())) return String(fechaIso);
  return new Intl.DateTimeFormat('es', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }).format(fecha);
}
