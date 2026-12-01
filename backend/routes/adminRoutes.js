const express = require('express');
const router = express.Router();
const { requireAdmin } = require('../middlewares/authMiddleware');
const admin = require('../controllers/adminController');

// Todo el módulo de administración es solo para administradores
router.use(requireAdmin);

router.get('/usuarios', admin.getUsuarios);
router.put('/usuarios/:id/rol', admin.cambiarRol);
router.get('/cursos', admin.getCursos);
router.put('/cursos/:id/docente', admin.asignarDocente);
router.get('/inscripciones', admin.getInscripciones);
router.get('/reportes/cursos', admin.getResumenCursos);
router.delete('/inscripciones/:usuarioId/:cursoId', admin.retirarEstudiante);

module.exports = router;
