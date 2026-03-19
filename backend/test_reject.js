require('dotenv').config();
const mongoose = require('mongoose');
const Order = require('./src/models/Order.model');
const User = require('./src/models/User.model');
const jwt = require('jsonwebtoken');
const { jwtSecret } = require('./src/config/env');
const axios = require('axios');

(async () => {
  await require('./src/config/db')();
  try {
    // 1. Get an active pending order
    const order = await Order.findOne({ status: 'pending' });
    if (!order) {
      console.log('No pending order found. Create one first.');
      process.exit(0);
    }
    
    // 2. Get an admin user
    const admin = await User.findOne({ role: 'ADMIN' });
    const token = jwt.sign({ id: admin._id, role: admin.role }, jwtSecret, { expiresIn: '7d' });
    
    // 3. Try to reject
    const response = await axios.patch(`http://localhost:5000/api/orders/${order._id}/status`, {
      status: 'CANCELLED'
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    console.log('SUCCESS:', response.data);
  } catch (err) {
    if (err.response) {
      console.error('API ERROR RESPONSE:', err.response.data);
    } else {
      console.error('ERROR:', err);
    }
  } finally {
    mongoose.connection.close();
  }
})();
