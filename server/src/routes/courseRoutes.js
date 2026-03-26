const express = require('express');
const router = express.Router();
const { getCourses, createCourse, getCourseById, updateCourse, deleteCourse } = require('../controllers/courseController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

router.get('/', protect, getCourses);
router.post('/', protect, authorize('admin'), createCourse);
router.get('/:id', protect, getCourseById);
router.put('/:id', protect, authorize('admin'), updateCourse);
router.delete('/:id', protect, authorize('admin'), deleteCourse);

module.exports = router;
