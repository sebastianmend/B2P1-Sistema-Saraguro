const orderService = require('../../business/orderService');

class OrderController {
    /**
     * Handles request to create a new order.
     * @param {Object} req - Express request object.
     * @param {Object} res - Express response object.
     */
    async create(req, res) {
        try {
            const { customer_name, customer_type, payment_method, items } = req.body;
            // Presentation Logic: Validate shape
            if (!customer_name || !payment_method || !items || !Array.isArray(items) || items.length === 0) {
                return res.status(400).json({ error: 'Invalid order data. Name, payment method, and items are required.' });
            }
            const order = await orderService.createOrder({ customer_name, customer_type, payment_method, items });
            res.status(201).json(order);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    /**
     * Handles request to get all orders.
     * @param {Object} req - Express request object.
     * @param {Object} res - Express response object.
     */
    async getAll(req, res) {
        try {
            const orders = await orderService.getAllOrders();
            res.json(orders);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    /**
     * Handles request to update order status.
     * @param {Object} req - Express request object.
     * @param {Object} res - Express response object.
     */
    async updateStatus(req, res) {
        try {
            const { id } = req.params;
            const { status } = req.body;
            if (!status) return res.status(400).json({ error: 'Status is required' });

            await orderService.updateOrderStatus(id, status);
            res.json({ message: 'Order status updated' });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }
}

module.exports = new OrderController();
