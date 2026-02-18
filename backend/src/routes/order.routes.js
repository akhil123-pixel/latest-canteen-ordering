const express = require('express');
const router = express.Router();
const { createOrder, getOrders, getMyOrders, getActiveOrders , updateOrderStatus } = require('../controllers/order.controller');
const auth = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');

// student places an order
router.post('/', auth, requireRole('STUDENT'), createOrder);

// chef/admin - active orders queue (oldest first)
router.get('/active', auth, requireRole('CHEF', 'ADMIN'), getActiveOrders);


router.patch('/:id/status', auth, requireRole('CHEF', 'ADMIN'), updateOrderStatus);

// student - list their own orders
router.get('/my', auth, requireRole('STUDENT'), getMyOrders);

// list orders (kept public for now — consider protecting/filtering in future)
router.get('/', getOrders);

module.exports = router;
