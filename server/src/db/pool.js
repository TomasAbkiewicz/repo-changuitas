// Conexión a la base de datos PostgreSQL (Neon).
// Usamos un "pool": un grupo de conexiones que se reutilizan entre pedidos.
const { Pool } = require('pg');

// Neon exige conexión segura (SSL): eso ya viene indicado en la URL
// con "sslmode=verify-full", así que acá alcanza con pasarle la URL.
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

module.exports = pool;
