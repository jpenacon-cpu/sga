const db = require('../config/database');
const { ok, fail } = require('../utils/respuesta');

const parseId = (valor) => {
  const n = Number(valor);
  return Number.isInteger(n) && n > 0 ? n : null;
};

// GET /api/cursos -> catálogo, con el docente asignado y si el estudiante ya está inscrito
exports.getCatalogo = async (req, res) => {
  const r = await db.query(
    `SELECT c.id, c.codigo, c.nombre, c.creditos,
            COALESCE(u.email, c.docente) AS docente,
            (i.usuario_id IS NOT NULL) AS inscrito
     FROM cursos c
     LEFT JOIN usuarios u ON u.id = c.docente_id
     LEFT JOIN inscripciones i ON i.curso_id = c.id AND i.usuario_id = $1
     ORDER BY c.nombre`,
    [req.session.userId]
  );
  return ok(res, r.rows);
};

// GET /api/mis-cursos -> cursos en los que está matriculado el estudiante
exports.getMisCursos = async (req, res) => {
  const r = await db.query(
    `SELECT c.id, c.codigo, c.nombre, c.creditos,
            COALESCE(u.email, c.docente) AS docente
     FROM inscripciones i
     JOIN cursos c ON c.id = i.curso_id
     LEFT JOIN usuarios u ON u.id = c.docente_id
     WHERE i.usuario_id = $1
     ORDER BY c.nombre`,
    [req.session.userId]
  );
  return ok(res, r.rows);
};

// POST /api/cursos/:id/inscribir
exports.inscribir = async (req, res) => {
  const cursoId = parseId(req.params.id);
  if (!cursoId) return fail(res, 400, 'Curso no válido.');

  try {
    await db.query(
      'INSERT INTO inscripciones (usuario_id, curso_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [req.session.userId, cursoId]
    );
  } catch (err) {
    if (err.code === '23503') return fail(res, 404, 'El curso no existe.');
    throw err;
  }
  return ok(res, null, 201, 'Inscripción realizada.');
};

// DELETE /api/cursos/:id/inscribir
exports.desinscribir = async (req, res) => {
  const cursoId = parseId(req.params.id);
  if (!cursoId) return fail(res, 400, 'Curso no válido.');

  await db.query('DELETE FROM inscripciones WHERE usuario_id = $1 AND curso_id = $2', [
    req.session.userId,
    cursoId
  ]);
  return ok(res, null, 200, 'Inscripción retirada.');
};
