import { dibujarBarraNavegacion } from '../componentes/barraNavegacion.js';
import { llenarSelect } from '../componentes/opcionesSelect.js';
import { dibujarRespuestaAsistente } from '../componentes/vistaRespuestaAsistente.js';
import { esperarRespuestaConsulta, solicitarAsistencia } from '../servicios/servicioAsistenteInteligente.js';
import { listarIncidentes } from '../servicios/servicioIncidentes.js';

const MENSAJES_ESTADO = {
  Enviando: 'Registrando la consulta...',
  Pendiente: 'Consulta registrada, esperando la respuesta del asistente...',
  EnEspera: 'Consulta registrada y aun sin respuesta del asistente. Revise el historial mas tarde',
  Respondida: 'Consulta respondida',
  'Sin resultados': 'No hay informacion suficiente',
  Error: 'No se pudo obtener la orientacion',
};

export function validarConsulta({ idIncidente, pregunta }) {
  const errores = {};
  if (!String(idIncidente ?? '').trim()) errores.idIncidente = 'Seleccione un incidente';
  if (!String(pregunta ?? '').trim()) errores.pregunta = 'Escriba la pregunta';
  return errores;
}

function mostrarEstado(estado, detalle = '') {
  const contenedor = document.getElementById('contenedorEstadoConsulta');
  const texto = detalle ? `${MENSAJES_ESTADO[estado]}: ${detalle}` : MENSAJES_ESTADO[estado];
  contenedor.textContent = texto;
  contenedor.dataset.estado = estado;
  contenedor.className = `mensajeEstado ${estado === 'Error' ? 'mensajeError' : estado === 'Respondida' ? 'mensajeExito' : ''}`.trim();
}

function mostrarErrores(errores) {
  document.getElementById('errorCampoIncidente').textContent = errores.idIncidente ?? '';
  document.getElementById('errorCampoPregunta').textContent = errores.pregunta ?? '';
}

async function cargarIncidentes() {
  const selector = document.getElementById('campoIncidente');
  try {
    const incidentes = await listarIncidentes({});
    llenarSelect(selector, incidentes.map((incidente) => ({ valor: incidente.id, texto: `#${incidente.id} ${incidente.titulo}` })), 'Seleccione un incidente');
    const preseleccionado = new URLSearchParams(location.search).get('idIncidente');
    if (preseleccionado) selector.value = preseleccionado;
  } catch (error) {
    mostrarEstado('Error', error.message);
  }
}

function conectarFormulario() {
  const formulario = document.getElementById('formularioConsultaAsistente');
  const boton = document.getElementById('botonConsultar');
  const contenedorRespuesta = document.getElementById('contenedorRespuestaAsistente');
  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const valores = {
      idIncidente: document.getElementById('campoIncidente').value,
      pregunta: document.getElementById('campoPregunta').value,
    };
    const errores = validarConsulta(valores);
    mostrarErrores(errores);
    if (Object.keys(errores).length > 0) return;
    boton.disabled = true;
    contenedorRespuesta.replaceChildren();
    mostrarEstado('Enviando');
    try {
      const registrada = await solicitarAsistencia(valores.idIncidente, valores.pregunta.trim());
      document.getElementById('enlaceHistorial').href = `historialYCalificacion.html?idIncidente=${encodeURIComponent(valores.idIncidente)}`;
      document.getElementById('enlaceHistorial').hidden = false;
      mostrarEstado('Pendiente');
      dibujarRespuestaAsistente(contenedorRespuesta, registrada);
      const resultado = (await esperarRespuestaConsulta(valores.idIncidente, registrada.id)) ?? registrada;
      mostrarEstado(resultado.estado === 'Pendiente' ? 'EnEspera' : resultado.estado);
      dibujarRespuestaAsistente(contenedorRespuesta, resultado);
      document.getElementById('campoPregunta').value = '';
    } catch (error) {
      mostrarEstado('Error', error.message);
    } finally {
      boton.disabled = false;
    }
  });
}

dibujarBarraNavegacion();
conectarFormulario();
cargarIncidentes();
