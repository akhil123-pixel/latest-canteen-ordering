const mongoose = require('mongoose');
const Order = require('../models/Order.model');
const MenuItem = require('../models/MenuItem.model');
const User = require('../models/User.model');
const { getNextToken } = require('../services/token.service');
const { sendOrderReadyWhatsApp } = require('../services/whatsapp.service');
const { success, error } = require('../utils/response');

/**
 * POST /api/orders
 * Body: { items: [{ menuItemId, qty }], notes? }
 * - student-only (route enforces role)
 * - verifies menu items exist and are available
 * - creates item snapshots, computes total
 * - obtains daily tokenNumber via token.service
 * - creates Order (status stored as 'pending' which represents PLACED)
 */
exports.createOrder = async (req, res) => {
  try {
    const userId = req.user && req.user.id;
    if (!userId) return error(res, 'Unauthorized', 401);

    const payload = req.body || {};
    const items = Array.isArray(payload.items) ? payload.items : [];
    if (!items.length) return error(res, 'items array is required', 400);

    // aggregate quantities for same menuItemId
    const qtyMap = new Map();
    for (const it of items) {
      const id = it.menuItemId;
      const qty = Number(it.qty || 0);
      if (!id || !mongoose.Types.ObjectId.isValid(id)) return error(res, 'Invalid menuItemId', 400);
      if (!Number.isInteger(qty) || qty < 1) return error(res, 'qty must be integer >= 1', 400);
      qtyMap.set(id, (qtyMap.get(id) || 0) + qty);
    }

    const menuIds = Array.from(qtyMap.keys()).map(id => new mongoose.Types.ObjectId(id));

    const menuDocs = await MenuItem.find({ _id: { $in: menuIds } }).lean();
    if (menuDocs.length !== menuIds.length) return error(res, 'One or more menu items not found', 404);

    // build snapshots and compute total
    const snapshots = [];
    let total = 0;
    for (const doc of menuDocs) {
      if (!doc.isAvailable) return error(res, `Menu item '${doc.name}' is not available`, 400);
      const qty = qtyMap.get(String(doc._id)) || qtyMap.get(doc._id.toString());
      const subtotal = Number((doc.price * qty).toFixed(2));
      snapshots.push({
        itemId: doc._id,
        name: doc.name,
        price: doc.price,
        quantity: qty,
        subtotal,
        prepTime: doc.estimatedPrepTime || 10
      });
      total += subtotal;
    }

    total = Number(total.toFixed(2));

    // get next token atomically
    const { tokenNumber } = await getNextToken();

    // computation of estimated wait time for the KITCHEN
    // sum of prep times for all active orders (pending, preparing)
    const activeOrders = await Order.find({ status: { $in: ['pending', 'preparing'] } }).lean();
    let currentLoadMinutes = 0;
    activeOrders.forEach(o => {
      (o.items || []).forEach(it => {
        currentLoadMinutes += (it.prepTime || 10); // fallback to 10 if missing
      });
    });

    const order = new Order({
      studentId: userId,
      items: snapshots,
      status: "pending",
      tokenNumber,
      scheduledAt: payload.scheduledAt ? new Date(payload.scheduledAt) : null,
      estimatedWaitTime: currentLoadMinutes,
      notification: { whatsappSent: false },
      total: total
    });


    await order.save();

    return success(res, { order }, 201);
  } catch (err) {
    console.error('createOrder error', err);
    return error(res, 'Failed to create order', 500);
  }
};



exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body || {};

    const allowed = ['pending', 'preparing', 'ready', 'completed', 'cancelled'];
    if (!allowed.includes(status)) return error(res, 'Invalid status', 400);

    const order = await Order.findById(id);
    if (!order) return error(res, 'Order not found', 404);

    // transition rules
    const transitions = {
      pending: ['preparing', 'cancelled'],
      preparing: ['ready'],
      ready: ['completed'],
      completed: [],
      cancelled: []
    };

    if (!transitions[order.status].includes(status)) {
      return error(res, `Invalid transition from ${order.status} to ${status}`, 400);
    }

    order.status = status;

    // WhatsApp trigger when ready
    if (status === 'ready' && !order.notification?.whatsappSent) {
      try {
        const user = await User.findById(order.studentId).lean();
        if (user?.phone) {
          // build items summary
          const itemsText = order.items.map(i => `${i.quantity} x ${i.name}`).join(', ');
          const tokenLabel = `#${order.tokenNumber}`;

          const { messageId } = await sendOrderReadyWhatsApp({
            toPhone: user.phone,
            tokenLabel,
            itemsText
          });

          order.notification.whatsappSent = true;
          order.notification.whatsappMessageId = messageId;
        }
      } catch (waErr) {
        order.notification.whatsappError = waErr?.message || 'WhatsApp send failed';
      }
    }

    await order.save();
    return success(res, { order }, 200);
  } catch (err) {
    console.error('updateOrderStatus error', err);
    return error(res, 'Failed to update status', 500);
  }
};











