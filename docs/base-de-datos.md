# Diccionario de datos — SGA

Base de datos PostgreSQL. Scripts en `database/`: `schema.sql`, `02_docentes_notas.sql`, `03_sesiones.sql`.

| Tabla | Clave primaria | Claves foráneas | Descripción |
| :--- | :--- | :--- | :--- |
| usuarios | id | — | Cuentas de acceso. `rol` ∈ {admin, docente, estudiante}. Contraseña cifrada con bcrypt. |
| estudiantes | id | — | Registro administrativo de estudiantes (CRUD del admin). Independiente de usuarios. |
| cursos | id | docente_id → usuarios.id (ON DELETE SET NULL) | Cursos con su código, nombre, créditos y docente asignado. |
| inscripciones | (usuario_id, curso_id) | usuario_id → usuarios.id; curso_id → cursos.id (CASCADE) | Matrícula de un estudiante en un curso (relación N:M). |
| actividades | id | curso_id → cursos.id (CASCADE) | Tareas del curso con fecha límite y puntaje máximo. |
| calificaciones | (actividad_id, estudiante_id) | actividad_id → actividades.id (CASCADE); estudiante_id → usuarios.id (CASCADE) | Entrega, nota y comentario de un estudiante en una actividad. |
| session | sid | — | Sesiones de usuario (creada por connect-pg-simple). |

## Restricciones principales
- `usuarios.email` único; `usuarios.rol` limitado con CHECK.
- `cursos.codigo` único.
- `actividades.puntaje_max` > 0.
- `calificaciones.nota` ≥ 0 o NULL; la validación de que no supere el puntaje máximo se hace en el servidor.

## Relaciones
- Un docente dicta muchos cursos (1:N).
- Un estudiante se matricula en muchos cursos y un curso tiene muchos estudiantes (N:M).
- Un curso tiene muchas actividades (1:N).
- Una actividad tiene una calificación por estudiante (1:N, con clave compuesta).
