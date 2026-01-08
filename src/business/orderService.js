const orderRepository = require('../data/orderRepository');
const productRepository = require('../data/productRepository');

class OrderService {
    /**
     * Creates a new order with complex business validation and stock management.
     * @param {Object} orderData - Order information.
     * @param {string} orderData.customer_name - Customer's name.
     * @param {string} orderData.customer_type - 'local' or 'turista'.
     * @param {string} orderData.payment_method - 'efectivo', 'tarjeta', or 'transferencia'.
     * @param {Array<Object>} orderData.items - List of items { productId, quantity }.
     * @returns {Promise<Object>} The created order summary.
     * @throws {Error} If validation fails or stock is insufficient.
     */
    async createOrder(orderData) {
        // orderData: { customer_name, customer_type, payment_method, items: [{ productId, quantity }] }

        // 1. Validate Business Rules
        if (!orderData.items || !Array.isArray(orderData.items) || orderData.items.length === 0) {
            throw new Error("Order must have at least one item");
        }

        // Validate Enums and Basic Data
        const validCustomerTypes = ['local', 'turista'];
        const validPaymentMethods = ['efectivo', 'tarjeta', 'transferencia'];

        if (orderData.customer_type && !validCustomerTypes.includes(orderData.customer_type)) {
            throw new Error(`Invalid customer_type. Must be one of: ${validCustomerTypes.join(', ')}`);
        }
        if (!validPaymentMethods.includes(orderData.payment_method)) {
            throw new Error(`Invalid payment_method. Must be one of: ${validPaymentMethods.join(', ')}`);
        }

        let totalAmount = 0;
        const validItems = [];
        const stockUpdates = [];

        // Validate stock and price for ALL items
        for (const item of orderData.items) {
            // Validate item quantity
            if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
                throw new Error(`Invalid quantity for product ID ${item.productId}. Must be a positive integer.`);
            }

            const product = await productRepository.getById(item.productId);
            if (!product) {
                throw new Error(`Product with ID ${item.productId} not found`);
            }
            if (product.stock < item.quantity) {
                throw new Error(`Insufficient stock for product: ${product.type} (${product.design})`);
            }
            totalAmount += product.price * item.quantity;

            validItems.push({
                product_id: product.id,
                quantity: item.quantity,
                price_at_purchase: product.price
            });

            stockUpdates.push({
                product_id: product.id,
                decrement: item.quantity
            });
        }

        // 2. Execution Phase (Atomic Transaction)
        try {
            const orderId = await orderRepository.createOrderAtomic(
                {
                    customer_name: orderData.customer_name,
                    customer_type: orderData.customer_type,
                    payment_method: orderData.payment_method,
                    total_amount: totalAmount
                },
                validItems,
                stockUpdates
            );

            return { orderId, totalAmount, status: 'pendiente' };

        } catch (error) {
            throw new Error("Transaction failed during order creation: " + error.message);
        }
    }

    /**
     * Retrieves all orders.
     * @returns {Promise<Array<Object>>} List of orders.
     */
    async getAllOrders() {
        return await orderRepository.getAll();
    }

    /**
     * Updates the status of an existing order.
     * @param {number} id - Order ID.
     * @param {string} newStatus - New status ('pendiente', 'enviado', 'entregado').
     * @returns {Promise<number>} Result of the update operation.
     * @throws {Error} If status is invalid or order is already delivered.
     */
    async updateOrderStatus(id, newStatus) {
        const validStatuses = ['pendiente', 'enviado', 'entregado']; // Enforced in DB too, but good to check here
        if (!validStatuses.includes(newStatus)) {
            throw new Error('Invalid status');
        }
        // Business Rule: Cannot revert from 'entregado'
        const currentOrder = await orderRepository.getById(id);
        if (!currentOrder) throw new Error('Order not found');

        if (currentOrder.status === 'entregado') {
            throw new Error('Cannot change status of delivered order');
        }

        return await orderRepository.updateStatus(id, newStatus);
    }
}

module.exports = new OrderService();