const bcrypt = require('bcrypt');
const pool = require('../db/pool');
const ErrorHttp = require('../utils/ErrorHttp');
const {
  validarTexto, validarTextoOpcional, validarEmail, validarPassword, validarId,
} = require('../utils/validar');
const { buscarUsuario } = require('./auth');

// GET /me → los datos del usuario que inició sesión.
// El middleware de auth ya lo buscó en la base y lo dejó en req.usuario.
async function obtenerMisDatos(req, res) {
  res.json(req.usuario);
}

// PUT /me
// Body: { nombre, apellido, email, telefono?, barrioId, passwordActual?, passwordNueva? }
// Para cambiar la contraseña hay que mandar la actual.
async function actualizarMisDatos(req, res) {
  const datos = req.body || {};
  const yo = req.usuario.id;

  const nombre = validarTexto(datos.nombre, 'nombre', 1, 60);
  const apellido = validarTexto(datos.apellido, 'apellido', 1, 60);
  const email = validarEmail(datos.email);
  const telefono = validarTextoOpcional(datos.telefono, 'teléfono', 30);
  const barrioId = validarId(datos.barrioId, 'barrio');

  const barrio = await pool.query('SELECT id FROM barrio WHERE id = $1', [barrioId]);
  if (barrio.rows.length === 0) {
    throw new ErrorHttp(400, 'El barrio elegido no existe');
  }

  // El email no puede ser de OTRA cuenta (el mío propio sí, obvio)
  const existente = await pool.query('SELECT id FROM usuario WHERE email = $1 AND id <> $2', [email, yo]);
  if (existente.rows.length > 0) {
    throw new ErrorHttp(409, 'Ya existe una cuenta con ese email');
  }

  // Cambio de contraseña (solo si mandó una nueva). Se revisa ANTES de guardar nada,
  // así, si la contraseña actual está mal, no queda nada cambiado a medias.
  let nuevoHash = null;
  if (datos.passwordNueva) {
    const passwordNueva = validarPassword(datos.passwordNueva);
    if (!datos.passwordActual) {
      throw new ErrorHttp(400, 'Para cambiar la contraseña tenés que escribir la actual');
    }
    const fila = await pool.query('SELECT password_hash FROM usuario WHERE id = $1', [yo]);
    const coincide = await bcrypt.compare(String(datos.passwordActual), fila.rows[0].password_hash);
    if (!coincide) {
      throw new ErrorHttp(400, 'La contraseña actual no es correcta');
    }
    nuevoHash = await bcrypt.hash(passwordNueva, 10);
  }

  // COALESCE($6, password_hash): si no hay contraseña nueva ($6 es null), deja la que estaba
  await pool.query(
    `UPDATE usuario
     SET nombre = $1, apellido = $2, email = $3, telefono = $4, barrio_id = $5,
         password_hash = COALESCE($6, password_hash)
     WHERE id = $7`,
    [nombre, apellido, email, telefono, barrioId, nuevoHash, yo]
  );

  // Devolvemos los datos nuevos (con el nombre del barrio)
  res.json(await buscarUsuario(yo));
}

// GET /me/changuitas?tipo=publicadas|postulaciones
// Mis changas con su estado: las que publiqué o a las que me postulé.
async function listarMisChanguitas(req, res) {
  const tipo = req.query.tipo;
  const yo = req.usuario.id;

  if (tipo === 'publicadas') {
    const resultado = await pool.query(
      `SELECT c.id, c.titulo, c.precio, c.estado,
              TO_CHAR(c.fecha, 'YYYY-MM-DD') AS fecha,
              (SELECT COUNT(*)::int FROM postulacion p
                WHERE p.changuita_id = c.id AND p.estado <> 'retirada') AS "cantidadPostulantes",
              a.id AS "otroId", a.nombre AS "otroNombre", a.apellido AS "otroApellido",
              EXISTS (SELECT 1 FROM calificacion cal
                       WHERE cal.changuita_id = c.id AND cal.autor_id = $1) AS "yaCalifique"
       FROM changuita c
       LEFT JOIN usuario a ON a.id = c.ayudante_id
       WHERE c.solicitante_id = $1
       ORDER BY c.creada_en DESC`,
      [yo]
    );
    return res.json(resultado.rows);
  }

  if (tipo === 'postulaciones') {
    const resultado = await pool.query(
      `SELECT c.id, c.titulo, c.precio, c.estado,
              TO_CHAR(c.fecha, 'YYYY-MM-DD') AS fecha,
              p.id AS "postulacionId", p.estado AS "estadoPostulacion",
              s.id AS "otroId", s.nombre AS "otroNombre", s.apellido AS "otroApellido",
              EXISTS (SELECT 1 FROM calificacion cal
                       WHERE cal.changuita_id = c.id AND cal.autor_id = $1) AS "yaCalifique"
       FROM postulacion p
       JOIN changuita c ON c.id = p.changuita_id
       JOIN usuario s ON s.id = c.solicitante_id
       WHERE p.usuario_id = $1
       ORDER BY p.creada_en DESC`,
      [yo]
    );
    return res.json(resultado.rows);
  }

  throw new ErrorHttp(400, 'El tipo tiene que ser "publicadas" o "postulaciones"');
}

module.exports = { obtenerMisDatos, actualizarMisDatos, listarMisChanguitas };
