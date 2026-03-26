const CollegeInfo = require('../models/CollegeInfo');
const logger = require('../utils/logger');

// GET /api/college
const getCollegeInfo = async (req, res) => {
    try {
        let info = await CollegeInfo.findOne();
        if (!info) {
            // Create a default record if none exists
            info = await CollegeInfo.create({ name: 'UniSutra College' });
        }
        res.status(200).json({ success: true, data: info });
    } catch (err) {
        logger.error(`getCollegeInfo: ${err.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// PUT /api/college
const updateCollegeInfo = async (req, res) => {
    try {
        const allowed = ['name', 'tagline', 'logoUrl', 'address', 'phone', 'email', 'website', 'establishedYear'];
        const updates = {};
        allowed.forEach((f) => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

        let info = await CollegeInfo.findOne();
        if (!info) {
            info = await CollegeInfo.create({ name: 'UniSutra College', ...updates });
        } else {
            info = await CollegeInfo.findByIdAndUpdate(info._id, updates, { new: true, runValidators: true });
        }
        logger.info('College info updated');
        res.status(200).json({ success: true, data: info, message: 'College info updated successfully' });
    } catch (err) {
        logger.error(`updateCollegeInfo: ${err.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

module.exports = { getCollegeInfo, updateCollegeInfo };
