const Facility = require('../models/Facility');
const logger = require('../utils/logger');

const getFacilities = async (req, res) => {
    try {
        const facilities = await Facility.find().sort({ name: 1 });
        res.status(200).json({ success: true, count: facilities.length, data: facilities });
    } catch (err) {
        logger.error(`getFacilities: ${err.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

const createFacility = async (req, res) => {
    try {
        const facility = await Facility.create(req.body);
        res.status(201).json({ success: true, data: facility, message: 'Facility created successfully' });
    } catch (err) {
        logger.error(`createFacility: ${err.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

const updateFacility = async (req, res) => {
    try {
        const facility = await Facility.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!facility) return res.status(404).json({ success: false, message: 'Facility not found' });
        res.status(200).json({ success: true, data: facility, message: 'Facility updated successfully' });
    } catch (err) {
        logger.error(`updateFacility: ${err.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

const deleteFacility = async (req, res) => {
    try {
        const facility = await Facility.findByIdAndDelete(req.params.id);
        if (!facility) return res.status(404).json({ success: false, message: 'Facility not found' });
        res.status(200).json({ success: true, message: 'Facility deleted successfully' });
    } catch (err) {
        logger.error(`deleteFacility: ${err.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

module.exports = { getFacilities, createFacility, updateFacility, deleteFacility };
