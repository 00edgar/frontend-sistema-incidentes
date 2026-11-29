const ENLACES_NAVEGACION = [
  { ruta: 'index.html', texto: 'Inicio' },
  { ruta: 'paginas/gestionIncidentes.html', texto: 'Incidentes' },
  { ruta: 'paginas/asistenteRag.html', texto: 'Asistente IA' },
  { ruta: 'paginas/historialYCalificacion.html', texto: 'Historial' },
  { ruta: 'paginas/dashboardAnalitico.html', texto: 'Dashboard' },
];

export function construirHtmlNavegacion(rutaActual) {
  const base = rutaActual.includes('/paginas/') ? '../' : '';
  const nombreArchivoActual = rutaActual.split('/').pop() || 'index.html';
  const enlaces = ENLACES_NAVEGACION.map(({ ruta, texto }) => {
    const esActual = ruta.split('/').pop() === nombreArchivoActual;
    return `<a href="${base}${ruta}"${esActual ? ' aria-current="page"' : ''}>${texto}</a>`;
  }).join('\n      ');
  return `
    <nav class="barraNavegacion" aria-label="Principal">
      <span class="marcaSistema">Incidentes TI</span>
      ${enlaces}
    </nav>`;
}

export function dibujarBarraNavegacion() {
  const contenedor = document.getElementById('contenedorNavegacion');
  if (!contenedor) return;
  contenedor.innerHTML = construirHtmlNavegacion(location.pathname);
}
