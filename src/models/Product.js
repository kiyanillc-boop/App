const mongoose = require("mongoose");

// A single stock line: e.g. { color: "Rust", size: "M", stock: 3 }
// For products without colors (e.g. some accessories), color can be null.
// For products without sizes (e.g. lipstick, perfume), size can be null.
const VariantSchema = new mongoose.Schema(
  {
    color: { type: String, default: null },
    size: { type: String, default: null },
    stock: { type: Number, required: true, min: 0, default: 0 },
  },
  { _id: false }
);

const ColorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    hex: { type: String, required: true },
  },
  { _id: false }
);

const ProductSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    // free-text sub-type, e.g. "dress", "top", "lipstick" - used for filtering/search
    type: { type: String, required: true },
    // top-level category shown in nav, e.g. "dresses", "tops", "beauty"
    cat: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    // original price before discount, if on sale
    wasPrice: { type: Number, default: null },
    isNew: { type: Boolean, default: false },
    description: { type: String, default: "" },
    images: [{ type: String }],
    colors: [ColorSchema],
    variants: [VariantSchema],
    // simple flat stock count, used only for products with no variants at all
    stock: { type: Number, default: null },
    active: { type: Boolean, default: true }, // soft-delete / hide from storefront
  },
  { timestamps: true, suppressReservedKeysWarning: true }
);

// Total stock across all variants (or flat stock if no variants)
ProductSchema.methods.totalStock = function () {
  if (this.variants && this.variants.length > 0) {
    return this.variants.reduce((sum, v) => sum + v.stock, 0);
  }
  return this.stock || 0;
};

ProductSchema.index({ name: "text", description: "text" });

module.exports = mongoose.model("Product", ProductSchema);
