const pool = require('../db/pool');
const ErrorHttp = require('../utils/ErrorHttp');
const {
  validarTexto, validarId, validarPrecio, validarFecha,
} = require('../utils/validar');

// ¿Un usuario del barrio "miBarrioId" puede ver lo que publica alguien del barrio "otroBarrioId"?
// Sí, si es el mismo barrio o si son limítrofes (regla 1).
async function esBarrioVisible(miBarrioId, otroBarrioId) {
  if (miBarrioId === otroBarrioId) {
    return true;
  }
  const resultado = await pool.query(
    'SELECT 1 FROM barrio_limitrofe WHERE barrio_id = $1 AND limitrofe_id = $2',
    [miBarrioId, otroBarrioId]
  );
  return resultado.rows.length > 0;
}

// GET /changuitas?categoria=ID
// Changas abiertas (publicada o con_postulantes) de mi barrio y de los limítrofes,
// sin las mías. Cada una trae su barrio, si es limítrofe, la reputación de quien
// la publicó y cuántos se postularon (todo lo que muestra la tarjeta de la Home).
// No trae datos privados: nada de teléfono ni email.
async function listarChanguitas(req, res) {
  const usuario = req.usuario;

  // $1 = mi id, $2 = mi barrio
  const parametros = [usuario.id, usuario.barrioId];

  let sql = `
    SELECT c.id, c.titulo, c.descripcion, c.precio, c.estado,
           TO_CHAR(c.fecha, 'YYYY-MM-DD') AS fecha,
           TO_CHAR(c.creada_en, 'YYYY-MM-DD') AS "creadaEl",
           cat.id AS "categoriaId", cat.nombre AS categoria,
           u.id AS "solicitanteId", u.nombre AS "solicitanteNombre", u.apellido AS "solicitanteApellido",
           b.nombre AS barrio,
           (u.barrio_id <> $2) AS "esLimitrofe",
           (SELECT ROUND(AVG(puntaje), 1)::float FROM calificacion WHERE destinatario_id = u.id) AS reputacion,
           (SELECT COUNT(*)::int FROM postulacion p
             WHERE p.changuita_id = c.id AND p.estado <> 'retirada') AS "cantidadPostulantes"
    FROM changuita c
    JOIN usuario u ON u.id = c.solicitante_id
    JOIN barrio b ON b.id = u.barrio_id
    JOIN categoria cat ON cat.id = c.categoria_id
    WHERE c.estado IN ('publicada', 'con_postulantes')
      AND c.solicitante_id <> $1
      AND u.barrio_id IN (
        SELECT $2::int
        UNION
        SELECT limitrofe_id FROM barrio_limitrofe WHERE barrio_id = $2
      )`;

  // Filtro opcional por categoría: solo se agrega si vino en la URL
  if (req.query.categoria) {
    const categoriaId = validarId(req.query.categoria, 'categoria');
    parametros.push(categoriaId);
    sql += ` AND c.categoria_id = $${parametros.length}`;
  }

  sql += ' ORDER BY c.creada_en DESC';

  const resultado = await pool.query(sql, parametros);
  res.json(resultado.rows);
}

// POST /changuitas
// Body: { titulo, descripcion, categoriaId, fecha, precio }
async function publicarChanguita(req, res) {
  const datos = req.body || {};
  const titulo = validarTexto(datos.titulo, 'título', 5, 80);
  const descripcion = validarTexto(datos.descripcion, 'descripción', 10, 1000);
  const categoriaId = validarId(datos.categoriaId, 'categoría');
  const fecha = validarFecha(datos.fecha);
  const precio = validarPrecio(datos.precio);

  const categoria = await pool.query('SELECT id FROM categoria WHERE id = $1', [categoriaId]);
  if (categoria.rows.length === 0) {
    throw new ErrorHttp(400, 'La categoría elegida no existe');
  }

  // El estado arranca en 'publicada' (valor por defecto de la tabla)
  const resultado = await pool.query(
    `INSERT INTO changuita (titulo, descripcion, precio, fecha, solicitante_id, categoria_id)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id`,
    [titulo, descripcion, precio, fecha, req.usuario.id, categoriaId]
  );

  res.status(201).json({ id: resultado.rows[0].id });
}

