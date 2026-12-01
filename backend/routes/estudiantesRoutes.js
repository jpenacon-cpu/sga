const express = require('express');
const router = express.Router();
const { requireAdmin } = require('../middlewares/authMiddleware');
const estudiantes = require('../controllers/estudiantesController');

// Todo el módulo de estudiantes es solo para administradores
router.use(requireAdmin);

router.get('/', estudiantes.getEstudiantes);
router.get('/:id', estudiantes.getEstudianteById);
router.post('/', estudiantes.createEstudiante);
router.put('/:id', estudiantes.updateEstudiante);
router.delete('/:id', estudiantes.deleteEstudiante);

module.exports = router;
