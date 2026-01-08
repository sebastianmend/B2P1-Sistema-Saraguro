const db = require('../config/db');

class ProductRepository {
    /**
     * Retrieves all products.
     * @returns {Promise<Array<Object>>} List of products.
     */
    getAll() {
        return new Promise((resolve, reject) => {
            db.all("SELECT * FROM products", [], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
    }

    /**
     * Retrieves a product by its ID.
     * @param {number} id - Product ID.
     * @returns {Promise<Object|undefined>} The product object or undefined if not found.
     */
    getById(id) {
        return new Promise((resolve, reject) => {
            db.get("SELECT * FROM products WHERE id = ?", [id], (err, row) => {
                if (err) reject(err);
                else resolve(row);
            });
        });
    }

    /**
     * Creates a new product.
     * @param {Object} product - Product data.
     * @returns {Promise<Object>} The created product with ID.
     */
    create(product) {
        return new Promise((resolve, reject) => {
            const sql = `INSERT INTO products (type, design, materials, price, stock, artisan, is_highlighted) VALUES (?, ?, ?, ?, ?, ?, ?)`;
            const params = [
                product.type,
                product.design,
                product.materials,
                product.price,
                product.stock,
                product.artisan,
                product.is_highlighted ? 1 : 0
            ];
            db.run(sql, params, function (err) {
                if (err) reject(err);
                else resolve({ id: this.lastID, ...product });
            });
        });
    }

    /**
     * Updates the stock of a product.
     * @param {number} id - Product ID.
     * @param {number} newStock - New stock quantity.
     * @returns {Promise<number>} Number of rows changed.
     */
    updateStock(id, newStock) {
        return new Promise((resolve, reject) => {
            db.run("UPDATE products SET stock = ? WHERE id = ?", [newStock, id], function (err) {
                if (err) reject(err);
                else resolve(this.changes);
            });
        });
    }

    /**
     * Sets the highlight status of a product.
     * @param {number} id - Product ID.
     * @param {boolean} isHighlighted - True to highlight, false to unhighlight.
     * @returns {Promise<number>} Number of rows changed.
     */
    setHighlight(id, isHighlighted) {
        return new Promise((resolve, reject) => {
            db.run("UPDATE products SET is_highlighted = ? WHERE id = ?", [isHighlighted ? 1 : 0, id], function (err) {
                if (err) reject(err);
                else resolve(this.changes);
            });
        });
    }

    /**
     * Retrieves all highlighted products.
     * @returns {Promise<Array<Object>>} List of highlighted products.
     */
    getHighlighted() {
        return new Promise((resolve, reject) => {
            db.all("SELECT * FROM products WHERE is_highlighted = 1", [], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
    }
}

module.exports = new ProductRepository();
