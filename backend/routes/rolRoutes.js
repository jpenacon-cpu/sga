const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middlewares/authMiddleware');
const rolController = require('../controllers/rolController');

router.get('/rol', requireAuth, rolController.getRol);

module.exports = router;
