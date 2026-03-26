const express = require('express');
const router  = express.Router();
const { startSession, getActiveSessions, submitPhoto, getSession, finalizeSession } = require('../controllers/sessionController');
const { protect }    = require('../middleware/auth');
const { authorize }  = require('../middleware/role');

// Faculty/Admin: start a new 5-minute attendance session
router.post('/start', protect, authorize('faculty', 'admin'), startSession);

// All authenticated users: get active sessions (students poll this)
router.get('/active', protect, getActiveSessions);

// Student: submit photo to mark attendance
router.post('/:id/submit', protect, authorize('student'), submitPhoto);

// Faculty/Admin: get session details + live submission list
router.get('/:id', protect, authorize('faculty', 'admin', 'student'), getSession);

// Faculty/Admin: finalize session → write attendance records
router.post('/:id/finalize', protect, authorize('faculty', 'admin'), finalizeSession);

module.exports = router;
