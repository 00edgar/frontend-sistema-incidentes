import { formatearFecha } from '../utilidades/formateadorFechas.js';
import { ESTADOS_INCIDENTE } from '../utilidades/validadorIncidente.js';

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

export function crearSelectorEstado(incidente, alCambiarEstado) {
  const selector = document.createElement('select');
  selector.setAttribute('aria-label', `Cambiar estado del incidente ${incidente.id}`);
  for (const estado of ESTADOS_INCIDENTE) {
    const opcion = document.createElement('option');
    opcion.value = estado;
    opcion.textContent = estado;
    opcion.selected = estado === incidente.estado;
    selector.append(opcion);
  }
  selector.addEventListener('change', async () => {
    const nuevoEstado = selector.value;
    selector.disabled = true;
    try {
      await alCambiarEstado(incidente, nuevoEstado);
    } catch {
      selector.value = incidente.estado;
    } finally {
      selector.disabled = false;
    }
  });
  return selector;
}

function crearFila(incidente, nombresCategorias, nombresUsuarios, alCambiarEstado) {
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
  if (alCambiarEstado) fila.append(crearCelda(crearSelectorEstado(incidente, alCambiarEstado)));
  return fila;
}

export function dibujarTablaIncidentes(
  contenedor,
  incidentes,
  { nombresCategorias = new Map(), nombresUsuarios = new Map(), alCambiarEstado = null } = {},
) {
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
  for (const titulo of alCambiarEstado ? [...COLUMNAS, 'Cambiar estado'] : COLUMNAS) {
    const celda = document.createElement('th');
    celda.scope = 'col';
    celda.textContent = titulo;
    cabecera.append(celda);
  }
  const encabezado = document.createElement('thead');
  encabezado.append(cabecera);
  const cuerpo = document.createElement('tbody');
  cuerpo.append(...incidentes.map((incidente) => crearFila(incidente, nombresCategorias, nombresUsuarios, alCambiarEstado)));
  const tabla = document.createElement('table');
  tabla.append(encabezado, cuerpo);
  const envoltorio = document.createElement('div');
  envoltorio.className = 'tablaDesplazable';
  envoltorio.append(tabla);
  contenedor.replaceChildren(resumen, envoltorio);
}
