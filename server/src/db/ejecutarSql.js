// Script para crear las tablas y cargar los datos en la base.
// Uso: npm run db:crear   (corre schema.sql y después seed.sql)
// Lo hacemos con Node porque no hace falta tener instalado psql.
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const pool = require('./pool');

async function ejecutar() {
  // Los nombres de los archivos vienen como argumentos (ej: schema.sql seed.sql)
  const archivos = process.argv.slice(2);

  try {
    for (const archivo of archivos) {
      const sql = fs.readFileSync(path.join(__dirname, archivo), 'utf8');
      await pool.query(sql);
      console.log(`✔ ${archivo} ejecutado`);
    }
  } catch (error) {
    console.error('Error al ejecutar el SQL:', error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

ejecutar();
