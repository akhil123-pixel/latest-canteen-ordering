const mongoose = require('mongoose');
const MenuItem = require('../models/MenuItem.model');
const { success, error } = require('../utils/response');

// Helper: validate menu item input
function validateMenuInput(payload, isPartial = false) {
  const errors = [];
  if (!isPartial || payload.name !== undefined) {
    if (!payload.name || String(payload.name).trim() === '') errors.push('name is required');
  }
  if (!isPartial || payload.price !== undefined) {
    if (payload.price === undefined || isNaN(Number(payload.price))) errors.push('price is required and must be a number');
    else if (Number(payload.price) < 0) errors.push('price must be >= 0');
  }
  if (!isPartial || payload.category !== undefined) {
    if (!payload.category || String(payload.category).trim() === '') errors.push('category is required');
  }
  if (payload.imageUrl !== undefined && payload.imageUrl !== null) {
    if (typeof payload.imageUrl !== 'string') errors.push('imageUrl must be a string');
  }
  if (payload.description !== undefined && typeof payload.description !== 'string') {
    errors.push('description must be a string');
  }
  if (payload.isAvailable !== undefined) {
    // FormData sends 'true'/'false' as strings
    if (typeof payload.isAvailable !== 'boolean' && payload.isAvailable !== 'true' && payload.isAvailable !== 'false') {
      errors.push('isAvailable must be a boolean or boolean string');
    }
  }
  return errors;
}

// POST /api/admin/menu
exports.createMenuItem = async (req, res) => {
  try {
    const payload = req.body || {};
    const errs = validateMenuInput(payload, false);
    if (errs.length) return error(res, errs.join('; '), 400);

    const adminCat = req.user && req.user.adminCategory ? req.user.adminCategory : null;
    const finalCategory = adminCat || String(payload.category).trim();

    const item = new MenuItem({
      name: String(payload.name).trim(),
      price: Number(payload.price),
      category: finalCategory,
      description: payload.description || '',
      isAvailable: payload.isAvailable !== undefined ? (String(payload.isAvailable) === 'true') : true,
      imageUrl: req.file ? `/uploads/${req.file.filename}` : (payload.imageUrl || null)
    });

    await item.save();
    return success(res, { item }, 201);
  } catch (err) {
    console.error('createMenuItem error', err);
    return error(res, 'Failed to create menu item', 500);
  }
};

// PATCH /api/admin/menu/:id
exports.updateMenuItem = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return error(res, 'Invalid id', 400);

    const payload = req.body || {};
    const errs = validateMenuInput(payload, true);
    if (errs.length) return error(res, errs.join('; '), 400);

    const adminCat = req.user && req.user.adminCategory ? req.user.adminCategory : null;
    const update = {};
    if (payload.name !== undefined) update.name = String(payload.name).trim();
    if (payload.price !== undefined) update.price = Number(payload.price);
    
    if (adminCat) {
      update.category = adminCat;
    } else if (payload.category !== undefined) {
      update.category = String(payload.category).trim();
    }
    
    if (payload.description !== undefined) update.description = String(payload.description).trim();
    if (payload.isAvailable !== undefined) update.isAvailable = (String(payload.isAvailable) === 'true');
    if (req.file) {
      update.imageUrl = `/uploads/${req.file.filename}`;
    } else if (payload.imageUrl !== undefined) {
      update.imageUrl = payload.imageUrl || null;
    }

    const item = await MenuItem.findByIdAndUpdate(id, update, { new: true }).lean();
    if (!item) return error(res, 'Menu item not found', 404);

    return success(res, { item }, 200);
  } catch (err) {
    console.error('updateMenuItem error', err);
    return error(res, 'Failed to update menu item', 500);
  }
};

// DELETE /api/admin/menu/:id
exports.deleteMenuItem = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return error(res, 'Invalid id', 400);

    const item = await MenuItem.findByIdAndDelete(id).lean();
    if (!item) return error(res, 'Menu item not found', 404);

    return success(res, { message: 'Menu item deleted' }, 200);
  } catch (err) {
    console.error('deleteMenuItem error', err);
    return error(res, 'Failed to delete menu item', 500);
  }
};

// PATCH /api/admin/menu/:id/availability — toggle or set availability
exports.toggleAvailability = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return error(res, 'Invalid id', 400);

    const payload = req.body || {};

    // If client provided explicit isAvailable, use it; otherwise toggle
    let item = await MenuItem.findById(id);
    if (!item) return error(res, 'Menu item not found', 404);

    if (payload.isAvailable === undefined) {
      item.isAvailable = !item.isAvailable;
    } else {
      if (typeof payload.isAvailable !== 'boolean') return error(res, 'isAvailable must be boolean', 400);
      item.isAvailable = payload.isAvailable;
    }

    await item.save();
    return success(res, { item: item.toObject() }, 200);
  } catch (err) {
    console.error('toggleAvailability error', err);
    return error(res, 'Failed to update availability', 500);
  }
};

// keep existing admin stub for stats if needed
exports.getStats = async (req, res) => {
  return success(res, { msg: 'not implemented' }, 200);
};

const rabbitMQService = require('../utils/rabbitmq');

exports.streamOrders = (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders(); 

  const adminCat = req.user && req.user.adminCategory ? String(req.user.adminCategory).toLowerCase() : null;
  const targetQueue = adminCat ? `q_${adminCat}` : null;

  const onNewOrder = (payload) => {
    if (targetQueue && payload.queue === targetQueue) {
      res.write(`data: ${JSON.stringify(payload.data)}\n\n`);
    } else if (!targetQueue) {
      res.write(`data: ${JSON.stringify(payload.data)}\n\n`);
    }
  };

  rabbitMQService.on('new_order', onNewOrder);

  // Keep connection alive
  const keepAlive = setInterval(() => {
    res.write(': ping\n\n');
  }, 30000);

  req.on('close', () => {
    rabbitMQService.removeListener('new_order', onNewOrder);
    clearInterval(keepAlive);
    res.end();
  });
};
