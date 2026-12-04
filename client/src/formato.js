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

// Minutos que pasaron → "hace 20 minutos", "hace 3 horas", "hace 2 días"
export function formatearHace(minutos) {
  if (minutos < 1) {
    return 'recién';
  }
  if (minutos < 60) {
    return minutos === 1 ? 'hace 1 minuto' : `hace ${minutos} minutos`;
  }
  const horas = Math.floor(minutos / 60);
  if (horas < 24) {
    return horas === 1 ? 'hace 1 hora' : `hace ${horas} horas`;
  }
  const dias = Math.floor(horas / 24);
  return dias === 1 ? 'hace 1 día' : `hace ${dias} días`;
}

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio',
  'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

// "2026-03" → "marzo 2026"
export function formatearMesAnio(texto) {
  const [anio, mes] = texto.split('-').map(Number);
  return `${MESES[mes - 1]} ${anio}`;
}

// "2026-11" → "nov 2026" (versión corta, para los comentarios)
export function formatearMesCorto(texto) {
  const [anio, mes] = texto.split('-').map(Number);
  return `${MESES[mes - 1].slice(0, 3)} ${anio}`;
}

// 4.8 → "4,8" (el número solo, sin estrella)
export function formatearPuntaje(numero) {
  return numero.toFixed(1).replace('.', ',');
}

// 4.8 → "★ 4,8"   ·   null → "Sin calificaciones"
export function formatearReputacion(reputacion) {
  if (reputacion === null) {
    return 'Sin calificaciones';
  }
  return '★ ' + reputacion.toFixed(1).replace('.', ',');
}
