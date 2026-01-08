const express = require('express');

/**
 * Express Router for API endpoints.
 * Mounts Product, Order, and Event routes.
 * @module routes/api
 */
const router = express.Router();

const productController = require('../controllers/productController');
const orderController = require('../controllers/orderController');
const eventController = require('../controllers/eventController');

// Product Routes
router.get('/products', productController.getAll);
router.post('/products', productController.create);
router.get('/products/highlighted', productController.getHighlighted);
router.put('/products/:id/highlight', productController.toggleHighlight);

// Order Routes
router.get('/orders', orderController.getAll);
router.post('/orders', orderController.create);
router.put('/orders/:id/status', orderController.updateStatus);

// Event Routes
router.get('/events', eventController.getAll);
router.post('/events', eventController.create);

module.exports = router;
