import { dibujarBarraNavegacion } from '../componentes/barraNavegacion.js';
import { dibujarTablaIncidentes } from '../componentes/tablaIncidentes.js';
import { ESTADOS_INCIDENTE, PRIORIDADES_INCIDENTE } from '../constantes/opcionesIncidente.js';
import { listarCategorias, listarUsuarios } from '../servicios/servicioCatalogos.js';
import { listarIncidentes, registrarIncidente } from '../servicios/servicioIncidentes.js';
import { convertirDatosParaApi, validarDatosIncidente } from '../utilidades/validadorIncidente.js';

const formularioIncidente = document.getElementById('formularioIncidente');
const botonRegistrar = document.getElementById('botonRegistrar');
const mensajeFormulario = document.getElementById('mensajeFormulario');
const formularioFiltros = document.getElementById('formularioFiltros');
const botonLimpiarFiltros = document.getElementById('botonLimpiarFiltros');
const mensajeListado = document.getElementById('mensajeListado');
const contenedorTablaIncidentes = document.getElementById('contenedorTablaIncidentes');

const catalogos = { nombresCategorias: {}, nombresUsuarios: {} };

function mostrarMensaje(elemento, texto, tipo) {
  elemento.textContent = texto;
  elemento.className = texto ? `mensajeEstado ${tipo === 'error' ? 'mensajeError' : 'mensajeExito'}` : 'mensajeEstado';
}

function llenarSelect(select, opciones, textoInicial) {
  select.replaceChildren(new Option(textoInicial, ''));
  for (const { valor, texto } of opciones) {
    select.append(new Option(texto, String(valor)));
  }
}

function describirError(error) {
  const lineas = [error.message];
  if (Array.isArray(error.detalles)) {
    for (const detalle of error.detalles) {
      if (detalle?.mensaje) lineas.push(detalle.campo ? `${detalle.campo}: ${detalle.mensaje}` : detalle.mensaje);
    }
  }
  return lineas.join(' ');
}

function limpiarErroresDeCampos() {
  for (const elementoError of formularioIncidente.querySelectorAll('[data-error-de]')) {
    elementoError.textContent = '';
  }
  for (const campo of formularioIncidente.querySelectorAll('[aria-invalid]')) {
    campo.removeAttribute('aria-invalid');
  }
}

function mostrarErroresDeCampos(errores) {
  limpiarErroresDeCampos();
  for (const [nombreCampo, mensaje] of Object.entries(errores)) {
    formularioIncidente.querySelector(`[data-error-de="${nombreCampo}"]`).textContent = mensaje;
    formularioIncidente.elements[nombreCampo].setAttribute('aria-invalid', 'true');
  }
  const primerCampoInvalido = formularioIncidente.querySelector('[aria-invalid="true"]');
  primerCampoInvalido?.focus();
}

function leerFiltros() {
  const datos = new FormData(formularioFiltros);
  return Object.fromEntries([...datos.entries()].filter(([, valor]) => String(valor).trim() !== ''));
}

async function cargarCatalogos() {
  const [resultadoCategorias, resultadoUsuarios] = await Promise.allSettled([listarCategorias(), listarUsuarios()]);
  const categorias = resultadoCategorias.status === 'fulfilled' ? resultadoCategorias.value : [];
  const usuarios = resultadoUsuarios.status === 'fulfilled' ? resultadoUsuarios.value : [];

  catalogos.nombresCategorias = Object.fromEntries(categorias.map((categoria) => [categoria.id, categoria.nombre]));
  catalogos.nombresUsuarios = Object.fromEntries(usuarios.map((usuario) => [usuario.id, usuario.nombre]));

  const opcionesCategorias = categorias.map((categoria) => ({ valor: categoria.id, texto: categoria.nombre }));
  llenarSelect(formularioIncidente.elements.idCategoria, opcionesCategorias, 'Seleccione una categoria');
  llenarSelect(formularioFiltros.elements.idCategoria, opcionesCategorias, 'Todas');
  llenarSelect(
    formularioIncidente.elements.idUsuarioResponsable,
    usuarios.map((usuario) => ({ valor: usuario.id, texto: usuario.nombre })),
    'Seleccione un responsable',
  );

  const fallos = [resultadoCategorias, resultadoUsuarios].filter((resultado) => resultado.status === 'rejected');
  if (fallos.length > 0) {
    mostrarMensaje(mensajeFormulario, `No se pudieron cargar las listas del formulario. ${describirError(fallos[0].reason)}`, 'error');
  }
}

async function cargarIncidentes() {
  const filtros = leerFiltros();
  if (filtros.fechaDesde && filtros.fechaHasta && filtros.fechaDesde > filtros.fechaHasta) {
    mostrarMensaje(mensajeListado, 'La fecha inicial no puede ser posterior a la fecha final.', 'error');
    return;
  }
  mostrarMensaje(mensajeListado, '', 'exito');
  contenedorTablaIncidentes.setAttribute('aria-busy', 'true');
  try {
    const incidentes = await listarIncidentes(filtros);
    dibujarTablaIncidentes(contenedorTablaIncidentes, incidentes, catalogos);
  } catch (error) {
    contenedorTablaIncidentes.replaceChildren();
    mostrarMensaje(mensajeListado, `No se pudo cargar el listado. ${describirError(error)}`, 'error');
  } finally {
    contenedorTablaIncidentes.removeAttribute('aria-busy');
  }
}

async function alEnviarFormulario(evento) {
  evento.preventDefault();
  mostrarMensaje(mensajeFormulario, '', 'exito');

  const { valido, errores, datos } = validarDatosIncidente(Object.fromEntries(new FormData(formularioIncidente)));
  if (!valido) {
    mostrarErroresDeCampos(errores);
    return;
  }
  limpiarErroresDeCampos();

  botonRegistrar.disabled = true;
  try {
    const incidente = await registrarIncidente(convertirDatosParaApi(datos));
    mostrarMensaje(mensajeFormulario, `Incidente registrado${incidente?.id ? ` con el id ${incidente.id}` : ''}.`, 'exito');
    formularioIncidente.reset();
    await cargarIncidentes();
  } catch (error) {
    mostrarMensaje(mensajeFormulario, `No se pudo registrar el incidente. ${describirError(error)}`, 'error');
  } finally {
    botonRegistrar.disabled = false;
  }
}

function alLimpiarFiltros() {
  formularioFiltros.reset();
  cargarIncidentes();
}

async function iniciarPagina() {
  dibujarBarraNavegacion();
  llenarSelect(
    formularioIncidente.elements.prioridad,
    PRIORIDADES_INCIDENTE.map((prioridad) => ({ valor: prioridad, texto: prioridad })),
    'Seleccione una prioridad',
  );
  llenarSelect(
    formularioFiltros.elements.prioridad,
    PRIORIDADES_INCIDENTE.map((prioridad) => ({ valor: prioridad, texto: prioridad })),
    'Todas',
  );
  llenarSelect(
    formularioFiltros.elements.estado,
    ESTADOS_INCIDENTE.map((estado) => ({ valor: estado, texto: estado })),
    'Todos',
  );

  formularioIncidente.addEventListener('submit', alEnviarFormulario);
  formularioFiltros.addEventListener('submit', (evento) => {
    evento.preventDefault();
    cargarIncidentes();
  });
  botonLimpiarFiltros.addEventListener('click', alLimpiarFiltros);

  await cargarCatalogos();
  await cargarIncidentes();
}

iniciarPagina();
