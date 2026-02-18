#!/usr/bin/env node
require('dotenv').config();

const connectDB = require('../config/db');
const User = require('../models/User.model');
const mongoose = require('mongoose');

async function upsertUser({ name, rollNo, phone, password, role }) {
  const existing = await User.findOne({ $or: [{ rollNo }, { phone }] });

  if (existing) {
    return { created: false, user: {
      id: existing._id,
      name: existing.name,
      rollNo: existing.rollNo,
      phone: existing.phone,
      role: existing.role,
      isActive: existing.isActive
    } };
  }

  const user = new User({ name, rollNo, phone, role });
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

    const adminCreds = { name: 'Admin User', rollNo: 'ADMIN001', phone: '+10000000001', password: 'AdminPass123!', role: 'ADMIN' };
    const chefCreds = { name: 'Chef User', rollNo: 'CHEF001', phone: '+10000000002', password: 'ChefPass123!', role: 'CHEF' };

    const adminRes = await upsertUser(adminCreds);
    console.log(adminRes.created ? 'Created ADMIN:' : 'ADMIN exists:', adminRes.user);

    const chefRes = await upsertUser(chefCreds);
    console.log(chefRes.created ? 'Created CHEF:' : 'CHEF exists:', chefRes.user);

    console.log('\nSeeding finished.');
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

main();
