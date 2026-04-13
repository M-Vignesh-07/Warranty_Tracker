const Maintenance = require("../models/Maintenance");
const Product = require("../models/Product");

const canAccessProduct = (product, user) => {
  if (!product || !user) return false;
  if (user.role === "admin") return true;
  return product.userId?.toString() === user._id.toString();
};

// ➕ Add maintenance
exports.addMaintenance = async (req, res) => {
  try {
    const { productId, serviceDate, description } = req.body;

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }
    if (!canAccessProduct(product, req.user)) {
      return res.status(403).json({ error: "Access denied" });
    }

    const record = new Maintenance({
      productId,
      serviceDate,
      description
    });

    await record.save();

    res.json({ message: "Maintenance added" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 📄 Get maintenance by product
exports.getMaintenance = async (req, res) => {
  try {
    const { productId } = req.params;

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }
    if (!canAccessProduct(product, req.user)) {
      return res.status(403).json({ error: "Access denied" });
    }

    const records = await Maintenance.find({ productId }).sort({ serviceDate: -1 });

    res.json(records);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✏️ Update maintenance record
exports.updateMaintenance = async (req, res) => {
  try {
    const { id } = req.params;
    const { serviceDate, description } = req.body;

    const record = await Maintenance.findById(id);
    if (!record) {
      return res.status(404).json({ error: "Maintenance record not found" });
    }

    const product = await Product.findById(record.productId);
    if (!canAccessProduct(product, req.user)) {
      return res.status(403).json({ error: "Access denied" });
    }

    if (serviceDate !== undefined) record.serviceDate = serviceDate;
    if (description !== undefined) record.description = description;

    await record.save();

    res.json({ message: "Maintenance record updated", record });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 🗑 Delete maintenance record
exports.deleteMaintenance = async (req, res) => {
  try {
    const { id } = req.params;

    const record = await Maintenance.findById(id);
    if (!record) {
      return res.status(404).json({ error: "Maintenance record not found" });
    }

    const product = await Product.findById(record.productId);
    if (!canAccessProduct(product, req.user)) {
      return res.status(403).json({ error: "Access denied" });
    }

    await record.deleteOne();

    res.json({ message: "Maintenance record deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getUpcomingMaintenance = async (req, res) => {
  try {
    const today = new Date();
    const query = { serviceDate: { $gte: today } };

    if (req.user.role !== "admin") {
      const userProducts = await Product.find({ userId: req.user._id }).select("_id");
      const productIds = userProducts.map((item) => item._id);
      query.productId = { $in: productIds };
    }

    const records = await Maintenance.find(query).sort({ serviceDate: 1 }).limit(20);
    res.json(records);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};