const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const authController = require('../controllers/authController');

router.get('/perfil', authMiddleware.requireAuth, authController.getProfile);
router.get('/inscripciones/todas', authMiddleware.requireAuth, authMiddleware.requireAdmin, authController.getTodasInscripciones);
router.delete('/inscripciones/:id', authMiddleware.requireAuth, authMiddleware.requireAdmin, authController.retirarEstudiante);

module.exports = router;