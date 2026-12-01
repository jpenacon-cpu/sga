const db = require('../config/database');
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

// GET /api/admin/inscripciones -> todas las matrículas (estudiante, curso)
exports.getInscripciones = async (req, res) => {
  const r = await db.query(
    `SELECT i.usuario_id, i.curso_id, u.email AS estudiante,
            c.codigo, c.nombre AS curso,
            TO_CHAR(i.creado_en, 'DD/MM/YYYY') AS fecha
     FROM inscripciones i
     JOIN usuarios u ON u.id = i.usuario_id
     JOIN cursos c ON c.id = i.curso_id
     ORDER BY c.nombre, u.email`
  );
  return ok(res, r.rows);
};

// DELETE /api/admin/inscripciones/:usuarioId/:cursoId -> retira al estudiante del curso
exports.retirarEstudiante = async (req, res) => {
  const usuarioId = parseId(req.params.usuarioId);
  const cursoId = parseId(req.params.cursoId);
  if (!usuarioId || !cursoId) return fail(res, 400, 'Datos no válidos.');

  const r = await db.query(
    'DELETE FROM inscripciones WHERE usuario_id = $1 AND curso_id = $2',
    [usuarioId, cursoId]
  );
  if (r.rowCount === 0) return fail(res, 404, 'La inscripción no existe.');
  return ok(res, null, 200, 'Estudiante retirado del curso.');
};

// GET /api/admin/reportes/cursos -> resumen por curso (reporte)
exports.getResumenCursos = async (req, res) => {
  const r = await db.query(
    `SELECT c.codigo, c.nombre,
            COALESCE(u.email, c.docente) AS docente,
            (SELECT COUNT(*) FROM inscripciones i WHERE i.curso_id = c.id)::int AS estudiantes,
            (SELECT COUNT(*) FROM actividades a WHERE a.curso_id = c.id)::int AS actividades,
            (SELECT ROUND(AVG(cal.nota), 2)
               FROM calificaciones cal
               JOIN actividades a ON a.id = cal.actividad_id
              WHERE a.curso_id = c.id AND cal.nota IS NOT NULL) AS promedio
     FROM cursos c
     LEFT JOIN usuarios u ON u.id = c.docente_id
     ORDER BY c.nombre`
  );
  return ok(
    res,
    r.rows.map((f) => ({ ...f, promedio: f.promedio === null ? null : Number(f.promedio) }))
  );
};
