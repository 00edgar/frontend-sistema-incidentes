function crearElemento(etiqueta, texto, clase) {
  const elemento = document.createElement(etiqueta);
  if (texto !== undefined) elemento.textContent = texto;
  if (clase) elemento.className = clase;
  return elemento;
}

function dibujarFuentes(fuentes) {
  const lista = crearElemento('ul', undefined, 'listaFuentes');
  for (const fuente of fuentes) {
    const porcentaje = Number(fuente.porcentajeSimilitud ?? fuente.similitud * 100).toFixed(1);
    lista.append(crearElemento('li', `${fuente.tituloArticulo ?? `Articulo ${fuente.idArticulo}`} (similitud ${porcentaje} %)`));
  }
  return lista;
}

export function dibujarRespuestaAsistente(contenedor, respuesta) {
  if (!respuesta || respuesta.estado === 'Sin resultados') {
    contenedor.replaceChildren(crearElemento('p', respuesta?.mensaje ?? 'No hay informacion suficiente', 'mensajeVacio'));
    return;
  }
  const pasos = crearElemento('ol', undefined, 'listaPasos');
  for (const paso of respuesta.respuesta.pasos) pasos.append(crearElemento('li', paso));
  contenedor.replaceChildren(
    crearElemento('h2', 'Solucion sugerida'),
    crearElemento('p', respuesta.respuesta.solucionSugerida, 'solucionSugerida'),
    crearElemento('h3', 'Pasos'),
    pasos,
    crearElemento('h3', 'Fuentes consultadas'),
    dibujarFuentes(respuesta.fuentes),
  );
}
