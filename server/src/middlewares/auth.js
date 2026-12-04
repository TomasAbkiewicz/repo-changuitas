// Middleware que protege las rutas: exige un token válido.
// Si el token está bien, carga el usuario en req.usuario y deja pasar.
const jwt = require('jsonwebtoken');
const ErrorHttp = require('../utils/ErrorHttp');
const { buscarUsuario } = require('../controllers/auth');

async function verificarToken(req, res, next) {
  // El token viene en el header así:  Authorization: Bearer <token>
  const encabezado = req.headers.authorization || '';
  const [tipo, token] = encabezado.split(' ');

  if (tipo !== 'Bearer' || !token) {
    throw new ErrorHttp(401, 'Tenés que iniciar sesión');
  }

  let datos;
  try {
    // Comprueba la firma y que no esté vencido. Si falla, lanza un error.
    datos = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    throw new ErrorHttp(401, 'La sesión no es válida o venció. Volvé a iniciar sesión');
  }

  // El usuario puede no existir más (por ejemplo, si se recargó la base)
  const usuario = await buscarUsuario(datos.id);
  if (!usuario) {
    throw new ErrorHttp(401, 'La sesión no es válida. Volvé a iniciar sesión');
  }

  req.usuario = usuario;
  next();
}

module.exports = verificarToken;
