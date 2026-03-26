const LiveSession = require('../models/LiveSession');
const Attendance  = require('../models/Attendance');
const User        = require('../models/User');
const logger      = require('../utils/logger');

const SESSION_DURATION_MS = 5 * 60 * 1000; // 5 minutes

// ─────────────────────────────────────────────────────────────
// POST /api/session/start
// Faculty starts a live attendance session (5-min window)
// Body: { courseId, timetableId? }
// ─────────────────────────────────────────────────────────────
const startSession = async (req, res) => {
    try {
        const { courseId, timetableId } = req.body;
        if (!courseId) return res.status(400).json({ success: false, message: 'courseId is required' });

        // Close any existing active session for this course by this faculty
        await LiveSession.updateMany(
            { course: courseId, faculty: req.user._id, status: 'active' },
            { status: 'closed' }
        );

        const session = await LiveSession.create({
            course:    courseId,
            timetable: timetableId || null,
            faculty:   req.user._id,
            date:      new Date(),
            expiresAt: new Date(Date.now() + SESSION_DURATION_MS),
            status:    'active',
        });

        logger.info(`Live session ${session._id} started for course ${courseId} by faculty ${req.user._id}`);
        res.status(201).json({ success: true, data: session });
    } catch (err) {
        logger.error(`startSession: ${err.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// ─────────────────────────────────────────────────────────────
// GET /api/session/active
// Returns all currently active (non-expired) sessions
// Students poll this to detect when attendance is open
// ─────────────────────────────────────────────────────────────
const getActiveSessions = async (req, res) => {
    try {
        // Auto-close any sessions that have expired
        await LiveSession.updateMany(
            { status: 'active', expiresAt: { $lt: new Date() } },
            { status: 'closed' }
        );

        const sessions = await LiveSession.find({ status: 'active' })
            .populate('course', 'name code')
            .populate('faculty', 'name')
            .select('-submissions'); // don't send photo data on list

        res.status(200).json({ success: true, data: sessions });
    } catch (err) {
        logger.error(`getActiveSessions: ${err.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// ─────────────────────────────────────────────────────────────
// POST /api/session/:id/submit
// Student submits their webcam photo to mark attendance
// Body: { photo } (base64 string, optional)
// ─────────────────────────────────────────────────────────────
const submitPhoto = async (req, res) => {
    try {
        const session = await LiveSession.findById(req.params.id);
        if (!session) return res.status(404).json({ success: false, message: 'Session not found' });

        // Auto-close if expired
        if (new Date() > session.expiresAt) {
            session.status = 'closed';
            await session.save();
            return res.status(400).json({ success: false, message: 'This attendance session has expired.' });
        }
        if (session.status !== 'active') {
            return res.status(400).json({ success: false, message: 'Session is no longer active.' });
        }

        // Prevent duplicate submission
        const alreadySubmitted = session.submissions.some(
            s => s.student.toString() === req.user._id.toString()
        );
        if (alreadySubmitted) {
            return res.status(400).json({ success: false, message: 'You have already submitted attendance for this session.' });
        }

        session.submissions.push({
            student:     req.user._id,
            photo:       req.body.photo || null,
            submittedAt: new Date(),
        });
        await session.save();

        logger.info(`Student ${req.user._id} submitted for session ${session._id}`);
        res.status(200).json({ success: true, message: 'Attendance submitted successfully!' });
    } catch (err) {
        logger.error(`submitPhoto: ${err.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// ─────────────────────────────────────────────────────────────
// GET /api/session/:id
// Faculty polls this to see live submissions during a session
// ─────────────────────────────────────────────────────────────
const getSession = async (req, res) => {
    try {
        const session = await LiveSession.findById(req.params.id)
            .populate('course', 'name code')
            .populate('faculty', 'name')
            .populate('submissions.student', 'name email');

        if (!session) return res.status(404).json({ success: false, message: 'Session not found' });

        // Auto-close if expired
        if (session.status === 'active' && new Date() > session.expiresAt) {
            session.status = 'closed';
            await session.save();
        }

        res.status(200).json({ success: true, data: session });
    } catch (err) {
        logger.error(`getSession: ${err.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// ─────────────────────────────────────────────────────────────
// POST /api/session/:id/finalize
// Faculty finalizes: submitters → present, rest → absent
// ─────────────────────────────────────────────────────────────
const finalizeSession = async (req, res) => {
    try {
        const session = await LiveSession.findById(req.params.id);
        if (!session) return res.status(404).json({ success: false, message: 'Session not found' });

        if (session.faculty.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Not authorized to finalize this session' });
        }

        const allStudents  = await User.find({ role: 'student', isActive: true }).select('_id');
        const submittedIds = new Set(session.submissions.map(s => s.student.toString()));

        const attendanceDate = new Date(session.date);
        attendanceDate.setUTCHours(0, 0, 0, 0);

        let saved = 0;
        for (const student of allStudents) {
            const status = submittedIds.has(student._id.toString()) ? 'present' : 'absent';
            await Attendance.findOneAndUpdate(
                { student: student._id, course: session.course, date: attendanceDate },
                { status, markedBy: req.user._id, timetable: session.timetable || null },
                { upsert: true, new: true }
            );
            saved++;
        }

        session.status = 'closed';
        await session.save();

        logger.info(`Session ${session._id} finalized — ${submittedIds.size}/${allStudents.length} present`);
        res.status(200).json({
            success: true,
            message: `Attendance finalized — ${submittedIds.size} present, ${allStudents.length - submittedIds.size} absent`,
            data: { total: allStudents.length, present: submittedIds.size, absent: allStudents.length - submittedIds.size },
        });
    } catch (err) {
        logger.error(`finalizeSession: ${err.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

module.exports = { startSession, getActiveSessions, submitPhoto, getSession, finalizeSession };
