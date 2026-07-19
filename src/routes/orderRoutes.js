const express = require("express");
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getOrder,
  listAllOrders,
  updateOrderStatus,
} = require("../controllers/orderController");
const { requireAuth, optionalAuth, requireAdmin } = require("../middleware/auth");

// Guest checkout allowed - optionalAuth attaches user if logged in, otherwise proceeds as guest
router.post("/", optionalAuth, createOrder);

router.get("/my", requireAuth, getMyOrders);
router.get("/:id", requireAuth, getOrder);

// Admin only
router.get("/", requireAuth, requireAdmin, listAllOrders);
router.put("/:id/status", requireAuth, requireAdmin, updateOrderStatus);

module.exports = router;
