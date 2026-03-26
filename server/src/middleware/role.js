/**
 * Role-based access control middleware
 * Usage: authorize('admin', 'faculty')
 * Must be used AFTER the protect middleware
 */
const authorize = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: `Access denied. Role '${req.user.role}' is not allowed to access this resource.`,
            });
        }
        next();
    };
};

module.exports = { authorize };
