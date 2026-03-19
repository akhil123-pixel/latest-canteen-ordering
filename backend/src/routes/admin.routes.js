const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const auth = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const upload = require('../middleware/upload.middleware');

// admin statistics (existing)
router.get('/stats', auth, requireRole('ADMIN'), adminController.getStats);

// SSE route for RabbitMQ queue updates
router.get('/stream', auth, requireRole('ADMIN'), adminController.streamOrders);

// Menu management (ADMIN only)
router.post('/menu', auth, requireRole('ADMIN'), upload.single('image'), adminController.createMenuItem);
router.patch('/menu/:id', auth, requireRole('ADMIN'), upload.single('image'), adminController.updateMenuItem);
router.delete('/menu/:id', auth, requireRole('ADMIN'), adminController.deleteMenuItem);
router.patch('/menu/:id/availability', auth, requireRole('ADMIN'), adminController.toggleAvailability);

module.exports = router;
