const conversationService = require('../services/conversationService');

/**
 * Conversation Controller - Controlador para Conversas
 */
class ConversationController {
  /**
   * Criar conversa
   */
  async createConversation(companyId, data) {
    return conversationService.createConversation(companyId, data);
  }

  /**
   * Listar conversas
   */
  async getConversations(companyId, filters) {
    return conversationService.getConversations(companyId, filters);
  }

  /**
   * Buscar conversa por ID
   */
  async getConversationById(id, companyId) {
    return conversationService.getConversationById(id, companyId);
  }

  /**
   * Atualizar conversa
   */
  async updateConversation(id, companyId, data) {
    return conversationService.updateConversation(id, companyId, data);
  }

  /**
   * Marcar como lida
   */
  async markAsRead(id, companyId) {
    return conversationService.markAsRead(id, companyId);
  }

  /**
   * Arquivar conversa
   */
  async archiveConversation(id, companyId) {
    return conversationService.archiveConversation(id, companyId);
  }

  /**
   * Fixar/Desfixar conversa
   */
  async togglePin(id, companyId) {
    return conversationService.togglePin(id, companyId);
  }

  /**
   * Excluir conversa
   */
  async deleteConversation(id, companyId) {
    return conversationService.deleteConversation(id, companyId);
  }

  /**
   * Obter métricas do dashboard
   */
  async getDashboardMetrics(companyId) {
    return conversationService.getDashboardMetrics(companyId);
  }
}

module.exports = new ConversationController();
