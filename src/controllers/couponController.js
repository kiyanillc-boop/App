const Coupon = require("../models/Coupon");
const { asyncHandler } = require("../middleware/errorHandler");

// POST /api/coupons/validate  body: { code, subtotal }
const validateCoupon = asyncHandler(async (req, res) => {
  const { code, subtotal = 0 } = req.body;
  const coupon = await Coupon.findOne({ code: (code || "").toUpperCase(), active: true });

  if (!coupon) return res.status(404).json({ valid: false, error: "That code isn't valid or has expired." });
  if (coupon.expiresAt && coupon.expiresAt < new Date()) {
    return res.status(400).json({ valid: false, error: "That code has expired." });
  }
  if (subtotal < coupon.minSubtotal) {
    return res.status(400).json({ valid: false, error: `This code requires a minimum order of Rs ${coupon.minSubtotal}.` });
  }

  const discount = coupon.type === "percent" ? Math.round(subtotal * (coupon.value / 100)) : Math.min(coupon.value, subtotal);
  res.json({ valid: true, coupon, discount });
});

// Admin CRUD
const listCoupons = asyncHandler(async (req, res) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 });
  res.json({ coupons });
});

const createCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.create(req.body);
  res.status(201).json({ coupon });
});

const updateCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!coupon) return res.status(404).json({ error: "Coupon not found." });
  res.json({ coupon });
});

const deleteCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findByIdAndDelete(req.params.id);
  if (!coupon) return res.status(404).json({ error: "Coupon not found." });
  res.json({ message: "Coupon deleted." });
});

module.exports = { validateCoupon, listCoupons, createCoupon, updateCoupon, deleteCoupon };
