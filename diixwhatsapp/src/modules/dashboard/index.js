const express = require('express');
const dashboardRoutes = require('./routes/dashboardRoutes');

const router = express.Router();

/**
 * Módulo de Dashboard
 * Rotas: /api/dashboard
 */
router.use('/', dashboardRoutes);

module.exports = router;
