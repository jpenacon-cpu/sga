const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const authControllers = require('../controllers/authControllers');
router.get('/perfil', authMiddleware.requireAuth, authControllers.getProfile);
module.exports = router;