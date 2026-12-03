import { dibujarBarraNavegacion } from '../componentes/barraNavegacion.js';
import { describirErrorDeApi } from '../componentes/formularioIncidente.js';
import {
  cambiarEstadoArticulo,
  listarArticulos,
  reemplazarArticulo,
  registrarArticulo,
} from '../servicios/servicioArticulos.js';
import { formatearFecha } from '../utilidades/formateadorFechas.js';
import { normalizarArticulo, validarArticulo } from '../utilidades/validadorArticulo.js';

const CAMPOS = {
  titulo: 'campoTituloArticulo',
  problema: 'campoProblema',
  sintomas: 'campoSintomas',
  causa: 'campoCausa',
  solucion: 'campoSolucion',
  estado: 'campoEstadoArticulo',
};

const contenedorArticulos = document.getElementById('contenedorArticulos');
const formulario = document.getElementById('formularioArticulo');
const botonGuardar = document.getElementById('botonGuardarArticulo');
const botonCancelar = document.getElementById('botonCancelarEdicion');

function crearElemento(etiqueta, texto, clase) {
  const elemento = document.createElement(etiqueta);
  if (texto !== undefined) elemento.textContent = texto;
  if (clase) elemento.className = clase;
  return elemento;
}

function mostrarMensaje(identificador, texto, esError) {
  const mensaje = document.getElementById(identificador);
  mensaje.textContent = texto;
  mensaje.className = `mensajeEstado ${texto ? (esError ? 'mensajeError' : 'mensajeExito') : ''}`.trim();
}

function leerFormulario() {
  const valores = Object.fromEntries(Object.entries(CAMPOS).map(([nombre, id]) => [nombre, document.getElementById(id).value]));
  valores.verificado = document.getElementById('campoVerificado').checked;
  return valores;
}

function mostrarErrores(errores) {
  for (const [nombre, id] of Object.entries(CAMPOS)) {
    const campo = document.getElementById(id);
    document.getElementById(`error_${nombre}`).textContent = errores[nombre] ?? '';
    if (errores[nombre]) campo.setAttribute('aria-invalid', 'true');
    else campo.removeAttribute('aria-invalid');
  }
}

function salirDeEdicion() {
  formulario.reset();
  document.getElementById('campoIdArticulo').value = '';
  document.getElementById('tituloFormularioArticulo').textContent = 'Registrar articulo';
  botonGuardar.textContent = 'Registrar';
  botonCancelar.hidden = true;
  mostrarErrores({});
}

function editarArticulo(articulo) {
  document.getElementById('campoIdArticulo').value = String(articulo.id);
  for (const [nombre, id] of Object.entries(CAMPOS)) document.getElementById(id).value = articulo[nombre];
  document.getElementById('campoVerificado').checked = articulo.verificado;
  document.getElementById('tituloFormularioArticulo').textContent = `Editar articulo #${articulo.id}`;
  botonGuardar.textContent = 'Guardar cambios';
  botonCancelar.hidden = false;
  mostrarMensaje('mensajeFormularioArticulo', '', false);
  formulario.scrollIntoView({ behavior: 'smooth' });
}

async function aplicarCambio(articulo, cambios, descripcion) {
  try {
    await cambiarEstadoArticulo(articulo.id, cambios);
    await cargarArticulos();
    mostrarMensaje('mensajeListadoArticulos', `Articulo #${articulo.id}: ${descripcion}`, false);
  } catch (error) {
    mostrarMensaje('mensajeListadoArticulos', describirErrorDeApi(error, 'No se pudo actualizar el articulo'), true);
  }
}

function crearBoton(texto, alPulsar, secundario = true) {
  const boton = crearElemento('button', texto, secundario ? 'botonSecundario' : undefined);
  boton.type = 'button';
  boton.addEventListener('click', async () => {
    boton.disabled = true;
    try {
      await alPulsar();
    } finally {
      boton.disabled = false;
    }
  });
  return boton;
}

