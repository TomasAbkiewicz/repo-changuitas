const pool = require('../db/pool');
const enTransaccion = require('../db/transaccion');
const ErrorHttp = require('../utils/ErrorHttp');
const { validarId, validarTextoOpcional } = require('../utils/validar');
const { esBarrioVisible } = require('./changuitas');

// Busca una changa con el barrio de quien la publicó. Si no existe → 404.
async function buscarChanguita(id) {
  const resultado = await pool.query(
    `SELECT c.id, c.estado, c.solicitante_id AS "solicitanteId", u.barrio_id AS "barrioId"
     FROM changuita c
     JOIN usuario u ON u.id = c.solicitante_id
     WHERE c.id = $1`,
    [id]
  );
  if (resultado.rows.length === 0) {
    throw new ErrorHttp(404, 'La changa no existe');
  }
  return resultado.rows[0];
}

// Igual que buscarChanguita, pero además exige que la changa sea mía (regla 6) → si no, 403.
async function buscarChanguitaPropia(id, usuarioId) {
  const changuita = await buscarChanguita(id);
  if (changuita.solicitanteId !== usuarioId) {
    throw new ErrorHttp(403, 'Solo el dueño de la changa puede hacer esto');
  }
  return changuita;
}

// POST /changuitas/:id/postulaciones
// Body: { mensaje? }
async function postularme(req, res) {
  const changuitaId = validarId(req.params.id, 'id');
  const mensaje = validarTextoOpcional((req.body || {}).mensaje, 'mensaje', 300);
  const usuario = req.usuario;

  const changuita = await buscarChanguita(changuitaId);

  // Regla 2: no te podés postular a una changa tuya
  if (changuita.solicitanteId === usuario.id) {
    throw new ErrorHttp(422, 'No te podés postular a una changa tuya');
  }

  // Regla 1: tiene que ser de mi barrio o de uno limítrofe
  const visible = await esBarrioVisible(usuario.barrioId, changuita.barrioId);
  if (!visible) {
    throw new ErrorHttp(403, 'Esta changa es de un barrio que no es el tuyo ni limítrofe');
  }

  // Regla 4: solo si está publicada o con postulantes
  if (changuita.estado !== 'publicada' && changuita.estado !== 'con_postulantes') {
    throw new ErrorHttp(422, 'Esta changa ya no recibe postulaciones');
  }

  // Regla 3: una sola postulación por changa (también lo controla el UNIQUE de la tabla)
  const repetida = await pool.query(
    'SELECT id FROM postulacion WHERE changuita_id = $1 AND usuario_id = $2',
    [changuitaId, usuario.id]
  );
  if (repetida.rows.length > 0) {
    throw new ErrorHttp(409, 'Ya te postulaste a esta changa');
  }

  const nuevaId = await enTransaccion(async (cliente) => {
    const insertada = await cliente.query(
      `INSERT INTO postulacion (changuita_id, usuario_id, mensaje)
       VALUES ($1, $2, $3)
       RETURNING id`,
      [changuitaId, usuario.id, mensaje]
    );
    // Con la primera postulación, la changa pasa de 'publicada' a 'con_postulantes'
    await cliente.query(
      "UPDATE changuita SET estado = 'con_postulantes' WHERE id = $1 AND estado = 'publicada'",
      [changuitaId]
    );
    return insertada.rows[0].id;
  });

  res.status(201).json({ id: nuevaId });
}

// DELETE /postulaciones/:id
// Retirar mi postulación (regla 5).
async function retirarPostulacion(req, res) {
  const postulacionId = validarId(req.params.id, 'id');

  const resultado = await pool.query(
    `SELECT p.id, p.usuario_id AS "usuarioId", p.estado, p.changuita_id AS "changuitaId",
            c.estado AS "estadoChanguita"
     FROM postulacion p
     JOIN changuita c ON c.id = p.changuita_id
     WHERE p.id = $1`,
    [postulacionId]
  );
  const postulacion = resultado.rows[0];
  if (!postulacion) {
    throw new ErrorHttp(404, 'La postulación no existe');
  }
  if (postulacion.usuarioId !== req.usuario.id) {
    throw new ErrorHttp(403, 'Esta postulación no es tuya');
  }

  // Regla 5: solo si está pendiente y la changa todavía no tiene ayudante
  if (postulacion.estado !== 'pendiente') {
    throw new ErrorHttp(422, 'Solo podés retirar una postulación pendiente');
  }
  if (postulacion.estadoChanguita !== 'publicada' && postulacion.estadoChanguita !== 'con_postulantes') {
    throw new ErrorHttp(422, 'Ya no podés retirarte: la changa ya tiene ayudante o terminó');
  }

  await enTransaccion(async (cliente) => {
    await cliente.query("UPDATE postulacion SET estado = 'retirada' WHERE id = $1", [postulacionId]);

    // Si no quedó ninguna postulación pendiente, la changa vuelve a 'publicada'
    await cliente.query(
      `UPDATE changuita SET estado = 'publicada'
       WHERE id = $1
         AND estado = 'con_postulantes'
         AND NOT EXISTS (
           SELECT 1 FROM postulacion WHERE changuita_id = $1 AND estado = 'pendiente'
         )`,
      [postulacion.changuitaId]
    );
  });

  res.json({ mensaje: 'Retiraste tu postulación' });
}

