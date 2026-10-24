
require('dotenv').config();
const express = require('express');
const session = require('express-session');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const estudiantesRoutes = require('./routes/estudiantesRoutes');

const app = express();
const PORT = process.env.PORT || 3000;
const SESSION_SECRET = process.env.SESSION_SECRET;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    secret: process.env.SESSION_SECRET || 'mi_secreto_super_seguro_123',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true
    }
  })
);

app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

app.use(express.static('public'));

app.use('/api/auth', authRoutes);
app.use('/api', userRoutes);
app.use('/api/estudiantes',estudiantesRoutes);

app.get('/', (req, res) => {
  res.redirect('/login.html');
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});