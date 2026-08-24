const express = require('express');
const conversationRoutes = require('./routes/conversationRoutes');

const router = express.Router();

/**
 * Módulo de Conversas
 * Rotas: /api/conversations
 */
router.use('/', conversationRoutes);

module.exports = router;
