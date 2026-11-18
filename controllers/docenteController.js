const db = require('../db');
const { ok, fail } = require('../utils/respuesta');
const { esDocenteDelCurso, estaMatriculado } = require('../utils/permisos');

const parseId = (valor) => {
  const n = Number(valor);
  return Number.isInteger(n) && n > 0 ? n : null;
};

const obtenerActividad = async (id) => {
  const r = await db.query(
    'SELECT id, curso_id, titulo, puntaje_max FROM actividades WHERE id = $1',
    [id]
  );
  return r.rows[0];
};

// GET /api/docente/cursos -> cursos asignados al docente logeado
exports.getMisCursos = async (req, res) => {
  const r = await db.query(
    `SELECT c.id, c.codigo, c.nombre, c.creditos,
            COUNT(i.usuario_id)::int AS estudiantes
     FROM cursos c
     LEFT JOIN inscripciones i ON i.curso_id = c.id
     WHERE c.docente_id = $1
     GROUP BY c.id
     ORDER BY c.nombre`,
    [req.session.userId]
  );
  return ok(res, r.rows);
};

// GET /api/docente/cursos/:id/actividades
exports.getActividadesCurso = async (req, res) => {
  const cursoId = parseId(req.params.id);
  if (!cursoId) return fail(res, 400, 'Curso no válido.');
  if (!(await esDocenteDelCurso(req.session.userId, cursoId))) {
    return fail(res, 403, 'No dictas este curso.');
  }

  const r = await db.query(
    `SELECT a.id, a.titulo, a.descripcion,
            TO_CHAR(a.fecha_limite, 'YYYY-MM-DD') AS fecha_limite,
            a.puntaje_max,
            COUNT(cal.contenido)::int AS entregas,
            COUNT(cal.nota)::int AS calificadas
     FROM actividades a
     LEFT JOIN calificaciones cal ON cal.actividad_id = a.id
     WHERE a.curso_id = $1
     GROUP BY a.id
     ORDER BY a.fecha_limite NULLS LAST, a.id`,
    [cursoId]
  );
  return ok(res, r.rows.map((f) => ({ ...f, puntaje_max: Number(f.puntaje_max) })));
};

// POST /api/docente/cursos/:id/actividades
exports.crearActividad = async (req, res) => {
  const cursoId = parseId(req.params.id);
  if (!cursoId) return fail(res, 400, 'Curso no válido.');
  if (!(await esDocenteDelCurso(req.session.userId, cursoId))) {
    return fail(res, 403, 'No dictas este curso.');
  }

  const titulo = String(req.body.titulo ?? '').trim();
  const descripcion = String(req.body.descripcion ?? '').trim() || null;
  const fecha = req.body.fecha_limite ? String(req.body.fecha_limite) : null;
  const puntaje =
    req.body.puntaje_max === undefined || req.body.puntaje_max === ''
      ? 20
      : Number(req.body.puntaje_max);

  if (!titulo) return fail(res, 400, 'El título es obligatorio.');
  if (titulo.length > 120) return fail(res, 400, 'El título no puede superar 120 caracteres.');
  if (fecha && (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || Number.isNaN(Date.parse(fecha)))) {
    return fail(res, 400, 'La fecha límite no es válida.');
  }
  if (!Number.isFinite(puntaje) || puntaje < 1 || puntaje > 100) {
    return fail(res, 400, 'El puntaje máximo debe estar entre 1 y 100.');
  }

  const r = await db.query(
    `INSERT INTO actividades (curso_id, titulo, descripcion, fecha_limite, puntaje_max)
     VALUES ($1, $2, $3, $4, $5) RETURNING id`,
    [cursoId, titulo, descripcion, fecha, puntaje]
  );
  return ok(res, { id: r.rows[0].id }, 201, 'Actividad creada.');
};

// GET /api/docente/actividades/:id/calificaciones
exports.getCalificaciones = async (req, res) => {
  const actividadId = parseId(req.params.id);
  if (!actividadId) return fail(res, 400, 'Actividad no válida.');

  const act = await obtenerActividad(actividadId);
  if (!act) return fail(res, 404, 'Actividad no encontrada.');
  if (!(await esDocenteDelCurso(req.session.userId, act.curso_id))) {
    return fail(res, 403, 'No dictas este curso.');
  }

  const r = await db.query(
    `SELECT u.id AS estudiante_id, u.email,
            cal.contenido,
            TO_CHAR(cal.entregado_en, 'DD/MM/YYYY HH24:MI') AS entregado_en,
            cal.nota, cal.comentario
     FROM inscripciones i
     JOIN usuarios u ON u.id = i.usuario_id
     LEFT JOIN calificaciones cal
       ON cal.estudiante_id = u.id AND cal.actividad_id = $1
     WHERE i.curso_id = $2
     ORDER BY u.email`,
    [actividadId, act.curso_id]
  );

  return ok(res, {
    actividad: { id: act.id, titulo: act.titulo, puntaje_max: Number(act.puntaje_max) },
    estudiantes: r.rows.map((f) => ({ ...f, nota: f.nota === null ? null : Number(f.nota) }))
  });
};

