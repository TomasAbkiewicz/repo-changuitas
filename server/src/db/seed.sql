-- Datos iniciales: barrios, limítrofes, categorías y datos de ejemplo.
-- Se corre después de schema.sql (que deja las tablas vacías).

-- =========================================================
-- Barrios: los 48 barrios oficiales de CABA.
-- Fuente: dataset "Barrios" de Buenos Aires Data (Gobierno de la Ciudad)
-- https://data.buenosaires.gob.ar/dataset/barrios
-- =========================================================
INSERT INTO barrio (id, nombre) VALUES
  (1, 'Agronomía'),
  (2, 'Almagro'),
  (3, 'Balvanera'),
  (4, 'Barracas'),
  (5, 'Belgrano'),
  (6, 'Boedo'),
  (7, 'Caballito'),
  (8, 'Chacarita'),
  (9, 'Coghlan'),
  (10, 'Colegiales'),
  (11, 'Constitución'),
  (12, 'Flores'),
  (13, 'Floresta'),
  (14, 'La Boca'),
  (15, 'Liniers'),
  (16, 'Mataderos'),
  (17, 'Monserrat'),
  (18, 'Monte Castro'),
  (19, 'Nueva Pompeya'),
  (20, 'Núñez'),
  (21, 'Palermo'),
  (22, 'Parque Avellaneda'),
  (23, 'Parque Chacabuco'),
  (24, 'Parque Chas'),
  (25, 'Parque Patricios'),
  (26, 'Paternal'),
  (27, 'Puerto Madero'),
  (28, 'Recoleta'),
  (29, 'Retiro'),
  (30, 'Saavedra'),
  (31, 'San Cristóbal'),
  (32, 'San Nicolás'),
  (33, 'San Telmo'),
  (34, 'Vélez Sarsfield'),
  (35, 'Versalles'),
  (36, 'Villa Crespo'),
  (37, 'Villa del Parque'),
  (38, 'Villa Devoto'),
  (39, 'Villa General Mitre'),
  (40, 'Villa Lugano'),
  (41, 'Villa Luro'),
  (42, 'Villa Ortúzar'),
  (43, 'Villa Pueyrredón'),
  (44, 'Villa Real'),
  (45, 'Villa Riachuelo'),
  (46, 'Villa Santa Rita'),
  (47, 'Villa Soldati'),
  (48, 'Villa Urquiza');

-- Como insertamos los id a mano, ajustamos el contador del SERIAL
SELECT setval('barrio_id_seq', (SELECT MAX(id) FROM barrio));

