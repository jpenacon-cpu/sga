<<<<<<< HEAD
const { ROLES, inicioPorRol } = require('../utils/roles');
const { fail } = require('../utils/respuesta');

// ---------- API (responden JSON) ----------

// ¿Hay sesión iniciada?
const requireAuth = (req, res, next) => {
  if (req.session && req.session.userId) return next();
  return fail(res, 401, 'Debes iniciar sesión.');
};

// ¿Hay sesión y el rol está permitido?
const requireRol = (...roles) => (req, res, next) => {
  if (!req.session || !req.session.userId) return fail(res, 401, 'Debes iniciar sesión.');
  if (!roles.includes(req.session.rol)) return fail(res, 403, 'No tienes permiso para esta acción.');
  next();
};

const requireAdmin = requireRol(ROLES.ADMIN);

// ---------- Páginas HTML (redirigen) ----------

// Solo entra quien tenga uno de los roles; el resto va a su propio panel
const pageRol = (...roles) => (req, res, next) => {
  if (!req.session || !req.session.userId) return res.redirect('/login.html');
  if (!roles.includes(req.session.rol)) return res.redirect(inicioPorRol(req.session.rol));
  next();
};

module.exports = { requireAuth, requireRol, requireAdmin, pageRol };
=======
exports.requireAuth = (req, res, next) => {
    if (req.session && req.session.userId) {
        return next();
    }
    return res.status(401).json({
        status: 'fail',
        message: 'Acceso no autorizado'
    });
};

exports.requireAdmin = (req, res, next) => {
    if (req.session && req.session.rol === 'administrador') {
        return next();
    }
    return res.status(403).json({
        status: 'fail',
        message: 'Solo el administrador puede retirar estudiantes de un curso.'
    });
};
>>>>>>> feature/mejoras-backend
