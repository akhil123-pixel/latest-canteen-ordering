const mongoose = require('mongoose');

/**
 * MenuItem schema
 * - name (required, indexed)
 * - price (required, min 0)
 * - category (required, indexed)
 * - isAvailable (default true, indexed)
 * - imageUrl (optional)
 * - timestamps
 * Compound index on { category, isAvailable }
 */
const MenuItemSchema = new mongoose.Schema({
  name: { type: String, required: true, index: true, trim: true },
  price: { type: Number, required: true, min: 0 },
  category: { type: String, enum: ['Fastfood', 'Drinks', 'Snacks'], required: true, index: true, trim: true },
  description: { type: String, trim: true },
  isAvailable: { type: Boolean, default: true, index: true },
  imageUrl: { type: String, default: null, trim: true },
  estimatedPrepTime: { type: Number, default: 10 } // Estimated prep time in minutes
}, { timestamps: true });

// compound index for fast lookups by category + availability
MenuItemSchema.index({ category: 1, isAvailable: 1 });

module.exports = mongoose.model('MenuItem', MenuItemSchema);

