const express = require('express');
const router = express.Router();
const { getMenu, addItem, updateItem } = require('../controllers/menu.controller');

// public: list available menu items
router.get('/', getMenu);

// admin endpoints (require auth/role in future)
router.post('/', addItem);
router.put('/:id', updateItem);

module.exports = router;
