const conversationRepository = require('../repositories/conversationRepository');
const customerRepository = require('../customers/repositories/customerRepository');

/**
 * Conversation Service - Regras de negócio para Conversas
 */
class ConversationService {
  /**
   * Criar nova conversa
   */
  async createConversation(companyId, data) {
    // Se tiver customerId, validar
    if (data.customerId) {
      const customer = await customerRepository.findById(data.customerId, companyId);
      if (!customer) {
        throw new Error('Cliente não encontrado');
      }
    }

    return conversationRepository.create({
      companyId,
      ...data,
      lastMessageAt: new Date()
    });
  }

  /**
   * Buscar todas as conversas
   */
  async getConversations(companyId, filters) {
    return conversationRepository.findAll(companyId, filters);
  }

  /**
   * Buscar conversa por ID
   */
  async getConversationById(id, companyId) {
    const conversation = await conversationRepository.findById(id, companyId);
    if (!conversation) {
      throw new Error('Conversa não encontrada');
    }
    return conversation;
  }

  /**
   * Atualizar conversa
   */
  async updateConversation(id, companyId, data) {
    return conversationRepository.update(id, companyId, data);
  }

  /**
   * Marcar conversa como lida
   */
  async markAsRead(id, companyId) {
    return conversationRepository.markAsRead(id, companyId);
  }

  /**
   * Arquivar conversa
   */
  async archiveConversation(id, companyId) {
    return conversationRepository.archive(id, companyId);
  }

  /**
   * Fixar/Desfixar conversa
   */
  async togglePin(id, companyId) {
    return conversationRepository.togglePin(id, companyId);
  }

  /**
   * Excluir conversa
   */
  async deleteConversation(id, companyId) {
    return conversationRepository.delete(id, companyId);
  }

  /**
   * Obter métricas para dashboard
   */
  async getDashboardMetrics(companyId) {
    return conversationRepository.getDashboardMetrics(companyId);
  }

  /**
   * Adicionar mensagem à conversa
   */
  async addMessage(conversationId, companyId, messageData) {
    const { PrismaClient } = require('@prisma/client');
    const prisma = new PrismaClient();

    const message = await prisma.message.create({
      data: {
        conversationId,
        ...messageData
      }
    });

    // Atualizar última mensagem da conversa
    await prisma.conversation.update({
      where: { id: conversationId },
      data: {
        lastMessage: messageData.content,
        lastMessageAt: new Date(),
        unreadCount: { increment: messageData.senderType === 'CUSTOMER' ? 1 : 0 }
      }
    });

    await prisma.$disconnect();
    return message;
  }
}

module.exports = new ConversationService();