// GET /changuitas/:id
// Detalle de una changa + esDuenio, cantidad de postulantes y mi postulación (si existe).
async function obtenerChanguita(req, res) {
  const id = validarId(req.params.id, 'id');
  const usuario = req.usuario;

  const resultado = await pool.query(
    `SELECT c.id, c.titulo, c.descripcion, c.precio, c.estado,
            TO_CHAR(c.fecha, 'YYYY-MM-DD') AS fecha,
            TO_CHAR(c.creada_en, 'YYYY-MM-DD') AS "creadaEl",
            cat.id AS "categoriaId", cat.nombre AS categoria,
            u.id AS "solicitanteId", u.nombre AS "solicitanteNombre", u.apellido AS "solicitanteApellido",
            u.barrio_id AS "barrioId", b.nombre AS barrio,
            (SELECT ROUND(AVG(puntaje), 1)::float FROM calificacion WHERE destinatario_id = u.id) AS reputacion,
            (SELECT COUNT(*)::int FROM calificacion WHERE destinatario_id = u.id) AS "cantidadCalificaciones",
            (SELECT COUNT(*)::int FROM postulacion p
              WHERE p.changuita_id = c.id AND p.estado <> 'retirada') AS "cantidadPostulantes",
            c.ayudante_id AS "ayudanteId", a.nombre AS "ayudanteNombre", a.apellido AS "ayudanteApellido"
     FROM changuita c
     JOIN usuario u ON u.id = c.solicitante_id
     JOIN barrio b ON b.id = u.barrio_id
     JOIN categoria cat ON cat.id = c.categoria_id
     LEFT JOIN usuario a ON a.id = c.ayudante_id   -- LEFT: si todavía no hay ayudante, viene null
     WHERE c.id = $1`,
    [id]
  );

  const changuita = resultado.rows[0];
  if (!changuita) {
    throw new ErrorHttp(404, 'La changa no existe');
  }

  // Mi postulación a esta changa (si me postulé)
  const postulacion = await pool.query(
    'SELECT id, estado, mensaje FROM postulacion WHERE changuita_id = $1 AND usuario_id = $2',
    [id, usuario.id]
  );
  const miPostulacion = postulacion.rows[0] || null;

  const esDuenio = changuita.solicitanteId === usuario.id;

  // ¿Ya califiqué en esta changa? (para mostrar o no el botón "Calificar")
  const calificacion = await pool.query(
    'SELECT id FROM calificacion WHERE changuita_id = $1 AND autor_id = $2',
    [id, usuario.id]
  );
  const yaCalifique = calificacion.rows.length > 0;

  // Regla 1: solo la ve el dueño, alguien que ya se postuló,
  // o alguien de un barrio que sea el mismo o limítrofe.
  if (!esDuenio && !miPostulacion) {
    const visible = await esBarrioVisible(usuario.barrioId, changuita.barrioId);
    if (!visible) {
      throw new ErrorHttp(403, 'Esta changa es de un barrio que no es el tuyo ni limítrofe');
    }
  }

  res.json({
    ...changuita,
    esLimitrofe: changuita.barrioId !== usuario.barrioId,
    esDuenio,
    miPostulacion,
    yaCalifique,
  });
}

// Desde qué estados se puede pasar a cada estado nuevo (tabla de la sección 4 del CLAUDE.md).
// Regla 9: no se puede cancelar una changa realizada o calificada.
const TRANSICIONES = {
  realizada: ['asignada'],
  cancelada: ['publicada', 'con_postulantes', 'asignada'],
};

// PATCH /changuitas/:id/estado
// Body: { estado: 'realizada' | 'cancelada' }. Solo el dueño (regla 6).
async function cambiarEstado(req, res) {
  const id = validarId(req.params.id, 'id');
  const nuevoEstado = (req.body || {}).estado;

  // Solo se aceptan estos dos estados: los demás los cambia el sistema solo
  if (!TRANSICIONES[nuevoEstado]) {
    throw new ErrorHttp(400, 'El estado tiene que ser "realizada" o "cancelada"');
  }

  const resultado = await pool.query(
    'SELECT solicitante_id AS "solicitanteId", estado FROM changuita WHERE id = $1',
    [id]
  );
  const changuita = resultado.rows[0];
  if (!changuita) {
    throw new ErrorHttp(404, 'La changa no existe');
  }
  if (changuita.solicitanteId !== req.usuario.id) {
    throw new ErrorHttp(403, 'Solo el dueño de la changa puede cambiar su estado');
  }

  // ¿Se puede pasar del estado actual al nuevo?
  if (!TRANSICIONES[nuevoEstado].includes(changuita.estado)) {
    throw new ErrorHttp(422, `Una changa "${changuita.estado}" no puede pasar a "${nuevoEstado}"`);
  }

  // El "AND estado = $3" evita pisar un cambio que haya pasado mientras tanto
  const actualizada = await pool.query(
    'UPDATE changuita SET estado = $2 WHERE id = $1 AND estado = $3',
    [id, nuevoEstado, changuita.estado]
  );
  if (actualizada.rowCount === 0) {
    throw new ErrorHttp(422, 'La changa cambió de estado mientras tanto. Volvé a intentarlo.');
  }

  res.json({ id, estado: nuevoEstado });
}

// GET /changuitas/:id/contacto
// Devuelve { nombre, telefono } de la OTRA parte de la changa, para hablar por WhatsApp:
//   - si lo pide el dueño    → los datos del ayudante
//   - si lo pide el ayudante → los datos del dueño
// Privacidad: el teléfono SOLO sale por acá, y solo entre dueño y ayudante elegido,
// cuando la changa está asignada o realizada.
async function obtenerContacto(req, res) {
  const id = validarId(req.params.id, 'id');
  const yo = req.usuario.id;

  const resultado = await pool.query(
    `SELECT solicitante_id AS "solicitanteId", ayudante_id AS "ayudanteId", estado
     FROM changuita WHERE id = $1`,
    [id]
  );
  const changuita = resultado.rows[0];
  if (!changuita) {
    throw new ErrorHttp(404, 'La changa no existe');
  }

  // ¿De quién son los datos que hay que devolver?
  let otroId;
  if (yo === changuita.solicitanteId) {
    otroId = changuita.ayudanteId;
  } else if (yo === changuita.ayudanteId) {
    otroId = changuita.solicitanteId;
  } else {
    throw new ErrorHttp(403, 'Solo el dueño y el ayudante elegido pueden ver el contacto');
  }

  if (changuita.estado !== 'asignada' && changuita.estado !== 'realizada') {
    throw new ErrorHttp(422, 'El contacto se comparte solo cuando la changa está asignada o realizada');
  }

  const otro = await pool.query('SELECT nombre, telefono FROM usuario WHERE id = $1', [otroId]);
  res.json(otro.rows[0]);
}

module.exports = {
  listarChanguitas, publicarChanguita, obtenerChanguita, cambiarEstado, obtenerContacto, esBarrioVisible,
};
