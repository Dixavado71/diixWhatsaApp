const dashboardRepository = require('../repositories/dashboardRepository');

/**
 * Dashboard Service - Serviços para Dashboard
 */
class DashboardService {
  /**
   * Obter todas as métricas do dashboard
   */
  async getDashboardData(companyId) {
    const [
      mainMetrics,
      monthlyRevenue,
      topProducts,
      customerSegmentation,
      conversationsByChannel,
      recentSales,
      currentBalance
    ] = await Promise.all([
      dashboardRepository.getMainMetrics(companyId),
      dashboardRepository.getMonthlyRevenue(companyId),
      dashboardRepository.getTopProducts(companyId),
      dashboardRepository.getCustomerSegmentation(companyId),
      dashboardRepository.getConversationsByChannel(companyId),
      dashboardRepository.getRecentSales(companyId),
      dashboardRepository.getCurrentBalance(companyId)
    ]);

    return {
      mainMetrics,
      monthlyRevenue,
      topProducts,
      customerSegmentation,
      conversationsByChannel,
      recentSales,
      currentBalance
    };
  }

  /**
   * Obter métricas principais
   */
  async getMainMetrics(companyId) {
    return dashboardRepository.getMainMetrics(companyId);
  }

  /**
   * Obter receita mensal
   */
  async getMonthlyRevenue(companyId, months) {
    return dashboardRepository.getMonthlyRevenue(companyId, months);
  }

  /**
   * Obter top produtos
   */
  async getTopProducts(companyId, limit) {
    return dashboardRepository.getTopProducts(companyId, limit);
  }

  /**
   * Obter segmentação de clientes
   */
  async getCustomerSegmentation(companyId) {
    return dashboardRepository.getCustomerSegmentation(companyId);
  }

  /**
   * Obter conversas por canal
   */
  async getConversationsByChannel(companyId) {
    return dashboardRepository.getConversationsByChannel(companyId);
  }

  /**
   * Obter vendas recentes
   */
  async getRecentSales(companyId, limit) {
    return dashboardRepository.getRecentSales(companyId, limit);
  }

  /**
   * Obter saldo atual
   */
  async getCurrentBalance(companyId) {
    return dashboardRepository.getCurrentBalance(companyId);
  }
}

module.exports = new DashboardService();
