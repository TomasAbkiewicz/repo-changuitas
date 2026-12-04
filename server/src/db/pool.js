// Conexión a la base de datos PostgreSQL (Neon).
// Usamos un "pool": un grupo de conexiones que se reutilizan entre pedidos.
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // Neon exige conexión segura (SSL)
  ssl: { rejectUnauthorized: false },
});

module.exports = pool;
