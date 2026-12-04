const pool = require('../db/pool');
const enTransaccion = require('../db/transaccion');
const ErrorHttp = require('../utils/ErrorHttp');
const { validarId, validarTextoOpcional } = require('../utils/validar');

// POST /changuitas/:id/calificaciones
// Body: { puntaje, comentario? }. Reglas 10 y 11.
async function calificar(req, res) {
  const changuitaId = validarId(req.params.id, 'id');
  const datos = req.body || {};
  const yo = req.usuario.id;

  // Regla 11: puntaje entero de 1 a 5
  const puntaje = Number(datos.puntaje);
  if (!Number.isInteger(puntaje) || puntaje < 1 || puntaje > 5) {
    throw new ErrorHttp(400, 'El puntaje tiene que ser un número entero del 1 al 5');
  }
  const comentario = validarTextoOpcional(datos.comentario, 'comentario', 300);

  const resultado = await pool.query(
    `SELECT solicitante_id AS "solicitanteId", ayudante_id AS "ayudanteId", estado
     FROM changuita WHERE id = $1`,
    [changuitaId]
  );
  const changuita = resultado.rows[0];
  if (!changuita) {
    throw new ErrorHttp(404, 'La changa no existe');
  }

  // Regla 10: solo califican el dueño y el ayudante, cada uno al otro
  let destinatarioId;
  if (yo === changuita.solicitanteId) {
    destinatarioId = changuita.ayudanteId;
  } else if (yo === changuita.ayudanteId) {
    destinatarioId = changuita.solicitanteId;
  } else {
    throw new ErrorHttp(403, 'Solo pueden calificar el dueño y el ayudante de la changa');
  }

  // Regla 11: una sola vez por changa (también lo controla el UNIQUE de la tabla)
  const repetida = await pool.query(
    'SELECT id FROM calificacion WHERE changuita_id = $1 AND autor_id = $2',
    [changuitaId, yo]
  );
  if (repetida.rows.length > 0) {
    throw new ErrorHttp(409, 'Ya calificaste esta changa');
  }

  // Regla 10: solo se califica una changa realizada
  if (changuita.estado !== 'realizada') {
    throw new ErrorHttp(422, 'Solo se puede calificar una changa realizada');
  }

  const estadoFinal = await enTransaccion(async (cliente) => {
    // FOR UPDATE "bloquea" la changa hasta que termine la transacción.
    // Así, si los dos califican al mismo tiempo, el segundo espera al primero
    // y cuenta bien las calificaciones.
    await cliente.query('SELECT id FROM changuita WHERE id = $1 FOR UPDATE', [changuitaId]);

    await cliente.query(
      `INSERT INTO calificacion (changuita_id, autor_id, destinatario_id, puntaje, comentario)
       VALUES ($1, $2, $3, $4, $5)`,
      [changuitaId, yo, destinatarioId, puntaje, comentario]
    );

    // Cuando califican los dos, la changa pasa a 'calificada' (la cambia el sistema)
    const cuenta = await cliente.query(
      'SELECT COUNT(*)::int AS cantidad FROM calificacion WHERE changuita_id = $1',
      [changuitaId]
    );
    if (cuenta.rows[0].cantidad === 2) {
      await cliente.query("UPDATE changuita SET estado = 'calificada' WHERE id = $1", [changuitaId]);
      return 'calificada';
    }
    return 'realizada';
  });

  res.status(201).json({ estadoChanguita: estadoFinal });
}

module.exports = { calificar };
