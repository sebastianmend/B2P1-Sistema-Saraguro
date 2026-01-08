const db = require('../config/db');

class EventRepository {
    /**
     * Retrieves all events from the database.
     * @returns {Promise<Array<Object>>} List of all events.
     */
    getAll() {
        return new Promise((resolve, reject) => {
            db.all("SELECT * FROM events", [], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
    }

    /**
     * Creates a new event in the database.
     * @param {Object} event - The event data.
     * @param {string} event.name - Name of the event.
     * @param {string} event.date - Date of the event.
     * @param {string} [event.location] - Location of the event.
     * @param {string} [event.description] - Description of the event.
     * @returns {Promise<Object>} The created event with ID.
     */
    create(event) {
        return new Promise((resolve, reject) => {
            const sql = `INSERT INTO events (name, date, location, description) VALUES (?, ?, ?, ?)`;
            const params = [event.name, event.date, event.location, event.description];
            db.run(sql, params, function (err) {
                if (err) reject(err);
                else resolve({ id: this.lastID, ...event });
            });
        });
    }
}

module.exports = new EventRepository();
