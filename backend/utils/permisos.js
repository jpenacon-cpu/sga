const db = require('../config/database');

// ¿El docente es el titular asignado a este curso?
exports.esDocenteDelCurso = async (usuarioId, cursoId) => {
  const r = await db.query(
    'SELECT 1 FROM cursos WHERE id = $1 AND docente_id = $2',
    [cursoId, usuarioId]
  );
  return r.rowCount > 0;
};

// ¿El estudiante está matriculado en este curso?
exports.estaMatriculado = async (usuarioId, cursoId) => {
  const r = await db.query(
    'SELECT 1 FROM inscripciones WHERE curso_id = $1 AND usuario_id = $2',
    [cursoId, usuarioId]
  );
  return r.rowCount > 0;
};
