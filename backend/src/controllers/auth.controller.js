const jwt = require('jsonwebtoken');
const User = require('../models/User.model');
const { jwtSecret } = require('../config/env');
const { success, error } = require('../utils/response');

function _safeUser(u) {
  return {
    id: u._id,
    name: u.name,
    rollNo: u.rollNo,
    role: u.role,
    adminCategory: u.adminCategory,
    isActive: u.isActive,
    createdAt: u.createdAt
  };
}

exports.register = async (req, res) => {
  try {
    const { name, rollNo, password, role } = req.body || {};
    if (!name || !rollNo || !password) return error(res, 'Missing required fields', 400);

    // prevent obvious duplicates early
    const exists = await User.findOne({ rollNo }).lean();
    if (exists) {
      return error(res, 'rollNo already in use', 409);
    }

    const user = new User({ name, rollNo, role });
    await user.setPassword(password);
    await user.save();

    const token = jwt.sign({ id: user._id, role: user.role, adminCategory: user.adminCategory }, jwtSecret, { expiresIn: '7d' });

    return success(res, { token, user: _safeUser(user) }, 201);
  } catch (err) {
    // handle duplicate key race
    if (err && err.code === 11000) {
      const field = Object.keys(err.keyValue || {})[0];
      return error(res, `${field} already exists`, 409);
    }
    console.error(err);
    return error(res, 'Registration failed', 500);
  }
};

exports.login = async (req, res) => {
  try {
    const { rollNo, password } = req.body || {};
    if (!rollNo || !password) return error(res, 'rollNo and password are required', 400);

    const user = await User.findOne({ rollNo });
    if (!user) return error(res, 'Invalid credentials', 401);

    const ok = await user.comparePassword(password);
    if (!ok) return error(res, 'Invalid credentials', 401);

    if (!user.isActive) return error(res, 'Account disabled', 403);

    const token = jwt.sign({ id: user._id, role: user.role, adminCategory: user.adminCategory }, jwtSecret, { expiresIn: '7d' });
    return success(res, { token, user: _safeUser(user) }, 200);
  } catch (err) {
    console.error(err);
    return error(res, 'Login failed', 500);
  }
};

exports.me = async (req, res) => {
  try {
    const userId = req.user && req.user.id;
    if (!userId) return error(res, 'Unauthorized', 401);

    const user = await User.findById(userId).lean();
    if (!user) return error(res, 'User not found', 404);

    return success(res, { user: _safeUser(user) }, 200);
  } catch (err) {
    console.error(err);
    return error(res, 'Failed to fetch user', 500);
  }
};
