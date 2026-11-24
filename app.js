<<<<<<< HEAD
require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const pgSession = require('connect-pg-simple')(session);

const db = require('./db');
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

// Render pone un proxy delante de la app. Sin esto, todos los usuarios comparten la misma IP
// y el límite de intentos bloquearía a todos a la vez.
app.set('trust proxy', 1);

// Cabeceras de seguridad
app.use(
  helmet({
    contentSecurityPolicy: {
      useDefaults: true,
      directives: { 'upgrade-insecure-requests': null }
    }
  })
);

app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true }));

// Sesiones guardadas en PostgreSQL: no se pierden al reiniciar Render
app.use(
  session({
    store: new pgSession({ pool: db, tableName: 'session' }),
    name: 'sga.sid',
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: 'lax', maxAge: 1000 * 60 * 60 * 2 }
  })
);

// Máximo 10 intentos de login cada 15 minutos por IP
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { status: 'fail', message: 'Demasiados intentos de inicio de sesión. Espera 15 minutos.' }
});
app.use('/api/auth/login', loginLimiter);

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
=======
const express = require('express');
const compression = require('compression');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const xss = require('xss');
const { z } = require('zod');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// 1. Seguridad: Rate Limiting (Evitar ataques de fuerza bruta o DDoS)
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 100, // Límite de 100 peticiones por IP
    message: { error: 'Demasiadas peticiones desde esta IP, intente más tarde.' }
});

// 2. Aplicación de Middlewares Esenciales
app.use(limiter);
app.use(compression()); // Comprime las respuestas HTTP para mayor velocidad
app.use(cors({
    origin: 'http://localhost:3000', // Ajusta según tu frontend
    credentials: true
}));
app.use(morgan('dev')); // Logger HTTP profesional
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// 3. Configuración de Multer (Para subida segura de archivos)
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, 'public/uploads'));
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + '-' + file.originalname);
    }
});
const upload = multer({ 
    storage: storage,
    limits: { fileSize: 2 * 1024 * 1024 } // Límite de 2MB
});

// 4. Ejemplo de Esquema de Validación con Zod y Sanitización XSS
const userSchema = z.object({
    email: z.string().email('Correo electrónico inválido'),
    password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres')
>>>>>>> feature/mejoras-backend
});

// Ruta de Registro de Ejemplo con Zod + XSS
app.post('/api/auth/register', async (req, res) => {
    try {
        // Sanitizar entradas contra ataques XSS
        const sanitizedBody = {
            email: xss(req.body.email),
            password: req.body.password // El hash se hace después con bcrypt
        };

        // Validar con Zod
        const parsedData = userSchema.parse(sanitizedBody);

        // Aquí insertarías los datos usando Supabase:
        // const { data, error } = await supabase.from('usuarios').insert([...])

        res.status(201).json({ message: 'Usuario validado y listo para registrarse', data: parsedData.email });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: error.errors.map(e => e.message) });
        }
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// 5. Middleware de Autenticación con JSON Web Token (JWT)
function verificarJWT(req, res, next) {
    const token = req.cookies.token || req.headers['authorization']?.split(' ')[1];
    
    if (!token) return res.status(401).json({ error: 'Acceso denegado. Token no proporcionado.' });

    try {
        const verified = jwt.verify(token, process.env.JWT_SECRET || 'secreto_super_seguro');
        req.user = verified;
        next();
    } catch (err) {
        res.status(403).json({ error: 'Token inválido o expirado.' });
    }
}

// Ruta protegida de prueba usando JWT
app.get('/api/perfil-protegido', verificarJWT, (req, res) => {
    res.json({ message: 'Acceso concedido a ruta protegida', user: req.user });
});

// 6. Ruta de Subida de Archivos con Multer
app.post('/api/upload', upload.single('archivo'), (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'No se subió ningún archivo' });
    res.json({ message: 'Archivo subido con éxito', filename: req.file.filename });
});

// 7. Manejo global de errores
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Ocurrió un error en el servidor.' });
});

// 8. Encendido del servidor
app.listen(PORT, () => {
    console.log(`Servidor seguro corriendo en http://localhost:${PORT}`);
});