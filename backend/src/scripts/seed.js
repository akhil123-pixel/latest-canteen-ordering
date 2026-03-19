#!/usr/bin/env node
require('dotenv').config();

const connectDB = require('../config/db');
const User = require('../models/User.model');
const mongoose = require('mongoose');

async function upsertUser({ name, rollNo, password, role, adminCategory }) {
  const existing = await User.findOne({ rollNo });

  if (existing) {
    return { created: false, user: {
      id: existing._id,
      name: existing.name,
      rollNo: existing.rollNo,
      role: existing.role,
      adminCategory: existing.adminCategory,
      isActive: existing.isActive
    } };
  }

  const user = new User({ name, rollNo, role, adminCategory });
  await user.setPassword(password);
  await user.save();

  return { created: true, user: {
    id: user._id,
    name: user.name,
    rollNo: user.rollNo,
    phone: user.phone,
    role: user.role,
    isActive: user.isActive
  } };
}

async function main() {
  try {
    await connectDB();

    const ffAdmin = { name: 'FastFood Admin', rollNo: 'ADMIN_FASTFOOD', password: 'password123', role: 'ADMIN', adminCategory: 'Fastfood' };
    const jsAdmin = { name: 'JuiceShop Admin', rollNo: 'ADMIN_JUICE', password: 'password123', role: 'ADMIN', adminCategory: 'Drinks' };
    const snAdmin = { name: 'Snacks Admin', rollNo: 'ADMIN_SNACKS', password: 'password123', role: 'ADMIN', adminCategory: 'Snacks' };

    const res1 = await upsertUser(ffAdmin);
    console.log(res1.created ? 'Created:' : 'Exists:', res1.user.rollNo);

    const res2 = await upsertUser(jsAdmin);
    console.log(res2.created ? 'Created:' : 'Exists:', res2.user.rollNo);

    const res3 = await upsertUser(snAdmin);
    console.log(res3.created ? 'Created:' : 'Exists:', res3.user.rollNo);

    console.log('\nSeeding finished.');
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

main();
