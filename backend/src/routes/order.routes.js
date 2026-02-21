const express = require('express');
const router = express.Router();
const { createOrder, getOrders, getMyOrders, getActiveOrders, updateOrderStatus, getKitchenLoad, getStats } = require('../controllers/order.controller');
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
router.get('/', getOrders);

// get current kitchen load
router.get('/load', getKitchenLoad);

// get analytics for dashboard
router.get('/stats', auth, requireRole('ADMIN'), getStats);

module.exports = router;
