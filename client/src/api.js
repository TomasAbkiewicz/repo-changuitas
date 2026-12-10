// Todas las llamadas a la API están en este archivo.
// La dirección del servidor sale de la variable VITE_API_URL:
//  - en la compu, del archivo client/.env (http://localhost:3001);
//  - en Vercel, de la variable cargada en el panel (la URL de Render).
// Le sacamos la "/" del final por si quedó pegada, así no queda "//changuitas".
const URL_API = (import.meta.env.VITE_API_URL || 'http://localhost:3001').replace(/\/$/, '');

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

  let respuesta;
  try {
    respuesta = await fetch(URL_API + ruta, { ...opciones, headers });
  } catch {
    // fetch solo falla así cuando no hay conexión o el servidor está apagado
    throw new Error('No se pudo conectar con el servidor. Revisá tu conexión e intentá de nuevo.');
  }

  // Si teníamos sesión y el servidor dice 401, el token venció o ya no sirve:
  // lo borramos y volvemos a la pantalla de ingreso.
  if (respuesta.status === 401 && token) {
    borrarToken();
    window.location.href = '/ingresar';
  }

  let datos;
  try {
    datos = await respuesta.json();
  } catch {
    // La respuesta no era JSON (por ejemplo, una página de error del hosting)
    datos = {};
  }

  if (!respuesta.ok) {
    // El servidor siempre manda los errores como { error: "mensaje" }
    throw new Error(datos.error || 'Ocurrió un error. Intentá de nuevo.');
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
// datos = { nombre, apellido, email, telefono, password, barrioId }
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

// ---------- Cierre de una changa ----------
// estado: 'realizada' o 'cancelada' (solo el dueño)
export function cambiarEstado(changuitaId, estado) {
  return pedir(`/changuitas/${changuitaId}/estado`, {
    method: 'PATCH',
    body: JSON.stringify({ estado }),
  });
}

// Nombre y teléfono de la otra parte (solo dueño y ayudante elegido,
// con la changa asignada o realizada). Devuelve { nombre, telefono }
export function obtenerContacto(changuitaId) {
  return pedir(`/changuitas/${changuitaId}/contacto`);
}

// puntaje: 1 a 5. comentario es opcional
export function calificar(changuitaId, puntaje, comentario) {
  return pedir(`/changuitas/${changuitaId}/calificaciones`, {
    method: 'POST',
    body: JSON.stringify({ puntaje, comentario }),
  });
}

// ---------- Perfiles ----------
// Perfil público de cualquier usuario (reputación, métricas, comentarios y changas abiertas)
export function obtenerPerfil(usuarioId) {
  return pedir(`/usuarios/${usuarioId}`);
}

// datos = { nombre, apellido, email, telefono, barrioId, passwordActual?, passwordNueva? }
// Devuelve mis datos actualizados
export function actualizarMisDatos(datos) {
  return pedir('/me', { method: 'PUT', body: JSON.stringify(datos) });
}

// tipo: 'publicadas' o 'postulaciones'
export function obtenerMisChanguitas(tipo) {
  return pedir(`/me/changuitas?tipo=${tipo}`);
}