-- =========================================================
-- Barrios limítrofes
-- Calculados con los polígonos oficiales del mismo dataset (GeoJSON):
-- dos barrios son limítrofes si comparten un tramo de borde.
-- Si solo se tocan en una esquina (un punto) NO se cuentan.
--
-- Cada par se escribe una sola vez, con los nombres para que se lea fácil.
-- Después se copia en el sentido contrario: (A,B) y (B,A).
-- =========================================================
INSERT INTO barrio_limitrofe (barrio_id, limitrofe_id)
SELECT a.id, b.id
FROM (VALUES
  ('Agronomía', 'Parque Chas'),
  ('Agronomía', 'Paternal'),
  ('Agronomía', 'Villa del Parque'),
  ('Agronomía', 'Villa Devoto'),
  ('Agronomía', 'Villa Pueyrredón'),
  ('Almagro', 'Balvanera'),
  ('Almagro', 'Boedo'),
  ('Almagro', 'Caballito'),
  ('Almagro', 'Palermo'),
  ('Almagro', 'Recoleta'),
  ('Almagro', 'Villa Crespo'),
  ('Balvanera', 'Monserrat'),
  ('Balvanera', 'Recoleta'),
  ('Balvanera', 'San Cristóbal'),
  ('Balvanera', 'San Nicolás'),
  ('Barracas', 'Constitución'),
  ('Barracas', 'La Boca'),
  ('Barracas', 'Nueva Pompeya'),
  ('Barracas', 'Parque Patricios'),
  ('Barracas', 'San Telmo'),
  ('Belgrano', 'Coghlan'),
  ('Belgrano', 'Colegiales'),
  ('Belgrano', 'Núñez'),
  ('Belgrano', 'Palermo'),
  ('Belgrano', 'Villa Ortúzar'),
  ('Belgrano', 'Villa Urquiza'),
  ('Boedo', 'Caballito'),
  ('Boedo', 'Nueva Pompeya'),
  ('Boedo', 'Parque Chacabuco'),
  ('Boedo', 'Parque Patricios'),
  ('Boedo', 'San Cristóbal'),
  ('Caballito', 'Flores'),
  ('Caballito', 'Parque Chacabuco'),
  ('Caballito', 'Villa Crespo'),
  ('Caballito', 'Villa General Mitre'),
  ('Chacarita', 'Colegiales'),
  ('Chacarita', 'Palermo'),
  ('Chacarita', 'Paternal'),
  ('Chacarita', 'Villa Crespo'),
  ('Chacarita', 'Villa Ortúzar'),
  ('Coghlan', 'Núñez'),
  ('Coghlan', 'Saavedra'),
  ('Coghlan', 'Villa Urquiza'),
  ('Colegiales', 'Palermo'),
  ('Colegiales', 'Villa Ortúzar'),
  ('Constitución', 'Monserrat'),
  ('Constitución', 'Parque Patricios'),
  ('Constitución', 'San Cristóbal'),
  ('Constitución', 'San Telmo'),
  ('Flores', 'Floresta'),
  ('Flores', 'Nueva Pompeya'),
  ('Flores', 'Parque Avellaneda'),
  ('Flores', 'Parque Chacabuco'),
  ('Flores', 'Villa General Mitre'),
  ('Flores', 'Villa Santa Rita'),
  ('Flores', 'Villa Soldati'),
  ('Floresta', 'Monte Castro'),
  ('Floresta', 'Parque Avellaneda'),
  ('Floresta', 'Vélez Sarsfield'),
  ('Floresta', 'Villa Santa Rita'),
  ('La Boca', 'Puerto Madero'),
  ('La Boca', 'San Telmo'),
  ('Liniers', 'Mataderos'),
  ('Liniers', 'Versalles'),
  ('Liniers', 'Villa Luro'),
  ('Mataderos', 'Parque Avellaneda'),
  ('Mataderos', 'Villa Lugano'),
  ('Mataderos', 'Villa Luro'),
  ('Monserrat', 'Puerto Madero'),
  ('Monserrat', 'San Nicolás'),
  ('Monserrat', 'San Telmo'),
  ('Monte Castro', 'Vélez Sarsfield'),
  ('Monte Castro', 'Versalles'),
  ('Monte Castro', 'Villa del Parque'),
  ('Monte Castro', 'Villa Devoto'),
  ('Monte Castro', 'Villa Luro'),
  ('Monte Castro', 'Villa Real'),
  ('Monte Castro', 'Villa Santa Rita'),
  ('Nueva Pompeya', 'Parque Chacabuco'),
  ('Nueva Pompeya', 'Parque Patricios'),
  ('Nueva Pompeya', 'Villa Soldati'),
  ('Núñez', 'Saavedra'),
  ('Palermo', 'Recoleta'),
  ('Palermo', 'Villa Crespo'),
  ('Parque Avellaneda', 'Vélez Sarsfield'),
  ('Parque Avellaneda', 'Villa Lugano'),
  ('Parque Avellaneda', 'Villa Luro'),
  ('Parque Avellaneda', 'Villa Soldati'),
  ('Parque Chas', 'Paternal'),
  ('Parque Chas', 'Villa Ortúzar'),
  ('Parque Chas', 'Villa Urquiza'),
  ('Parque Patricios', 'San Cristóbal'),
  ('Paternal', 'Villa Crespo'),
  ('Paternal', 'Villa del Parque'),
  ('Paternal', 'Villa General Mitre'),
  ('Paternal', 'Villa Ortúzar'),
  ('Puerto Madero', 'Retiro'),
  ('Puerto Madero', 'San Nicolás'),
  ('Puerto Madero', 'San Telmo'),
  ('Recoleta', 'Retiro'),
  ('Recoleta', 'San Nicolás'),
  ('Retiro', 'San Nicolás'),
  ('Saavedra', 'Villa Pueyrredón'),
  ('Saavedra', 'Villa Urquiza'),
  ('Vélez Sarsfield', 'Villa Luro'),
  ('Versalles', 'Villa Luro'),
  ('Versalles', 'Villa Real'),
  ('Villa Crespo', 'Villa General Mitre'),
  ('Villa del Parque', 'Villa Devoto'),
  ('Villa del Parque', 'Villa General Mitre'),
  ('Villa del Parque', 'Villa Santa Rita'),
  ('Villa Devoto', 'Villa Pueyrredón'),
  ('Villa Devoto', 'Villa Real'),
  ('Villa General Mitre', 'Villa Santa Rita'),
  ('Villa Lugano', 'Villa Riachuelo'),
  ('Villa Lugano', 'Villa Soldati'),
  ('Villa Ortúzar', 'Villa Urquiza'),
  ('Villa Pueyrredón', 'Villa Urquiza'),
  ('Villa Riachuelo', 'Villa Soldati')
) AS par(nombre_a, nombre_b)
JOIN barrio a ON a.nombre = par.nombre_a
JOIN barrio b ON b.nombre = par.nombre_b;

