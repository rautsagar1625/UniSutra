const express = require('express');
const router = express.Router();
const { getDepartments, createDepartment, getDepartmentById, updateDepartment, deleteDepartment } = require('../controllers/departmentController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

router.get('/', getDepartments);          // public — needed for register page
router.post('/', protect, authorize('admin'), createDepartment);
router.get('/:id', getDepartmentById);   // public — safe read-only
router.put('/:id', protect, authorize('admin'), updateDepartment);
router.delete('/:id', protect, authorize('admin'), deleteDepartment);

module.exports = router;
