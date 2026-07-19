const mongoose = require("mongoose");
const Order = require("../models/Order");
const Product = require("../models/Product");
const Coupon = require("../models/Coupon");
const Settings = require("../models/Settings");
const { asyncHandler } = require("../middleware/errorHandler");

// Finds the matching variant on a product for a given color/size and returns its stock.
function findVariantStock(product, color, size) {
  if (product.variants && product.variants.length > 0) {
    const variant = product.variants.find(
      (v) => (v.color || null) === (color || null) && (v.size || null) === (size || null)
    );
    return variant ? variant.stock : 0;
  }
  return product.stock || 0;
}

function deductVariantStock(product, color, size, qty) {
  if (product.variants && product.variants.length > 0) {
    const variant = product.variants.find(
      (v) => (v.color || null) === (color || null) && (v.size || null) === (size || null)
    );
    if (variant) variant.stock = Math.max(0, variant.stock - qty);
  } else {
    product.stock = Math.max(0, (product.stock || 0) - qty);
  }
}

// POST /api/orders
// body: { items: [{ productId, color, size, qty }], shippingDetails, couponCode, paymentMethod }
const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingDetails, couponCode, paymentMethod } = req.body;

  if (!items || items.length === 0) return res.status(400).json({ error: "Cart is empty." });
  if (!shippingDetails) return res.status(400).json({ error: "Shipping details are required." });
  if (!paymentMethod) return res.status(400).json({ error: "Payment method is required." });

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const orderItems = [];
    let subtotal = 0;

    for (const line of items) {
      const product = await Product.findById(line.productId).session(session);
      if (!product || !product.active) {
        throw Object.assign(new Error(`Product not found: ${line.productId}`), { statusCode: 400 });
      }

      const available = findVariantStock(product, line.color, line.size);
      if (available < line.qty) {
        throw Object.assign(
          new Error(`"${product.name}" (${line.color || ""} ${line.size || ""}) only has ${available} in stock.`),
          { statusCode: 409 }
        );
      }

      deductVariantStock(product, line.color, line.size, line.qty);
      await product.save({ session });

      orderItems.push({
        product: product._id,
        name: product.name,
        price: product.price,
        color: line.color || null,
        size: line.size || null,
        qty: line.qty,
      });
      subtotal += product.price * line.qty;
    }

    const settings = await Settings.getSingleton();
    let shipping = subtotal >= settings.freeShippingThreshold ? 0 : settings.shippingFee;

    let discount = 0;
    let appliedCouponCode = null;
    if (couponCode) {
      const coupon = await Coupon.findOne({ code: couponCode.toUpperCase(), active: true }).session(session);
      if (coupon && (!coupon.expiresAt || coupon.expiresAt > new Date()) && subtotal >= coupon.minSubtotal) {
        discount = coupon.type === "percent" ? Math.round(subtotal * (coupon.value / 100)) : Math.min(coupon.value, subtotal);
        appliedCouponCode = coupon.code;
      }
    }

    const total = Math.max(0, subtotal + shipping - discount);

    const [order] = await Order.create(
      [
        {
          user: req.user ? req.user._id : null,
          items: orderItems,
          shippingDetails,
          subtotal,
          shipping,
          couponCode: appliedCouponCode,
          discount,
          total,
          paymentMethod,
          paymentStatus: paymentMethod === "cod" ? "pending" : "pending",
          status: "submitted",
        },
      ],
      { session }
    );

    await session.commitTransaction();
    session.endSession();

    res.status(201).json({ order });
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    throw err;
  }
});

// GET /api/orders/my (logged-in customer's own orders)
const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ orders });
});

// GET /api/orders/:id
const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ error: "Order not found." });

  // Customers can only view their own orders; admins can view any.
  if (req.user.role !== "admin" && String(order.user) !== String(req.user._id)) {
    return res.status(403).json({ error: "Not authorized to view this order." });
  }
  res.json({ order });
});

// GET /api/orders (admin only - all orders)
const listAllOrders = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = status ? { status } : {};
  const orders = await Order.find(filter).sort({ createdAt: -1 });
  res.json({ orders, count: orders.length });
});

// PUT /api/orders/:id/status (admin only)
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ error: "Order not found." });

  order.status = status;
  order.statusHistory.push({ status });
  await order.save();

  res.json({ order });
});

module.exports = { createOrder, getMyOrders, getOrder, listAllOrders, updateOrderStatus };
