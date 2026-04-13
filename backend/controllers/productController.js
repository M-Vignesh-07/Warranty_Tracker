const Product = require("../models/Product");
const Maintenance = require("../models/Maintenance");
const fs = require("fs");
const path = require("path");

const MS_PER_DAY = 1000 * 60 * 60 * 24;
const NEAR_EXPIRY_DAYS = 7;

const calculateStatus = (expiryDate) => {
  if (!expiryDate) return "Active";

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const expiry = new Date(expiryDate);
  const expiryDateOnly = new Date(expiry.getFullYear(), expiry.getMonth(), expiry.getDate());
  const diffTime = expiryDateOnly - today;
  const diffDays = Math.ceil(diffTime / MS_PER_DAY);

  if (diffDays < 0) {
    return "Expired";
  }
  if (diffDays <= NEAR_EXPIRY_DAYS) {
    return "Near Expiry";
  }

  return "Active";
};

const normalizeWarrantyMonths = (period, unit = "months") => {
  const numericValue = Number(period);
  if (Number.isNaN(numericValue) || numericValue < 0) {
    return 0;
  }
  return unit === "years" ? numericValue * 12 : numericValue;
};

const ensureStatus = async (product) => {
  if (!product) return product;

  const status = calculateStatus(product.expiryDate);
  if (product.status !== status) {
    product.status = status;
    await product.save();
  }

  return product;
};

const canAccessProduct = (product, user) => {
  if (!product || !user) return false;
  if (user.role === "admin") return true;
  return product.userId?.toString() === user._id.toString();
};

const buildProductQuery = (req) => {
  const { search, status, filter, userId } = req.query;
  const query = {};

  if (search) {
    query.productName = { $regex: search, $options: "i" };
  }

  const effectiveStatus = status || (filter && filter !== "All" ? filter : undefined);
  if (effectiveStatus) {
    query.status = effectiveStatus;
  }

  if (req.user.role !== "admin") {
    query.userId = req.user._id;
  } else if (userId) {
    query.userId = userId;
  }

  return query;
};

// Add Product
exports.addProduct = async (req, res) => {
  try {
    const { productName, purchaseDate, warrantyPeriod, warrantyUnit = "months", invoiceFile } = req.body;

    const warrantyMonths = normalizeWarrantyMonths(warrantyPeriod, warrantyUnit);
    if (!productName || !purchaseDate || warrantyMonths <= 0) {
      return res.status(400).json({ message: "Invalid product data" });
    }

    const purchase = new Date(purchaseDate);
    const expiryDate = new Date(purchase);
    expiryDate.setMonth(expiryDate.getMonth() + warrantyMonths);

    const status = calculateStatus(expiryDate);

    const product = new Product({
      userId: req.user._id,
      productName,
      purchaseDate,
      warrantyPeriod: warrantyMonths,
      expiryDate,
      status,
      invoiceFile
    });

    await product.save();

    res.status(201).json({
      message: "Product added successfully",
      expiryDate,
      status,
      product
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Upload invoice file for product
exports.uploadInvoice = async (req, res) => {
  try {
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({ message: "Product ID is required" });
    }
    if (!req.file) {
      return res.status(400).json({ message: "Invoice file is required" });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    if (!canAccessProduct(product, req.user)) {
      return res.status(403).json({ message: "Access denied" });
    }

    product.invoiceFile = `/uploads/${req.file.filename}`;
    await product.save();

    res.json({ message: "Invoice uploaded successfully", invoiceFile: product.invoiceFile });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get Products with Search & Filter
exports.getProducts = async (req, res) => {
  try {
    const query = buildProductQuery(req);
    const products = await Product.find(query).populate("userId", "name email role");
    const updatedProducts = await Promise.all(products.map((product) => ensureStatus(product)));

    res.json(updatedProducts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id).populate("userId", "name email role");
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    if (!canAccessProduct(product, req.user)) {
      return res.status(403).json({ message: "Access denied" });
    }

    await ensureStatus(product);
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update product details
exports.updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { productName, purchaseDate, warrantyPeriod, warrantyUnit = "months", invoiceFile } = req.body;

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    if (!canAccessProduct(product, req.user)) {
      return res.status(403).json({ message: "Access denied" });
    }

    if (productName !== undefined) product.productName = productName;
    if (purchaseDate !== undefined) product.purchaseDate = purchaseDate;
    if (warrantyPeriod !== undefined) {
      product.warrantyPeriod = normalizeWarrantyMonths(warrantyPeriod, warrantyUnit);
    }
    if (invoiceFile !== undefined) product.invoiceFile = invoiceFile;

    if (product.purchaseDate && product.warrantyPeriod !== undefined) {
      const expiryDate = new Date(product.purchaseDate);
      expiryDate.setMonth(expiryDate.getMonth() + product.warrantyPeriod);
      product.expiryDate = expiryDate;
      product.status = calculateStatus(expiryDate);
    }

    await product.save();

    res.json({ message: "Product updated successfully", product });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete product safely
exports.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    if (!canAccessProduct(product, req.user)) {
      return res.status(403).json({ message: "Access denied" });
    }

    if (product.invoiceFile) {
      const filePath = path.join(__dirname, "..", product.invoiceFile.replace(/^\//, ""));
      fs.unlink(filePath, () => {});
    }

    await Maintenance.deleteMany({ productId: product._id });
    await product.deleteOne();

    res.json({ message: "Product deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get product notifications
exports.getNotifications = async (req, res) => {
  try {
    const query = req.user.role === "admin" ? {} : { userId: req.user._id };
    const products = await Product.find(query);
    const updatedProducts = await Promise.all(products.map((product) => ensureStatus(product)));

    const nearExpiry = updatedProducts.filter((product) => product.status === "Near Expiry");
    const expired = updatedProducts.filter((product) => product.status === "Expired");

    res.json({ nearExpiry, expired });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get Dashboard Stats
exports.getStats = async (req, res) => {
  try {
    const query = req.user.role === "admin" ? {} : { userId: req.user._id };
    const products = await Product.find(query);
    const updatedProducts = await Promise.all(products.map((product) => ensureStatus(product)));

    const total = updatedProducts.length;
    const active = updatedProducts.filter((product) => product.status === "Active").length;
    const expired = updatedProducts.filter((product) => product.status === "Expired").length;
    const nearExpiry = updatedProducts.filter((product) => product.status === "Near Expiry").length;

    res.json({
      total,
      active,
      expired,
      nearExpiry,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};