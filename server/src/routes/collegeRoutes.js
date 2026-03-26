const express = require('express');
const router = express.Router();
const { getCollegeInfo, updateCollegeInfo } = require('../controllers/collegeController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

router.get('/', protect, getCollegeInfo);
router.put('/', protect, authorize('admin'), updateCollegeInfo);

module.exports = router;
