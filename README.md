# SGA · Sistema de Gestión Académica

Aplicación web con tres roles: **administrador**, **docente** y **estudiante**. Backend en Node.js + Express,
base de datos PostgreSQL y frontend en HTML, CSS y JavaScript.

## Qué hace cada rol

<<<<<<< HEAD
| Rol | Puede | Página al ingresar |
=======

| Rol | Qué puede hacer | Página al ingresar |
>>>>>>> b4156a80651872aef6abe09a1daea19dcf00ea1f
| :--- | :--- | :--- |
| **Administrador** | Gestionar estudiantes, cambiar roles de usuarios y asignar un docente a cada curso | `perfil.html` |
| **Docente** | Ver sus cursos, crear actividades con fecha límite y puntaje, y calificar a sus estudiantes con nota y comentario | `docente.html` |
| **Estudiante** | Inscribirse en cursos, enviar entregas de sus actividades y ver sus notas y comentarios | `mis-cursos.html` |

<<<<<<< HEAD
Flujo general: el administrador crea o registra cuentas, cambia el rol a **docente** a quien dicte cursos y
le asigna los cursos. El docente crea actividades y califica las entregas de los estudiantes matriculados.
Cada estudiante ve sus actividades, envía su entrega antes de la fecha límite y consulta su nota.
=======
- Registro e inicio de sesión con contraseñas cifradas (bcrypt).
- Sesiones con cookies `httpOnly`, regeneradas al iniciar sesión.
- Un controlador de rol (`GET /api/rol`) indica quién es el usuario, si es admin y a qué panel debe ir.
- Las páginas y la API están protegidas en el servidor: un estudiante que escriba `perfil.html` en la barra
  es redirigido a sus cursos, y la API responde `403` si no es administrador.
=======
| Equipo | Rol | Porcentaje |
| :--- | :--- | :---: |
| Jahir Peña Condori | Coordinador / Desarrollador backend | 25% |
| jose luis adco ahuanlla | Desarrollador frontend (HTML/CSS) | 25% |
| Rodrigo Nelson Zeballos Bruna | Desarrollador frontend (JS Fetch) | 25% |
| Daniel Gonzales Trelles | QA / Control de Calidad y Pruebas | 25% |
| | **Total** | **100%** |

| Entregables | URL |
| :--- | :--- |
| **Repositorio** | https://github.com/rescobedoq/sga.git |
| **Informes** | |
| lab07 | https://drive.google.com/file/d/1XehZm0zYLnwC9uE9BYRHyoyVJu24eeG_/view?usp=sharing |
| lab08 | https://drive.google.com/file/d/1vIMRqdgtwcOLICkWIvvPMTvbqsSSQK16/view?usp=sharing |
| lab09 | https://drive.google.com/file/d/1-eI-qF0LaZjdnfp6IK6r5rAvVxuNCPyl/view?usp=sharing |


---

## Tecnología utilizada

| Ítem | Tecnología |
| :--- | :--- |
| **Desarrollo** | Windows / Linux |
| | Git |
| | GitHub |
| | Visual Studio Code |
| **Frontend** | HTML5 |
| | CSS3 |
| | JavaScript (ES6+ / Fetch API) |
| **Backend** | Node.js |
| | Express.js |
| | bcryptjs (Encriptación Hash) |
| | express-session (Gestión de Sesiones) |
| | dotenv (Variables de entorno) |

---
>>>>>>> b4156a80651872aef6abe09a1daea19dcf00ea1f

## Estructura

```text
sga/
├── app.js                       Configura Express, sesiones, páginas protegidas y rutas
├── db.js                        Conexión a PostgreSQL
├── controllers/
│   ├── authController.js        Registro, login y logout
│   ├── rolController.js         Rol del usuario y su página de inicio
│   ├── cursoController.js       Catálogo, inscripción y cursos del estudiante
│   ├── estudianteController.js  Actividades, entregas y notas del estudiante
│   ├── docenteController.js     Cursos, actividades y calificaciones del docente
│   ├── adminController.js       Roles de usuarios y asignación de docentes
│   └── estudiantesController.js CRUD de estudiantes (admin)
├── middleware/
│   └── authMiddleware.js        requireAuth, requireRol, pageRol
├── routes/                      Una ruta por módulo (ver tabla de API)
├── utils/
│   ├── permisos.js              ¿Es el docente del curso? ¿Está matriculado?
│   ├── roles.js                 Roles y página de inicio de cada uno
│   └── respuesta.js             Formato único de respuestas JSON
├── scripts/crear-admin.js       Crea o promueve un administrador
├── sql/
│   ├── schema.sql               Tablas base y datos de ejemplo
│   └── 02_docentes_notas.sql    Roles docente, actividades y calificaciones
└── public/                      HTML, CSS y JS por página
```

