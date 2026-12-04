const pool = require('../db/pool');
const ErrorHttp = require('../utils/ErrorHttp');
const { validarId } = require('../utils/validar');
const { esBarrioVisible } = require('./changuitas');

// GET /usuarios/:id
// Perfil público: datos, reputación, métricas, comentarios y changas abiertas.
async function obtenerPerfil(req, res) {
  const id = validarId(req.params.id, 'id');

  // La reputación y las métricas no se guardan: se calculan con subconsultas
  const resultado = await pool.query(
    `SELECT u.id, u.nombre, u.apellido, u.barrio_id AS "barrioId", b.nombre AS barrio,
            TO_CHAR(u.creado_en, 'YYYY-MM') AS "desde",
            (SELECT ROUND(AVG(puntaje), 1)::float FROM calificacion WHERE destinatario_id = u.id) AS reputacion,
            (SELECT COUNT(*)::int FROM calificacion WHERE destinatario_id = u.id) AS "cantidadCalificaciones",
            (SELECT COUNT(*)::int FROM changuita WHERE solicitante_id = u.id) AS "changasPublicadas",
            (SELECT COUNT(*)::int FROM changuita
              WHERE ayudante_id = u.id AND estado IN ('realizada', 'calificada')) AS "changasHechas",
            (SELECT COUNT(*)::int FROM calificacion
              WHERE destinatario_id = u.id AND comentario IS NOT NULL) AS "cantidadComentarios"
     FROM usuario u
     JOIN barrio b ON b.id = u.barrio_id
     WHERE u.id = $1`,
    [id]
  );
  const perfil = resultado.rows[0];
  if (!perfil) {
    throw new ErrorHttp(404, 'El usuario no existe');
  }

  // Comentarios que le dejaron (los más nuevos primero)
  const comentarios = await pool.query(
    `SELECT cal.id, cal.puntaje, cal.comentario,
            TO_CHAR(cal.creada_en, 'YYYY-MM') AS mes,
            a.id AS "autorId", a.nombre AS "autorNombre", a.apellido AS "autorApellido",
            c.titulo AS changa
     FROM calificacion cal
     JOIN usuario a ON a.id = cal.autor_id
     JOIN changuita c ON c.id = cal.changuita_id
     WHERE cal.destinatario_id = $1 AND cal.comentario IS NOT NULL
     ORDER BY cal.creada_en DESC
     LIMIT 20`,
    [id]
  );

  // Changas abiertas: solo si es mi perfil o si su barrio es el mío o limítrofe (regla 1)
  let changasAbiertas = [];
  const esMiPerfil = id === req.usuario.id;
  if (esMiPerfil || (await esBarrioVisible(req.usuario.barrioId, perfil.barrioId))) {
    const abiertas = await pool.query(
      `SELECT c.id, c.titulo, c.precio, TO_CHAR(c.fecha, 'YYYY-MM-DD') AS fecha, cat.nombre AS categoria
       FROM changuita c
       JOIN categoria cat ON cat.id = c.categoria_id
       WHERE c.solicitante_id = $1 AND c.estado IN ('publicada', 'con_postulantes')
       ORDER BY c.fecha`,
      [id]
    );
    changasAbiertas = abiertas.rows;
  }

  res.json({ ...perfil, esMiPerfil, comentarios: comentarios.rows, changasAbiertas });
}

module.exports = { obtenerPerfil };
