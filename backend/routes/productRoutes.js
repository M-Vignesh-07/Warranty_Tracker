const express = require("express");
const router = express.Router();

const {
  addProduct,
  getProducts,
  getStats,
  uploadInvoice,
  updateProduct,
  deleteProduct,
  getNotifications,
  getProductById
} = require("../controllers/productController");
const upload = require("../middleware/uploadMiddleware");
const { verifyToken } = require("../middleware/authMiddleware");

// routes
router.post("/add", verifyToken, addProduct);
router.post("/upload-invoice", verifyToken, upload.single("invoice"), uploadInvoice);
router.get("/all", verifyToken, getProducts);
router.get("/stats", verifyToken, getStats);
router.get("/notifications", verifyToken, getNotifications);
router.get("/:id", verifyToken, getProductById);
router.put("/:id", verifyToken, updateProduct);
router.delete("/:id", verifyToken, deleteProduct);

module.exports = router;