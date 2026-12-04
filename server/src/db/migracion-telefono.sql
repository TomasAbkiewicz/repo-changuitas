-- Migración: el teléfono pasa a ser obligatorio (para el contacto por WhatsApp).
-- Uso: npm run db:migrar-telefono
-- NO borra datos: solo completa y ordena los teléfonos y después agrega el NOT NULL.
-- Se puede correr más de una vez sin problema.

BEGIN;

-- 1) Los teléfonos que ya existen se pasan al formato de WhatsApp:
--    solo dígitos, con 549 (Argentina + celular) adelante.
UPDATE usuario
SET telefono = regexp_replace(telefono, '[^0-9]', '', 'g')   -- saca espacios, guiones, +, etc.
WHERE telefono IS NOT NULL;

UPDATE usuario
SET telefono = '549' || telefono                            -- 10 dígitos (ej. 1155555555)
WHERE length(telefono) = 10;

UPDATE usuario
SET telefono = '549' || substring(telefono FROM 3)          -- 54 sin el 9 (ej. 541155555555)
WHERE length(telefono) = 12 AND telefono LIKE '54%' AND telefono NOT LIKE '549%';

-- 2) Los que no tienen teléfono reciben uno de ejemplo (549 11 5555 + su id con 4 cifras).
--    Cada usuario después lo cambia por el suyo desde "Mi perfil".
UPDATE usuario
SET telefono = '549115555' || LPAD(id::text, 4, '0')
WHERE telefono IS NULL OR telefono = '';

-- 3) Recién ahora que ninguno está vacío, la columna pasa a ser obligatoria.
ALTER TABLE usuario ALTER COLUMN telefono SET NOT NULL;

COMMIT;
