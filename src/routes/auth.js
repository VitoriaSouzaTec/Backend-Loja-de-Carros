

const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Rota POST para fazer login e obter o JWT
// URL completa: /api/auth/login
router.post('/login', authController.login);

module.exports = router;