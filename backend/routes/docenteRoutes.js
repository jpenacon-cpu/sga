const express = require('express');
const router = express.Router();
const { requireRol } = require('../middlewares/authMiddleware');
const { ROLES } = require('../utils/roles');
const docente = require('../controllers/docenteController');

// Todo el módulo docente es solo para docentes
router.use(requireRol(ROLES.DOCENTE));

router.get('/cursos', docente.getMisCursos);
router.get('/cursos/:id/actividades', docente.getActividadesCurso);
router.post('/cursos/:id/actividades', docente.crearActividad);
router.delete('/actividades/:id', docente.eliminarActividad);
router.get('/actividades/:id/calificaciones', docente.getCalificaciones);
router.put('/actividades/:id/calificaciones/:estudianteId', docente.guardarCalificacion);

module.exports = router;
