const express = require('express');
const router = express.Router();
const { markAttendance, getAttendanceReport, getMyAttendance, getCourseSummary, deleteAttendance } = require('../controllers/attendanceController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

// Student & Admin: see their own attendance (with optional courseId filter)
router.get('/my', protect, authorize('student', 'admin'), getMyAttendance);

// Faculty & Admin: mark attendance for a class
router.post('/mark', protect, authorize('faculty', 'admin'), markAttendance);

// Faculty, Admin & Student: attendance report (students are auto-filtered to own records)
router.get('/report', protect, authorize('faculty', 'admin', 'student'), getAttendanceReport);

// Faculty & Admin: per-student summary rollup for a course
router.get('/summary/:courseId', protect, authorize('faculty', 'admin'), getCourseSummary);

// Admin only: delete an individual attendance record
router.delete('/:id', protect, authorize('admin'), deleteAttendance);

module.exports = router;
