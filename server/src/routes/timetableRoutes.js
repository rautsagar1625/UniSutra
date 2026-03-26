const express = require('express');
const router = express.Router();
const { getTimetable, createSlot, updateSlot, deleteSlot, getMyTimetable } = require('../controllers/timetableController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

// Faculty views their own timetable
router.get('/my', protect, authorize('faculty', 'admin'), getMyTimetable);

// All authenticated users can view timetable (with optional query filters)
router.get('/', protect, getTimetable);

// Admin only: create / update / delete slots
router.post('/', protect, authorize('admin'), createSlot);
router.put('/:id', protect, authorize('admin'), updateSlot);
router.delete('/:id', protect, authorize('admin'), deleteSlot);

module.exports = router;
