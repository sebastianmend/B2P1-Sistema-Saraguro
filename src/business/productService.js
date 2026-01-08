const productRepository = require('../data/productRepository');

class ProductService {
    /**
     * Retrieves all products.
     * @returns {Promise<Array<Object>>} List of products.
     */
    async getAllProducts() {
        return await productRepository.getAll();
    }

    /**
     * Creates a new product with validation.
     * @param {Object} productData - Product data.
     * @returns {Promise<Object>} Created product.
     * @throws {Error} If price/stock are invalid.
     */
    async createProduct(productData) {
        // Business Rules
        if (productData.price <= 0) {
            throw new Error('Price must be greater than zero');
        }
        if (productData.stock < 0) {
            throw new Error('Stock cannot be negative');
        }
        if (!productData.type || !productData.artisan) {
            throw new Error('Product type and artisan are required');
        }

        return await productRepository.create(productData);
    }

    /**
     * Toggles the highlighted status of a product.
     * @param {number} id - Product ID.
     * @param {boolean} status - New highlight status.
     * @returns {Promise<number>} Result of update.
     */
    async toggleHighlight(id, status) {
        // Business Rule: Ensure product exists before highlighting
        const product = await productRepository.getById(id);
        if (!product) {
            throw new Error('Product not found');
        }
        return await productRepository.setHighlight(id, status);
    }

    /**
     * Retrieves all highlighted products.
     * @returns {Promise<Array<Object>>} List of highlighted products.
     */
    async getHighlightedProducts() {
        return await productRepository.getHighlighted();
    }
}

module.exports = new ProductService();
