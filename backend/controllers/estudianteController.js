const db = require('../config/database');
const { ok, fail } = require('../utils/respuesta');

// GET /api/mis-actividades -> actividades de sus cursos, con su entrega y su nota
exports.getMisActividades = async (req, res) => {
  const r = await db.query(
    `SELECT a.id AS actividad_id, c.nombre AS curso, a.titulo,
            TO_CHAR(a.fecha_limite, 'YYYY-MM-DD') AS fecha_limite,
            a.puntaje_max,
            (a.fecha_limite < CURRENT_DATE) AS vencida,
            cal.contenido, cal.nota, cal.comentario
     FROM inscripciones i
     JOIN cursos c ON c.id = i.curso_id
     JOIN actividades a ON a.curso_id = c.id
     LEFT JOIN calificaciones cal
       ON cal.actividad_id = a.id AND cal.estudiante_id = i.usuario_id
     WHERE i.usuario_id = $1
     ORDER BY c.nombre, a.fecha_limite NULLS LAST, a.id`,
    [req.session.userId]
  );
  return ok(
    res,
    r.rows.map((f) => ({
      ...f,
      puntaje_max: Number(f.puntaje_max),
      nota: f.nota === null ? null : Number(f.nota)
    }))
  );
};

// POST /api/actividades/:id/entrega
exports.entregar = async (req, res) => {
  const actividadId = Number(req.params.id);
  if (!Number.isInteger(actividadId) || actividadId < 1) return fail(res, 400, 'Actividad no válida.');

  const contenido = String(req.body.contenido ?? '').trim();
  if (!contenido) return fail(res, 400, 'Escribe tu entrega o el enlace.');
  if (contenido.length > 5000) return fail(res, 400, 'La entrega supera 5000 caracteres.');

  const r = await db.query(
    `SELECT a.id, (a.fecha_limite < CURRENT_DATE) AS vencida
     FROM actividades a
     JOIN inscripciones i ON i.curso_id = a.curso_id AND i.usuario_id = $2
     WHERE a.id = $1`,
    [actividadId, req.session.userId]
  );
  const act = r.rows[0];
  if (!act) return fail(res, 403, 'No estás matriculado en el curso de esta actividad.');
  if (act.vencida) return fail(res, 400, 'La fecha límite de esta actividad ya venció.');

  await db.query(
    `INSERT INTO calificaciones (actividad_id, estudiante_id, contenido, entregado_en)
     VALUES ($1, $2, $3, NOW())
     ON CONFLICT (actividad_id, estudiante_id)
     DO UPDATE SET contenido = EXCLUDED.contenido, entregado_en = NOW()`,
    [actividadId, req.session.userId, contenido]
  );
  return ok(res, null, 200, 'Entrega registrada.');
};
