const orderService = require('../services/orderService');

/**
 * Order Controller - Controlador para Pedidos
 */
class OrderController {
  /**
   * Criar pedido
   */
  async createOrder(companyId, orderData) {
    return orderService.createOrder(companyId, orderData);
  }

  /**
   * Listar pedidos
   */
  async getOrders(companyId, filters) {
    return orderService.getOrders(companyId, filters);
  }

  /**
   * Buscar pedido por ID
   */
  async getOrderById(id, companyId) {
    return orderService.getOrderById(id, companyId);
  }

  /**
   * Atualizar pedido
   */
  async updateOrder(id, companyId, data) {
    return orderService.updateOrder(id, companyId, data);
  }

  /**
   * Excluir pedido
   */
  async deleteOrder(id, companyId) {
    return orderService.deleteOrder(id, companyId);
  }

  /**
   * Obter métricas do dashboard
   */
  async getDashboardMetrics(companyId) {
    return orderService.getDashboardMetrics(companyId);
  }

  /**
   * Obter receita mensal
   */
  async getMonthlyRevenue(companyId, months) {
    return orderService.getMonthlyRevenue(companyId, months);
  }

  /**
   * Obter top produtos
   */
  async getTopProducts(companyId, limit) {
    return orderService.getTopProducts(companyId, limit);
  }
}

module.exports = new OrderController();
