const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/env');

module.exports = async (req, res, next) => {
  let token;
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (req.query.token) {
    token = req.query.token;
  }

  if (!token) {
    return res.status(401).json({ message: 'Authorization header missing or malformed' });
  }
  try {
    const payload = jwt.verify(token, jwtSecret);

    // normalize id and role from common claim names
    const id = payload.id || payload.userId || payload._id;
    const role = payload.role || payload.userRole;

    if (!id || !role) {
      return res.status(401).json({ message: 'Invalid token payload' });
    }

    req.user = { id, role, adminCategory: payload.adminCategory };
    
    // dynamically resolve legacy tokens that lack the adminCategory
    if (role === 'ADMIN' && !payload.adminCategory) {
      const User = require('../models/User.model');
      const u = await User.findById(id).lean();
      if (u) req.user.adminCategory = u.adminCategory;
    }

    return next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};
