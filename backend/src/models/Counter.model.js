const mongoose = require('mongoose');

/**
 * Counter model for daily token sequences.
 * - dayKey: unique key for the day (e.g. '2026-02-14')
 * - seq: numeric sequence for that day
 * - timestamps: createdAt / updatedAt
 */
const CounterSchema = new mongoose.Schema({
  dayKey: { type: String, required: true, unique: true },
  seq: { type: Number, required: true, default: 0 }
}, { timestamps: true });

/**
 * Atomically increments and returns the next sequence for the provided dayKey.
 * Creates the document if it doesn't exist.
 * @param {String} dayKey
 * @returns {Number} next sequence value
 */
CounterSchema.statics.getNextToken = async function(dayKey) {
  const doc = await this.findOneAndUpdate(
    { dayKey },
    { $inc: { seq: 1 } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  ).exec();
  return doc.seq;
};

module.exports = mongoose.model('Counter', CounterSchema);

