// Conexión a la base de datos PostgreSQL (Neon).
// Usamos un "pool": un grupo de conexiones que se reutilizan entre pedidos.
const { Pool } = require('pg');

// Neon exige conexión segura (SSL): eso ya viene indicado en la URL
// con "sslmode=require" o "sslmode=verify-full", así que acá alcanza con pasarle la URL.
// Funciona igual en la compu y en Render: en los dos lados la URL sale de DATABASE_URL.
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // Que la base use la hora de Buenos Aires: así NOW() y CURRENT_DATE
  // coinciden con el día de acá y no con la hora de Londres (UTC).
  options: '-c timezone=America/Argentina/Buenos_Aires',
});

module.exports = pool;
