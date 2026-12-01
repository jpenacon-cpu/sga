const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middlewares/authMiddleware');
const cursos = require('../controllers/cursoController');

router.get('/cursos', requireAuth, cursos.getCatalogo);
router.get('/mis-cursos', requireAuth, cursos.getMisCursos);
router.post('/cursos/:id/inscribir', requireAuth, cursos.inscribir);
router.delete('/cursos/:id/inscribir', requireAuth, cursos.desinscribir);

module.exports = router;
