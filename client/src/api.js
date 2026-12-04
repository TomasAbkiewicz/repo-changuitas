// Todas las llamadas a la API están en este archivo.
// La dirección del servidor sale de la variable VITE_API_URL (archivo .env del cliente).
const URL_API = import.meta.env.VITE_API_URL || 'http://localhost:3001';

// ---------- Token de sesión ----------
// Se guarda en localStorage para que la sesión siga abierta al recargar la página.
export function obtenerToken() {
  return localStorage.getItem('token');
}

export function guardarToken(token) {
  localStorage.setItem('token', token);
}

export function borrarToken() {
  localStorage.removeItem('token');
}

// ---------- Función base ----------
// Hace el fetch, convierte la respuesta a JSON y, si el servidor respondió
// con error, lanza ese mensaje. Si hay token, lo manda en el header.
async function pedir(ruta, opciones = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = obtenerToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const respuesta = await fetch(URL_API + ruta, { ...opciones, headers });
  const datos = await respuesta.json();

  if (!respuesta.ok) {
    // El servidor siempre manda los errores como { error: "mensaje" }
    throw new Error(datos.error || 'Ocurrió un error');
  }

  return datos;
}

// ---------- Barrios y categorías ----------
export function obtenerBarrios() {
  return pedir('/barrios');
}

export function obtenerCategorias() {
  return pedir('/categorias');
}

// ---------- Cuentas ----------
// datos = { nombre, apellido, email, password, barrioId }
// Devuelve { token, usuario }
export function registrarse(datos) {
  return pedir('/auth/registro', { method: 'POST', body: JSON.stringify(datos) });
}

// Devuelve { token, usuario }
export function ingresar(email, password) {
  return pedir('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
}

// Datos del usuario que inició sesión
export function obtenerMisDatos() {
  return pedir('/me');
}

// ---------- Changas ----------
// Changas abiertas de mi barrio y limítrofes. Si se pasa categoriaId, filtra por esa categoría.
export function obtenerChanguitas(categoriaId) {
  if (categoriaId) {
    return pedir(`/changuitas?categoria=${categoriaId}`);
  }
  return pedir('/changuitas');
}

export function obtenerChanguita(id) {
  return pedir(`/changuitas/${id}`);
}

// datos = { titulo, descripcion, categoriaId, fecha, precio }
// Devuelve { id } de la changa nueva
export function publicarChanguita(datos) {
  return pedir('/changuitas', { method: 'POST', body: JSON.stringify(datos) });
}

// ---------- Postulaciones ----------
// mensaje es opcional. Devuelve { id } de la postulación nueva
export function postularme(changuitaId, mensaje) {
  return pedir(`/changuitas/${changuitaId}/postulaciones`, {
    method: 'POST',
    body: JSON.stringify({ mensaje }),
  });
}

export function retirarPostulacion(postulacionId) {
  return pedir(`/postulaciones/${postulacionId}`, { method: 'DELETE' });
}

// Solo el dueño de la changa
export function obtenerPostulantes(changuitaId) {
  return pedir(`/changuitas/${changuitaId}/postulaciones`);
}

// Solo el dueño de la changa
export function elegirAyudante(changuitaId, postulacionId) {
  return pedir(`/changuitas/${changuitaId}/asignacion`, {
    method: 'POST',
    body: JSON.stringify({ postulacionId }),
  });
}
