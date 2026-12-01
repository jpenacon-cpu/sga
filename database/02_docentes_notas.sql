-- Migración 2: rol docente, cursos asignados, actividades y calificaciones
-- Ejecutar en la base gestion_academica (local o Render), una sola vez.

-- 1) Roles válidos: admin, docente, estudiante
ALTER TABLE usuarios DROP CONSTRAINT IF EXISTS usuarios_rol_check;
ALTER TABLE usuarios ADD CONSTRAINT usuarios_rol_check
  CHECK (rol IN ('admin', 'docente', 'estudiante'));

-- 2) Docente asignado a cada curso
ALTER TABLE cursos ADD COLUMN IF NOT EXISTS docente_id INT REFERENCES usuarios(id) ON DELETE SET NULL;

-- 3) Actividades de un curso (tareas, prácticas, exámenes)
CREATE TABLE IF NOT EXISTS actividades (
  id           SERIAL PRIMARY KEY,
  curso_id     INT NOT NULL REFERENCES cursos(id) ON DELETE CASCADE,
  titulo       VARCHAR(120) NOT NULL,
  descripcion  TEXT,
  fecha_limite DATE,
  puntaje_max  NUMERIC(5,2) NOT NULL DEFAULT 20 CHECK (puntaje_max > 0),
  creado_en    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4) Entrega y nota de cada estudiante en cada actividad
CREATE TABLE IF NOT EXISTS calificaciones (
  actividad_id  INT NOT NULL REFERENCES actividades(id) ON DELETE CASCADE,
  estudiante_id INT NOT NULL REFERENCES usuarios(id)   ON DELETE CASCADE,
  contenido     TEXT,                 -- entrega del estudiante (texto o enlace)
  entregado_en  TIMESTAMP,
  nota          NUMERIC(5,2) CHECK (nota IS NULL OR nota >= 0),
  comentario    TEXT,                 -- observación del docente
  calificado_en TIMESTAMP,
  PRIMARY KEY (actividad_id, estudiante_id)
);

-- Para probar: asigna un docente a un curso DESPUÉS de crear el usuario docente:
-- UPDATE usuarios SET rol = 'docente' WHERE email = 'docente@unsa.edu.pe';
-- UPDATE cursos SET docente_id = (SELECT id FROM usuarios WHERE email = 'docente@unsa.edu.pe')
--   WHERE codigo = 'BDD-201';
