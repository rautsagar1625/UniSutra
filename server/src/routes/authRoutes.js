const express = require('express');
const router = express.Router();

const {
    register,
    login,
    getMe,
    getUsers,
    registerValidation,
    loginValidation,
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');
const { validate } = require('../middleware/validate');

// POST /api/auth/register
router.post('/register', registerValidation, validate, register);

// POST /api/auth/login
router.post('/login', loginValidation, validate, login);

// GET /api/auth/me  ← requires valid JWT
router.get('/me', protect, getMe);

// GET /api/auth/users?role=student|faculty|admin  ← admin & faculty only
router.get('/users', protect, authorize('admin', 'faculty'), getUsers);

module.exports = router;

