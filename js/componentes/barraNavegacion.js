const OPCIONES_NAVEGACION = [
  { texto: 'Inicio', ruta: 'index.html' },
  { texto: 'Incidentes', ruta: 'paginas/gestionIncidentes.html' },
  { texto: 'Asistente inteligente', ruta: 'paginas/asistenteRag.html' },
  { texto: 'Historial', ruta: 'paginas/historialYCalificacion.html' },
  { texto: 'Base de conocimiento', ruta: 'paginas/baseConocimiento.html' },
  { texto: 'Dashboard', ruta: 'paginas/dashboardAnalitico.html' },
];

function esPaginaActual(rutaOpcion, rutaActual) {
  const archivoOpcion = rutaOpcion.split('/').pop();
  const archivoActual = rutaActual.split('/').pop() || 'index.html';
  return archivoOpcion === archivoActual;
}

export function dibujarBarraNavegacion() {
  const contenedor = document.getElementById('contenedorNavegacion');
  if (!contenedor) return;
  const prefijo = location.pathname.includes('/paginas/') ? '../' : '';
  const navegacion = document.createElement('nav');
  navegacion.className = 'barraNavegacion';
  navegacion.setAttribute('aria-label', 'Navegacion principal');
  for (const opcion of OPCIONES_NAVEGACION) {
    const enlace = document.createElement('a');
    enlace.href = `${prefijo}${opcion.ruta}`;
    enlace.textContent = opcion.texto;
    if (esPaginaActual(opcion.ruta, location.pathname)) {
      enlace.setAttribute('aria-current', 'page');
    }
    navegacion.append(enlace);
  }
  contenedor.replaceChildren(navegacion);
}
