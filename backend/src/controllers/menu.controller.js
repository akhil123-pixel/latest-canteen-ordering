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
    const items = await MenuItem.find({}).sort({ category: 1, name: 1 }).lean();
    return success(res, { items }, 200);
  } catch (err) {
    console.error('getMenu error', err);
    return error(res, 'Failed to fetch menu', 500);
  }
};

// admin endpoints
exports.addItem = async (req, res) => {
  try {
    const { name, description, price, category, image } = req.body || {};
    if (!name || !price || !category) return error(res, 'Name, price, and category are required', 400);

    const newItem = new MenuItem({
      name,
      description,
      price: Number(price),
      category,
      image: image || '/placeholder-food.jpg',
      isAvailable: true
    });

    await newItem.save();
    return success(res, { item: newItem }, 201);
  } catch (err) {
    console.error('addItem error', err);
    return error(res, 'Failed to add item', 500);
  }
};

exports.updateItem = async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body || {};

    const updated = await MenuItem.findByIdAndUpdate(id, body, { new: true });
    if (!updated) return error(res, 'Item not found', 404);

    return success(res, { item: updated }, 200);
  } catch (err) {
    console.error('updateItem error', err);
    return error(res, 'Failed to update item', 500);
  }
};
