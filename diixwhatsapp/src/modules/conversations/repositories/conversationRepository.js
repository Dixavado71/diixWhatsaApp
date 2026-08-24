const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

/**
 * Conversation Repository - Operações de banco de dados para Conversas
 */
class ConversationRepository {
  /**
   * Criar nova conversa
   */
  async create(data) {
    return prisma.conversation.create({
      data,
      include: {
        customer: true,
        assignedUser: true,
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 10
        }
      }
    });
  }

  /**
   * Buscar todas as conversas de uma empresa
   */
  async findAll(companyId, filters = {}) {
    const { status, channel, assignedTo, isPinned, page = 1, limit = 20 } = filters;
    
    const where = {
      companyId,
      ...(status && { status }),
      ...(channel && { channel }),
      ...(assignedTo && { assignedTo }),
      ...(isPinned !== undefined && { isPinned }),
      isArchived: false
    };

    const skip = (page - 1) * limit;

    const [conversations, total] = await Promise.all([
      prisma.conversation.findMany({
        where,
        include: {
          customer: true,
          assignedUser: {
            select: { id: true, name: true, email: true }
          },
          messages: {
            orderBy: { createdAt: 'desc' },
            take: 1
          }
        },
        orderBy: [
          { isPinned: 'desc' },
          { lastMessageAt: 'desc' }
        ],
        skip,
        take: parseInt(limit)
      }),
      prisma.conversation.count({ where })
    ]);

    return { conversations, total, page: parseInt(page), limit: parseInt(limit) };
  }

  /**
   * Buscar conversa por ID
   */
  async findById(id, companyId) {
    return prisma.conversation.findFirst({
      where: { id, companyId },
      include: {
        customer: true,
        assignedUser: {
          select: { id: true, name: true, email: true, avatarUrl: true }
        },
        messages: {
          orderBy: { createdAt: 'asc' },
          include: {
            conversation: {
              select: { id: true, contactName: true }
            }
          }
        }
      }
    });
  }

  /**
   * Atualizar conversa
   */
  async update(id, companyId, data) {
    return prisma.conversation.update({
      where: { id, companyId },
      data,
      include: {
        customer: true,
        assignedUser: true
      }
    });
  }

  /**
   * Atualizar contador de mensagens não lidas
   */
  async updateUnreadCount(id, companyId) {
    const unreadCount = await prisma.message.count({
      where: {
        conversationId: id,
        isRead: false
      }
    });

    return prisma.conversation.update({
      where: { id, companyId },
      data: { unreadCount }
    });
  }

  /**
   * Marcar conversa como lida
   */
  async markAsRead(id, companyId) {
    await prisma.message.updateMany({
      where: {
        conversationId: id,
        isRead: false
      },
      data: {
        isRead: true,
        readAt: new Date()
      }
    });

    return prisma.conversation.update({
      where: { id, companyId },
      data: { unreadCount: 0 }
    });
  }

  /**
   * Excluir conversa
   */
  async delete(id, companyId) {
    return prisma.conversation.delete({
      where: { id, companyId }
    });
  }

  /**
   * Arquivar conversa
   */
  async archive(id, companyId) {
    return prisma.conversation.update({
      where: { id, companyId },
      data: { isArchived: true, status: 'CLOSED' }
    });
  }

  /**
   * Fixar/Desfixar conversa
   */
  async togglePin(id, companyId) {
    const conversation = await prisma.conversation.findUnique({
      where: { id }
    });

    return prisma.conversation.update({
      where: { id, companyId },
      data: { isPinned: !conversation.isPinned }
    });
  }

  /**
   * Obter métricas de conversas para dashboard
   */
  async getDashboardMetrics(companyId) {
    const [totalConversations, openConversations, waitingConversations, byChannel] = await Promise.all([
      prisma.conversation.count({ where: { companyId, isArchived: false } }),
      prisma.conversation.count({ where: { companyId, status: 'OPEN', isArchived: false } }),
      prisma.conversation.count({ where: { companyId, status: 'WAITING', isArchived: false } }),
      prisma.conversation.groupBy({
        by: ['channel'],
        where: { companyId, isArchived: false },
        _count: { id: true }
      })
    ]);

    return {
      totalConversations,
      openConversations,
      waitingConversations,
      byChannel: byChannel.reduce((acc, item) => {
        acc[item.channel] = item._count.id;
        return acc;
      }, {})
    };
  }
}

module.exports = new ConversationRepository();
