const bcrypt = require('bcryptjs');
const db = require('../config/database');
const { ok, fail } = require('../utils/respuesta');
const { ROLES, inicioPorRol } = require('../utils/roles');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /api/auth/register
exports.register = async (req, res) => {
  const email = String(req.body.email ?? '').trim().toLowerCase();
  const password = String(req.body.password ?? '');

  if (!email || !password) return fail(res, 400, 'El correo y la contraseña son obligatorios.');
  if (!EMAIL_RE.test(email)) return fail(res, 400, 'El correo no tiene un formato válido.');
  if (password.length < 6) return fail(res, 400, 'La contraseña debe tener al menos 6 caracteres.');

  const existe = await db.query('SELECT 1 FROM usuarios WHERE email = $1', [email]);
  if (existe.rowCount > 0) return fail(res, 409, 'Ya existe una cuenta con ese correo.');

  const hash = await bcrypt.hash(password, 10);

  try {
    // El rol NUNCA se toma del cliente: la base de datos asigna 'estudiante' por defecto
    const r = await db.query(
      'INSERT INTO usuarios (email, password) VALUES ($1, $2) RETURNING id, email, rol',
      [email, hash]
    );
    return ok(res, r.rows[0], 201, 'Cuenta creada correctamente.');
  } catch (err) {
    if (err.code === '23505') return fail(res, 409, 'Ya existe una cuenta con ese correo.');
    throw err;
  }
};

// POST /api/auth/login
exports.login = async (req, res) => {
  const email = String(req.body.email ?? '').trim().toLowerCase();
  const password = String(req.body.password ?? '');

  if (!email || !password) return fail(res, 400, 'Ingresa tu correo y tu contraseña.');

  const r = await db.query('SELECT id, email, password, rol FROM usuarios WHERE email = $1', [email]);
  const user = r.rows[0];
  const valida = user ? await bcrypt.compare(password, user.password) : false;

  if (!valida) return fail(res, 401, 'Credenciales inválidas.');

  // Nueva sesión al entrar (evita reutilizar sesiones antiguas)
  await new Promise((resolve, reject) =>
    req.session.regenerate((err) => (err ? reject(err) : resolve()))
  );
  req.session.userId = user.id;
  req.session.rol = user.rol;

  return ok(
    res,
    { id: user.id, email: user.email, rol: user.rol, inicio: inicioPorRol(user.rol) },
    200,
    'Inicio de sesión correcto.'
  );
};

// POST /api/auth/logout
exports.logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) return fail(res, 500, 'No se pudo cerrar la sesión.');
    res.clearCookie('sga.sid');
    return ok(res, null, 200, 'Sesión cerrada.');
  });
};
