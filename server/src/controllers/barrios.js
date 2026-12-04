const pool = require('../db/pool');

// GET /barrios → lista de todos los barrios, ordenados por nombre
async function listarBarrios(req, res) {
  const resultado = await pool.query('SELECT id, nombre FROM barrio ORDER BY nombre');
  res.json(resultado.rows);
}

module.exports = { listarBarrios };
