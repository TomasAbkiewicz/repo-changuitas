const pool = require('../db/pool');

// GET /categorias → lista de todas las categorías
async function listarCategorias(req, res) {
  const resultado = await pool.query('SELECT id, nombre FROM categoria ORDER BY id');
  res.json(resultado.rows);
}

module.exports = { listarCategorias };
