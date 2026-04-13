const express = require("express");
const router = express.Router();

const { verifyToken, checkRole } = require("../middleware/authMiddleware");
const {
  getAllAdminProducts,
  getAllUsers,
  deleteUser,
  getAdminDashboard
} = require("../controllers/adminController");

const adminOnly = [verifyToken, checkRole("admin")];

router.get("/all-products", ...adminOnly, getAllAdminProducts);
router.get("/users", ...adminOnly, getAllUsers);
router.delete("/users/:id", ...adminOnly, deleteUser);
router.get("/dashboard", ...adminOnly, getAdminDashboard);

module.exports = router;
