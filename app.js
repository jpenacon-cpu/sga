require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');

const { pageRol } = require('./middleware/authMiddleware');
const { ROLES } = require('./utils/roles');
const { fail } = require('./utils/respuesta');
const authRoutes = require('./routes/authRoutes');
const rolRoutes = require('./routes/rolRoutes');
const cursoRoutes = require('./routes/cursoRoutes');
const estudianteRoutes = require('./routes/estudianteRoutes');
const docenteRoutes = require('./routes/docenteRoutes');
const adminRoutes = require('./routes/adminRoutes');
const estudiantesRoutes = require('./routes/estudiantesRoutes');

if (!process.env.SESSION_SECRET) {
  console.error('Falta SESSION_SECRET en el archivo .env (o en las variables de Render)');
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');

app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    name: 'sga.sid',
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: 'lax', maxAge: 1000 * 60 * 60 * 2 }
  })
);

app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Páginas protegidas por rol: ANTES de express.static
app.get('/perfil.html', pageRol(ROLES.ADMIN), (req, res) =>
  res.sendFile(path.join(PUBLIC_DIR, 'perfil.html'))
);
app.get('/docente.html', pageRol(ROLES.DOCENTE), (req, res) =>
  res.sendFile(path.join(PUBLIC_DIR, 'docente.html'))
);
app.get('/mis-cursos.html', pageRol(ROLES.ESTUDIANTE), (req, res) =>
  res.sendFile(path.join(PUBLIC_DIR, 'mis-cursos.html'))
);

app.use(express.static(PUBLIC_DIR));

// API
app.use('/api/auth', authRoutes);
app.use('/api', rolRoutes);
app.use('/api', cursoRoutes);
app.use('/api', estudianteRoutes);
app.use('/api/docente', docenteRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/estudiantes', estudiantesRoutes);

app.use('/api', (req, res) => fail(res, 404, 'Ruta no encontrada.'));

// Errores no controlados
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err.type === 'entity.parse.failed') return fail(res, 400, 'El cuerpo de la solicitud no es JSON válido.');
  console.error(err);
  return fail(res, 500, 'Error interno del servidor.');
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
