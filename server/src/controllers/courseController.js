const Course = require('../models/Course');
const Timetable = require('../models/Timetable');
const Attendance = require('../models/Attendance');
const logger = require('../utils/logger');

// GET /api/courses
const getCourses = async (req, res) => {
    try {
        const courses = await Course.find().populate('department', 'name code').sort({ name: 1 });
        res.status(200).json({ success: true, count: courses.length, data: courses });
    } catch (err) {
        logger.error(`getCourses: ${err.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// POST /api/courses
const createCourse = async (req, res) => {
    try {
        const { name, code, department, duration, totalFees, description } = req.body;
        const course = await Course.create({ name, code, department, duration, totalFees, description });
        await course.populate('department', 'name code');
        logger.info(`Course created: ${name}`);
        res.status(201).json({ success: true, data: course, message: 'Course created successfully' });
    } catch (err) {
        if (err.code === 11000) {
            return res.status(400).json({ success: false, message: 'Course code already exists' });
        }
        logger.error(`createCourse: ${err.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// GET /api/courses/:id
const getCourseById = async (req, res) => {
    try {
        const course = await Course.findById(req.params.id).populate('department', 'name code');
        if (!course) return res.status(404).json({ success: false, message: 'Course not found' });
        res.status(200).json({ success: true, data: course });
    } catch (err) {
        logger.error(`getCourseById: ${err.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// PUT /api/courses/:id
const updateCourse = async (req, res) => {
    try {
        const { name, code, department, duration, totalFees, description, isActive } = req.body;
        const course = await Course.findByIdAndUpdate(
            req.params.id,
            { name, code, department, duration, totalFees, description, isActive },
            { new: true, runValidators: true }
        ).populate('department', 'name code');
        if (!course) return res.status(404).json({ success: false, message: 'Course not found' });
        res.status(200).json({ success: true, data: course, message: 'Course updated successfully' });
    } catch (err) {
        logger.error(`updateCourse: ${err.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// DELETE /api/courses/:id
const deleteCourse = async (req, res) => {
    try {
        const [timetableCount, attendanceCount] = await Promise.all([
            Timetable.countDocuments({ course: req.params.id }),
            Attendance.countDocuments({ course: req.params.id }),
        ]);
        if (timetableCount > 0) {
            return res.status(400).json({
                success: false,
                message: `Cannot delete course: ${timetableCount} timetable slot(s) are linked to it. Remove them first.`
            });
        }
        if (attendanceCount > 0) {
            return res.status(400).json({
                success: false,
                message: `Cannot delete course: ${attendanceCount} attendance record(s) exist for it.`
            });
        }
        const course = await Course.findByIdAndDelete(req.params.id);
        if (!course) return res.status(404).json({ success: false, message: 'Course not found' });
        logger.info(`Course deleted: ${course.name}`);
        res.status(200).json({ success: true, message: 'Course deleted successfully' });
    } catch (err) {
        logger.error(`deleteCourse: ${err.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

module.exports = { getCourses, createCourse, getCourseById, updateCourse, deleteCourse };
