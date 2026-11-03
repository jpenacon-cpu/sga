# Proyecto : SGA (Sistema de Gestión Académica)

## Descripción de la aplicación web

* Se trata de una aplicación web modular basada en el patrón MVC que permite el registro de usuarios, autenticación mediante sesiones seguras con cookies, gestión de perfiles y visualización/inscripción de cursos universitarios.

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
├── controllers/
│   └── authController.js
├── middleware/
│   └── authMiddleware.js
├── public/
│   ├── css/
│   │   └── styles.css
│   ├── js/
│   │   ├── login.js
│   │   ├── perfil.js
│   │   └── register.js
│   ├── index.html
│   ├── login.html
│   ├── perfil.html
│   └── register.html
├── routes/
│   ├── authRoutes.js
│   └── userRoutes.js
├── .env
├── .gitignore
├── app.js
├── package.json
└── README.md
