// GET /me → los datos del usuario que inició sesión.
// El middleware de auth ya lo buscó en la base y lo dejó en req.usuario.
async function obtenerMisDatos(req, res) {
  res.json(req.usuario);
}

module.exports = { obtenerMisDatos };
