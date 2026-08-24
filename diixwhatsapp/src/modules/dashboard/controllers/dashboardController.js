const dashboardService = require('../services/dashboardService');

/**
 * Dashboard Controller - Controlador para Dashboard
 */
class DashboardController {
  /**
   * Obter dados completos do dashboard
   */
  async getDashboardData(req, res, next) {
    try {
      const companyId = req.user.companyId;
      const data = await dashboardService.getDashboardData(companyId);
      res.json(data);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Obter métricas principais
   */
  async getMainMetrics(req, res, next) {
    try {
      const companyId = req.user.companyId;
      const metrics = await dashboardService.getMainMetrics(companyId);
      res.json(metrics);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Obter receita mensal
   */
  async getMonthlyRevenue(req, res, next) {
    try {
      const companyId = req.user.companyId;
      const { months } = req.query;
      const revenue = await dashboardService.getMonthlyRevenue(companyId, months);
      res.json(revenue);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Obter top produtos
   */
  async getTopProducts(req, res, next) {
    try {
      const companyId = req.user.companyId;
      const { limit } = req.query;
      const products = await dashboardService.getTopProducts(companyId, limit);
      res.json(products);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Obter segmentação de clientes
   */
  async getCustomerSegmentation(req, res, next) {
    try {
      const companyId = req.user.companyId;
      const segmentation = await dashboardService.getCustomerSegmentation(companyId);
      res.json(segmentation);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Obter conversas por canal
   */
  async getConversationsByChannel(req, res, next) {
    try {
      const companyId = req.user.companyId;
      const channels = await dashboardService.getConversationsByChannel(companyId);
      res.json(channels);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Obter vendas recentes
   */
  async getRecentSales(req, res, next) {
    try {
      const companyId = req.user.companyId;
      const { limit } = req.query;
      const sales = await dashboardService.getRecentSales(companyId, limit);
      res.json(sales);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Obter saldo atual
   */
  async getCurrentBalance(req, res, next) {
    try {
      const companyId = req.user.companyId;
      const balance = await dashboardService.getCurrentBalance(companyId);
      res.json(balance);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new DashboardController();