-- Copiamos cada par en el sentido contrario: si (A,B) existe, agregamos (B,A)
INSERT INTO barrio_limitrofe (barrio_id, limitrofe_id)
SELECT limitrofe_id, barrio_id FROM barrio_limitrofe;

-- =========================================================
-- Categorías
-- =========================================================
INSERT INTO categoria (id, nombre) VALUES
  (1, 'Jardín'),
  (2, 'Mascotas'),
  (3, 'Arreglos'),
  (4, 'Mudanzas'),
  (5, 'Limpieza'),
  (6, 'Otros');

SELECT setval('categoria_id_seq', (SELECT MAX(id) FROM categoria));

-- =========================================================
-- Usuarios de ejemplo (en barrios distintos de la misma zona)
-- Contraseña de todos: changuitas123
-- (password_hash es el hash bcrypt de esa contraseña)
-- Teléfonos de ejemplo, ya en formato WhatsApp (549 + 11 + número)
-- =========================================================
INSERT INTO usuario (id, nombre, apellido, email, telefono, password_hash, barrio_id) VALUES
  (1, 'Lucía',  'Fernández', 'lucia@ejemplo.com',  '5491155550001', '$2b$10$nm2srks9yh2z1ipmt9JoBuh1iafYloCOhnZGCRYfWqFpd4Q/HE1A2', 2),   -- Almagro
  (2, 'Martín', 'Gómez',     'martin@ejemplo.com', '5491155550002', '$2b$10$nm2srks9yh2z1ipmt9JoBuh1iafYloCOhnZGCRYfWqFpd4Q/HE1A2', 7),   -- Caballito
  (3, 'Sofía',  'Ramírez',   'sofia@ejemplo.com',  '5491155550003', '$2b$10$nm2srks9yh2z1ipmt9JoBuh1iafYloCOhnZGCRYfWqFpd4Q/HE1A2', 6),   -- Boedo
  (4, 'Diego',  'Torres',    'diego@ejemplo.com',  '5491155550004', '$2b$10$nm2srks9yh2z1ipmt9JoBuh1iafYloCOhnZGCRYfWqFpd4Q/HE1A2', 36);  -- Villa Crespo

SELECT setval('usuario_id_seq', (SELECT MAX(id) FROM usuario));

-- =========================================================
-- Changas de ejemplo (fechas relativas a hoy para que no queden vencidas)
-- =========================================================
INSERT INTO changuita (titulo, descripcion, precio, fecha, solicitante_id, categoria_id) VALUES
  ('Cortar el pasto del fondo', 'Patio de unos 30 m2. Tengo cortadora, solo falta quien la use.', 15000, CURRENT_DATE + 2, 1, 1),
  ('Pasear a mi perro', 'Labrador tranquilo, paseo de una hora a la tarde.', 6000, CURRENT_DATE + 1, 2, 2),
  ('Armar una biblioteca', 'Biblioteca de melamina de 5 estantes, viene con instrucciones.', 12000, CURRENT_DATE + 4, 3, 3),
  ('Ayuda para mover un sillón', 'Bajar un sillón de 3 cuerpos de un primer piso por escalera.', 10000, CURRENT_DATE + 3, 4, 4),
  ('Limpiar vidrios del balcón', 'Ventanal grande del balcón, por dentro y por fuera.', 8000, CURRENT_DATE + 5, 1, 5);
