const jwt = require('jsonwebtoken');
const User = require('../models/User');
const logger = require('../utils/logger');

/**
 * Protect routes – verifies JWT and attaches user to req.user
 */
const protect = async (req, res, next) => {
    let token;

    // Check Authorization header for Bearer token
    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer ')
    ) {
        token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Not authorized – no token provided',
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = await User.findById(decoded.id).select('-password');

        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'User associated with this token no longer exists',
            });
        }

        next();
    } catch (error) {
        logger.error(`JWT Error: ${error.message}`);
        return res.status(401).json({
            success: false,
            message: 'Not authorized – invalid token',
        });
    }
};

module.exports = { protect };
