const express = require('express');
const router = express.Router();
const { requireRol } = require('../middlewares/authMiddleware');
const { ROLES } = require('../utils/roles');
const estudiante = require('../controllers/estudianteController');

// Se aplica por ruta (no con router.use) para no bloquear otras rutas de /api
router.get('/mis-actividades', requireRol(ROLES.ESTUDIANTE), estudiante.getMisActividades);
router.post('/actividades/:id/entrega', requireRol(ROLES.ESTUDIANTE), estudiante.entregar);

module.exports = router;
