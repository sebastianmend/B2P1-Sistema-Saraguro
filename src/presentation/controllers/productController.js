const productService = require('../../business/productService');

class ProductController {
    /**
     * Handles request to get all products.
     * @param {Object} req - Express request object.
     * @param {Object} res - Express response object.
     */
    async getAll(req, res) {
        try {
            const products = await productService.getAllProducts();
            res.json(products);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    /**
     * Handles request to create a new product.
     * @param {Object} req - Express request object.
     * @param {Object} res - Express response object.
     */
    async create(req, res) {
        try {
            const { type, design, materials, price, stock, artisan } = req.body;
            // Presentation Logic: Validate required fields presence
            if (!type || !price || !stock || !artisan) {
                return res.status(400).json({ error: 'Missing required fields: type, price, stock, artisan' });
            }
            const newProduct = await productService.createProduct({ type, design, materials, price, stock, artisan });
            res.status(201).json(newProduct);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    /**
     * Handles request to toggle product highlight status.
     * @param {Object} req - Express request object.
     * @param {Object} res - Express response object.
     */
    async toggleHighlight(req, res) {
        try {
            const { id } = req.params;
            const { is_highlighted } = req.body;
            await productService.toggleHighlight(id, is_highlighted);
            res.json({ message: 'Highlight status updated' });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    /**
     * Handles request to get highlighted products.
     * @param {Object} req - Express request object.
     * @param {Object} res - Express response object.
     */
    async getHighlighted(req, res) {
        try {
            const products = await productService.getHighlightedProducts();
            res.json(products);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}

module.exports = new ProductController();
