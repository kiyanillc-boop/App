const express = require("express");
const router = express.Router();
const {
  validateCoupon,
  listCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon,
} = require("../controllers/couponController");
const { requireAuth, requireAdmin } = require("../middleware/auth");

router.post("/validate", validateCoupon);

router.get("/", requireAuth, requireAdmin, listCoupons);
router.post("/", requireAuth, requireAdmin, createCoupon);
router.put("/:id", requireAuth, requireAdmin, updateCoupon);
router.delete("/:id", requireAuth, requireAdmin, deleteCoupon);

module.exports = router;
