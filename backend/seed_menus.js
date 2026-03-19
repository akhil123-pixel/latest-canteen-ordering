require('dotenv').config();
const mongoose = require('mongoose');
const MenuItem = require('./src/models/MenuItem.model');

(async () => {
  await require('./src/config/db')();
  try {
    const itemsToSeed = [
      { name: 'Classic Burger', price: 150, category: 'Fastfood', description: 'Double patty classic burger', isAvailable: true },
      { name: 'Cheese Pizza', price: 299, category: 'Fastfood', description: 'Medium cheese burst pizza', isAvailable: true },
      { name: 'French Fries', price: 90, category: 'Fastfood', description: 'Crispy salted fries', isAvailable: true },
      
      { name: 'Samosa', price: 20, category: 'Snacks', description: 'Hot potato samosa', isAvailable: true },
      { name: 'Veg Puff', price: 35, category: 'Snacks', description: 'Flaky vegetable puff', isAvailable: true },
      { name: 'Chocolate Muffin', price: 60, category: 'Snacks', description: 'Dark chocolate chip muffin', isAvailable: true }
    ];

    for (const item of itemsToSeed) {
      await MenuItem.updateOne({ name: item.name }, { $set: item }, { upsert: true });
    }
    
    console.log('Seeded menu items successfully!');
  } catch (err) {
    console.error(err);
  } finally {
    mongoose.connection.close();
  }
})();
