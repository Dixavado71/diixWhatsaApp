const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

/**
 * Transaction Repository - Operações de banco de dados para Transações Financeiras
 */
class TransactionRepository {
  /**
   * Criar nova transação
   */
  async create(data) {
    return prisma.transaction.create({
      data,
      include: {
        order: true
      }
    });
  }

  /**
   * Buscar todas as transações de uma empresa
   */
  async findAll(companyId, filters = {}) {
    const { type, status, category, startDate, endDate, page = 1, limit = 20 } = filters;
    
    const where = {
      companyId,
      ...(type && { type }),
      ...(status && { status }),
      ...(category && { category }),
      ...(startDate && endDate && {
        transactionDate: {
          gte: new Date(startDate),
          lte: new Date(endDate)
        }
      })
    };

    const skip = (page - 1) * limit;

    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        include: {
          order: {
            select: { id: true, orderNumber: true }
          }
        },
        orderBy: { transactionDate: 'desc' },
        skip,
        take: parseInt(limit)
      }),
      prisma.transaction.count({ where })
    ]);

    return { transactions, total, page: parseInt(page), limit: parseInt(limit) };
  }

  /**
   * Buscar transação por ID
   */
  async findById(id, companyId) {
    return prisma.transaction.findFirst({
      where: { id, companyId },
      include: {
        order: true
      }
    });
  }

  /**
   * Atualizar transação
   */
  async update(id, companyId, data) {
    return prisma.transaction.update({
      where: { id, companyId },
      data,
      include: {
        order: true
      }
    });
  }

  /**
   * Excluir transação
   */
  async delete(id, companyId) {
    return prisma.transaction.delete({
      where: { id, companyId }
    });
  }

  /**
   * Obter métricas financeiras para dashboard
   */
  async getFinancialMetrics(companyId) {
    const [totalIncome, totalExpense, pendingTransactions] = await Promise.all([
      prisma.transaction.aggregate({
        where: { companyId, type: 'INCOME', status: 'COMPLETED' },
        _sum: { value: true }
      }),
      prisma.transaction.aggregate({
        where: { companyId, type: 'EXPENSE', status: 'COMPLETED' },
        _sum: { value: true }
      }),
      prisma.transaction.count({
        where: { companyId, status: 'PENDING' }
      })
    ]);

    const income = parseFloat(totalIncome._sum.value) || 0;
    const expense = parseFloat(totalExpense._sum.value) || 0;

    return {
      income,
      expense,
      balance: income - expense,
      pendingTransactions
    };
  }

  /**
   * Obter fluxo de caixa por mês
   */
  async getCashFlow(companyId, months = 6) {
    const cashFlow = await prisma.$queryRaw`
      SELECT 
        TO_CHAR("transactionDate", 'YYYY-MM') as month,
        type,
        SUM(value) as total,
        COUNT(*) as count
      FROM "Transaction"
      WHERE "companyId" = ${companyId}
        AND status = 'COMPLETED'
      GROUP BY TO_CHAR("transactionDate", 'YYYY-MM'), type
      ORDER BY month DESC
      LIMIT ${months * 2}
    `;

    return cashFlow;
  }

  /**
   * Obter transações por categoria
   */
  async getTransactionsByCategory(companyId, type) {
    const categories = await prisma.transaction.groupBy({
      by: ['category'],
      where: { companyId, type },
      _sum: { value: true },
      _count: { id: true }
    });

    return categories.map(cat => ({
      category: cat.category,
      total: parseFloat(cat._sum.value) || 0,
      count: cat._count.id
    }));
  }
}

module.exports = new TransactionRepository();
