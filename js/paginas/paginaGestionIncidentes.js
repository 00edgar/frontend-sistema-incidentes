import { dibujarBarraNavegacion } from '../componentes/barraNavegacion.js';
import { llenarSelect } from '../componentes/opcionesSelect.js';
import { dibujarTablaIncidentes } from '../componentes/tablaIncidentes.js';
import { conectarFormularioIncidente, mostrarMensajeFormulario, describirErrorDeApi } from '../componentes/formularioIncidente.js';
import { conectarFiltrosIncidentes, leerFiltros, mostrarMensajeListado } from '../componentes/filtrosIncidentes.js';
import { listarCategorias, listarUsuarios } from '../servicios/servicioCatalogos.js';
import { actualizarEstadoIncidente, listarIncidentes, registrarIncidente } from '../servicios/servicioIncidentes.js';
import { PRIORIDADES_INCIDENTE, ESTADOS_INCIDENTE } from '../utilidades/validadorIncidente.js';

const nombresCategorias = new Map();
const nombresUsuarios = new Map();
const contenedorTabla = document.getElementById('contenedorTablaIncidentes');

function opcionesDeTextos(textos) {
  return textos.map((texto) => ({ valor: texto, texto }));
}

async function cambiarEstado(incidente, nuevoEstado) {
  try {
    await actualizarEstadoIncidente(incidente.id, nuevoEstado);
    await cargarListado();
    mostrarMensajeListado(`Incidente ${incidente.id} actualizado a ${nuevoEstado}`, false);
  } catch (error) {
    mostrarMensajeListado(describirErrorDeApi(error, `No se pudo cambiar el estado del incidente ${incidente.id}`));
    throw error;
  }
}

async function cargarListado(filtros = leerFiltros()) {
  try {
    const incidentes = await listarIncidentes(filtros);
    dibujarTablaIncidentes(contenedorTabla, incidentes, { nombresCategorias, nombresUsuarios, alCambiarEstado: cambiarEstado });
    mostrarMensajeListado('');
  } catch (error) {
    contenedorTabla.replaceChildren();
    mostrarMensajeListado(describirErrorDeApi(error, 'No se pudo cargar el listado'));
  }
}

async function cargarListas() {
  llenarSelect(document.getElementById('campoPrioridad'), opcionesDeTextos(PRIORIDADES_INCIDENTE), 'Seleccione');
  llenarSelect(document.getElementById('filtroPrioridad'), opcionesDeTextos(PRIORIDADES_INCIDENTE), 'Todas');
  llenarSelect(document.getElementById('filtroEstado'), opcionesDeTextos(ESTADOS_INCIDENTE), 'Todos');
  try {
    const [categorias, usuarios] = await Promise.all([listarCategorias(), listarUsuarios()]);
    for (const categoria of categorias) nombresCategorias.set(categoria.id, categoria.nombre);
    for (const usuario of usuarios) nombresUsuarios.set(usuario.id, usuario.nombre);
    const opcionesCategorias = categorias.map((categoria) => ({ valor: categoria.id, texto: categoria.nombre }));
    llenarSelect(document.getElementById('campoCategoria'), opcionesCategorias, 'Seleccione');
    llenarSelect(document.getElementById('filtroCategoria'), opcionesCategorias, 'Todas');
    llenarSelect(
      document.getElementById('campoResponsable'),
      usuarios.map((usuario) => ({ valor: usuario.id, texto: usuario.nombre })),
      'Seleccione',
    );
  } catch (error) {
    mostrarMensajeFormulario(describirErrorDeApi(error, 'No se pudieron cargar las listas'), true);
  }
}

async function iniciarPagina() {
  dibujarBarraNavegacion();
  await cargarListas();
  conectarFormularioIncidente({
    alRegistrar: async (datos) => {
      const incidente = await registrarIncidente(datos);
      await cargarListado();
      return incidente;
    },
  });
  conectarFiltrosIncidentes({ alFiltrar: cargarListado });
  await cargarListado();
}

iniciarPagina();
