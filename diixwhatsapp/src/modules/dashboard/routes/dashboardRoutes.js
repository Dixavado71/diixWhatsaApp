const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const authMiddleware = require('../../shared/middlewares/authMiddleware');

/**
 * Rotas para Dashboard
 */
router.use(authMiddleware);

// Dados completos do dashboard
router.get('/', dashboardController.getDashboardData.bind(dashboardController));

// Métricas principais
router.get('/metrics', dashboardController.getMainMetrics.bind(dashboardController));

// Receita mensal
router.get('/monthly-revenue', dashboardController.getMonthlyRevenue.bind(dashboardController));

// Top produtos
router.get('/top-products', dashboardController.getTopProducts.bind(dashboardController));

// Segmentação de clientes
router.get('/customer-segmentation', dashboardController.getCustomerSegmentation.bind(dashboardController));

// Conversas por canal
router.get('/conversations-by-channel', dashboardController.getConversationsByChannel.bind(dashboardController));

// Vendas recentes
router.get('/recent-sales', dashboardController.getRecentSales.bind(dashboardController));

// Saldo atual
router.get('/balance', dashboardController.getCurrentBalance.bind(dashboardController));

module.exports = router;
