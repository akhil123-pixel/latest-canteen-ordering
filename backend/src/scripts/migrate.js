require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');

// Import models
const User = require('../models/User.model');
const MenuItem = require('../models/MenuItem.model');
const Order = require('../models/Order.model');

const mapCat = (c) => {
  if (!c) return c;
  const upper = c.toUpperCase();
  if (upper === 'FASTFOOD') return 'Fastfood';
  if (upper === 'JUICESHOP' || upper === 'DRINKS') return 'Drinks';
  if (upper === 'SNACKS') return 'Snacks';
  return c;
};

async function migrate() {
  await connectDB();
  console.log('Migrating Categories...');

  try {
    const users = await User.find({ adminCategory: { $exists: true, $ne: null } });
    for (let u of users) {
      const updated = mapCat(u.adminCategory);
      if (updated !== u.adminCategory) {
        u.adminCategory = updated;
        await u.save();
      }
    }

    const items = await MenuItem.find();
    for (let i of items) {
      const updated = mapCat(i.category);
      if (updated !== i.category) {
        i.category = updated;
        await i.save();
      }
    }

    const orders = await Order.find();
    for (let o of orders) {
      const updated = mapCat(o.adminCategory);
      if (updated !== o.adminCategory) {
        o.adminCategory = updated;
        await o.save();
      }
    }
    console.log('Migration Complete.');
  } catch (err) {
    console.error(err);
  } finally {
    mongoose.connection.close();
  }
}

migrate();
