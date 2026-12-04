// Error con código HTTP.
// En un controlador hacemos: throw new ErrorHttp(404, 'La changa no existe')
// y el manejador central (middlewares/errores.js) responde con ese status y mensaje.
class ErrorHttp extends Error {
  constructor(status, mensaje) {
    super(mensaje);
    this.status = status;
  }
}

module.exports = ErrorHttp;
