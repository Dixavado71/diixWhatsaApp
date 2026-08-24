const transactionService = require('../services/transactionService');

/**
 * Transaction Controller - Controlador para Transações Financeiras
 */
class TransactionController {
  /**
   * Criar transação
   */
  async createTransaction(companyId, data) {
    return transactionService.createTransaction(companyId, data);
  }

  /**
   * Listar transações
   */
  async getTransactions(companyId, filters) {
    return transactionService.getTransactions(companyId, filters);
  }

  /**
   * Buscar transação por ID
   */
  async getTransactionById(id, companyId) {
    return transactionService.getTransactionById(id, companyId);
  }

  /**
   * Atualizar transação
   */
  async updateTransaction(id, companyId, data) {
    return transactionService.updateTransaction(id, companyId, data);
  }

  /**
   * Excluir transação
   */
  async deleteTransaction(id, companyId) {
    return transactionService.deleteTransaction(id, companyId);
  }

  /**
   * Obter métricas financeiras
   */
  async getFinancialMetrics(companyId) {
    return transactionService.getFinancialMetrics(companyId);
  }

  /**
   * Obter fluxo de caixa
   */
  async getCashFlow(companyId, months) {
    return transactionService.getCashFlow(companyId, months);
  }

  /**
   * Obter transações por categoria
   */
  async getTransactionsByCategory(companyId, type) {
    return transactionService.getTransactionsByCategory(companyId, type);
  }
}

module.exports = new TransactionController();
