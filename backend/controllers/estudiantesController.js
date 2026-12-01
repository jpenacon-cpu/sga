const db = require('../config/database');
const { ok, fail } = require('../utils/respuesta');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const parseId = (valor) => {
  const n = Number(valor);
  return Number.isInteger(n) && n > 0 ? n : null;
};

// Valida y normaliza los datos de un estudiante
const validar = (body) => {
  const nombre = String(body.nombre ?? '').trim();
  const email = String(body.email ?? '').trim().toLowerCase();
  const carrera = String(body.carrera ?? '').trim();

  if (!nombre || !email || !carrera) return { error: 'Todos los campos son obligatorios.' };
  if (!EMAIL_RE.test(email)) return { error: 'El correo no tiene un formato válido.' };
  return { datos: { nombre, email, carrera } };
};

// GET /api/estudiantes
exports.getEstudiantes = async (req, res) => {
  const r = await db.query('SELECT id, nombre, email, carrera FROM estudiantes ORDER BY id');
  return ok(res, r.rows);
};

// GET /api/estudiantes/:id
exports.getEstudianteById = async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return fail(res, 400, 'Identificador no válido.');

  const r = await db.query('SELECT id, nombre, email, carrera FROM estudiantes WHERE id = $1', [id]);
  if (r.rows.length === 0) return fail(res, 404, 'Estudiante no encontrado.');
  return ok(res, r.rows[0]);
};

// POST /api/estudiantes
exports.createEstudiante = async (req, res) => {
  const { error, datos } = validar(req.body);
  if (error) return fail(res, 400, error);

  try {
    const r = await db.query(
      'INSERT INTO estudiantes (nombre, email, carrera) VALUES ($1, $2, $3) RETURNING id, nombre, email, carrera',
      [datos.nombre, datos.email, datos.carrera]
    );
    return ok(res, r.rows[0], 201, 'Estudiante registrado.');
  } catch (err) {
    if (err.code === '23505') return fail(res, 409, 'El correo ya está registrado.');
    throw err;
  }
};

// PUT /api/estudiantes/:id
exports.updateEstudiante = async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return fail(res, 400, 'Identificador no válido.');

  const { error, datos } = validar(req.body);
  if (error) return fail(res, 400, error);

  try {
    const r = await db.query(
      `UPDATE estudiantes SET nombre = $1, email = $2, carrera = $3
       WHERE id = $4 RETURNING id, nombre, email, carrera`,
      [datos.nombre, datos.email, datos.carrera, id]
    );
    if (r.rows.length === 0) return fail(res, 404, 'Estudiante no encontrado.');
    return ok(res, r.rows[0], 200, 'Estudiante actualizado.');
  } catch (err) {
    if (err.code === '23505') return fail(res, 409, 'El correo ya pertenece a otro estudiante.');
    throw err;
  }
};

// DELETE /api/estudiantes/:id
exports.deleteEstudiante = async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return fail(res, 400, 'Identificador no válido.');

  const r = await db.query('DELETE FROM estudiantes WHERE id = $1 RETURNING id', [id]);
  if (r.rows.length === 0) return fail(res, 404, 'Estudiante no encontrado.');
  return ok(res, null, 200, 'Estudiante eliminado.');
};
