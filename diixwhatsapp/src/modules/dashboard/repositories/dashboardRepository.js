const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

/**
 * Dashboard Repository - Operações de banco de dados para Dashboard
 */
class DashboardRepository {
  /**
   * Obter métricas principais do dashboard
   */
  async getMainMetrics(companyId) {
    const [
      totalRevenue,
      totalOrders,
      totalCustomers,
      totalConversations,
      pendingOrders,
      lowStockProducts
    ] = await Promise.all([
      // Faturamento total (pedidos completados)
      prisma.order.aggregate({
        where: { companyId, status: 'COMPLETED' },
        _sum: { total: true }
      }),
      
      // Total de pedidos
      prisma.order.count({ where: { companyId } }),
      
      // Total de clientes ativos
      prisma.customer.count({ where: { companyId, status: 'ACTIVE' } }),
      
      // Total de conversas (não arquivadas)
      prisma.conversation.count({ where: { companyId, isArchived: false } }),
      
      // Pedidos pendentes
      prisma.order.count({ where: { companyId, status: 'PENDING' } }),
      
      // Produtos com estoque baixo
      prisma.product.count({ 
        where: { 
          companyId, 
          stock: { lte: prisma.product.fields.minStock } 
        } 
      })
    ]);

    return {
      revenue: parseFloat(totalRevenue._sum.total) || 0,
      totalOrders,
      totalCustomers,
      totalConversations,
      pendingOrders,
      lowStockProducts
    };
  }

  /**
   * Obter receita mensal (últimos 6 meses)
   */
  async getMonthlyRevenue(companyId, months = 6) {
    const orders = await prisma.$queryRaw`
      SELECT 
        TO_CHAR("orderDate", 'YYYY-MM') as month,
        SUM(total) as revenue,
        COUNT(*) as orders
      FROM "Order"
      WHERE "companyId" = ${companyId}
        AND status = 'COMPLETED'
      GROUP BY TO_CHAR("orderDate", 'YYYY-MM')
      ORDER BY month DESC
      LIMIT ${months}
    `;

    return orders.reverse();
  }

  /**
   * Obter top produtos mais vendidos
   */
  async getTopProducts(companyId, limit = 5) {
    const products = await prisma.$queryRaw`
      SELECT 
        p.id,
        p.name,
        p."imageUrl",
        SUM(oi.quantity) as total_sales,
        SUM(oi.subtotal) as revenue
      FROM "Product" p
      JOIN "OrderItem" oi ON p.id = oi."productId"
      JOIN "Order" o ON oi."orderId" = o.id
      WHERE o."companyId" = ${companyId} AND o.status = 'COMPLETED'
      GROUP BY p.id, p.name, p."imageUrl"
      ORDER BY total_sales DESC
      LIMIT ${limit}
    `;

    return products;
  }

  /**
   * Obter segmentação de clientes
   */
  async getCustomerSegmentation(companyId) {
    const total = await prisma.customer.count({ where: { companyId } });
    
    const segments = await prisma.customer.groupBy({
      by: ['segment'],
      where: { companyId },
      _count: { id: true }
    });

    return segments.map(segment => ({
      segment: segment.segment,
      count: segment._count.id,
      percentage: total > 0 ? parseFloat(((segment._count.id / total) * 100).toFixed(1)) : 0
    }));
  }

  /**
   * Obter conversas por canal
   */
  async getConversationsByChannel(companyId) {
    const channels = await prisma.conversation.groupBy({
      by: ['channel'],
      where: { companyId, isArchived: false },
      _count: { id: true }
    });

    return channels.reduce((acc, item) => {
      acc[item.channel] = item._count.id;
      return acc;
    }, {});
  }

  /**
   * Obter últimas vendas
   */
  async getRecentSales(companyId, limit = 10) {
    const sales = await prisma.order.findMany({
      where: { companyId, status: 'COMPLETED' },
      include: {
        customer: {
          select: { id: true, name: true, email: true }
        }
      },
      orderBy: { orderDate: 'desc' },
      take: limit
    });

    return sales;
  }

  /**
   * Obter transações recentes
   */
  async getRecentTransactions(companyId, limit = 10) {
    const transactions = await prisma.transaction.findMany({
      where: { companyId },
      orderBy: { transactionDate: 'desc' },
      take: limit
    });

    return transactions;
  }

  /**
   * Obter saldo atual (receitas - despesas)
   */
  async getCurrentBalance(companyId) {
    const [incomes, expenses] = await Promise.all([
      prisma.transaction.aggregate({
        where: { companyId, type: 'INCOME', status: 'COMPLETED' },
        _sum: { value: true }
      }),
      prisma.transaction.aggregate({
        where: { companyId, type: 'EXPENSE', status: 'COMPLETED' },
        _sum: { value: true }
      })
    ]);

    const totalIncome = parseFloat(incomes._sum.value) || 0;
    const totalExpense = parseFloat(expenses._sum.value) || 0;

    return {
      income: totalIncome,
      expense: totalExpense,
      balance: totalIncome - totalExpense
    };
  }
}

module.exports = new DashboardRepository();
