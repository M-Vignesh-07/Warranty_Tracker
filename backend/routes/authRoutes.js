const express = require("express");
const router = express.Router();

const { signup, login, getProfile, updateProfile } = require("../controllers/authController");
const { verifyToken } = require("../middleware/authMiddleware");

// routes
router.post("/signup", signup);
router.post("/login", login);
router.get("/me", verifyToken, getProfile);
router.put("/profile", verifyToken, updateProfile);

module.exports = router;