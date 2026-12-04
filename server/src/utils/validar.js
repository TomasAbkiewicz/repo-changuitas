// Funciones para validar y limpiar los datos que manda el usuario.
// Si algo está mal, lanzan un ErrorHttp 400 con un mensaje en español.
const ErrorHttp = require('./ErrorHttp');

// Saca los espacios de los costados y reemplaza < y > para que nadie
// pueda meter código HTML en los textos que se guardan.
function limpiarTexto(texto) {
  return String(texto).trim().replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// ¿Vino vacío? (sin el campo, null, o solo espacios)
function estaVacio(valor) {
  return valor === undefined || valor === null || String(valor).trim() === '';
}

// Texto obligatorio, entre un mínimo y un máximo de caracteres.
// Devuelve el texto ya limpio.
function validarTexto(valor, nombreCampo, minimo, maximo) {
  if (estaVacio(valor)) {
    throw new ErrorHttp(400, `Falta el campo ${nombreCampo}`);
  }
  // Si mandan un objeto o una lista, String() lo convertiría en "[object Object]"
  if (typeof valor !== 'string') {
    throw new ErrorHttp(400, `El campo ${nombreCampo} tiene que ser un texto`);
  }
  const texto = limpiarTexto(valor);
  if (texto.length < minimo || texto.length > maximo) {
    throw new ErrorHttp(400, `El campo ${nombreCampo} tiene que tener entre ${minimo} y ${maximo} caracteres`);
  }
  return texto;
}

// Texto opcional (por ejemplo, el mensaje de una postulación).
// Si viene vacío devuelve null; si viene, lo limpia y controla el máximo.
function validarTextoOpcional(valor, nombreCampo, maximo) {
  if (estaVacio(valor)) {
    return null;
  }
  if (typeof valor !== 'string') {
    throw new ErrorHttp(400, `El campo ${nombreCampo} tiene que ser un texto`);
  }
  const texto = limpiarTexto(valor);
  if (texto.length > maximo) {
    throw new ErrorHttp(400, `El campo ${nombreCampo} puede tener como máximo ${maximo} caracteres`);
  }
  return texto;
}

// Email con formato algo@algo.algo. Lo devuelve en minúsculas.
function validarEmail(valor) {
  const email = validarTexto(valor, 'email', 3, 120).toLowerCase();
  const formato = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!formato.test(email)) {
    throw new ErrorHttp(400, 'El email no tiene un formato válido');
  }
  return email;
}

// Teléfono (obligatorio). Deja solo los dígitos y lo devuelve listo para WhatsApp,
// con el código de país adelante (54 = Argentina, 9 = celular):
//   "11 5555-5555"        → 10 dígitos           → se agrega 549 → "5491155555555"
//   "+54 9 11 5555-5555"  → ya tiene 549 y 13    → queda igual   → "5491155555555"
//   "54 11 5555-5555"     → 54 sin el 9, 12      → se agrega el 9 → "5491155555555"
// Cualquier otro caso → 400.
function normalizarTelefono(texto) {
  if (estaVacio(texto)) {
    throw new ErrorHttp(400, 'Falta el campo teléfono');
  }
  if (typeof texto !== 'string') {
    throw new ErrorHttp(400, 'El campo teléfono tiene que ser un texto');
  }

  // \D significa "todo lo que NO es un dígito": lo reemplazamos por nada
  const digitos = texto.replace(/\D/g, '');

  if (digitos.length === 10) {
    return '549' + digitos;
  }
  if (digitos.length === 13 && digitos.startsWith('549')) {
    return digitos;
  }
  if (digitos.length === 12 && digitos.startsWith('54') && !digitos.startsWith('549')) {
    return '549' + digitos.slice(2); // slice(2) = todo menos el "54" del principio
  }
  throw new ErrorHttp(400, 'El teléfono no es válido. Ejemplo: 11 5555-5555');
}

// Contraseña de al menos 8 caracteres (regla 14). No se limpia: se guarda hasheada.
// Máximo 72 porque bcrypt ignora lo que viene después del caracter 72.
function validarPassword(valor) {
  if (typeof valor !== 'string' || valor.length < 8) {
    throw new ErrorHttp(400, 'La contraseña tiene que tener al menos 8 caracteres');
  }
  if (valor.length > 72) {
    throw new ErrorHttp(400, 'La contraseña puede tener como máximo 72 caracteres');
  }
  return valor;
}

// Convierte a número entero. Acepta 5 o "5"; cualquier otra cosa (true, [5], "5.5", "abc") da null.
function aEntero(valor) {
  if (typeof valor !== 'number' && typeof valor !== 'string') {
    return null;
  }
  if (typeof valor === 'string' && valor.trim() === '') {
    return null;
  }
  const numero = Number(valor);
  return Number.isInteger(numero) ? numero : null;
}

// El número más grande que entra en una columna INT de Postgres
const MAXIMO_INT = 2147483647;

// Número entero positivo (para ids). Acepta "5" o 5.
function validarId(valor, nombreCampo) {
  const numero = aEntero(valor);
  if (numero === null || numero <= 0 || numero > MAXIMO_INT) {
    throw new ErrorHttp(400, `El campo ${nombreCampo} no es válido`);
  }
  return numero;
}

// Puntaje de una calificación: entero del 1 al 5 (regla 11).
function validarPuntaje(valor) {
  const puntaje = aEntero(valor);
  if (puntaje === null || puntaje < 1 || puntaje > 5) {
    throw new ErrorHttp(400, 'El puntaje tiene que ser un número entero del 1 al 5');
  }
  return puntaje;
}

// Precio: número entero mayor a 0 (regla 13).
// Le ponemos un tope para que no se pase del máximo que entra en un INT de Postgres.
function validarPrecio(valor) {
  const precio = aEntero(valor);
  if (precio === null || precio <= 0) {
    throw new ErrorHttp(400, 'El precio tiene que ser un número entero mayor a 0');
  }
  if (precio > 10000000) {
    throw new ErrorHttp(400, 'El precio no puede superar los $10.000.000');
  }
  return precio;
}

// Devuelve la fecha de hoy como texto 'AAAA-MM-DD' (hora local).
function hoyComoTexto() {
  const hoy = new Date();
  const mes = String(hoy.getMonth() + 1).padStart(2, '0');
  const dia = String(hoy.getDate()).padStart(2, '0');
  return `${hoy.getFullYear()}-${mes}-${dia}`;
}

// Fecha con formato 'AAAA-MM-DD', que exista y que no sea anterior a hoy (regla 12).
function validarFecha(valor) {
  const texto = typeof valor === 'string' ? valor : '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) {
    throw new ErrorHttp(400, 'La fecha tiene que tener el formato AAAA-MM-DD');
  }

  // Comprobamos que la fecha exista (por ejemplo, que no sea 31/02)
  const [anio, mes, dia] = texto.split('-').map(Number);
  const fecha = new Date(anio, mes - 1, dia);
  if (fecha.getFullYear() !== anio || fecha.getMonth() !== mes - 1 || fecha.getDate() !== dia) {
    throw new ErrorHttp(400, 'La fecha no es válida');
  }

  // Como las dos están en formato AAAA-MM-DD, se pueden comparar como texto
  if (texto < hoyComoTexto()) {
    throw new ErrorHttp(400, 'La fecha no puede ser anterior a hoy');
  }
  return texto;
}

module.exports = {
  limpiarTexto,
  validarTexto,
  validarTextoOpcional,
  validarEmail,
  normalizarTelefono,
  validarPassword,
  validarId,
  validarPuntaje,
  validarPrecio,
  validarFecha,
};
