const express = require('express');
const router = express.Router();
const authControllers = require('../controllers/authControllers');
router.post('/', authControllers.register);
router.post('/', authControllers.login);
router.post('/', authControllers.logout);
module.exports = router;