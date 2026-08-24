const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { validateOrder } = require('../validators/orderValidator');
const authMiddleware = require('../../shared/middlewares/authMiddleware');

/**
 * Rotas para Pedidos
 * GET    /api/orders - Listar pedidos
 * POST   /api/orders - Criar pedido
 * GET    /api/orders/:id - Buscar pedido por ID
 * PUT    /api/orders/:id - Atualizar pedido
 * DELETE /api/orders/:id - Excluir pedido
 */

router.use(authMiddleware);

router.get('/', async (req, res, next) => {
  try {
    const { status, customerId, startDate, endDate, page, limit } = req.query;
    const companyId = req.user.companyId;
    
    const result = await orderController.getOrders(companyId, {
      status,
      customerId,
      startDate,
      endDate,
      page,
      limit
    });
    
    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.post('/', validateOrder, async (req, res, next) => {
  try {
    const companyId = req.user.companyId;
    const order = await orderController.createOrder(companyId, req.body);
    res.status(201).json(order);
  } catch (error) {
    next(error);
  }
});

router.get('/dashboard-metrics', async (req, res, next) => {
  try {
    const companyId = req.user.companyId;
    const metrics = await orderController.getDashboardMetrics(companyId);
    res.json(metrics);
  } catch (error) {
    next(error);
  }
});

router.get('/monthly-revenue', async (req, res, next) => {
  try {
    const companyId = req.user.companyId;
    const { months } = req.query;
    const revenue = await orderController.getMonthlyRevenue(companyId, months);
    res.json(revenue);
  } catch (error) {
    next(error);
  }
});

router.get('/top-products', async (req, res, next) => {
  try {
    const companyId = req.user.companyId;
    const { limit } = req.query;
    const products = await orderController.getTopProducts(companyId, limit);
    res.json(products);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const companyId = req.user.companyId;
    const order = await orderController.getOrderById(req.params.id, companyId);
    res.json(order);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', validateOrder, async (req, res, next) => {
  try {
    const companyId = req.user.companyId;
    const order = await orderController.updateOrder(req.params.id, companyId, req.body);
    res.json(order);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const companyId = req.user.companyId;
    await orderController.deleteOrder(req.params.id, companyId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

module.exports = router;
