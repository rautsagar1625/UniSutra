const axios = require('axios');
const User = require('../models/User');
const Attendance = require('../models/Attendance');
const logger = require('../utils/logger');

const PYTHON_SERVICE_URL = process.env.PYTHON_SERVICE_URL || 'http://localhost:5001';

// ─────────────────────────────────────────────────────────────
// POST /api/ai/register-face
// Student sends their face image to get registered
// ─────────────────────────────────────────────────────────────
const registerFace = async (req, res) => {
    try {
        const { image } = req.body;
        if (!image) return res.status(400).json({ success: false, message: 'Image is required' });

        // Send to Python AI service
        const response = await axios.post(`${PYTHON_SERVICE_URL}/register-face`, { image });

        if (response.data.success) {
            // Update the user's faceEncoding
            await User.findByIdAndUpdate(req.user._id, {
                faceEncoding: response.data.encoding
            });

            logger.info(`Face registered successfully for user: ${req.user.email}`);
            res.status(200).json({ success: true, message: 'Face registered successfully' });
        } else {
            res.status(400).json({ success: false, message: response.data.message });
        }
    } catch (err) {
        logger.error(`registerFace: ${err.message}`);
        const msg = err.response?.data?.message || 'AI service error';
        res.status(500).json({ success: false, message: msg });
    }
};

// ─────────────────────────────────────────────────────────────
// POST /api/ai/match-face
// Faculty marks attendance for a course by scanning faces
// Body: { image, courseId, date }
// ─────────────────────────────────────────────────────────────
const matchFaceAttendance = async (req, res) => {
    try {
        const { image, courseId, date } = req.body;
        if (!image || !courseId) {
            return res.status(400).json({ success: false, message: 'Image and courseId are required' });
        }

        // 1. Fetch all students who have face encodings registered
        // In a real scenario, you'd filter by students enrolled in this course
        const students = await User.find({
            role: 'student',
            faceEncoding: { $exists: true, $not: { $size: 0 } }
        }).select('name email faceEncoding');

        if (students.length === 0) {
            return res.status(400).json({ success: false, message: 'No students with registered faces found' });
        }

        // 2. Format data for Python service
        const known_encodings = students.map(s => ({
            userId: s._id.toString(),
            encoding: s.faceEncoding
        }));

        // 3. Send to Python service for matching
        const response = await axios.post(`${PYTHON_SERVICE_URL}/match-face`, {
            image,
            known_encodings
        });

        if (response.data.success && response.data.match) {
            const matchedStudentId = response.data.match;
            const attendanceDate = new Date(date || Date.now());
            attendanceDate.setUTCHours(0, 0, 0, 0);

            // 4. Mark attendance for the matched student
            const attendance = await Attendance.findOneAndUpdate(
                { student: matchedStudentId, course: courseId, date: attendanceDate },
                {
                    status: 'present',
                    remarks: `Matched via Face AI (Dist: ${response.data.distance?.toFixed(3)})`,
                    markedBy: req.user._id
                },
                { upsert: true, new: true }
            );

            const matchedStudent = students.find(s => s._id.toString() === matchedStudentId);

            logger.info(`Face AI match found: ${matchedStudent.name} for course ${courseId}`);

            res.status(200).json({
                success: true,
                message: `Attendance marked for ${matchedStudent.name}`,
                student: { id: matchedStudentId, name: matchedStudent.name },
                attendance
            });
        } else {
            res.status(200).json({
                success: true,
                match: null,
                message: response.data.message || 'No matching face found'
            });
        }

    } catch (err) {
        logger.error(`matchFaceAttendance: ${err.message}`);
        const msg = err.response?.data?.message || 'AI service error';
        res.status(500).json({ success: false, message: msg });
    }
};

module.exports = { registerFace, matchFaceAttendance };
