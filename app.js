require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');

const { pageAdmin, pageEstudiante } = require('./middleware/authMiddleware');
const { fail } = require('./utils/respuesta');
const authRoutes = require('./routes/authRoutes');
const rolRoutes = require('./routes/rolRoutes');
const cursoRoutes = require('./routes/cursoRoutes');
const estudiantesRoutes = require('./routes/estudiantesRoutes');

if (!process.env.SESSION_SECRET) {
  console.error('Falta SESSION_SECRET en el archivo .env');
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
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60 * 2 // 2 horas
    }
  })
);

app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Páginas protegidas: van ANTES de express.static para que no se sirvan sin revisar
app.get('/perfil.html', pageAdmin, (req, res) => res.sendFile(path.join(PUBLIC_DIR, 'perfil.html')));
app.get('/mis-cursos.html', pageEstudiante, (req, res) => res.sendFile(path.join(PUBLIC_DIR, 'mis-cursos.html')));

app.use(express.static(PUBLIC_DIR));

// API
app.use('/api/auth', authRoutes);
app.use('/api', rolRoutes);
app.use('/api', cursoRoutes);
app.use('/api/estudiantes', estudiantesRoutes);

app.use('/api', (req, res) => fail(res, 404, 'Ruta no encontrada.'));

// Manejo centralizado de errores
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err.type === 'entity.parse.failed') return fail(res, 400, 'El cuerpo de la solicitud no es JSON válido.');
  console.error(err);
  return fail(res, 500, 'Error interno del servidor.');
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
