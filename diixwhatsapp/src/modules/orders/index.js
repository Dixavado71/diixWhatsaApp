const express = require('express');
const orderRoutes = require('./routes/orderRoutes');

const router = express.Router();

/**
 * Módulo de Pedidos (Orders)
 * Rotas: /api/orders
 */
router.use('/', orderRoutes);

module.exports = router;
