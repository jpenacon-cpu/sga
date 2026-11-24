-- Base de datos: gestion_academica
-- Ejecutar completo en pgAdmin (Query Tool) o con: psql -U postgres -d gestion_academica -f sql/schema.sql

CREATE TABLE IF NOT EXISTS usuarios (
  id        SERIAL PRIMARY KEY,
  email     VARCHAR(100) UNIQUE NOT NULL,
  password  VARCHAR(255) NOT NULL,                         -- hash bcrypt, nunca texto plano
  rol       VARCHAR(20)  NOT NULL DEFAULT 'estudiante'
            CHECK (rol IN ('admin', 'docente', 'estudiante')),
  creado_en TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS estudiantes (
  id      SERIAL PRIMARY KEY,
  nombre  VARCHAR(100) NOT NULL,
  email   VARCHAR(100) UNIQUE NOT NULL,
  carrera VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS cursos (
  id       SERIAL PRIMARY KEY,
  codigo   VARCHAR(15)  UNIQUE NOT NULL,
  nombre   VARCHAR(120) NOT NULL,
  docente  VARCHAR(100) NOT NULL,
  creditos INT          NOT NULL DEFAULT 3
);

CREATE TABLE IF NOT EXISTS inscripciones (
  usuario_id INT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  curso_id   INT NOT NULL REFERENCES cursos(id)   ON DELETE CASCADE,
  creado_en  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (usuario_id, curso_id)
);

-- Datos de ejemplo
INSERT INTO estudiantes (nombre, email, carrera) VALUES
  ('Juan Pérez',   'juan.perez@unsa.edu.pe',   'Ingeniería de Sistemas'),
  ('María López',  'maria.lopez@unsa.edu.pe',  'Ingeniería de Software')
ON CONFLICT (email) DO NOTHING;

INSERT INTO cursos (codigo, nombre, docente, creditos) VALUES
  ('IDW-101', 'Introducción al Desarrollo Web',        'Equipo Docente', 4),
  ('BDD-201', 'Bases de Datos',                        'Equipo Docente', 4),
  ('POO-102', 'Programación Orientada a Objetos',      'Equipo Docente', 3),
  ('RED-301', 'Redes y Comunicaciones',                'Equipo Docente', 3)
ON CONFLICT (codigo) DO NOTHING;

-- Si ya tenías la tabla usuarios de versiones anteriores, ejecuta esto una vez:
-- ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS rol VARCHAR(20) NOT NULL DEFAULT 'estudiante';
-- UPDATE usuarios SET rol = 'estudiante' WHERE rol = 'usuario';

-- Crear el administrador NO se hace aquí: usa el script con hash:
--   npm run crear-admin -- usuario2@unsa.edu.pe TuContraseña
