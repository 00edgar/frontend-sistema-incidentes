import { validarIncidente, normalizarIncidente } from '../utilidades/validadorIncidente.js';

const CAMPOS = [
  { nombre: 'titulo', identificador: 'campoTitulo' },
  { nombre: 'descripcion', identificador: 'campoDescripcion' },
  { nombre: 'idCategoria', identificador: 'campoCategoria' },
  { nombre: 'prioridad', identificador: 'campoPrioridad' },
  { nombre: 'idUsuarioResponsable', identificador: 'campoResponsable' },
];

export function leerValoresFormulario() {
  return Object.fromEntries(CAMPOS.map(({ nombre, identificador }) => [nombre, document.getElementById(identificador).value]));
}

export function mostrarErroresDeCampos(errores) {
  let primerCampoInvalido = null;
  for (const { nombre, identificador } of CAMPOS) {
    const campo = document.getElementById(identificador);
    const mensaje = errores[nombre] ?? '';
    document.getElementById(`error_${identificador}`).textContent = mensaje;
    if (mensaje) {
      campo.setAttribute('aria-invalid', 'true');
      primerCampoInvalido ??= campo;
    } else {
      campo.removeAttribute('aria-invalid');
    }
  }
  primerCampoInvalido?.focus();
}

export function mostrarMensajeFormulario(texto, esError) {
  const mensaje = document.getElementById('mensajeFormulario');
  mensaje.textContent = texto;
  mensaje.className = `mensajeEstado ${texto ? (esError ? 'mensajeError' : 'mensajeExito') : ''}`.trim();
}

export function limpiarFormulario() {
  document.getElementById('formularioIncidente').reset();
  mostrarErroresDeCampos({});
}

export function describirErrorDeApi(error, introduccion) {
  const lineas = [`${introduccion}: ${error.message}`];
  for (const detalle of error.detalles ?? []) {
    lineas.push(typeof detalle === 'string' ? detalle : `${detalle.campo}: ${detalle.mensaje}`);
  }
  return lineas.join('\n');
}

export function conectarFormularioIncidente({ alRegistrar }) {
  const formulario = document.getElementById('formularioIncidente');
  const boton = document.getElementById('botonRegistrar');
  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    mostrarMensajeFormulario('', false);
    const valores = leerValoresFormulario();
    const errores = validarIncidente(valores);
    mostrarErroresDeCampos(errores);
    if (Object.keys(errores).length > 0) {
      return;
    }
    boton.disabled = true;
    try {
      const incidente = await alRegistrar(normalizarIncidente(valores));
      limpiarFormulario();
      mostrarMensajeFormulario(`Incidente registrado con el id ${incidente.id}`, false);
    } catch (error) {
      mostrarMensajeFormulario(describirErrorDeApi(error, 'No se pudo registrar el incidente'), true);
    } finally {
      boton.disabled = false;
    }
  });
}
