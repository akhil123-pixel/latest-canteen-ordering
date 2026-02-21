const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const auth = require('../middleware/auth.middleware');

// favorites
router.post('/favorites/:itemId', auth, userController.toggleFavorite);
router.get('/favorites', auth, userController.getFavorites);

module.exports = router;
