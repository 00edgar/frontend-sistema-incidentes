function crearElemento(etiqueta, texto, clase) {
  const elemento = document.createElement(etiqueta);
  if (texto !== undefined) elemento.textContent = texto;
  if (clase) elemento.className = clase;
  return elemento;
}

function dibujarFuentes(fuentes) {
  const lista = crearElemento('ul', undefined, 'listaFuentes');
  for (const fuente of fuentes) {
    const porcentaje = Number(fuente.porcentajeSimilitud ?? Number(fuente.similitud) * 100).toFixed(1);
    lista.append(crearElemento('li', `${fuente.tituloArticulo ?? fuente.titulo ?? `Articulo ${fuente.idArticulo}`} (similitud ${porcentaje} %)`));
  }
  return lista;
}

export function textoEstadoConsulta(consulta) {
  if (!consulta) return 'No hay informacion de la consulta';
  if (consulta.estado === 'Pendiente') {
    return `La consulta #${consulta.id} quedo registrada y esta pendiente de respuesta. Puede revisarla mas tarde en el historial.`;
  }
  if (consulta.estado === 'Sin resultados') return 'No hay informacion suficiente en la base de conocimiento';
  if (consulta.estado === 'Error') return 'El asistente no pudo procesar la consulta';
  return '';
}

export function dibujarRespuestaAsistente(contenedor, consulta) {
  const respuesta = consulta?.respuesta;
  if (!respuesta) {
    contenedor.replaceChildren(crearElemento('p', textoEstadoConsulta(consulta), 'mensajeVacio'));
    return;
  }
  const elementos = [
    crearElemento('h2', 'Solucion sugerida'),
    crearElemento('p', respuesta.respuesta, 'textoRespuesta solucionSugerida'),
  ];
  if (respuesta.fuentes.length > 0) {
    elementos.push(crearElemento('h3', 'Fuentes consultadas'), dibujarFuentes(respuesta.fuentes));
  }
  contenedor.replaceChildren(...elementos);
}
