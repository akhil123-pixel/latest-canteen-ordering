/**
 * requireRole(...roles) middleware factory
 * - checks req.user.role (assumes auth middleware ran earlier)
 * - returns 401 if unauthenticated, 403 if role not allowed
 *
 * Usage:
 *   const { requireRole } = require('./role.middleware');
 *   router.get('/admin', authMiddleware, requireRole('ADMIN'), handler);
 */
module.exports.requireRole = function requireRole(...roles) {
  if (!roles || roles.length === 0) {
    throw new Error('requireRole requires at least one role');
  }

  const allowed = new Set(roles.map(r => String(r).toUpperCase()));

  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const userRole = String(req.user.role).toUpperCase();
    if (!allowed.has(userRole)) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    return next();
  };
};
