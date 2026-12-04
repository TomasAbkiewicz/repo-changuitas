const pool = require('./pool');

// Ejecuta varias consultas como una sola transacción: o se guardan todas o ninguna.
// Ejemplo: al elegir ayudante cambian la changa y varias postulaciones;
// si una consulta falla a la mitad, el ROLLBACK deshace las anteriores.
//
// Uso:
//   await enTransaccion(async (cliente) => {
//     await cliente.query('UPDATE ...');
//     await cliente.query('UPDATE ...');
//   });
async function enTransaccion(funcion) {
  // Una transacción tiene que usar siempre la misma conexión, por eso pedimos un "cliente" al pool
  const cliente = await pool.connect();
  try {
    await cliente.query('BEGIN');
    const resultado = await funcion(cliente);
    await cliente.query('COMMIT');
    return resultado;
  } catch (error) {
    await cliente.query('ROLLBACK');
    throw error; // sigue hasta el manejador central de errores
  } finally {
    cliente.release(); // devolvemos la conexión al pool
  }
}

module.exports = enTransaccion;
