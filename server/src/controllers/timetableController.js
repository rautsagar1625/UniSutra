const Timetable = require('../models/Timetable');
const logger = require('../utils/logger');

// GET /api/timetable — optionally filter by ?department= or ?faculty=
const getTimetable = async (req, res) => {
    try {
        const filter = { isActive: true };
        if (req.query.department) filter.department = req.query.department;
        if (req.query.faculty) filter.faculty = req.query.faculty;
        if (req.query.course) filter.course = req.query.course;

        const slots = await Timetable.find(filter)
            .populate('department', 'name code')
            .populate('course', 'name code')
            .populate('faculty', 'name email')
            .sort({ dayOfWeek: 1, startTime: 1 });

        res.status(200).json({ success: true, count: slots.length, data: slots });
    } catch (err) {
        logger.error(`getTimetable: ${err.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Helper: check if two time ranges overlap (strings "HH:MM")
const timesOverlap = (start1, end1, start2, end2) =>
    start1 < end2 && start2 < end1;

// Helper: detect scheduling conflicts for a faculty member on a given day
const checkConflict = async (faculty, dayOfWeek, startTime, endTime, excludeId = null) => {
    const existing = await Timetable.find({
        faculty,
        dayOfWeek,
        isActive: true,
        ...(excludeId ? { _id: { $ne: excludeId } } : {}),
    });
    return existing.find(s => timesOverlap(startTime, endTime, s.startTime, s.endTime));
};

// POST /api/timetable
const createSlot = async (req, res) => {
    try {
        const { faculty, dayOfWeek, startTime, endTime } = req.body;
        if (startTime >= endTime) {
            return res.status(400).json({ success: false, message: 'End time must be after start time' });
        }
        if (faculty && dayOfWeek && startTime && endTime) {
            const conflict = await checkConflict(faculty, dayOfWeek, startTime, endTime);
            if (conflict) {
                return res.status(400).json({
                    success: false,
                    message: `Schedule conflict: faculty already has a class on ${dayOfWeek} from ${conflict.startTime} to ${conflict.endTime}`
                });
            }
        }
        const slot = await Timetable.create(req.body);
        await slot.populate([
            { path: 'department', select: 'name code' },
            { path: 'course', select: 'name code' },
            { path: 'faculty', select: 'name email' },
        ]);
        logger.info(`Timetable slot created: ${slot.subject} on ${slot.dayOfWeek}`);
        res.status(201).json({ success: true, data: slot, message: 'Slot added to timetable' });
    } catch (err) {
        logger.error(`createSlot: ${err.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// PUT /api/timetable/:id
const updateSlot = async (req, res) => {
    try {
        const { faculty, dayOfWeek, startTime, endTime } = req.body;
        if (startTime && endTime && startTime >= endTime) {
            return res.status(400).json({ success: false, message: 'End time must be after start time' });
        }
        if (faculty && dayOfWeek && startTime && endTime) {
            const conflict = await checkConflict(faculty, dayOfWeek, startTime, endTime, req.params.id);
            if (conflict) {
                return res.status(400).json({
                    success: false,
                    message: `Schedule conflict: faculty already has a class on ${dayOfWeek} from ${conflict.startTime} to ${conflict.endTime}`
                });
            }
        }
        const slot = await Timetable.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
            .populate('department', 'name code')
            .populate('course', 'name code')
            .populate('faculty', 'name email');
        if (!slot) return res.status(404).json({ success: false, message: 'Timetable slot not found' });
        res.status(200).json({ success: true, data: slot, message: 'Slot updated' });
    } catch (err) {
        logger.error(`updateSlot: ${err.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// DELETE /api/timetable/:id
const deleteSlot = async (req, res) => {
    try {
        const slot = await Timetable.findByIdAndDelete(req.params.id);
        if (!slot) return res.status(404).json({ success: false, message: 'Timetable slot not found' });
        res.status(200).json({ success: true, message: 'Slot deleted' });
    } catch (err) {
        logger.error(`deleteSlot: ${err.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// GET /api/timetable/my — faculty sees their own slots
const getMyTimetable = async (req, res) => {
    try {
        const slots = await Timetable.find({ faculty: req.user._id, isActive: true })
            .populate('department', 'name code')
            .populate('course', 'name code')
            .sort({ dayOfWeek: 1, startTime: 1 });
        res.status(200).json({ success: true, count: slots.length, data: slots });
    } catch (err) {
        logger.error(`getMyTimetable: ${err.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

module.exports = { getTimetable, createSlot, updateSlot, deleteSlot, getMyTimetable };
