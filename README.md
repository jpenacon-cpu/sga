# SGA · Sistema de Gestión Académica

Aplicación web para gestionar cursos, docentes, actividades y notas. Arquitectura cliente-servidor:
frontend en HTML, CSS y JavaScript; API REST con Node.js y Express; PostgreSQL en Supabase.

## Estructura del repositorio

```text
ProyectoFinal/
├── frontend/              Páginas HTML, CSS y JavaScript (por página)
├── backend/
│   ├── server.js          Punto de entrada: Express, sesiones, seguridad y rutas
│   ├── config/database.js Conexión a PostgreSQL
│   ├── controllers/       Lógica de negocio por módulo
│   ├── routes/            Endpoints de la API
│   ├── middlewares/       Control de acceso por rol
│   ├── utils/             Roles, permisos y formato de respuestas
│   ├── scripts/           crear-admin.js
│   ├── package.json
│   └── .env.example
├── database/              schema.sql, 02_docentes_notas.sql, 03_sesiones.sql
├── docs/                  Modelo ER, arquitectura, diccionario de datos, manual y especificación
└── README.md
```

## Roles

| Rol | Funciones | Página de inicio |
| :--- | :--- | :--- |
| **Administrador** | Estudiantes (CRUD), roles de usuarios, docentes por curso, matrículas, reporte por curso | `perfil.html` |
| **Docente** | Cursos asignados, crear y eliminar actividades, calificar con nota y comentario | `docente.html` |
| **Estudiante** | Inscribirse o retirarse de cursos, entregar actividades, ver notas | `mis-cursos.html` |

Las cuentas nuevas son de estudiante. Solo el administrador cambia roles.

## Seguridad

- Contraseñas cifradas con bcrypt.
- Sesiones en PostgreSQL con cookie `httpOnly` y `sameSite=lax`.
- Helmet para cabeceras de seguridad.
- Máximo 10 intentos de inicio de sesión cada 15 minutos por IP.
- Control de acceso por rol en cada ruta del servidor y en cada página HTML.
- Consultas parametrizadas; validaciones en cliente y servidor.
- Las credenciales van en variables de entorno, nunca en el código.

## Instalación local

1. Crear la base de datos (local o Supabase) y ejecutar en este orden, en el SQL Editor o pgAdmin:
   `database/schema.sql`, `database/02_docentes_notas.sql` y `database/03_sesiones.sql`.
2. Entrar al backend e instalar dependencias:
   ```bash
   cd backend
   npm install
   ```
3. Copiar `backend/.env.example` a `backend/.env` y completar `SESSION_SECRET` y `DATABASE_URL`.
4. Crear el administrador:
   ```bash
   npm run crear-admin -- correo@ejemplo.com ClaveSegura
   ```
5. Iniciar el servidor y abrir http://localhost:3000
   ```bash
   npm start
   ```

## Base de datos en Supabase

1. Crear un proyecto en https://supabase.com.
2. En **Project Settings → Database**, usar la cadena del **Session pooler** (Render no soporta bien IPv6).
3. Reemplazar `[YOUR-PASSWORD]` y guardar la cadena en `DATABASE_URL` (en `backend/.env` y en las variables de Render).
4. Ejecutar los tres archivos de `database/` en el SQL Editor de Supabase.
5. Crear el administrador con el script de arriba.

Detalle del modelo en `docs/base-de-datos.md`.

## Despliegue en Render

- Servicio web, rama `main`, directorio raíz `backend`, comando de inicio `npm start`.
- Variables de entorno: `SESSION_SECRET` y `DATABASE_URL`.

## Flujo de uso

1. El administrador cambia un usuario a **Docente** y le asigna un curso.
2. El docente crea una actividad con fecha límite y puntaje.
3. El estudiante matriculado entrega su trabajo.
4. El docente califica con nota y comentario.
5. El estudiante consulta su nota.

## API

Respuestas con el formato `{ "status": "success" | "fail", "message": "...", "data": ... }`.

| Método | Ruta | Rol | Descripción |
| :--- | :--- | :--- | :--- |
| POST | `/api/auth/register` | Público | Crear cuenta de estudiante |
| POST | `/api/auth/login` | Público | Iniciar sesión (con límite de intentos) |
| POST | `/api/auth/logout` | Sesión | Cerrar sesión |
| GET | `/api/rol` | Sesión | Usuario actual, rol y página de inicio |
| GET | `/api/cursos` | Sesión | Catálogo con docente asignado |
| GET | `/api/mis-cursos` | Estudiante | Cursos matriculados |
| POST / DELETE | `/api/cursos/:id/inscribir` | Estudiante | Inscribirse / retirarse |
| GET | `/api/mis-actividades` | Estudiante | Actividades con entrega y nota |
| POST | `/api/actividades/:id/entrega` | Estudiante | Enviar o actualizar entrega |
| GET / POST | `/api/docente/cursos/:id/actividades` | Docente titular | Listar o crear actividades |
| DELETE | `/api/docente/actividades/:id` | Docente titular | Eliminar actividad |
| GET | `/api/docente/actividades/:id/calificaciones` | Docente titular | Entregas y notas |
| PUT | `/api/docente/actividades/:id/calificaciones/:estudianteId` | Docente titular | Guardar nota y comentario |
| GET | `/api/admin/usuarios` | Admin | Listar usuarios y roles |
| PUT | `/api/admin/usuarios/:id/rol` | Admin | Cambiar rol |
| GET | `/api/admin/cursos` | Admin | Cursos con su docente |
| PUT | `/api/admin/cursos/:id/docente` | Admin | Asignar o quitar docente |
| GET | `/api/admin/inscripciones` | Admin | Todas las matrículas |
| DELETE | `/api/admin/inscripciones/:usuarioId/:cursoId` | Admin | Retirar estudiante de un curso |
| GET | `/api/admin/reportes/cursos` | Admin | Resumen por curso |
| GET / POST / PUT / DELETE | `/api/estudiantes[/:id]` | Admin | CRUD de estudiantes |

Pruebas: colección de Postman en `04_EVIDENCIAS/` (34 pruebas).

## Notas

- Si cambias el rol de alguien, esa persona debe cerrar sesión y volver a entrar.
- Al retirar a un estudiante, se borra su matrícula; sus entregas y notas del curso se conservan.