/**
 * GET /api/orders
 * (simple placeholder) - returns all orders for debugging; can be restricted later
 */
exports.getOrders = async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).lean();
    return success(res, { orders }, 200);
  } catch (err) {
    console.error('getOrders error', err);
    return error(res, 'Failed to fetch orders', 500);
  }
};

/**
 * GET /api/orders/my
 * - student-only (route enforces role)
 * - returns orders belonging to the authenticated student, newest first
 * - returns only safe fields
 */
exports.getMyOrders = async (req, res) => {
  try {
    const userId = req.user && req.user.id;
    if (!userId) return error(res, 'Unauthorized', 401);

    const orders = await Order.find({ studentId: userId }).sort({ createdAt: -1 }).lean();

    const safeOrders = orders.map(o => ({
      id: o._id,
      tokenNumber: o.tokenNumber,
      items: o.items,
      status: o.status,
      total: o.total,
      notification: { whatsappSent: o.notification && !!o.notification.whatsappSent },
      createdAt: o.createdAt,
      updatedAt: o.updatedAt
    }));

    return success(res, { orders: safeOrders }, 200);
  } catch (err) {
    console.error('getMyOrders error', err);
    return error(res, 'Failed to fetch user orders', 500);
  }
};

/**
 * GET /api/orders/active
 * - accessible to CHEF and ADMIN
 * - returns orders with status in ['PLACED','PREPARING','READY']
 *   (mapped to stored statuses: 'pending','preparing','ready')
 * - sorted by createdAt ascending (oldest first)
 * - includes student basic info (name, rollNo) via populate
 */
exports.getActiveOrders = async (req, res) => {
  try {
    // route protected by auth + role middleware; still check auth
    if (!req.user || !req.user.role) return error(res, 'Unauthorized', 401);

    // map requested logical statuses to DB values
    const dbStatuses = ['pending', 'preparing', 'ready'];

    const orders = await Order.find({ status: { $in: dbStatuses } })
      .populate('studentId', 'name rollNo phone') // Added phone just in case
      .sort({ createdAt: 1 })
      .lean();

    const safeOrders = orders.map(o => ({
      id: o._id,
      tokenNumber: o.tokenNumber,
      student: o.studentId ? { id: o.studentId._id, name: o.studentId.name, rollNo: o.studentId.rollNo, phone: o.studentId.phone } : null,
      items: o.items,
      status: o.status,
      total: o.total,
      notification: { whatsappSent: o.notification && !!o.notification.whatsappSent },
      createdAt: o.createdAt,
      updatedAt: o.updatedAt
    }));

    return success(res, { orders: safeOrders }, 200);
  } catch (err) {
    console.error('getActiveOrders error', err);
    return error(res, 'Failed to fetch active orders', 500);
  }
};

/**
 * PATCH /api/orders/:id/status
 * - intended for CHEF / ADMIN (route-level role check expected)
 * - body: { status } where status is one of PLACED|PREPARING|READY|COLLECTED|CANCELLED
 * - enforces transitions: PLACED->PREPARING->READY->COLLECTED, PLACED->CANCELLED only
 * - when status becomes READY: send WhatsApp and record notification results + readyAt
 *   (if WhatsApp fails, keep status READY but store order.notification.whatsappError)
 */
exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return error(res, 'Invalid id', 400);

    const { status } = req.body || {};
    if (!status) return error(res, 'status is required', 400);

    const userId = req.user.id;
    const userRole = req.user.role;

    const norm = String(status).trim().toUpperCase();
    const allowedIncoming = ['PLACED', 'PREPARING', 'READY', 'COLLECTED', 'CANCELLED'];
    if (!allowedIncoming.includes(norm)) return error(res, 'Invalid status', 400);

    const STATUS_MAP = {
      PLACED: 'pending',
      PREPARING: 'preparing',
      READY: 'ready',
      COLLECTED: 'completed',
      CANCELLED: 'cancelled'
    };

    const newDbStatus = STATUS_MAP[norm];

    const order = await Order.findById(id);
    if (!order) return error(res, 'Order not found', 404);

    // Security: If Student, must be THEIR order
    if (userRole === 'STUDENT' && String(order.studentId) !== String(userId)) {
      return error(res, 'You can only update your own orders', 403);
    }

    // Security: If Student, can ONLY mark as COLLECTED (completed)
    if (userRole === 'STUDENT' && newDbStatus !== 'completed') {
      return error(res, 'You can only mark orders as collected', 403);
    }

    const current = order.status;
    if (current === newDbStatus) return success(res, { order }, 200);

    const TRANSITIONS = {
      pending: ['preparing', 'cancelled'],
      preparing: ['ready'],
      ready: ['completed'],
      completed: [],
      cancelled: []
    };

    if (!TRANSITIONS[current] || !TRANSITIONS[current].includes(newDbStatus)) {
      return error(res, `Invalid status transition from ${current} to ${newDbStatus}`, 400);
    }

    // apply status change
    order.status = newDbStatus;

    // prepare notification/ready metadata when moving to READY
    if (newDbStatus === 'ready') {
      order.readyAt = new Date();
      order.notification = order.notification || {};
      order.notification.whatsappSent = false;
      order.notification.whatsappError = null;
    }

    await order.save();

    /* 
    // WhatsApp notifications disabled due to billing concerns.
    // Transitioning to free Browser Notifications.
    if (newDbStatus === 'ready') {
      try {
        const student = await User.findById(order.studentId).lean();
        if (!student || !student.phone) {
          order.notification.whatsappSent = false;
          order.notification.whatsappError = 'Student phone not available';
          await order.save();
        } else {
          const itemsText = (order.items || []).map(i => `${i.quantity} x ${i.name}`).join('\n');
          try {
            const { messageId } = await sendOrderReadyWhatsApp({
              toPhone: student.phone,
              tokenLabel: `#${order.tokenNumber}`,
              itemsText
            });
            order.notification.whatsappSent = true;
            order.notification.whatsappError = null;
            order.notification.whatsappMessageId = messageId;
            await order.save();
          } catch (whErr) {
            order.notification.whatsappSent = false;
            order.notification.whatsappError = whErr && whErr.message ? whErr.message : String(whErr);
            await order.save();
          }
        }
      } catch (err) {
        console.error('post-ready notification error', err);
        order.notification = order.notification || {};
        order.notification.whatsappSent = false;
        order.notification.whatsappError = err.message || String(err);
        await order.save();
      }
    }
    */

    // return safe order info
    const out = {
      id: order._id,
      status: order.status,
      tokenNumber: order.tokenNumber,
      items: order.items,
      total: order.total,
      notification: order.notification,
      readyAt: order.readyAt,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt
    };

    return success(res, { order: out }, 200);
  } catch (err) {
    console.error('updateOrderStatus error', err);
    return error(res, 'Failed to update order status', 500);
  }
};
/**
 * GET /api/orders/stats
 * Returns analytics for the dashboard
 */
exports.getStats = async (req, res) => {
  try {
    const orders = await Order.find({ status: 'completed' }).lean();

    // 1. Revenue Data (Daily for last 7 days)
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      last7Days.push(d.toISOString().split('T')[0]);
    }

    const revenueMap = {};
    last7Days.forEach(day => revenueMap[day] = 0);

    orders.forEach(o => {
      const day = new Date(o.createdAt).toISOString().split('T')[0];
      if (revenueMap[day] !== undefined) {
        revenueMap[day] += (o.total || 0);
      }
    });

    const revenueData = last7Days.map(day => ({
      name: day.split('-').slice(1).join('/'), // format as MM/DD
      revenue: Number(revenueMap[day].toFixed(2))
    }));

    // 2. Peak Hours (Order count per hour)
    const hourMap = {};
    for (let i = 0; i < 24; i++) hourMap[i] = 0;

    orders.forEach(o => {
      const hour = new Date(o.createdAt).getHours();
      hourMap[hour]++;
    });

    const peakHours = Object.keys(hourMap).map(h => ({
      hour: `${h}:00`,
      orders: hourMap[h]
    }));

    // 3. Top Dishes
    const dishMap = {};
    orders.forEach(o => {
      (o.items || []).forEach(it => {
        if (!dishMap[it.name]) dishMap[it.name] = 0;
        dishMap[it.name] += (it.quantity || 0);
      });
    });

    const topDishes = Object.keys(dishMap)
      .map(name => ({ name, quantity: dishMap[name] }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    // 4. Summary Stats
    const totalRevenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);
    const activeCount = await Order.countDocuments({ status: { $in: ['pending', 'preparing', 'ready'] } });

    return success(res, {
      revenueData,
      peakHours,
      topDishes,
      summary: {
        totalRevenue: Number(totalRevenue.toFixed(2)),
        activeOrders: activeCount,
        completedOrders: orders.length
      }
    }, 200);
  } catch (err) {
    console.error('getStats error', err);
    return error(res, 'Failed to fetch statistics', 500);
  }
};
/**
 * GET /api/orders/load
 * Returns current estimated wait time in minutes
 */
exports.getKitchenLoad = async (req, res) => {
  try {
    const activeOrders = await Order.find({ status: { $in: ['pending', 'preparing'] } }).lean();
    let totalWait = 0;
    activeOrders.forEach(o => {
      (o.items || []).forEach(it => {
        totalWait += (it.prepTime || 10);
      });
    });
    return success(res, { estimatedWaitMinutes: totalWait }, 200);
  } catch (err) {
    console.error('getKitchenLoad error', err);
    return error(res, 'Failed to fetch kitchen load', 500);
  }
};
