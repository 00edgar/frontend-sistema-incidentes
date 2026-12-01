import { formatearFecha } from '../utilidades/formateadorFechas.js';

const COLUMNAS = ['Id', 'Titulo', 'Categoria', 'Prioridad', 'Estado', 'Responsable', 'Creado'];

export function describirCantidad(cantidad) {
  return cantidad === 1 ? '1 incidente' : `${cantidad} incidentes`;
}

function crearCelda(contenido) {
  const celda = document.createElement('td');
  if (contenido instanceof Node) {
    celda.append(contenido);
  } else {
    celda.textContent = contenido;
  }
  return celda;
}

function crearInsignia(texto, claseAdicional = '') {
  const insignia = document.createElement('span');
  insignia.className = `insignia ${claseAdicional}`.trim();
  insignia.textContent = texto;
  return insignia;
}

function crearFila(incidente, nombresCategorias, nombresUsuarios) {
  const fila = document.createElement('tr');
  fila.append(
    crearCelda(String(incidente.id)),
    crearCelda(incidente.titulo),
    crearCelda(nombresCategorias.get(incidente.idCategoria) ?? `Categoria ${incidente.idCategoria}`),
    crearCelda(crearInsignia(incidente.prioridad, `insigniaPrioridad${incidente.prioridad}`)),
    crearCelda(crearInsignia(incidente.estado)),
    crearCelda(nombresUsuarios.get(incidente.idUsuarioResponsable) ?? `Usuario ${incidente.idUsuarioResponsable}`),
    crearCelda(formatearFecha(incidente.fechaCreacion)),
  );
  return fila;
}

export function dibujarTablaIncidentes(contenedor, incidentes, { nombresCategorias = new Map(), nombresUsuarios = new Map() } = {}) {
  if (incidentes.length === 0) {
    const vacio = document.createElement('p');
    vacio.className = 'mensajeVacio';
    vacio.textContent = 'No hay incidentes que coincidan con los filtros';
    contenedor.replaceChildren(vacio);
    return;
  }
  const resumen = document.createElement('p');
  resumen.className = 'resumenListado';
  resumen.textContent = describirCantidad(incidentes.length);

  const cabecera = document.createElement('tr');
  for (const titulo of COLUMNAS) {
    const celda = document.createElement('th');
    celda.scope = 'col';
    celda.textContent = titulo;
    cabecera.append(celda);
  }
  const encabezado = document.createElement('thead');
  encabezado.append(cabecera);
  const cuerpo = document.createElement('tbody');
  cuerpo.append(...incidentes.map((incidente) => crearFila(incidente, nombresCategorias, nombresUsuarios)));
  const tabla = document.createElement('table');
  tabla.append(encabezado, cuerpo);
  const envoltorio = document.createElement('div');
  envoltorio.className = 'tablaDesplazable';
  envoltorio.append(tabla);
  contenedor.replaceChildren(resumen, envoltorio);
}
