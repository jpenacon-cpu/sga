# SGA · Sistema de Gestión Académica

Aplicación web con **login, registro, roles (administrador y estudiante)**, gestión de estudiantes y
inscripción de cursos. Backend en Node.js + Express, base de datos PostgreSQL y frontend en HTML, CSS y JavaScript.

## Funcionalidades


| Rol | Qué puede hacer | Página al ingresar |
| :--- | :--- | :--- |
| **Administrador** | Ver, registrar, editar y eliminar estudiantes | `perfil.html` |
| **Estudiante** | Ver sus cursos, inscribirse y retirarse | `mis-cursos.html` |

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

## Estructura del proyecto

```text
sga/
├── app.js                      Punto de entrada: configura Express, sesiones y rutas
├── db.js                       Conexión a PostgreSQL
├── package.json
├── .env.example                Variables de entorno (copiar a .env)
├── controllers/
│   ├── authController.js       Registro, login y logout
│   ├── rolController.js        Rol del usuario y panel de destino
│   ├── cursoController.js      Catálogo, mis cursos, inscribir y retirar
│   └── estudiantesController.js CRUD de estudiantes (solo admin)
├── middleware/
│   └── authMiddleware.js       requireAuth, requireAdmin, pageAdmin, pageEstudiante
├── routes/
│   ├── authRoutes.js           /api/auth/*
│   ├── rolRoutes.js            /api/rol
│   ├── cursoRoutes.js          /api/cursos, /api/mis-cursos
│   └── estudiantesRoutes.js    /api/estudiantes
├── utils/
│   ├── respuesta.js            Formato único de respuestas JSON
│   └── roles.js                Roles y ruta de inicio por rol
├── scripts/
│   └── crear-admin.js          Crea o promueve un administrador
├── sql/
│   └── schema.sql              Tablas y datos de ejemplo
└── public/
    ├── index.html              Portada
    ├── login.html / register.html
    ├── perfil.html             Panel de administrador
    ├── mis-cursos.html         Panel de estudiante
    ├── css/                    styles.css (base) + una hoja por página
    └── js/                     common.js (utilidades) + un script por página
```

## Requisitos

- Node.js 18 o superior
- PostgreSQL 14 o superior (con pgAdmin o psql)

## Instalación

1. **Instalar dependencias**
   ```bash
   npm install
   ```

2. **Crear la base de datos** `gestion_academica` en PostgreSQL y ejecutar `sql/schema.sql`
   (en pgAdmin: Query Tool → abrir el archivo → Ejecutar).

3. **Configurar el entorno**: copiar `.env.example` a `.env` y completar los datos.
   ```env
   PORT=3000
   SESSION_SECRET=un_texto_largo_y_aleatorio
   DB_USER=postgres
   DB_HOST=localhost
   DB_NAME=gestion_academica
   DB_PASSWORD=tu_contraseña
   DB_PORT=5432
   ```

4. **Crear el administrador**
   ```bash
   npm run crear-admin -- usuario2@unsa.edu.pe UnaClaveSegura
   ```
   Si el correo ya existe, el script lo convierte en administrador y actualiza su contraseña.

5. **Iniciar el servidor**
   ```bash
   npm start          # producción
   npm run dev        # desarrollo (se reinicia al guardar cambios)
   ```
   Abrir **http://localhost:3000**

## Flujo de prueba

1. Registrar un usuario nuevo en `register.html`. Entra como **estudiante** y verá `mis-cursos.html`.
2. Inscribirse en algunos cursos y retirarse de uno.
3. Entrar con el administrador. Verá `perfil.html` con la tabla de estudiantes.
4. Como estudiante, abrir `http://localhost:3000/perfil.html`: será redirigido a sus cursos.

## API

Todas las respuestas tienen la forma `{ "status": "success" | "fail", "message": "...", "data": ... }`.

| Método | Ruta | Acceso | Descripción |
| :--- | :--- | :--- | :--- |
| POST | `/api/auth/register` | Público | Crear cuenta de estudiante |
| POST | `/api/auth/login` | Público | Iniciar sesión (devuelve el rol y la ruta de inicio) |
| POST | `/api/auth/logout` | Sesión | Cerrar sesión |
| GET | `/api/rol` | Sesión | Usuario actual, `esAdmin` e `inicio` |
| GET | `/api/cursos` | Sesión | Catálogo, marcando los cursos inscritos |
| GET | `/api/mis-cursos` | Sesión | Cursos del usuario |
| POST | `/api/cursos/:id/inscribir` | Sesión | Inscribirse en un curso |
| DELETE | `/api/cursos/:id/inscribir` | Sesión | Retirarse de un curso |
| GET | `/api/estudiantes` | Admin | Listar estudiantes |
| GET | `/api/estudiantes/:id` | Admin | Ver un estudiante |
| POST | `/api/estudiantes` | Admin | Registrar estudiante |
| PUT | `/api/estudiantes/:id` | Admin | Actualizar estudiante |
| DELETE | `/api/estudiantes/:id` | Admin | Eliminar estudiante |

## Seguridad aplicada

- Contraseñas con hash bcrypt (nunca en texto plano).
- El rol no se puede elegir al registrarse: lo asigna la base de datos (`estudiante`).
- Validación de correo, longitud mínima de contraseña y campos obligatorios, tanto en el navegador como en el servidor.
- Consultas parametrizadas (`$1`, `$2`) para evitar inyección SQL.
- El frontend escribe datos con `textContent`, no con `innerHTML`, para evitar inyección de HTML.
- Cookies `httpOnly` y `sameSite=lax`; límite de tamaño del cuerpo de las peticiones.

## Nota sobre cambios de rol

El rol se guarda en la sesión al iniciar sesión y se sincroniza en cada llamada a `/api/rol`.
Si cambias el rol de un usuario en la base de datos, conviene que cierre sesión y vuelva a entrar.

## Equipo

| Integrante | Rol | Porcentaje |
| :--- | :--- | :---: |
| Jahir Peña Condori | Coordinador / Desarrollador backend | 25% |
| José Luis Adco Ahuanlla | Desarrollador frontend (HTML/CSS) | 25% |
| Rodrigo Nelson Zeballos Bruna | Desarrollador frontend (JS Fetch) | 25% |
| Daniel Gonzales Trelles | QA / Control de Calidad y Pruebas | 25% |
