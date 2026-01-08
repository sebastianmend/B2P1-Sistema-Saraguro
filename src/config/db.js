const sqlite3 = require('sqlite3').verbose();
const path = require('path');

/**
 * Path to the SQLite database file.
 * @constant {string}
 */
const dbPath = path.resolve(__dirname, '../../database.sqlite');

/**
 * SQLite Database instance.
 * @type {sqlite3.Database}
 */
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database ' + dbPath + ': ' + err.message);
    } else {
        console.log('Connected to the SQLite database.');
        db.run("PRAGMA foreign_keys = ON;", (err) => {
            if (err) console.error("Failed to enable foreign keys", err);
        });
    }
});



db.serialize(() => {
    // Products Table
    // Constraints: price > 0, stock >= 0
    db.run(`CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        type TEXT NOT NULL,
        design TEXT,
        materials TEXT,
        price REAL NOT NULL CHECK(price > 0),
        stock INTEGER NOT NULL CHECK(stock >= 0),
        artisan TEXT NOT NULL,
        is_highlighted INTEGER DEFAULT 0 CHECK(is_highlighted IN (0, 1))
    )`);

    // Events Table
    db.run(`CREATE TABLE IF NOT EXISTS events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        date TEXT NOT NULL,
        location TEXT,
        description TEXT
    )`);

    // Orders Table
    // Constraints: CHECK constraints for enums
    db.run(`CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customer_name TEXT NOT NULL,
        customer_type TEXT DEFAULT 'local' CHECK(customer_type IN ('local', 'turista')),
        status TEXT DEFAULT 'pendiente' CHECK(status IN ('pendiente', 'enviado', 'entregado')),
        payment_method TEXT NOT NULL CHECK(payment_method IN ('efectivo', 'tarjeta', 'transferencia')),
        total_amount REAL DEFAULT 0 CHECK(total_amount >= 0),
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Order Items Table
    // Constraints: NOT NULL foreign keys
    db.run(`CREATE TABLE IF NOT EXISTS order_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER NOT NULL,
        product_id INTEGER NOT NULL,
        quantity INTEGER NOT NULL CHECK(quantity > 0),
        price_at_purchase REAL NOT NULL CHECK(price_at_purchase >= 0),
        FOREIGN KEY(order_id) REFERENCES orders(id) ON DELETE CASCADE,
        FOREIGN KEY(product_id) REFERENCES products(id)
    )`);
});

module.exports = db;
