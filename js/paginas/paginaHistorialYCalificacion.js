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

function dibujarCalificacion(contenedor, respuesta) {
  if (respuesta.calificacion) {
    const comentario = respuesta.calificacion.comentario ? `: ${respuesta.calificacion.comentario}` : '';
    contenedor.append(crearElemento('p', `Calificacion ${respuesta.calificacion.puntuacion} de 5${comentario}`, 'calificacionRegistrada'));
    return;
  }
  crearWidgetCalificacion(contenedor, async (puntuacion, comentario) => {
    await calificarRespuesta(respuesta.id, puntuacion, comentario);
    await cargarHistorial(document.getElementById('campoIncidenteHistorial').value);
  });
}

function dibujarConsulta(consulta) {
  const tarjeta = crearElemento('article', undefined, 'tarjeta consultaHistorial');
  const encabezado = crearElemento('h3', `${formatearFecha(consulta.fecha)} - ${consulta.estado}`);
  tarjeta.append(encabezado, crearElemento('p', consulta.pregunta, 'preguntaHistorial'));
  if (consulta.respuesta) {
    const lineas = crearElemento('p', consulta.respuesta.respuesta, 'textoRespuesta');
    const fuentes = crearElemento('ul', undefined, 'listaFuentes');
    for (const fuente of consulta.respuesta.fuentes) {
      fuentes.append(crearElemento('li', `${fuente.tituloArticulo} (similitud ${fuente.porcentajeSimilitud} %)`));
    }
    tarjeta.append(lineas, crearElemento('h4', 'Fuentes'), fuentes);
    dibujarCalificacion(tarjeta, consulta.respuesta);
  } else {
    tarjeta.append(crearElemento('p', 'Sin respuesta registrada', 'mensajeVacio'));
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
