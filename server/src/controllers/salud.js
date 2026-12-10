const pool = require('../db/pool');

// GET /salud → dice si el servidor y la base andan.
// Sirve para dos cosas:
//  - Render la consulta cada tanto (health check) para saber si el servidor está vivo.
//  - Abrirla en el navegador "despierta" el servidor (el plan gratis se duerme sin uso).
// Si la base no responde, el SELECT falla, el error va al manejador central y devuelve 500.
async function verSalud(req, res) {
  await pool.query('SELECT 1');
  res.json({ ok: true });
}

module.exports = { verSalud };
