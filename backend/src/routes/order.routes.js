const express = require('express');
const router = express.Router();
const { createOrder, getOrders, getMyOrders, getActiveOrders, updateOrderStatus, getKitchenLoad, getStats, cancelOrder } = require('../controllers/order.controller');
const auth = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');

// student places an order
router.post('/', auth, requireRole('STUDENT'), createOrder);

// chef/admin - active orders queue (oldest first)
router.get('/active', auth, requireRole('ADMIN'), getActiveOrders);


router.patch('/:id/status', auth, updateOrderStatus);

// student - list their own orders
router.get('/my', auth, requireRole('STUDENT'), getMyOrders);

// list orders (kept public for now — consider protecting/filtering in future)
router.get('/', auth, requireRole('ADMIN'), getOrders);

// get current kitchen load
router.get('/load', getKitchenLoad);

// get analytics for dashboard
router.get('/stats', auth, requireRole('ADMIN'), getStats);

// student cancels their own pending order
router.patch('/:orderId/cancel', auth, requireRole('STUDENT'), cancelOrder);

module.exports = router;
