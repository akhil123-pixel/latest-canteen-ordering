require('dotenv').config();
const mongoose = require('mongoose');
const Order = require('./src/models/Order.model');
const MenuItem = require('./src/models/MenuItem.model');
const User = require('./src/models/User.model');

(async () => {
  await require('./src/config/db')();
  try {
    const student = await User.findOne({ role: 'STUDENT' });
    if (!student) { console.log('No student found'); process.exit(1); }

    const fastfoodItems = await MenuItem.find({ category: 'Fastfood' });
    const snacksItems = await MenuItem.find({ category: 'Snacks' });

    if (fastfoodItems.length > 0) {
      const order1 = new Order({
        studentId: student._id,
        adminCategory: 'Fastfood',
        items: [{
          itemId: fastfoodItems[0]._id,
          name: fastfoodItems[0].name,
          price: fastfoodItems[0].price,
          quantity: 2,
          subtotal: fastfoodItems[0].price * 2,
          prepTime: 10
        }],
        status: 'pending',
        tokenNumber: 1001,
        total: fastfoodItems[0].price * 2
      });
      await order1.save();
    }

    if (snacksItems.length > 0) {
      const order2 = new Order({
        studentId: student._id,
        adminCategory: 'Snacks',
        items: [{
          itemId: snacksItems[0]._id,
          name: snacksItems[0].name,
          price: snacksItems[0].price,
          quantity: 1,
          subtotal: snacksItems[0].price,
          prepTime: 10
        }],
        status: 'preparing',
        tokenNumber: 2002,
        total: snacksItems[0].price
      });
      await order2.save();
      
      const order3 = new Order({
        studentId: student._id,
        adminCategory: 'Snacks',
        items: [{
          itemId: snacksItems[0]._id,
          name: snacksItems[0].name,
          price: snacksItems[0].price,
          quantity: 3,
          subtotal: snacksItems[0].price * 3,
          prepTime: 10
        }],
        status: 'pending',
        tokenNumber: 2003,
        total: snacksItems[0].price * 3
      });
      await order3.save();
    }
    console.log('Dummy orders seeded for Fastfood and Snacks!');
  } catch (err) {
    console.error(err);
  } finally {
    mongoose.connection.close();
  }
})();
