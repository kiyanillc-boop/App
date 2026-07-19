const mongoose = require("mongoose");

const ORDER_STATUSES = ["submitted", "pending", "shipped", "delivered", "returned", "cancelled"];
const PAYMENT_METHODS = ["cod", "jazzcash", "easypaisa", "card"];

const OrderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    name: { type: String, required: true }, // snapshot at time of order
    price: { type: Number, required: true }, // snapshot price per unit
    color: { type: String, default: null },
    size: { type: String, default: null },
    qty: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const ShippingDetailsSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true },
    phone: { type: String, required: true },
    line1: { type: String, required: true },
    city: { type: String, required: true },
    province: { type: String, required: true },
    postalCode: { type: String, default: "" },
  },
  { _id: false }
);

const OrderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null }, // null = guest checkout
    items: { type: [OrderItemSchema], required: true, validate: (v) => v.length > 0 },
    shippingDetails: { type: ShippingDetailsSchema, required: true },

    subtotal: { type: Number, required: true },
    shipping: { type: Number, required: true, default: 0 },
    couponCode: { type: String, default: null },
    discount: { type: Number, default: 0 },
    total: { type: Number, required: true },

    paymentMethod: { type: String, enum: PAYMENT_METHODS, required: true },
    paymentStatus: { type: String, enum: ["pending", "paid", "failed", "refunded"], default: "pending" },
    paymentReference: { type: String, default: null }, // transaction ID from gateway

    status: { type: String, enum: ORDER_STATUSES, default: "submitted" },
    statusHistory: [
      {
        status: { type: String, enum: ORDER_STATUSES },
        at: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

OrderSchema.pre("save", function (next) {
  if (this.isNew) {
    this.statusHistory.push({ status: this.status });
  }
  next();
});

module.exports = mongoose.model("Order", OrderSchema);
module.exports.ORDER_STATUSES = ORDER_STATUSES;
module.exports.PAYMENT_METHODS = PAYMENT_METHODS;
