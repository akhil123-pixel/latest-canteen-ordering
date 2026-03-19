require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User.model');
const MenuItem = require('./src/models/MenuItem.model');
const Order = require('./src/models/Order.model');
const connectDB = require('./src/config/db');

async function testOrder() {
  await connectDB();
  
  // 1. Create a student
  let student = await User.findOne({ role: 'STUDENT' });
  if (!student) {
    student = new User({ name: 'Test Student', rollNo: 'STU001', phone: '+10000000003', role: 'STUDENT' });
    await student.setPassword('Pass123!');
    await student.save();
  }

  // 2. See if there is a menu item
  const item = await MenuItem.findOne({ isAvailable: true });
  if (!item) {
    console.log("No available menu items found.");
    process.exit(1);
  }

  // 3. Create an order via controller logic or direct DB insertion to test what is rendered
  const order = new Order({
    studentId: student._id,
    items: [{
      itemId: item._id,
      name: item.name,
      price: item.price,
      quantity: 1,
      subtotal: item.price,
      prepTime: 10
    }],
    status: 'pending',
    tokenNumber: Math.floor(Math.random() * 1000),
    total: item.price
  });
  await order.save();
  
  console.log(`Order created with ID: ${order._id}`);
  process.exit(0);
}

testOrder().catch(console.error);
