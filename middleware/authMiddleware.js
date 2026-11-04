const { ROLES } = require('../utils/roles');
const { fail } = require('../utils/respuesta');

// ---------- Para la API (responden JSON) ----------

// ¿Hay sesión iniciada?
exports.requireAuth = (req, res, next) => {
  if (req.session && req.session.userId) return next();
  return fail(res, 401, 'Debes iniciar sesión.');
};

// ¿Hay sesión y además es administrador?
exports.requireAdmin = (req, res, next) => {
  if (!req.session || !req.session.userId) return fail(res, 401, 'Debes iniciar sesión.');
  if (req.session.rol !== ROLES.ADMIN) return fail(res, 403, 'Solo para administradores.');
  next();
};

// ---------- Para las páginas HTML (redirigen) ----------

exports.pageAdmin = (req, res, next) => {
  if (!req.session || !req.session.userId) return res.redirect('/login.html');
  if (req.session.rol !== ROLES.ADMIN) return res.redirect('/mis-cursos.html');
  next();
};

exports.pageEstudiante = (req, res, next) => {
  if (!req.session || !req.session.userId) return res.redirect('/login.html');
  if (req.session.rol === ROLES.ADMIN) return res.redirect('/perfil.html');
  next();
};
