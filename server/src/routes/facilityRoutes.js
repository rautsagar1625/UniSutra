const express = require('express');
const router = express.Router();
const { getFacilities, createFacility, updateFacility, deleteFacility } = require('../controllers/facilityController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

router.get('/', protect, getFacilities);
router.post('/', protect, authorize('admin'), createFacility);
router.put('/:id', protect, authorize('admin'), updateFacility);
router.delete('/:id', protect, authorize('admin'), deleteFacility);

module.exports = router;
