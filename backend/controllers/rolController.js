const db = require('../config/database');
const { ok, fail } = require('../utils/respuesta');
const { ROLES, inicioPorRol } = require('../utils/roles');

// GET /api/rol -> quién es el usuario logeado, si es admin y a qué panel debe ir
exports.getRol = async (req, res) => {
  const r = await db.query('SELECT id, email, rol FROM usuarios WHERE id = $1', [req.session.userId]);
  const user = r.rows[0];

  if (!user) {
    return req.session.destroy(() => fail(res, 401, 'Tu sesión ya no es válida. Inicia sesión de nuevo.'));
  }

  // Sincroniza el rol por si cambió en la base de datos
  req.session.rol = user.rol;

  return ok(res, {
    id: user.id,
    email: user.email,
    rol: user.rol,
    esAdmin: user.rol === ROLES.ADMIN,
    inicio: inicioPorRol(user.rol)
  });
};
