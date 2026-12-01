/**
 * Cliente HTTP unico del frontend: envuelve fetch, convierte errores del backend en mensajes legibles.
 *
 * Responsable: Dev1 | Historia ClickUp: 2.3.1 | RF01
 *
 * TODO: Implementar solicitar(metodo, ruta, cuerpo) con manejo de errores JSON { error: { mensaje } }.
 */

import { URL_BASE_API } from './configuracionApi.js';

export async function solicitar(metodo, ruta, cuerpo) {
  const opciones = {
    method: metodo,
    headers: {
      'Accept': 'application/json'
    }
  };

  if (cuerpo !== undefined) {
    opciones.headers['Content-Type'] = 'application/json';
    opciones.body = JSON.stringify(cuerpo);
  }

  const respuesta = await fetch(`${URL_BASE_API}${ruta}`, opciones);

  if (!respuesta.ok) {
    let mensaje = `El servidor respondio con el estado ${respuesta.status}`;
    try {
      const contenido = await respuesta.json();
      mensaje = contenido?.error?.mensaje || contenido?.mensaje || mensaje;
    } catch (error) {
      // Se conserva el mensaje basado en el estado HTTP.
    }
    throw new Error(mensaje);
  }

  if (respuesta.status === 204) return null;
  return respuesta.json();
}
