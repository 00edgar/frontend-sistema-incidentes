const TEXTO_SIN_FECHA = '-';

export function formatearFecha(fechaIso, zonaHoraria) {
  if (!fechaIso) return TEXTO_SIN_FECHA;
  const fecha = new Date(fechaIso);
  if (Number.isNaN(fecha.getTime())) return TEXTO_SIN_FECHA;

  const partes = new Intl.DateTimeFormat('es-MX', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: zonaHoraria,
  }).formatToParts(fecha);
  const valor = (tipo) => partes.find((parte) => parte.type === tipo).value;

  return `${valor('day')}/${valor('month')}/${valor('year')} ${valor('hour')}:${valor('minute')}`;
}
