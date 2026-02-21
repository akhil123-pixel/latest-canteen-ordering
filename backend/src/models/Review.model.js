const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema({
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    menuItemId: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem', required: true },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, trim: true },
}, { timestamps: true });

// Ensure a user can only review an item once per order
ReviewSchema.index({ studentId: 1, menuItemId: 1, orderId: 1 }, { unique: true });

module.exports = mongoose.model('Review', ReviewSchema);
