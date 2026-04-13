const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const User = require("./models/User");
const Product = require("./models/Product");

mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/warrantyDB")
.then(() => console.log("MongoDB Connected"))
.catch((err) => console.log(err));

const seed = async () => {
  try {
    console.log("Clearing existing data...");
    await User.deleteMany({});
    await Product.deleteMany({});

    console.log("Creating Admin User (admin123)...");
    const adminPassword = await bcrypt.hash("admin123", 10);
    const admin = await User.create({
      name: "admin123",
      email: "admin123@admin.com",
      password: adminPassword,
      role: "admin",
      phone: "+1 800-ADMIN"
    });

    console.log("Creating Standard User (fsd123)...");
    const userPassword = await bcrypt.hash("123456", 10);
    const fsdUser = await User.create({
      name: "fsd123",
      email: "fsd123@user.com",
      password: userPassword,
      role: "user",
      phone: "+1 555-0192",
      address: "123 Main St, New York, NY"
    });

    console.log("Seeding Products for fsd123...");
    const today = new Date();
    
    // Add 2 Active
    const active1Date = new Date(today); active1Date.setDate(today.getDate() + 60);
    const active2Date = new Date(today); active2Date.setDate(today.getDate() + 120);
    
    // Add 4 Near Expiry (< 7 days)
    const near1Date = new Date(today); near1Date.setDate(today.getDate() + 2);
    const near2Date = new Date(today); near2Date.setDate(today.getDate() + 3);
    const near3Date = new Date(today); near3Date.setDate(today.getDate() + 5);
    const near4Date = new Date(today); near4Date.setDate(today.getDate() + 6);
    
    // Add 1 Expired
    const expired1Date = new Date(today); expired1Date.setDate(today.getDate() - 10);

    const fsdId = fsdUser._id;

    await Product.create([
      { productName: "MacBook Pro M3", purchaseDate: new Date(today).setDate(today.getDate() - 300), expiryDate: active1Date, warrantyPeriod: 12, status: "Active", userId: fsdId },
      { productName: "Samsung 4K Smart TV", purchaseDate: new Date(today).setDate(today.getDate() - 200), expiryDate: active2Date, warrantyPeriod: 12, status: "Active", userId: fsdId },
      { productName: "Dell UltraSharp Monitor", purchaseDate: new Date(today).setDate(today.getDate() - 363), expiryDate: near1Date, warrantyPeriod: 12, status: "Near Expiry", userId: fsdId },
      { productName: "Logitech MX Master 3", purchaseDate: new Date(today).setDate(today.getDate() - 362), expiryDate: near2Date, warrantyPeriod: 12, status: "Near Expiry", userId: fsdId },
      { productName: "Sony WH-1000XM5 Headphones", purchaseDate: new Date(today).setDate(today.getDate() - 360), expiryDate: near3Date, warrantyPeriod: 12, status: "Near Expiry", userId: fsdId },
      { productName: "Dyson V15 Vacuum", purchaseDate: new Date(today).setDate(today.getDate() - 359), expiryDate: near4Date, warrantyPeriod: 12, status: "Near Expiry", userId: fsdId },
      { productName: "Apple iPhone 13 Pro", purchaseDate: new Date(today).setDate(today.getDate() - 400), expiryDate: expired1Date, warrantyPeriod: 12, status: "Expired", userId: fsdId }
    ]);

    console.log("Database Seeded Successfully!");
    process.exit();
  } catch (error) {
    console.error("Seeding Error:", error);
    process.exit(1);
  }
};

seed();
