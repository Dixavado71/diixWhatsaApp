const express = require('express');
const transactionRoutes = require('./routes/transactionRoutes');

const router = express.Router();

/**
 * Módulo de Transações Financeiras
 * Rotas: /api/transactions
 */
router.use('/', transactionRoutes);

module.exports = router;