## Instalación

1. `npm install`
2. Base de datos: ejecutar `sql/schema.sql` y después `sql/02_docentes_notas.sql` en `gestion_academica`
   (o en la base de Render, con pgAdmin → Query Tool).
3. Copiar `.env.example` a `.env` y completar `SESSION_SECRET` y `DATABASE_URL` (o las variables `DB_*`).
4. Crear el administrador: `npm run crear-admin -- correo@ejemplo.com ClaveSegura`
5. `npm start` y abrir http://localhost:3000

Si la base ya existe de una versión anterior, la migración `02` se puede ejecutar sin perder datos.

## Prueba sugerida

1. Entrar como administrador → en **Usuarios y roles** cambiar un usuario de prueba a **Docente**.
2. En **Asignación de docentes a cursos** asignarle un curso y pulsar **Guardar**.
3. Entrar como ese docente → **Gestionar** el curso → crear una actividad.
4. Entrar como estudiante matriculado en ese curso → en **Mis actividades y notas** enviar la entrega.
5. Volver como docente → **Calificar** la actividad, poner nota y comentario, **Guardar**.
6. Entrar como estudiante otra vez → ver la nota y el comentario.

## API

Las respuestas tienen la forma `{ "status": "success" | "fail", "message": "...", "data": ... }`.

| Método | Ruta | Rol | Descripción |
| :--- | :--- | :--- | :--- |
| POST | `/api/auth/register` | Público | Crear cuenta (siempre como estudiante) |
| POST | `/api/auth/login` | Público | Iniciar sesión; devuelve rol y página de inicio |
| POST | `/api/auth/logout` | Sesión | Cerrar sesión |
| GET | `/api/rol` | Sesión | Usuario actual, rol e `inicio` |
| GET | `/api/cursos` | Sesión | Catálogo con docente asignado |
| GET | `/api/mis-cursos` | Estudiante | Cursos matriculados |
| POST / DELETE | `/api/cursos/:id/inscribir` | Estudiante | Inscribirse / retirarse |
| GET | `/api/mis-actividades` | Estudiante | Actividades de sus cursos, con entrega y nota |
| POST | `/api/actividades/:id/entrega` | Estudiante | Enviar o actualizar entrega (antes de la fecha límite) |
| GET | `/api/docente/cursos` | Docente | Cursos asignados, con número de estudiantes |
| GET / POST | `/api/docente/cursos/:id/actividades` | Docente titular | Listar o crear actividades |
| GET | `/api/docente/actividades/:id/calificaciones` | Docente titular | Estudiantes matriculados, sus entregas y notas |
| PUT | `/api/docente/actividades/:id/calificaciones/:estudianteId` | Docente titular | Guardar nota y comentario |
| GET | `/api/admin/usuarios` | Admin | Listar usuarios y roles |
| PUT | `/api/admin/usuarios/:id/rol` | Admin | Cambiar rol |
| GET | `/api/admin/cursos` | Admin | Cursos con su docente |
| PUT | `/api/admin/cursos/:id/docente` | Admin | Asignar o quitar docente |
| GET/POST/PUT/DELETE | `/api/estudiantes[/:id]` | Admin | CRUD de estudiantes |

## Seguridad

- Contraseñas con bcrypt; sesiones con cookie `httpOnly` y `sameSite=lax`, regeneradas al iniciar sesión.
- El rol nunca lo elige el cliente: el registro siempre crea estudiantes, y solo el admin cambia roles.
- Cada docente solo puede ver y calificar sus propios cursos; cada estudiante solo sus cursos matriculados.
- Consultas parametrizadas (`$1`, `$2`) y validación de notas entre 0 y el puntaje máximo, en el servidor.
- El administrador no puede quitarse su propio rol.
- El frontend escribe datos con `textContent`, no con `innerHTML`.

## Nota sobre cambios de rol

El rol se guarda en la sesión al iniciar sesión y se sincroniza en `/api/rol`. Si cambias el rol de alguien,
conviene que cierre sesión y vuelva a entrar.
