const mongoose = require('mongoose');

// snapshot of an item at the time of order (denormalized)
const OrderItemSnapshotSchema = new mongoose.Schema({
  itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem' },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 },
  subtotal: { type: Number, required: true },
  prepTime: { type: Number } // Snapshotted prep time
}, { _id: false });

const OrderSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  adminCategory: { type: String, enum: ['Fastfood', 'Drinks', 'Snacks'], required: true },
  items: { type: [OrderItemSnapshotSchema], required: true, validate: v => Array.isArray(v) && v.length > 0 },
  status: { type: String, enum: ['pending', 'preparing', 'ready', 'completed', 'cancelled'], default: 'pending' },
  tokenNumber: { type: Number, required: true },
  scheduledAt: { type: Date, default: null }, // If null, it's an "ASAP" order
  estimatedWaitTime: { type: Number }, // Estimated wait time in minutes at the time of order
  notification: {
    whatsappSent: { type: Boolean, default: false }
  },
  total: { type: Number, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Order', OrderSchema);

