require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./src/config/db');
const User = require('./src/models/User.model');
const Order = require('./src/models/Order.model');
const MenuItem = require('./src/models/MenuItem.model');

(async () => {
  await connectDB();
  try {
    const user = new User({ name: 'Test', rollNo: 'TEST_DIR_' + Date.now(), passwordHash: 'test' });
    await user.save();
    console.log('User created:', user._id);

    const item = await MenuItem.findOne();
    const order = new Order({
      studentId: user._id,
      adminCategory: item.category,
      items: [{
        itemId: item._id,
        name: item.name,
        price: item.price,
        quantity: 1,
        subtotal: item.price,
        prepTime: 10
      }],
      status: 'pending',
      tokenNumber: 999,
      total: item.price
    });
    await order.save();
    console.log('Order created:', order._id);

  } catch (err) {
    console.error('MONGOOSE ERROR MSG:', err.message);
  } finally {
    mongoose.connection.close();
  }
})();
