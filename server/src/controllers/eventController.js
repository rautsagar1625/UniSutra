const Event = require('../models/Event');
const logger = require('../utils/logger');

const getEvents = async (req, res) => {
    try {
        const events = await Event.find().sort({ date: -1 });
        res.status(200).json({ success: true, count: events.length, data: events });
    } catch (err) {
        logger.error(`getEvents: ${err.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

const createEvent = async (req, res) => {
    try {
        const event = await Event.create(req.body);
        logger.info(`Event created: ${event.title}`);
        res.status(201).json({ success: true, data: event, message: 'Event created successfully' });
    } catch (err) {
        logger.error(`createEvent: ${err.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

const updateEvent = async (req, res) => {
    try {
        const event = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
        res.status(200).json({ success: true, data: event, message: 'Event updated successfully' });
    } catch (err) {
        logger.error(`updateEvent: ${err.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

const deleteEvent = async (req, res) => {
    try {
        const event = await Event.findByIdAndDelete(req.params.id);
        if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
        res.status(200).json({ success: true, message: 'Event deleted successfully' });
    } catch (err) {
        logger.error(`deleteEvent: ${err.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

module.exports = { getEvents, createEvent, updateEvent, deleteEvent };
