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

module.exports = { limpiarTexto, validarTexto, validarEmail, validarPassword, validarId };
