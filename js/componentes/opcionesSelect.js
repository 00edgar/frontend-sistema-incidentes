export function llenarSelect(select, opciones, textoSinSeleccion) {
  const elementos = [];
  const opcionVacia = document.createElement('option');
  opcionVacia.value = '';
  opcionVacia.textContent = textoSinSeleccion;
  elementos.push(opcionVacia);
  for (const { valor, texto } of opciones) {
    const opcion = document.createElement('option');
    opcion.value = String(valor);
    opcion.textContent = texto;
    elementos.push(opcion);
  }
  select.replaceChildren(...elementos);
}
