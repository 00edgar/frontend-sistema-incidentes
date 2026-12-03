import { dibujarBarraNavegacion } from '../componentes/barraNavegacion.js';
import { llenarSelect } from '../componentes/opcionesSelect.js';
import { crearWidgetCalificacion } from '../componentes/widgetCalificacion.js';
import { formatearFecha } from '../utilidades/formateadorFechas.js';
import { calificarRespuesta, obtenerHistorial } from '../servicios/servicioHistorialYCalificacion.js';
import { listarIncidentes } from '../servicios/servicioIncidentes.js';

const contenedorHistorial = document.getElementById('contenedorHistorial');
const mensajeHistorial = document.getElementById('mensajeHistorial');

function crearElemento(etiqueta, texto, clase) {
  const elemento = document.createElement(etiqueta);
  if (texto !== undefined) elemento.textContent = texto;
  if (clase) elemento.className = clase;
  return elemento;
}

function mostrarMensaje(texto) {
  mensajeHistorial.textContent = texto;
  mensajeHistorial.className = `mensajeEstado ${texto ? 'mensajeError' : ''}`.trim();
}

function dibujarCalificacion(contenedor, consulta, respuesta) {
  if (respuesta.calificacion) {
    const comentario = respuesta.calificacion.comentario ? `: ${respuesta.calificacion.comentario}` : '';
    contenedor.append(crearElemento('p', `Calificacion ${respuesta.calificacion.puntuacion} de 5${comentario}`, 'calificacionRegistrada'));
    return;
  }
  crearWidgetCalificacion(contenedor, async (puntuacion, comentario) => {
    await calificarRespuesta(consulta.id, respuesta.id, puntuacion, comentario);
    await cargarHistorial(document.getElementById('campoIncidenteHistorial').value);
  });
}

function dibujarConsulta(consulta) {
  const tarjeta = crearElemento('article', undefined, 'tarjeta consultaHistorial');
  const encabezado = crearElemento('h3', `${formatearFecha(consulta.fecha)} - ${consulta.estado}`);
  tarjeta.append(encabezado, crearElemento('p', consulta.pregunta, 'preguntaHistorial'));
  for (const respuesta of consulta.respuestas) {
    const bloque = crearElemento('div', undefined, 'bloqueRespuesta');
    bloque.append(
      crearElemento('p', `Respuesta del ${formatearFecha(respuesta.fecha)}`, 'fechaRespuesta'),
      crearElemento('p', respuesta.respuesta, 'textoRespuesta'),
    );
    if (respuesta.fuentes.length > 0) {
      const fuentes = crearElemento('ul', undefined, 'listaFuentes');
      for (const fuente of respuesta.fuentes) {
        fuentes.append(crearElemento('li', `${fuente.tituloArticulo ?? fuente.titulo} (similitud ${fuente.porcentajeSimilitud ?? fuente.similitud} %)`));
      }
      bloque.append(crearElemento('h4', 'Fuentes'), fuentes);
    }
    dibujarCalificacion(bloque, consulta, respuesta);
    tarjeta.append(bloque);
  }
  if (consulta.respuestas.length === 0) {
    const texto = consulta.estado === 'Pendiente' ? 'Pendiente de respuesta del asistente' : 'Sin respuesta registrada';
    tarjeta.append(crearElemento('p', texto, 'mensajeVacio'));
  }
  return tarjeta;
}

async function cargarHistorial(idIncidente) {
  mostrarMensaje('');
  if (!idIncidente) {
    contenedorHistorial.replaceChildren();
    return;
  }
  try {
    const consultas = await obtenerHistorial(idIncidente);
    if (consultas.length === 0) {
      contenedorHistorial.replaceChildren(crearElemento('p', 'Este incidente no tiene consultas al asistente', 'mensajeVacio'));
      return;
    }
    contenedorHistorial.replaceChildren(...consultas.map(dibujarConsulta));
  } catch (error) {
    contenedorHistorial.replaceChildren();
    mostrarMensaje(error.message);
  }
}

async function iniciarPagina() {
  dibujarBarraNavegacion();
  const selector = document.getElementById('campoIncidenteHistorial');
  try {
    const incidentes = await listarIncidentes({});
    llenarSelect(selector, incidentes.map((incidente) => ({ valor: incidente.id, texto: `#${incidente.id} ${incidente.titulo}` })), 'Seleccione un incidente');
  } catch (error) {
    mostrarMensaje(error.message);
    return;
  }
  selector.addEventListener('change', () => cargarHistorial(selector.value));
  const preseleccionado = new URLSearchParams(location.search).get('idIncidente');
  if (preseleccionado) {
    selector.value = preseleccionado;
    await cargarHistorial(preseleccionado);
  }
}

iniciarPagina();