function dibujarArticulo(articulo) {
  const tarjeta = crearElemento('article', undefined, 'tarjeta tarjetaArticulo');
  const insignias = crearElemento('p', undefined, 'insigniasArticulo');
  insignias.append(
    crearElemento('span', articulo.estado, `insignia ${articulo.estado === 'Activo' ? 'insigniaActivo' : ''}`.trim()),
    ' ',
    crearElemento('span', articulo.verificado ? 'Verificado' : 'Sin verificar', `insignia ${articulo.verificado ? 'insigniaActivo' : ''}`.trim()),
    ' ',
    crearElemento('span', formatearFecha(articulo.fechaCreacion), 'textoSuave'),
  );
  const detalle = crearElemento('details');
  detalle.append(crearElemento('summary', 'Ver detalle'));
  for (const [nombre, titulo] of [['problema', 'Problema'], ['sintomas', 'Sintomas'], ['causa', 'Causa'], ['solucion', 'Solucion']]) {
    detalle.append(crearElemento('h4', titulo), crearElemento('p', articulo[nombre], 'textoRespuesta'));
  }
  const acciones = crearElemento('div', undefined, 'accionesFormulario');
  acciones.append(
    crearBoton('Editar', async () => editarArticulo(articulo)),
    crearBoton(articulo.verificado ? 'Quitar verificacion' : 'Verificar', () =>
      aplicarCambio(articulo, { verificado: !articulo.verificado }, articulo.verificado ? 'verificacion retirada' : 'verificado'),
    ),
    crearBoton(articulo.estado === 'Activo' ? 'Desactivar' : 'Activar', () =>
      aplicarCambio(
        articulo,
        { estado: articulo.estado === 'Activo' ? 'Inactivo' : 'Activo' },
        articulo.estado === 'Activo' ? 'desactivado' : 'activado',
      ),
    ),
  );
  tarjeta.append(crearElemento('h3', `#${articulo.id} ${articulo.titulo}`), insignias, detalle, acciones);
  return tarjeta;
}

async function cargarArticulos() {
  const filtros = {
    estado: document.getElementById('filtroEstadoArticulo').value,
    verificado: document.getElementById('filtroVerificado').value,
  };
  try {
    const articulos = await listarArticulos(filtros);
    mostrarMensaje('mensajeListadoArticulos', '', false);
    if (articulos.length === 0) {
      contenedorArticulos.replaceChildren(crearElemento('p', 'No hay articulos que coincidan con los filtros', 'mensajeVacio'));
      return;
    }
    contenedorArticulos.replaceChildren(
      crearElemento('p', articulos.length === 1 ? '1 articulo' : `${articulos.length} articulos`, 'resumenListado'),
      ...articulos.map(dibujarArticulo),
    );
  } catch (error) {
    contenedorArticulos.replaceChildren();
    mostrarMensaje('mensajeListadoArticulos', describirErrorDeApi(error, 'No se pudo cargar la base de conocimiento'), true);
  }
}

function conectarFormulario() {
  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    mostrarMensaje('mensajeFormularioArticulo', '', false);
    const valores = leerFormulario();
    const errores = validarArticulo(valores);
    mostrarErrores(errores);
    if (Object.keys(errores).length > 0) return;
    const idArticulo = document.getElementById('campoIdArticulo').value;
    botonGuardar.disabled = true;
    try {
      const articulo = idArticulo
        ? await reemplazarArticulo(idArticulo, normalizarArticulo(valores))
        : await registrarArticulo(normalizarArticulo(valores));
      salirDeEdicion();
      mostrarMensaje('mensajeFormularioArticulo', idArticulo ? `Articulo #${articulo.id} actualizado` : `Articulo registrado con el id ${articulo.id}`, false);
      await cargarArticulos();
    } catch (error) {
      mostrarMensaje('mensajeFormularioArticulo', describirErrorDeApi(error, 'No se pudo guardar el articulo'), true);
    } finally {
      botonGuardar.disabled = false;
    }
  });
  botonCancelar.addEventListener('click', salirDeEdicion);
  document.getElementById('formularioFiltrosArticulos').addEventListener('submit', (evento) => {
    evento.preventDefault();
    cargarArticulos();
  });
}

dibujarBarraNavegacion();
conectarFormulario();
cargarArticulos();
