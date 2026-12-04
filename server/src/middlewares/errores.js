// Manejadores centrales de errores.
// Todas las respuestas de error tienen el mismo formato: { "error": "mensaje" }
const ErrorHttp = require('../utils/ErrorHttp');

// Se usa cuando ninguna ruta coincidió con el pedido
function rutaNoEncontrada(req, res) {
  res.status(404).json({ error: 'La ruta no existe' });
}

// Express llama a esta función cuando un controlador lanza un error.
// Tiene 4 parámetros: así Express sabe que es un manejador de errores.
function manejarErrores(error, req, res, next) {
  // Errores que lanzamos nosotros a propósito (400, 403, 404, etc.)
  if (error instanceof ErrorHttp) {
    return res.status(error.status).json({ error: error.message });
  }

  // El body llegó con un JSON mal escrito
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo del pedido no es un JSON válido' });
  }

  // Cualquier otro error: lo mostramos en la consola del servidor,
  // pero al cliente no le damos detalles internos.
  console.error(error);
  res.status(500).json({ error: 'Ocurrió un error inesperado en el servidor' });
}

module.exports = { rutaNoEncontrada, manejarErrores };
