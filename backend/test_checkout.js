require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User.model');
const jwt = require('jsonwebtoken');
const { jwtSecret } = require('./src/config/env');
const axios = require('axios');

(async () => {
  await require('./src/config/db')();
  try {
    const user = await User.findOne({ rollNo: '24bd5a0525' });
    if (!user) {
      console.log('User not found in DB!');
      process.exit(1);
    }
    console.log('Found user:', user.name, user.rollNo);
    const token = jwt.sign({ id: user._id, role: user.role }, jwtSecret, { expiresIn: '7d' });
    
    // get a menu item
    const menuRes = await axios.get('http://localhost:5000/api/menu');
    const items = menuRes.data.data.items.filter(i => i.isAvailable);
    if (!items.length) {
       console.log("No available menu items!"); process.exit(1);
    }
    const item = items[0];
    console.log('Attempting to order:', item.name);
    
    // place order
    const orderRes = await axios.post('http://localhost:5000/api/orders', {
      items: [{ menuItemId: item._id, qty: 1 }],
      scheduledAt: null
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('SUCCESS:', orderRes.data);
  } catch (err) {
    if(err.response) {
      console.error('API ERROR RESPONSE:', err.response.data);
    } else {
      console.error('ERROR:', err);
    }
  } finally {
    mongoose.connection.close();
  }
})();
