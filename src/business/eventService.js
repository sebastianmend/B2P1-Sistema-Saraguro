const eventRepository = require('../data/eventRepository');

class EventService {
    /**
     * Retrieves all events.
     * @returns {Promise<Array<Object>>} List of events.
     */
    async getAllEvents() {
        return await eventRepository.getAll();
    }

    /**
     * Creates a new event with business validation.
     * @param {Object} eventData - Data for the new event.
     * @throws {Error} If name/date are validation fails.
     * @returns {Promise<Object>} The created event.
     */
    async createEvent(eventData) {
        if (!eventData.name || !eventData.date) {
            throw new Error('Name and date are required');
        }

        // Business Rule: Date cannot be in the past
        const eventDate = new Date(eventData.date);
        const now = new Date();
        // Reset time part for date comparison
        now.setHours(0, 0, 0, 0);

        if (eventDate < now) {
            throw new Error('Event date cannot be in the past');
        }

        return await eventRepository.create(eventData);
    }
}

module.exports = new EventService();
