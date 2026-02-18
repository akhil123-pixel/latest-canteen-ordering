const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/env');

module.exports = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authorization header missing or malformed' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const payload = jwt.verify(token, jwtSecret);

    // normalize id and role from common claim names
    const id = payload.id || payload.userId || payload._id;
    const role = payload.role || payload.userRole;

    if (!id || !role) {
      return res.status(401).json({ message: 'Invalid token payload' });
    }

    req.user = { id, role };
    return next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};
