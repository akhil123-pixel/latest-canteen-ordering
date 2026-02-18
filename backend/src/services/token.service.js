const Counter = require('../models/Counter.model');

// Return local today's date as YYYY-MM-DD
function _todayKey() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * Atomically increments and returns the next token for today.
 * Safe under concurrent requests because it uses MongoDB $inc with upsert.
 * @returns {{ tokenNumber: Number, dayKey: String }}
 */
async function getNextToken() {
  const dayKey = _todayKey();

  const doc = await Counter.findOneAndUpdate(
    { dayKey },
    { $inc: { seq: 1 } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  ).exec();

  if (!doc) throw new Error('Failed to get next token');

  return { tokenNumber: doc.seq, dayKey };
}

module.exports = { getNextToken };

