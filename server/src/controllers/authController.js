const { body } = require('express-validator');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const logger = require('../utils/logger');

// ─────────────────────────────────────────────────────
// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
// ─────────────────────────────────────────────────────
const register = async (req, res) => {
    try {
        const { name, email, password, role, department } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'An account with this email already exists',
            });
        }

        // Create new user (password is hashed in the model pre-save hook)
        const user = await User.create({
            name,
            email,
            password,
            role: role || 'student',
            department: department || '',
        });

        const token = generateToken(user._id);

        logger.info(`New user registered: ${email} (role: ${user.role})`);

        res.status(201).json({
            success: true,
            message: 'Account created successfully',
            token,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                department: user.department,
            },
        });
    } catch (error) {
        logger.error(`Register error: ${error.message}`);
        res.status(500).json({
            success: false,
            message: 'Server error during registration',
        });
    }
};

// ─────────────────────────────────────────────────────
// @desc    Login user and return JWT
// @route   POST /api/auth/login
// @access  Public
// ─────────────────────────────────────────────────────
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find user and explicitly select password (it is excluded by default)
        const user = await User.findOne({ email }).select('+password');

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password',
            });
        }

        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: 'Your account has been deactivated. Contact admin.',
            });
        }

        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password',
            });
        }

        const token = generateToken(user._id);

        logger.info(`User logged in: ${email}`);

        res.status(200).json({
            success: true,
            message: 'Login successful',
            token,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                department: user.department,
            },
        });
    } catch (error) {
        logger.error(`Login error: ${error.message}`);
        res.status(500).json({
            success: false,
            message: 'Server error during login',
        });
    }
};

// ─────────────────────────────────────────────────────
// @desc    Get currently logged-in user
// @route   GET /api/auth/me
// @access  Private (requires JWT)
// ─────────────────────────────────────────────────────
const getMe = async (req, res) => {
    try {
        // req.user is already populated by the protect middleware
        res.status(200).json({
            success: true,
            user: req.user,
        });
    } catch (error) {
        logger.error(`GetMe error: ${error.message}`);
        res.status(500).json({
            success: false,
            message: 'Server error',
        });
    }
};

// ─────────────────────────────────────────────────────
// Validation rules (used in routes)
// ─────────────────────────────────────────────────────
const registerValidation = [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
    body('password')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters'),
    body('role')
        .optional()
        .isIn(['admin', 'faculty', 'student'])
        .withMessage('Role must be admin, faculty, or student'),
];

const loginValidation = [
    body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
    body('password').notEmpty().withMessage('Password is required'),
];

// ─────────────────────────────────────────────────────
// @desc    List all users (optionally filter by ?role=)
// @route   GET /api/auth/users
// @access  Private (admin or faculty)
// ─────────────────────────────────────────────────────
const getUsers = async (req, res) => {
    try {
        const filter = {};
        if (req.query.role) filter.role = req.query.role;
        const users = await User.find(filter).select('-password').sort({ name: 1 });
        res.status(200).json({ success: true, count: users.length, data: users });
    } catch (error) {
        logger.error(`getUsers error: ${error.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

module.exports = {
    register,
    login,
    getMe,
    getUsers,
    registerValidation,
    loginValidation,
};
