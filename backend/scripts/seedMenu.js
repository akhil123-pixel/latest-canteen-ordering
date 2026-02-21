const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const MenuItem = require('../src/models/MenuItem.model');

const menuItems = [
    // Drinks
    {
        name: "Pure Mango Nectar",
        description: "Freshly squeezed Alphonso mangoes, served chilled for a sweet and refreshing tropical experience.",
        price: 5.00,
        category: "Drinks",
        imageUrl: "https://images.unsplash.com/photo-1546173159-315724a31696?q=80&w=800",
        isAvailable: true
    },
    {
        name: "Tropical Pineapple Juice",
        description: "Zesty and sweet pineapple juice made from sun-ripened fruit.",
        price: 4.50,
        category: "Drinks",
        imageUrl: "https://images.unsplash.com/photo-1550507992-eb63ffee0847?q=80&w=800",
        isAvailable: true
    },
    {
        name: "Pink Guava Splash",
        description: "Exotic pink guava juice with a hint of black salt for a refreshing twist.",
        price: 5.50,
        category: "Drinks",
        imageUrl: "https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?q=80&w=800",
        isAvailable: true
    },
    {
        name: "Fresh Apple Crisp",
        description: "Cool and crisp apple juice pressed from the finest harvest.",
        price: 4.50,
        category: "Drinks",
        imageUrl: "https://images.unsplash.com/photo-1611710222041-bc74558e0a81?q=80&w=800",
        isAvailable: true
    },
    {
        name: "Premium Oreo Shake",
        description: "A thick and creamy blend of vanilla ice cream and crushed Oreo cookies, topped with whipped cream.",
        price: 7.50,
        category: "Drinks",
        imageUrl: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?q=80&w=800",
        isAvailable: true
    },
    // Fast Food
    {
        name: "Classic Egg Stir-Fry",
        description: "Wok-tossed farm-fresh eggs with spring onions and a touch of soy sauce.",
        price: 8.00,
        category: "Fast Food",
        imageUrl: "https://images.unsplash.com/photo-1525351484163-7529414344d8?q=80&w=800",
        isAvailable: true
    },
    {
        name: "Golden Fried Chicken",
        description: "Crispy, tender chicken pieces seasoned with a secret blend of herbs and spices.",
        price: 12.00,
        category: "Fast Food",
        imageUrl: "https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?q=80&w=800",
        isAvailable: true
    },
    {
        name: "Signature Egg & Chicken Noodles",
        description: "A perfect blend of stir-fry noodles with egg ribbons and tender chicken strips.",
        price: 14.50,
        category: "Fast Food",
        imageUrl: "https://images.unsplash.com/photo-1585032226651-759b368d7246?q=80&w=800",
        isAvailable: true
    },
    {
        name: "Veg Manchurian Dry",
        description: "Vegetable dumplings tossed in a zesty manchurian sauce with bell peppers and onions.",
        price: 10.00,
        category: "Fast Food",
        imageUrl: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?q=80&w=800",
        isAvailable: true
    }
];

async function seedDB() {
    try {
        const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/canteen-ordering';
        await mongoose.connect(mongoUri);
        console.log('Connected to MongoDB for seeding...');

        await MenuItem.deleteMany({});
        console.log('Cleared existing menu items.');

        await MenuItem.insertMany(menuItems);
        console.log(`Successfully seeded ${menuItems.length} items across Drinks and Fast Food categories!`);

        process.exit(0);
    } catch (err) {
        console.error('Seeding error:', err);
        process.exit(1);
    }
}

seedDB();