// PUT /api/docente/actividades/:id/calificaciones/:estudianteId
exports.guardarCalificacion = async (req, res) => {
  const actividadId = parseId(req.params.id);
  const estudianteId = parseId(req.params.estudianteId);
  if (!actividadId || !estudianteId) return fail(res, 400, 'Datos no válidos.');

  const act = await obtenerActividad(actividadId);
  if (!act) return fail(res, 404, 'Actividad no encontrada.');
  if (!(await esDocenteDelCurso(req.session.userId, act.curso_id))) {
    return fail(res, 403, 'No dictas este curso.');
  }
  if (!(await estaMatriculado(estudianteId, act.curso_id))) {
    return fail(res, 400, 'El estudiante no está matriculado en este curso.');
  }

  const max = Number(act.puntaje_max);
  let nota = null;
  if (req.body.nota !== null && req.body.nota !== undefined && req.body.nota !== '') {
    nota = Number(req.body.nota);
    if (!Number.isFinite(nota) || nota < 0 || nota > max) {
      return fail(res, 400, `La nota debe estar entre 0 y ${max}.`);
    }
    nota = Math.round(nota * 100) / 100;
  }

  const comentario = req.body.comentario ? String(req.body.comentario).trim().slice(0, 500) : null;

  await db.query(
    `INSERT INTO calificaciones (actividad_id, estudiante_id, nota, comentario, calificado_en)
     VALUES ($1, $2, $3, $4, NOW())
     ON CONFLICT (actividad_id, estudiante_id)
     DO UPDATE SET nota = EXCLUDED.nota,
                   comentario = EXCLUDED.comentario,
                   calificado_en = NOW()`,
    [actividadId, estudianteId, nota, comentario || null]
  );
  return ok(res, null, 200, 'Calificación guardada.');
};

const validarActividad = (body) => {
const titulo = String(body.titulo ?? '').trim();
const descripcion = String(body.descripcion ?? '').trim() || null;
const fecha = body.fecha_limite ? String(body.fecha_limite) : null;
const puntaje =
  body.puntaje_max === undefined || body.puntaje_max === '' ? 20 : Number(body.puntaje_max);

  if (!titulo) return { error: 'El título es obligatorio.' };
  if (titulo.length > 120) return { error: 'El título no puede superar 120 caracteres.' };
  if (fecha && (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || Number.isNaN(Date.parse(fecha)))) {
    return { error: 'La fecha límite no es válida.' };
  }
  if (!Number.isFinite(puntaje) || puntaje < 1 || puntaje > 100) {
    return { error: 'El puntaje máximo debe estar entre 1 y 100.' };
  }
  return { datos: { titulo, descripcion, fecha, puntaje } };
};

// DELETE /api/docente/actividades/:id  (borra también entregas y notas por ON DELETE CASCADE)
exports.eliminarActividad = async (req, res) => {
  const actividadId = parseId(req.params.id);
  if (!actividadId) return fail(res, 400, 'Actividad no válida.');

  const act = await obtenerActividad(actividadId);
  if (!act) return fail(res, 404, 'Actividad no encontrada.');
  if (!(await esDocenteDelCurso(req.session.userId, act.curso_id))) {
    return fail(res, 403, 'No dictas este curso.');
  }

  await db.query('DELETE FROM actividades WHERE id = $1', [actividadId]);
  return ok(res, null, 200, 'Actividad eliminada.');
};

// PUT /api/docente/actividades/:id  (editar título, fecha o puntaje)
exports.editarActividad = async (req, res) => {
  const actividadId = parseId(req.params.id);
  if (!actividadId) return fail(res, 400, 'Actividad no válida.');

  const act = await obtenerActividad(actividadId);
  if (!act) return fail(res, 404, 'Actividad no encontrada.');
  if (!(await esDocenteDelCurso(req.session.userId, act.curso_id))) {
    return fail(res, 403, 'No dictas este curso.');
  }

  const { error, datos } = validarActividad(req.body);
  if (error) return fail(res, 400, error);

  // No dejar un puntaje menor que una nota ya guardada
  const choque = await db.query(
    'SELECT 1 FROM calificaciones WHERE actividad_id = $1 AND nota > $2 LIMIT 1',
    [actividadId, datos.puntaje]
  );
  if (choque.rowCount > 0) {
    return fail(res, 400, 'Ya hay notas mayores al nuevo puntaje máximo.');
  }

  await db.query(
    `UPDATE actividades
     SET titulo = $1, descripcion = $2, fecha_limite = $3, puntaje_max = $4
     WHERE id = $5`,
    [datos.titulo, datos.descripcion, datos.fecha, datos.puntaje, actividadId]
  );
  return ok(res, null, 200, 'Actividad actualizada.');
};