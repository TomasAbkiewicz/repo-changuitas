// Todas las llamadas a la API están en este archivo.
// La dirección del servidor sale de la variable VITE_API_URL (archivo .env del cliente).
const URL_API = import.meta.env.VITE_API_URL || 'http://localhost:3001';

// Función base: hace el fetch, convierte la respuesta a JSON
// y si el servidor respondió con error, lanza ese mensaje.
async function pedir(ruta, opciones = {}) {
  const respuesta = await fetch(URL_API + ruta, {
    ...opciones,
    headers: {
      'Content-Type': 'application/json',
      ...opciones.headers,
    },
  });

  const datos = await respuesta.json();

  if (!respuesta.ok) {
    // El servidor siempre manda los errores como { error: "mensaje" }
    throw new Error(datos.error || 'Ocurrió un error');
  }

  return datos;
}

export function obtenerBarrios() {
  return pedir('/barrios');
}

export function obtenerCategorias() {
  return pedir('/categorias');
}
