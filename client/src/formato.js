// Funciones para mostrar datos lindos en pantalla (precios, fechas, nombres).

const DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

// 15000 → "$15.000"
export function formatearPrecio(precio) {
  return '$' + precio.toLocaleString('es-AR');
}

// "2026-11-30" → "Sáb 30/11"
// (Armamos la fecha con sus partes para que no la corra la zona horaria)
export function formatearFecha(texto) {
  const [anio, mes, dia] = texto.split('-').map(Number);
  const fecha = new Date(anio, mes - 1, dia);
  return `${DIAS[fecha.getDay()]} ${dia}/${mes}`;
}

// "2026-11-26" → "26/11"
export function formatearDiaMes(texto) {
  const [, mes, dia] = texto.split('-').map(Number);
  return `${dia}/${mes}`;
}

// La fecha de hoy como "AAAA-MM-DD" (sirve para comparar y para el mínimo del input de fecha)
export function hoyComoTexto() {
  const hoy = new Date();
  const mes = String(hoy.getMonth() + 1).padStart(2, '0');
  const dia = String(hoy.getDate()).padStart(2, '0');
  return `${hoy.getFullYear()}-${mes}-${dia}`;
}

// ("Marta", "Gómez") → "Marta G."
export function nombreCorto(nombre, apellido) {
  return `${nombre} ${apellido.charAt(0)}.`;
}

// Elige siempre el mismo color de avatar para la misma persona (según su id)
export function colorDeAvatar(id) {
  const colores = ['rosa', 'lima', 'crema'];
  return colores[id % colores.length];
}

// 4.8 → "★ 4,8"   ·   null → "Sin calificaciones"
export function formatearReputacion(reputacion) {
  if (reputacion === null) {
    return 'Sin calificaciones';
  }
  return '★ ' + reputacion.toFixed(1).replace('.', ',');
}
