const express = require('express');
const router = express.Router();
const conversationController = require('../controllers/conversationController');
const authMiddleware = require('../../shared/middlewares/authMiddleware');

/**
 * Rotas para Conversas
 */
router.use(authMiddleware);

// Listar conversas
router.get('/', async (req, res, next) => {
  try {
    const { status, channel, assignedTo, isPinned, page, limit } = req.query;
    const companyId = req.user.companyId;
    
    const result = await conversationController.getConversations(companyId, {
      status,
      channel,
      assignedTo,
      isPinned,
      page,
      limit
    });
    
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// Métricas do dashboard
router.get('/dashboard-metrics', async (req, res, next) => {
  try {
    const companyId = req.user.companyId;
    const metrics = await conversationController.getDashboardMetrics(companyId);
    res.json(metrics);
  } catch (error) {
    next(error);
  }
});

// Criar conversa
router.post('/', async (req, res, next) => {
  try {
    const companyId = req.user.companyId;
    const conversation = await conversationController.createConversation(companyId, req.body);
    res.status(201).json(conversation);
  } catch (error) {
    next(error);
  }
});

// Buscar conversa por ID
router.get('/:id', async (req, res, next) => {
  try {
    const companyId = req.user.companyId;
    const conversation = await conversationController.getConversationById(req.params.id, companyId);
    res.json(conversation);
  } catch (error) {
    next(error);
  }
});

// Atualizar conversa
router.put('/:id', async (req, res, next) => {
  try {
    const companyId = req.user.companyId;
    const conversation = await conversationController.updateConversation(req.params.id, companyId, req.body);
    res.json(conversation);
  } catch (error) {
    next(error);
  }
});

// Marcar como lida
router.post('/:id/mark-as-read', async (req, res, next) => {
  try {
    const companyId = req.user.companyId;
    const conversation = await conversationController.markAsRead(req.params.id, companyId);
    res.json(conversation);
  } catch (error) {
    next(error);
  }
});

// Arquivar conversa
router.post('/:id/archive', async (req, res, next) => {
  try {
    const companyId = req.user.companyId;
    const conversation = await conversationController.archiveConversation(req.params.id, companyId);
    res.json(conversation);
  } catch (error) {
    next(error);
  }
});

// Fixar/Desfixar conversa
router.post('/:id/toggle-pin', async (req, res, next) => {
  try {
    const companyId = req.user.companyId;
    const conversation = await conversationController.togglePin(req.params.id, companyId);
    res.json(conversation);
  } catch (error) {
    next(error);
  }
});

// Excluir conversa
router.delete('/:id', async (req, res, next) => {
  try {
    const companyId = req.user.companyId;
    await conversationController.deleteConversation(req.params.id, companyId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

module.exports = router;
