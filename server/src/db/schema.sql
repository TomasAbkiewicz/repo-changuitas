-- Creación de tablas de Changuitas.
-- Se borran primero (en orden inverso por las claves foráneas) para poder correrlo de nuevo.
DROP TABLE IF EXISTS calificacion;
DROP TABLE IF EXISTS postulacion;
DROP TABLE IF EXISTS changuita;
DROP TABLE IF EXISTS usuario;
DROP TABLE IF EXISTS categoria;
DROP TABLE IF EXISTS barrio_limitrofe;
DROP TABLE IF EXISTS barrio;

CREATE TABLE barrio (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL UNIQUE
);

-- Pares de barrios que se tocan. Se carga en los dos sentidos (A,B) y (B,A).
CREATE TABLE barrio_limitrofe (
  barrio_id INT NOT NULL REFERENCES barrio(id),
  limitrofe_id INT NOT NULL REFERENCES barrio(id),
  PRIMARY KEY (barrio_id, limitrofe_id),
  CHECK (barrio_id <> limitrofe_id)
);

CREATE TABLE categoria (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(40) NOT NULL UNIQUE
);

CREATE TABLE usuario (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(60) NOT NULL,
  apellido VARCHAR(60) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  telefono VARCHAR(30) NOT NULL,   -- formato WhatsApp: 549 + 10 dígitos (ej. 5491155555555)
  password_hash TEXT NOT NULL,
  barrio_id INT NOT NULL REFERENCES barrio(id),
  creado_en TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE changuita (
  id SERIAL PRIMARY KEY,
  titulo VARCHAR(80) NOT NULL,
  descripcion TEXT NOT NULL,
  precio INT NOT NULL CHECK (precio > 0),
  fecha DATE NOT NULL,
  estado VARCHAR(20) NOT NULL DEFAULT 'publicada',
  solicitante_id INT NOT NULL REFERENCES usuario(id),
  ayudante_id INT REFERENCES usuario(id),
  categoria_id INT NOT NULL REFERENCES categoria(id),
  creada_en TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE postulacion (
  id SERIAL PRIMARY KEY,
  changuita_id INT NOT NULL REFERENCES changuita(id),
  usuario_id INT NOT NULL REFERENCES usuario(id),
  mensaje VARCHAR(300),
  estado VARCHAR(20) NOT NULL DEFAULT 'pendiente',
  creada_en TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE (changuita_id, usuario_id)
);

CREATE TABLE calificacion (
  id SERIAL PRIMARY KEY,
  changuita_id INT NOT NULL REFERENCES changuita(id),
  autor_id INT NOT NULL REFERENCES usuario(id),
  destinatario_id INT NOT NULL REFERENCES usuario(id),
  puntaje INT NOT NULL CHECK (puntaje BETWEEN 1 AND 5),
  comentario VARCHAR(300),
  creada_en TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE (changuita_id, autor_id)
);
