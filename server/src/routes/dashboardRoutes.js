const express = require('express');
const router = express.Router();
const { getAdminStats, getFacultyStats, getWeeklyAttendance } = require('../controllers/dashboardController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

router.get('/stats', protect, authorize('admin'), getAdminStats);
router.get('/faculty-stats', protect, authorize('faculty'), getFacultyStats);
router.get('/weekly-attendance', protect, authorize('admin'), getWeeklyAttendance);

module.exports = router;
