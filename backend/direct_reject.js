require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./src/config/db');
const Order = require('./src/models/Order.model');

(async () => {
  await connectDB();
  try {
    const order = await Order.findOne({ status: 'pending' });
    if (!order) {
      console.log('No pending order found.');
      process.exit(1);
    }
    console.log('Found order:', order._id, 'Status:', order.status);
    
    // Simulate updating
    order.status = 'cancelled';
    await order.save();
    console.log('Successfully cancelled order!');

  } catch (err) {
    if (err.name === 'ValidationError') {
       console.error('MONGOOSE VALIDATION ERROR:', JSON.stringify(err.errors, null, 2));
    } else {
       console.error('ERROR:', err);
    }
  } finally {
    mongoose.connection.close();
  }
})();
