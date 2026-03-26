const express = require('express');
const router = express.Router();
const { getFees, createFee, getFeeById, updateFee, deleteFee, getMyFees } = require('../controllers/feeController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

router.get('/my', protect, authorize('student'), getMyFees);
router.get('/', protect, authorize('admin'), getFees);
router.post('/', protect, authorize('admin'), createFee);
router.get('/:id', protect, authorize('admin'), getFeeById);
router.put('/:id', protect, authorize('admin'), updateFee);
router.delete('/:id', protect, authorize('admin'), deleteFee);

module.exports = router;
