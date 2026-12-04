// Funciones para validar y limpiar los datos que manda el usuario.
// Si algo está mal, lanzan un ErrorHttp 400 con un mensaje en español.
const ErrorHttp = require('./ErrorHttp');

// Saca los espacios de los costados y reemplaza < y > para que nadie
// pueda meter código HTML en los textos que se guardan.
function limpiarTexto(texto) {
  return String(texto).trim().replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Texto obligatorio, entre un mínimo y un máximo de caracteres.
// Devuelve el texto ya limpio.
function validarTexto(valor, nombreCampo, minimo, maximo) {
  if (valor === undefined || valor === null || String(valor).trim() === '') {
    throw new ErrorHttp(400, `Falta el campo ${nombreCampo}`);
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
  if (valor === undefined || valor === null || String(valor).trim() === '') {
    return null;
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

// Contraseña de al menos 8 caracteres (no se limpia: se guarda hasheada).
function validarPassword(valor) {
  if (typeof valor !== 'string' || valor.length < 8) {
    throw new ErrorHttp(400, 'La contraseña tiene que tener al menos 8 caracteres');
  }
  return valor;
}

// Número entero positivo (para ids). Acepta "5" o 5.
function validarId(valor, nombreCampo) {
  const numero = Number(valor);
  if (!Number.isInteger(numero) || numero <= 0) {
    throw new ErrorHttp(400, `El campo ${nombreCampo} no es válido`);
  }
  return numero;
}

// Precio: número entero mayor a 0 (regla 13).
// Le ponemos un tope para que no se pase del máximo que entra en un INT de Postgres.
function validarPrecio(valor) {
  const precio = Number(valor);
  if (!Number.isInteger(precio) || precio <= 0) {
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
  const texto = String(valor || '');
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
  limpiarTexto, validarTexto, validarTextoOpcional, validarEmail, validarPassword, validarId, validarPrecio, validarFecha,
};
