const Product = require("../models/Product");
const User = require("../models/User");
const Maintenance = require("../models/Maintenance");

exports.getAllAdminProducts = async (req, res) => {
  try {
    const products = await Product.find().populate("userId", "name email role");
    const users = await User.find().select("-password");

    const stats = {
      totalUsers: users.length,
      totalProducts: products.length,
      active: products.filter((item) => item.status === "Active").length,
      expired: products.filter((item) => item.status === "Expired").length,
      nearExpiry: products.filter((item) => item.status === "Near Expiry").length,
    };

    const recentActivity = products
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5)
      .map((product) => ({
        id: product._id,
        productName: product.productName,
        user: product.userId ? product.userId.name : "Unknown",
        createdAt: product.createdAt,
      }));

    res.json({ products, users, stats, recentActivity });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.json({ users });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const products = await Product.find({ userId: id });
    const productIds = products.map((product) => product._id);

    await Maintenance.deleteMany({ productId: { $in: productIds } });
    await Product.deleteMany({ userId: id });
    await user.deleteOne();

    res.json({ message: "User and related products deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getAdminDashboard = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    const products = await Product.find();
    const maintenance = await Maintenance.find().sort({ serviceDate: 1 }).limit(10);

    const stats = {
      totalUsers: users.length,
      totalProducts: products.length,
      active: products.filter((item) => item.status === "Active").length,
      expired: products.filter((item) => item.status === "Expired").length,
      nearExpiry: products.filter((item) => item.status === "Near Expiry").length,
      upcomingMaintenance: maintenance.filter((item) => new Date(item.serviceDate) >= new Date()).length,
    };

    res.json({ users, products, maintenance, stats });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