// GET /changuitas/:id/postulaciones
// Los postulantes de mi changa, con su reputación (solo el dueño).
async function listarPostulantes(req, res) {
  const changuitaId = validarId(req.params.id, 'id');
  await buscarChanguitaPropia(changuitaId, req.usuario.id);

  // Las retiradas no se muestran
  const resultado = await pool.query(
    `SELECT p.id, p.mensaje, p.estado,
            FLOOR(EXTRACT(EPOCH FROM (NOW() - p.creada_en)) / 60)::int AS "minutosDesde",
            u.id AS "usuarioId", u.nombre, u.apellido, b.nombre AS barrio,
            (SELECT ROUND(AVG(puntaje), 1)::float FROM calificacion WHERE destinatario_id = u.id) AS reputacion,
            (SELECT COUNT(*)::int FROM changuita h
              WHERE h.ayudante_id = u.id AND h.estado IN ('realizada', 'calificada')) AS "changasHechas"
     FROM postulacion p
     JOIN usuario u ON u.id = p.usuario_id
     JOIN barrio b ON b.id = u.barrio_id
     WHERE p.changuita_id = $1 AND p.estado <> 'retirada'
     ORDER BY p.creada_en`,
    [changuitaId]
  );

  res.json(resultado.rows);
}

// POST /changuitas/:id/asignacion
// Body: { postulacionId }. Elegir ayudante (reglas 6, 7 y 8).
async function elegirAyudante(req, res) {
  const changuitaId = validarId(req.params.id, 'id');
  const postulacionId = validarId((req.body || {}).postulacionId, 'postulacionId');

  const changuita = await buscarChanguitaPropia(changuitaId, req.usuario.id);
  if (changuita.estado !== 'con_postulantes') {
    throw new ErrorHttp(422, 'Solo podés elegir ayudante si la changa tiene postulantes y no elegiste a nadie');
  }

  // Regla 7: tiene que ser una postulación pendiente de ESTA changa
  const resultado = await pool.query(
    'SELECT id, usuario_id AS "usuarioId", estado FROM postulacion WHERE id = $1 AND changuita_id = $2',
    [postulacionId, changuitaId]
  );
  const postulacion = resultado.rows[0];
  if (!postulacion) {
    throw new ErrorHttp(404, 'Esa postulación no existe en esta changa');
  }
  if (postulacion.estado !== 'pendiente') {
    throw new ErrorHttp(422, 'Solo podés elegir a alguien con la postulación pendiente');
  }

  await enTransaccion(async (cliente) => {
    // La condición "AND estado = 'con_postulantes'" evita elegir dos veces
    // si llegan dos pedidos al mismo tiempo: el segundo no actualiza nada.
    const actualizada = await cliente.query(
      `UPDATE changuita SET estado = 'asignada', ayudante_id = $2
       WHERE id = $1 AND estado = 'con_postulantes'`,
      [changuitaId, postulacion.usuarioId]
    );
    if (actualizada.rowCount === 0) {
      throw new ErrorHttp(422, 'Ya elegiste a alguien para esta changa');
    }

    // Regla 8: la elegida pasa a 'seleccionada' y las otras pendientes a 'no_seleccionada'
    await cliente.query("UPDATE postulacion SET estado = 'seleccionada' WHERE id = $1", [postulacionId]);
    await cliente.query(
      `UPDATE postulacion SET estado = 'no_seleccionada'
       WHERE changuita_id = $1 AND id <> $2 AND estado = 'pendiente'`,
      [changuitaId, postulacionId]
    );
  });

  res.json({ mensaje: 'Elegiste ayudante' });
}

module.exports = { postularme, retirarPostulacion, listarPostulantes, elegirAyudante };
