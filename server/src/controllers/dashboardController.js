const User = require('../models/User');
const Course = require('../models/Course');
const Department = require('../models/Department');
const Attendance = require('../models/Attendance');
const Timetable = require('../models/Timetable');
const logger = require('../utils/logger');

const getAdminStats = async (req, res) => {
    try {
        const [
            studentCount,
            facultyCount,
            courseCount,
            deptCount,
            attendanceToday
        ] = await Promise.all([
            User.countDocuments({ role: 'student' }),
            User.countDocuments({ role: 'faculty' }),
            Course.countDocuments(),
            Department.countDocuments(),
            (() => {
                const todayStart = new Date();
                todayStart.setUTCHours(0, 0, 0, 0);
                const todayEnd = new Date();
                todayEnd.setUTCHours(23, 59, 59, 999);
                return Attendance.countDocuments({ date: { $gte: todayStart, $lte: todayEnd } });
            })()
        ]);

        res.status(200).json({
            success: true,
            data: {
                students: studentCount,
                faculty: facultyCount,
                courses: courseCount,
                departments: deptCount,
                attendanceToday
            }
        });
    } catch (error) {
        logger.error(`getAdminStats: ${error.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// GET /api/dashboard/faculty-stats
const getFacultyStats = async (req, res) => {
    try {
        const facultyId = req.user._id;

        const todayStart = new Date();
        todayStart.setUTCHours(0, 0, 0, 0);
        const todayEnd = new Date();
        todayEnd.setUTCHours(23, 59, 59, 999);

        const [mySlots, todayAttendance, totalStudents] = await Promise.all([
            Timetable.find({ faculty: facultyId, isActive: true }),
            Attendance.countDocuments({ markedBy: facultyId, date: { $gte: todayStart, $lte: todayEnd } }),
            User.countDocuments({ role: 'student' }),
        ]);

        res.status(200).json({
            success: true,
            data: {
                totalSlots: mySlots.length,
                todayAttendance,
                totalStudents,
            },
        });
    } catch (error) {
        logger.error(`getFacultyStats: ${error.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// GET /api/dashboard/weekly-attendance  — last 7 days attendance counts
const getWeeklyAttendance = async (req, res) => {
    try {
        const days = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            d.setUTCHours(0, 0, 0, 0);
            days.push(d);
        }

        const counts = await Promise.all(
            days.map((dayStart) => {
                const dayEnd = new Date(dayStart);
                dayEnd.setUTCHours(23, 59, 59, 999);
                return Attendance.countDocuments({ date: { $gte: dayStart, $lte: dayEnd }, status: 'present' });
            })
        );

        const totalStudents = await User.countDocuments({ role: 'student' });

        const result = days.map((d, i) => ({
            label: d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' }),
            present: counts[i],
            percentage: totalStudents > 0 ? Math.round((counts[i] / totalStudents) * 100) : 0,
        }));

        res.status(200).json({ success: true, data: result });
    } catch (error) {
        logger.error(`getWeeklyAttendance: ${error.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

module.exports = { getAdminStats, getFacultyStats, getWeeklyAttendance };
