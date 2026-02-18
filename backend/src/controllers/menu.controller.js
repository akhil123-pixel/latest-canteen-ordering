const MenuItem = require('../models/MenuItem.model');
const { success, error } = require('../utils/response');

/**
 * GET /api/menu
 * - returns menu items where isAvailable = true
 * - sorted by category asc, then name asc
 * - public route (no auth)
 */
exports.getMenu = async (req, res) => {
  try {
    const items = await MenuItem.find({ isAvailable: true }).sort({ category: 1, name: 1 }).lean();
    return success(res, { items }, 200);
  } catch (err) {
    console.error('getMenu error', err);
    return error(res, 'Failed to fetch menu', 500);
  }
};

// remaining admin endpoints (left as stubs)
exports.addItem = async (req, res) => res.status(501).json({ message: 'addItem not implemented' });
exports.updateItem = async (req, res) => res.status(501).json({ message: 'updateItem not implemented' });
