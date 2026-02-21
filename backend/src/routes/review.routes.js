const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/review.controller');
const auth = require('../middleware/auth.middleware');

router.post('/', auth, reviewController.createReview);
router.get('/item/:itemId', reviewController.getItemReviews);

module.exports = router;
