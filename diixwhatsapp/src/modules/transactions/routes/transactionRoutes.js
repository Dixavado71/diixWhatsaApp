const express = require('express');
const router = express.Router();
const transactionController = require('../controllers/transactionController');
const authMiddleware = require('../../shared/middlewares/authMiddleware');

/**
 * Rotas para Transações Financeiras
 */
router.use(authMiddleware);

// Listar transações
router.get('/', async (req, res, next) => {
  try {
    const { type, status, category, startDate, endDate, page, limit } = req.query;
    const companyId = req.user.companyId;
    
    const result = await transactionController.getTransactions(companyId, {
      type,
      status,
      category,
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

// Métricas financeiras
router.get('/financial-metrics', async (req, res, next) => {
  try {
    const companyId = req.user.companyId;
    const metrics = await transactionController.getFinancialMetrics(companyId);
    res.json(metrics);
  } catch (error) {
    next(error);
  }
});

// Fluxo de caixa
router.get('/cash-flow', async (req, res, next) => {
  try {
    const companyId = req.user.companyId;
    const { months } = req.query;
    const cashFlow = await transactionController.getCashFlow(companyId, months);
    res.json(cashFlow);
  } catch (error) {
    next(error);
  }
});

// Transações por categoria
router.get('/by-category', async (req, res, next) => {
  try {
    const companyId = req.user.companyId;
    const { type } = req.query;
    const categories = await transactionController.getTransactionsByCategory(companyId, type);
    res.json(categories);
  } catch (error) {
    next(error);
  }
});

// Criar transação
router.post('/', async (req, res, next) => {
  try {
    const companyId = req.user.companyId;
    const transaction = await transactionController.createTransaction(companyId, req.body);
    res.status(201).json(transaction);
  } catch (error) {
    next(error);
  }
});

// Buscar transação por ID
router.get('/:id', async (req, res, next) => {
  try {
    const companyId = req.user.companyId;
    const transaction = await transactionController.getTransactionById(req.params.id, companyId);
    res.json(transaction);
  } catch (error) {
    next(error);
  }
});

// Atualizar transação
router.put('/:id', async (req, res, next) => {
  try {
    const companyId = req.user.companyId;
    const transaction = await transactionController.updateTransaction(req.params.id, companyId, req.body);
    res.json(transaction);
  } catch (error) {
    next(error);
  }
});

// Excluir transação
router.delete('/:id', async (req, res, next) => {
  try {
    const companyId = req.user.companyId;
    await transactionController.deleteTransaction(req.params.id, companyId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

module.exports = router;
