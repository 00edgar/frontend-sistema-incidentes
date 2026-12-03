const PUNTUACIONES = [1, 2, 3, 4, 5];

export function validarCalificacion(puntuacion) {
  return Number.isInteger(puntuacion) && puntuacion >= 1 && puntuacion <= 5 ? '' : 'Seleccione una puntuacion de 1 a 5';
}

export function crearWidgetCalificacion(contenedor, alCalificar) {
  const formulario = document.createElement('form');
  formulario.className = 'widgetCalificacion';
  formulario.noValidate = true;

  const grupo = document.createElement('fieldset');
  const leyenda = document.createElement('legend');
  leyenda.textContent = 'Calificar respuesta';
  grupo.append(leyenda);
  const nombre = `puntuacion_${Math.random().toString(36).slice(2)}`;
  for (const puntuacion of PUNTUACIONES) {
    const etiqueta = document.createElement('label');
    etiqueta.className = 'opcionPuntuacion';
    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = nombre;
    radio.value = String(puntuacion);
    etiqueta.append(radio, ` ${puntuacion}`);
    grupo.append(etiqueta);
  }

  const comentario = document.createElement('textarea');
  comentario.maxLength = 500;
  comentario.placeholder = 'Comentario (opcional)';
  comentario.setAttribute('aria-label', 'Comentario');
  const mensaje = document.createElement('p');
  mensaje.className = 'mensajeEstado';
  mensaje.setAttribute('role', 'status');
  const boton = document.createElement('button');
  boton.type = 'submit';
  boton.textContent = 'Enviar calificacion';

  formulario.append(grupo, comentario, boton, mensaje);
  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const elegida = formulario.querySelector('input[type="radio"]:checked');
    const puntuacion = elegida ? Number(elegida.value) : null;
    const problema = validarCalificacion(puntuacion);
    if (problema) {
      mensaje.textContent = problema;
      mensaje.className = 'mensajeEstado mensajeError';
      return;
    }
    boton.disabled = true;
    try {
      await alCalificar(puntuacion, comentario.value);
      mensaje.textContent = 'Calificacion registrada';
      mensaje.className = 'mensajeEstado mensajeExito';
    } catch (error) {
      mensaje.textContent = error.message;
      mensaje.className = 'mensajeEstado mensajeError';
      boton.disabled = false;
    }
  });
  contenedor.append(formulario);
  return formulario;
}
