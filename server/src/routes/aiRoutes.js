const express = require('express');
const router = express.Router();
const { registerFace, matchFaceAttendance } = require('../controllers/aiController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

// Students & Admins register their own face
router.post('/register-face', protect, authorize('student', 'admin'), registerFace);

// Faculty or Admin marks attendance via face matching
router.post('/match-face', protect, authorize('faculty', 'admin'), matchFaceAttendance);

module.exports = router;
