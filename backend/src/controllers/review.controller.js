const Review = require('../models/Review.model');
const Order = require('../models/Order.model');
const MenuItem = require('../models/MenuItem.model');
const { success, error } = require('../utils/response');

// POST /api/reviews
exports.createReview = async (req, res) => {
    try {
        const { menuItemId, orderId, rating, comment } = req.body;
        const studentId = req.user.id;

        if (!menuItemId || !orderId || !rating) {
            return error(res, 'Missing required fields', 400);
        }

        // Verify the order exists and belongs to the user and is completed
        const order = await Order.findOne({ _id: orderId, studentId, status: 'completed' });
        if (!order) {
            return error(res, 'You can only review items from completed orders.', 403);
        }

        // Verify the item was actually in the order
        const itemInOrder = order.items.find(it => it.itemId.toString() === menuItemId);
        if (!itemInOrder) {
            return error(res, 'This item was not part of your order.', 400);
        }

        const review = new Review({
            studentId,
            menuItemId,
            orderId,
            rating,
            comment
        });

        await review.save();

        // Optionally update MenuItem average rating here or calculate on the fly
        // For now, let's keep it simple.

        return success(res, { review }, 201);
    } catch (err) {
        if (err.code === 11000) {
            return error(res, 'You have already reviewed this item for this order.', 409);
        }
        console.error('createReview error', err);
        return error(res, 'Failed to create review', 500);
    }
};

// GET /api/reviews/item/:itemId
exports.getItemReviews = async (req, res) => {
    try {
        const { itemId } = req.params;
        const reviews = await Review.find({ menuItemId: itemId })
            .populate('studentId', 'name')
            .sort({ createdAt: -1 });

        return success(res, { reviews }, 200);
    } catch (err) {
        console.error('getItemReviews error', err);
        return error(res, 'Failed to fetch reviews', 500);
    }
};
