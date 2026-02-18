const mongoose = require('mongoose');
const { mongoURI } = require('./env');

/**
 * Connect to MongoDB using the configured MONGO_URI.
 * Exposes connection event logging and throws on initial connection failure.
 */
async function connectDB(uri = mongoURI) {
  if (!uri) throw new Error('MONGO_URI is not configured');

  mongoose.connection.on('connected', () => console.log('MongoDB connected'));
  mongoose.connection.on('reconnected', () => console.log('MongoDB reconnected'));
  mongoose.connection.on('disconnected', () => console.warn('MongoDB disconnected'));
  mongoose.connection.on('error', (err) => console.error('MongoDB error', err));

  try {
    // use the modern unified topology defaults
    await mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true });
    return mongoose.connection;
  } catch (err) {
    console.error('Initial MongoDB connection error:', err);
    throw err;
  }
}

module.exports = connectDB;
