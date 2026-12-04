const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../db/pool');
const ErrorHttp = require('../utils/ErrorHttp');
const {
  validarTexto, validarEmail, normalizarTelefono, validarPassword, validarId,
} = require('../utils/validar');

// Crea el token de sesión. Adentro solo guardamos el id del usuario.
// Vence en 7 días.
function crearToken(usuarioId) {
  return jwt.sign({ id: usuarioId }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

// Busca un usuario por id con el nombre de su barrio.
// Nunca devolvemos password_hash.
// Trae el teléfono porque solo se usa para los datos de UNO MISMO
// (registro, login, GET /me y PUT /me). Nunca para mostrar a otro usuario.
async function buscarUsuario(id) {
  const resultado = await pool.query(
    `SELECT u.id, u.nombre, u.apellido, u.email, u.telefono,
            u.barrio_id AS "barrioId", b.nombre AS barrio
     FROM usuario u
     JOIN barrio b ON b.id = u.barrio_id
     WHERE u.id = $1`,
    [id]
  );
  return resultado.rows[0];
}

// POST /auth/registro
// Body: { nombre, apellido, email, telefono, password, barrioId }
async function registrar(req, res) {
  // Si el pedido vino sin cuerpo, req.body es undefined: usamos un objeto vacío
  const datos = req.body || {};
  const nombre = validarTexto(datos.nombre, 'nombre', 1, 60);
  const apellido = validarTexto(datos.apellido, 'apellido', 1, 60);
  const email = validarEmail(datos.email);
  const telefono = normalizarTelefono(datos.telefono);
  const password = validarPassword(datos.password);
  const barrioId = validarId(datos.barrioId, 'barrio');

  // El barrio tiene que existir
  const barrio = await pool.query('SELECT id FROM barrio WHERE id = $1', [barrioId]);
  if (barrio.rows.length === 0) {
    throw new ErrorHttp(400, 'El barrio elegido no existe');
  }

  // El email no puede estar repetido
  const existente = await pool.query('SELECT id FROM usuario WHERE email = $1', [email]);
  if (existente.rows.length > 0) {
    throw new ErrorHttp(409, 'Ya existe una cuenta con ese email');
  }

  // Guardamos la contraseña hasheada (bcrypt), nunca en texto plano
  const passwordHash = await bcrypt.hash(password, 10);

  const resultado = await pool.query(
    `INSERT INTO usuario (nombre, apellido, email, telefono, password_hash, barrio_id)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id`,
    [nombre, apellido, email, telefono, passwordHash, barrioId]
  );

  const id = resultado.rows[0].id;
  const usuario = await buscarUsuario(id);
  res.status(201).json({ token: crearToken(id), usuario });
}

// POST /auth/login
// Body: { email, password }
async function iniciarSesion(req, res) {
  const { email, password } = req.body || {};
  if (!email || !password) {
    throw new ErrorHttp(400, 'Faltan el email o la contraseña');
  }

  const resultado = await pool.query(
    'SELECT id, password_hash FROM usuario WHERE email = $1',
    [String(email).trim().toLowerCase()]
  );
  const encontrado = resultado.rows[0];

  // Mismo mensaje si no existe el email o si la contraseña no coincide:
  // así no le avisamos a nadie qué emails están registrados.
  if (!encontrado || !(await bcrypt.compare(String(password), encontrado.password_hash))) {
    throw new ErrorHttp(401, 'Email o contraseña incorrectos');
  }

  const usuario = await buscarUsuario(encontrado.id);
  res.json({ token: crearToken(encontrado.id), usuario });
}

module.exports = { registrar, iniciarSesion, buscarUsuario };
