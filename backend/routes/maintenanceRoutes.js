const express = require("express");
const router = express.Router();

const {
  addMaintenance,
  getMaintenance,
  updateMaintenance,
  deleteMaintenance,
  getUpcomingMaintenance
} = require("../controllers/maintenanceController");
const { verifyToken } = require("../middleware/authMiddleware");

router.use(verifyToken);
router.post("/add", addMaintenance);
router.get("/upcoming", getUpcomingMaintenance);
router.get("/:productId", getMaintenance);
router.put("/:id", updateMaintenance);
router.delete("/:id", deleteMaintenance);

module.exports = router;