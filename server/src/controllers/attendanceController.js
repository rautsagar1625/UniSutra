const mongoose = require('mongoose');
const Attendance = require('../models/Attendance');
const User = require('../models/User');
const logger = require('../utils/logger');

// ─────────────────────────────────────────────────────────────
// POST /api/attendance/mark
// Faculty or admin marks attendance for multiple students at once
// Body: { courseId, date, records: [{ studentId, status, remarks }] }
// ─────────────────────────────────────────────────────────────
const markAttendance = async (req, res) => {
    try {
        const { courseId, date, records, timetableId } = req.body;
        if (!courseId || !date || !Array.isArray(records) || records.length === 0) {
            return res.status(400).json({ success: false, message: 'courseId, date, and records[] are required' });
        }

        const attendanceDate = new Date(date);
        // Strip time — keep date only (UTC midnight)
        attendanceDate.setUTCHours(0, 0, 0, 0);

        const results = { saved: 0, updated: 0, errors: [] };

        for (const record of records) {
            const { studentId, status = 'absent', remarks = '' } = record;
            try {
                await Attendance.findOneAndUpdate(
                    { student: studentId, course: courseId, date: attendanceDate },
                    { status, remarks, markedBy: req.user._id, timetable: timetableId || null },
                    { upsert: true, new: true, runValidators: true }
                );
                results.saved += 1;
            } catch (e) {
                results.errors.push({ studentId, error: e.message });
            }
        }

        logger.info(`Attendance marked for course ${courseId} on ${date} — ${results.saved} records`);
        res.status(200).json({ success: true, message: `Attendance saved for ${results.saved} student(s)`, data: results });
    } catch (err) {
        logger.error(`markAttendance: ${err.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// ─────────────────────────────────────────────────────────────
// GET /api/attendance/report
// Query params: courseId (required), date (optional), studentId (optional)
// ─────────────────────────────────────────────────────────────
const getAttendanceReport = async (req, res) => {
    try {
        const { courseId, date, studentId } = req.query;
        if (!courseId) return res.status(400).json({ success: false, message: 'courseId query param is required' });

        const filter = { course: courseId };
        if (date) {
            const d = new Date(date);
            d.setUTCHours(0, 0, 0, 0);
            filter.date = d;
        }
        // Students can only view their own records
        if (req.user.role === 'student') {
            filter.student = req.user._id;
        } else if (studentId) {
            filter.student = studentId;
        }

        const records = await Attendance.find(filter)
            .populate('student', 'name email')
            .populate('course', 'name code')
            .populate('markedBy', 'name')
            .sort({ date: -1, 'student.name': 1 });

        res.status(200).json({ success: true, count: records.length, data: records });
    } catch (err) {
        logger.error(`getAttendanceReport: ${err.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// ─────────────────────────────────────────────────────────────
// GET /api/attendance/my — student views their own attendance
// ─────────────────────────────────────────────────────────────
const getMyAttendance = async (req, res) => {
    try {
        const { courseId } = req.query;
        const filter = { student: req.user._id };
        if (courseId) filter.course = courseId;

        const records = await Attendance.find(filter)
            .populate('course', 'name code')
            .sort({ date: -1 });

        // Compute summary
        const total = records.length;
        const present = records.filter((r) => r.status === 'present').length;
        const late = records.filter((r) => r.status === 'late').length;

        res.status(200).json({
            success: true,
            count: total,
            summary: { total, present, late, absent: total - present - late, percentage: total ? Math.round(((present + late) / total) * 100) : 0 },
            data: records,
        });
    } catch (err) {
        logger.error(`getMyAttendance: ${err.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// ─────────────────────────────────────────────────────────────
// GET /api/attendance/summary/:courseId
// Returns per-student attendance summary for a course
// ─────────────────────────────────────────────────────────────
const getCourseSummary = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.courseId)) {
            return res.status(400).json({ success: false, message: 'Invalid courseId' });
        }
        const summary = await Attendance.aggregate([
            { $match: { course: new mongoose.Types.ObjectId(req.params.courseId) } },
            {
                $group: {
                    _id: '$student',
                    total: { $sum: 1 },
                    present: { $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] } },
                    late: { $sum: { $cond: [{ $eq: ['$status', 'late'] }, 1, 0] } },
                    absent: { $sum: { $cond: [{ $eq: ['$status', 'absent'] }, 1, 0] } },
                },
            },
            { $sort: { _id: 1 } },
        ]);

        // Populate student names
        await User.populate(summary, { path: '_id', select: 'name email', foreignField: '_id' });

        res.status(200).json({ success: true, count: summary.length, data: summary });
    } catch (err) {
        logger.error(`getCourseSummary: ${err.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// DELETE /api/attendance/:id
const deleteAttendance = async (req, res) => {
    try {
        const record = await Attendance.findByIdAndDelete(req.params.id);
        if (!record) return res.status(404).json({ success: false, message: 'Record not found' });
        res.status(200).json({ success: true, message: 'Attendance record deleted' });
    } catch (err) {
        logger.error(`deleteAttendance: ${err.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

module.exports = { markAttendance, getAttendanceReport, getMyAttendance, getCourseSummary, deleteAttendance };
