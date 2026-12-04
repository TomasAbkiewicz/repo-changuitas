const pool = require('../db/pool');

// GET /barrios → lista de todos los barrios, ordenados por nombre.
// COLLATE "es-AR-x-icu" ordena como en castellano (si no, "Vélez" quedaría al final).
async function listarBarrios(req, res) {
  const resultado = await pool.query('SELECT id, nombre FROM barrio ORDER BY nombre COLLATE "es-AR-x-icu"');
  res.json(resultado.rows);
}

module.exports = { listarBarrios };
