const orderRepository = require('../repositories/orderRepository');
const customerRepository = require('../customers/repositories/customerRepository');
const productRepository = require('../products/repositories/productRepository');

/**
 * Order Service - Regras de negócio para Pedidos
 */
class OrderService {
  /**
   * Criar um novo pedido
   */
  async createOrder(companyId, orderData) {
    // Validar cliente
    const customer = await customerRepository.findById(orderData.customerId, companyId);
    if (!customer) {
      throw new Error('Cliente não encontrado');
    }

    // Gerar número do pedido
    const orderNumber = await this.generateOrderNumber(companyId);

    // Calcular totais
    const { subtotal, total } = this.calculateTotals(orderData.items, orderData.discount, orderData.shippingCost);

    // Criar pedido
    const order = await orderRepository.create({
      orderNumber,
      companyId,
      customerId: orderData.customerId,
      status: orderData.status || 'PENDING',
      paymentMethod: orderData.paymentMethod,
      subtotal,
      discount: orderData.discount || 0,
      shippingCost: orderData.shippingCost || 0,
      total,
      shippingAddress: orderData.shippingAddress,
      notes: orderData.notes,
      orderDate: orderData.orderDate ? new Date(orderData.orderDate) : new Date(),
      items: orderData.items.map(item => ({
        ...item,
        subtotal: item.quantity * item.unitPrice
      }))
    });

    // Atualizar estatísticas do cliente
    await this.updateCustomerStats(customer.id, companyId);

    // Atualizar estoque dos produtos
    await this.updateProductStock(order.items);

    return order;
  }

  /**
   * Gerar número único do pedido
   */
  async generateOrderNumber(companyId) {
    const count = await orderRepository.findAll(companyId, { limit: 1 });
    const number = (count.total + 1).toString().padStart(5, '0');
    return `#ORD-${number}`;
  }

  /**
   * Calcular totais do pedido
   */
  calculateTotals(items, discount = 0, shippingCost = 0) {
    const subtotal = items.reduce((sum, item) => {
      return sum + (item.quantity * parseFloat(item.unitPrice));
    }, 0);

    const total = subtotal - parseFloat(discount) + parseFloat(shippingCost);

    return {
      subtotal: parseFloat(subtotal.toFixed(2)),
      total: parseFloat(total.toFixed(2))
    };
  }

  /**
   * Atualizar estatísticas do cliente
   */
  async updateCustomerStats(customerId, companyId) {
    const orders = await orderRepository.findAll(companyId, { customerId });
    
    const totalOrders = orders.total;
    const totalSpent = orders.orders
      .filter(o => o.status === 'COMPLETED')
      .reduce((sum, order) => sum + parseFloat(order.total), 0);
    
    const lastPurchase = orders.orders.length > 0 
      ? orders.orders[orders.orders.length - 1].orderDate 
      : null;

    await customerRepository.update(customerId, companyId, {
      totalOrders,
      totalSpent,
      lastPurchaseDate: lastPurchase
    });
  }

  /**
   * Atualizar estoque dos produtos
   */
  async updateProductStock(orderItems) {
    for (const item of orderItems) {
      const product = await productRepository.findById(item.productId);
      if (product) {
        const newStock = product.stock - item.quantity;
        let status = product.status;
        
        if (newStock <= product.minStock) {
          status = 'LOW_STOCK';
        } else if (newStock > product.minStock && status === 'LOW_STOCK') {
          status = 'ACTIVE';
        }

        await productRepository.update(item.productId, {
          stock: newStock,
          status,
          totalSales: product.totalSales + item.quantity,
          totalRevenue: parseFloat(product.totalRevenue) + parseFloat(item.subtotal)
        });
      }
    }
  }

  /**
   * Buscar todos os pedidos
   */
  async getOrders(companyId, filters) {
    return orderRepository.findAll(companyId, filters);
  }

  /**
   * Buscar pedido por ID
   */
  async getOrderById(id, companyId) {
    const order = await orderRepository.findById(id, companyId);
    if (!order) {
      throw new Error('Pedido não encontrado');
    }
    return order;
  }

  /**
   * Atualizar pedido
   */
  async updateOrder(id, companyId, data) {
    const order = await orderRepository.findById(id, companyId);
    if (!order) {
      throw new Error('Pedido não encontrado');
    }

    // Se estiver completando o pedido, atualizar estatísticas
    if (data.status === 'COMPLETED' && order.status !== 'COMPLETED') {
      await this.updateCustomerStats(order.customerId, companyId);
    }

    return orderRepository.update(id, companyId, data);
  }

  /**
   * Excluir pedido
   */
  async deleteOrder(id, companyId) {
    return orderRepository.delete(id, companyId);
  }

  /**
   * Obter métricas para dashboard
   */
  async getDashboardMetrics(companyId) {
    return orderRepository.getDashboardMetrics(companyId);
  }

  /**
   * Obter receita mensal
   */
  async getMonthlyRevenue(companyId, months = 6) {
    return orderRepository.getMonthlyRevenue(companyId, months);
  }

  /**
   * Obter top produtos
   */
  async getTopProducts(companyId, limit = 5) {
    return orderRepository.getTopProducts(companyId, limit);
  }
}

module.exports = new OrderService();
