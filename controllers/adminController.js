const db = require('../db');
const { ok, fail } = require('../utils/respuesta');
const { ROLES, ROLES_VALIDOS } = require('../utils/roles');

const parseId = (valor) => {
  const n = Number(valor);
  return Number.isInteger(n) && n > 0 ? n : null;
};

// GET /api/admin/usuarios
exports.getUsuarios = async (req, res) => {
  const r = await db.query('SELECT id, email, rol FROM usuarios ORDER BY rol, email');
  return ok(res, r.rows);
};

// PUT /api/admin/usuarios/:id/rol
exports.cambiarRol = async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return fail(res, 400, 'Usuario no válido.');

  const rol = String(req.body.rol ?? '');
  if (!ROLES_VALIDOS.includes(rol)) return fail(res, 400, 'Rol no válido.');
  if (id === req.session.userId && rol !== ROLES.ADMIN) {
    return fail(res, 400, 'No puedes quitarte tu propio rol de administrador.');
  }

  const r = await db.query(
    'UPDATE usuarios SET rol = $1 WHERE id = $2 RETURNING id, email, rol',
    [rol, id]
  );
  if (r.rowCount === 0) return fail(res, 404, 'Usuario no encontrado.');

  // Si deja de ser docente, se le quitan los cursos que dictaba
  if (rol !== ROLES.DOCENTE) {
    await db.query('UPDATE cursos SET docente_id = NULL WHERE docente_id = $1', [id]);
  }
  return ok(res, r.rows[0], 200, 'Rol actualizado.');
};

// GET /api/admin/cursos
exports.getCursos = async (req, res) => {
  const r = await db.query(
    `SELECT c.id, c.codigo, c.nombre, c.docente_id, u.email AS docente_email
     FROM cursos c
     LEFT JOIN usuarios u ON u.id = c.docente_id
     ORDER BY c.nombre`
  );
  return ok(res, r.rows);
};

// PUT /api/admin/cursos/:id/docente  body: { docenteId: number | null }
exports.asignarDocente = async (req, res) => {
  const cursoId = parseId(req.params.id);
  if (!cursoId) return fail(res, 400, 'Curso no válido.');

  const raw = req.body.docenteId;
  let docenteId = null;

  if (raw !== null && raw !== undefined && raw !== '') {
    docenteId = parseId(raw);
    if (!docenteId) return fail(res, 400, 'Docente no válido.');

    const d = await db.query('SELECT 1 FROM usuarios WHERE id = $1 AND rol = $2', [
      docenteId,
      ROLES.DOCENTE
    ]);
    if (d.rowCount === 0) return fail(res, 400, 'El usuario seleccionado no tiene rol de docente.');
  }

  const r = await db.query('UPDATE cursos SET docente_id = $1 WHERE id = $2 RETURNING id', [
    docenteId,
    cursoId
  ]);
  if (r.rowCount === 0) return fail(res, 404, 'Curso no encontrado.');
  return ok(res, null, 200, 'Docente asignado.');
};
