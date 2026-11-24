# SGA · Sistema de Gestión Académica

Aplicación web para gestionar cursos, docentes, actividades y notas. Backend con Node.js y Express,
base de datos PostgreSQL y frontend en HTML, CSS y JavaScript sin frameworks.

## Roles

| Rol | Funciones | Página de inicio |
| :--- | :--- | :--- |
| **Administrador** | Gestiona estudiantes, cambia roles de usuarios, asigna docentes a cursos y retira estudiantes de un curso | `perfil.html` |
| **Docente** | Ve sus cursos, crea y elimina actividades, califica entregas con nota y comentario | `docente.html` |
| **Estudiante** | Se inscribe o retira de cursos, envía entregas antes de la fecha límite y consulta sus notas | `mis-cursos.html` |

Cualquier cuenta nueva se registra como estudiante. Solo el administrador cambia roles.

## Seguridad

- Contraseñas cifradas con bcrypt.
- Sesiones guardadas en PostgreSQL con cookie `httpOnly` y `sameSite=lax`.
- Cabeceras de seguridad con Helmet.
- Límite de 10 intentos de inicio de sesión cada 15 minutos por IP.
- Control de acceso por rol en las páginas y en cada ruta de la API.
- Un docente solo gestiona sus cursos; un estudiante solo ve sus cursos matriculados.
- El rol nunca lo envía el cliente: lo asigna la base de datos.
- Consultas parametrizadas y validación de datos en el servidor.
- El frontend escribe datos con `textContent`, no con `innerHTML`.

## Estructura

```text
sga/
├── app.js                       Express, sesiones, Helmet, límite de login y rutas
├── db.js                        Conexión a PostgreSQL
├── controllers/                 Lógica por módulo
├── middleware/authMiddleware.js Control de acceso: requireAuth, requireRol, pageRol
├── routes/                      Rutas de la API por módulo
├── utils/                       Roles, permisos y formato de respuestas
├── scripts/crear-admin.js       Crea o promueve un administrador
├── sql/
│   ├── schema.sql               Tablas base y datos de ejemplo
│   ├── 02_docentes_notas.sql    Rol docente, actividades y calificaciones
│   └── 03_sesiones.sql          Tabla de sesiones
└── public/                      HTML, CSS y JS por página
```

## Instalación

1. Instalar dependencias: `npm install`
2. Crear la base `gestion_academica` (o usar la de Render) y ejecutar en este orden, en pgAdmin → Query Tool:
   1. `sql/schema.sql`
   2. `sql/02_docentes_notas.sql`
   3. `sql/03_sesiones.sql`
3. Copiar `.env.example` a `.env` y completar `SESSION_SECRET` y los datos de la base.
   En Render, estas mismas variables van en **Environment**, no en el `.env`.
4. Crear el administrador: `npm run crear-admin -- correo@ejemplo.com ClaveSegura`
5. Iniciar: `npm start` y abrir http://localhost:3000

## Flujo de uso

1. El administrador cambia un usuario a **Docente** en *Usuarios y roles*.
2. El administrador asigna ese docente a un curso en *Asignación de docentes a cursos*.
3. El docente crea una actividad con fecha límite y puntaje máximo.
4. El estudiante matriculado envía su entrega en *Mis actividades y notas*.
5. El docente califica con nota y comentario.
6. El estudiante ve su nota y el comentario.

## API

Las respuestas tienen la forma `{ "status": "success" | "fail", "message": "...", "data": ... }`.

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
| GET | `/api/docente/actividades/:id/calificaciones` | Docente titular | Entregas y notas de cada estudiante |
| PUT | `/api/docente/actividades/:id/calificaciones/:estudianteId` | Docente titular | Guardar nota y comentario |
| GET | `/api/admin/usuarios` | Admin | Listar usuarios y roles |
| PUT | `/api/admin/usuarios/:id/rol` | Admin | Cambiar rol |
| GET | `/api/admin/cursos` | Admin | Cursos con su docente |
| PUT | `/api/admin/cursos/:id/docente` | Admin | Asignar o quitar docente |
| GET | `/api/admin/inscripciones` | Admin | Todas las matrículas |
| DELETE | `/api/admin/inscripciones/:usuarioId/:cursoId` | Admin | Retirar estudiante de un curso |
| GET / POST / PUT / DELETE | `/api/estudiantes[/:id]` | Admin | CRUD de estudiantes |

## Notas

- Si cambias el rol de alguien, esa persona debe cerrar sesión y volver a entrar.
- Al retirar a un estudiante de un curso, se borra su matrícula; sus entregas y notas de ese curso
  se conservan en la base para historial.
- Si ejecutas `npm install` por primera vez, se genera `package-lock.json`.
