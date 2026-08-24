const Joi = require('joi');

/**
 * Validator para Pedidos
 */
class OrderValidator {
  /**
   * Schema de validação para criação/edição de pedidos
   */
  static get orderSchema() {
    return Joi.object({
      customerId: Joi.string().uuid().required(),
      status: Joi.string().valid('PENDING', 'PROCESSING', 'COMPLETED', 'CANCELLED').optional(),
      paymentMethod: Joi.string().valid('CREDIT_CARD', 'DEBIT_CARD', 'PIX', 'BOLETO', 'WHATSAPP_PAY').required(),
      discount: Joi.number().min(0).default(0),
      shippingCost: Joi.number().min(0).default(0),
      shippingAddress: Joi.string().required(),
      notes: Joi.string().allow('').optional(),
      orderDate: Joi.date().iso().optional(),
      items: Joi.array().items(
        Joi.object({
          productId: Joi.string().uuid().required(),
          quantity: Joi.number().integer().min(1).required(),
          unitPrice: Joi.number().min(0).required(),
          unitCost: Joi.number().min(0).optional()
        })
      ).min(1).required()
    });
  }

  /**
   * Validar pedido
   */
  validateOrder(req, res, next) {
    const { error } = this.orderSchema.validate(req.body, { abortEarly: false });
    
    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));
      
      return res.status(400).json({
        success: false,
        errors
      });
    }
    
    next();
  }
}

const validator = new OrderValidator();

module.exports = {
  validateOrder: validator.validateOrder.bind(validator)
};
