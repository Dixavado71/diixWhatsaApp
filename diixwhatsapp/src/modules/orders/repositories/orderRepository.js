const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

/**
 * Order Repository - Operações de banco de dados para Pedidos
 */
class OrderRepository {
  /**
   * Criar um novo pedido
   */
  async create(data) {
    return prisma.order.create({
      data: {
        ...data,
        items: data.items ? {
          create: data.items.map(item => ({
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            unitCost: item.unitCost,
            subtotal: item.subtotal
          }))
        } : undefined
      },
      include: {
        customer: true,
        items: {
          include: {
            product: true
          }
        }
      }
    });
  }

  /**
   * Buscar todos os pedidos de uma empresa
   */
  async findAll(companyId, filters = {}) {
    const { status, customerId, startDate, endDate, page = 1, limit = 20 } = filters;
    
    const where = {
      companyId,
      ...(status && { status }),
      ...(customerId && { customerId }),
      ...(startDate && endDate && {
        orderDate: {
          gte: new Date(startDate),
          lte: new Date(endDate)
        }
      })
    };

    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          customer: true,
          items: {
            include: {
              product: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit)
      }),
      prisma.order.count({ where })
    ]);

    return { orders, total, page: parseInt(page), limit: parseInt(limit) };
  }

  /**
   * Buscar pedido por ID
   */
  async findById(id, companyId) {
    return prisma.order.findFirst({
      where: { id, companyId },
      include: {
        customer: true,
        items: {
          include: {
            product: true
          }
        },
        transactions: true
      }
    });
  }

  /**
   * Buscar pedido por número
   */
  async findByOrderNumber(orderNumber, companyId) {
    return prisma.order.findFirst({
      where: { orderNumber, companyId },
      include: {
        customer: true,
        items: {
          include: {
            product: true
          }
        }
      }
    });
  }

  /**
   * Atualizar pedido
   */
  async update(id, companyId, data) {
    return prisma.order.update({
      where: { id, companyId },
      data: {
        ...data,
        completedAt: data.status === 'COMPLETED' && !data.completedAt ? new Date() : data.completedAt
      },
      include: {
        customer: true,
        items: {
          include: {
            product: true
          }
        }
      }
    });
  }

  /**
   * Excluir pedido
   */
  async delete(id, companyId) {
    return prisma.order.delete({
      where: { id, companyId }
    });
  }

  /**
   * Obter métricas de pedidos para dashboard
   */
  async getDashboardMetrics(companyId) {
    const [totalOrders, pendingOrders, completedOrders, revenue] = await Promise.all([
      prisma.order.count({ where: { companyId } }),
      prisma.order.count({ where: { companyId, status: 'PENDING' } }),
      prisma.order.count({ where: { companyId, status: 'COMPLETED' } }),
      prisma.order.aggregate({
        where: { companyId, status: 'COMPLETED' },
        _sum: { total: true }
      })
    ]);

    return {
      totalOrders,
      pendingOrders,
      completedOrders,
      revenue: parseFloat(revenue._sum.total) || 0
    };
  }

  /**
   * Obter receita mensal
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
        SUM(oi.quantity) as total_sales,
        SUM(oi.subtotal) as revenue
      FROM "Product" p
      JOIN "OrderItem" oi ON p.id = oi."productId"
      JOIN "Order" o ON oi."orderId" = o.id
      WHERE o."companyId" = ${companyId} AND o.status = 'COMPLETED'
      GROUP BY p.id, p.name
      ORDER BY total_sales DESC
      LIMIT ${limit}
    `;

    return products;
  }
}

module.exports = new OrderRepository();
