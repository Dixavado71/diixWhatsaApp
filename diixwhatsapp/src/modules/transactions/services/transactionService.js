const transactionRepository = require('../repositories/transactionRepository');

/**
 * Transaction Service - Regras de negócio para Transações Financeiras
 */
class TransactionService {
  /**
   * Criar nova transação
   */
  async createTransaction(companyId, data) {
    return transactionRepository.create({
      companyId,
      ...data,
      transactionDate: data.transactionDate ? new Date(data.transactionDate) : new Date()
    });
  }

  /**
   * Buscar todas as transações
   */
  async getTransactions(companyId, filters) {
    return transactionRepository.findAll(companyId, filters);
  }

  /**
   * Buscar transação por ID
   */
  async getTransactionById(id, companyId) {
    const transaction = await transactionRepository.findById(id, companyId);
    if (!transaction) {
      throw new Error('Transação não encontrada');
    }
    return transaction;
  }

  /**
   * Atualizar transação
   */
  async updateTransaction(id, companyId, data) {
    return transactionRepository.update(id, companyId, data);
  }

  /**
   * Excluir transação
   */
  async deleteTransaction(id, companyId) {
    return transactionRepository.delete(id, companyId);
  }

  /**
   * Obter métricas financeiras
   */
  async getFinancialMetrics(companyId) {
    return transactionRepository.getFinancialMetrics(companyId);
  }

  /**
   * Obter fluxo de caixa
   */
  async getCashFlow(companyId, months) {
    return transactionRepository.getCashFlow(companyId, months);
  }

  /**
   * Obter transações por categoria
   */
  async getTransactionsByCategory(companyId, type) {
    return transactionRepository.getTransactionsByCategory(companyId, type);
  }
}

module.exports = new TransactionService();
