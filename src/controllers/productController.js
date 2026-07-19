const Product = require("../models/Product");
const { asyncHandler } = require("../middleware/errorHandler");

// GET /api/products?cat=dresses&type=dress&search=velvet&isNew=true
const listProducts = asyncHandler(async (req, res) => {
  const { cat, type, search, isNew } = req.query;
  const filter = { active: true };

  if (cat) filter.cat = cat;
  if (type) filter.type = type;
  if (isNew === "true") filter.isNew = true;
  if (search) filter.$text = { $search: search };

  const products = await Product.find(filter).sort({ createdAt: -1 });
  res.json({ products, count: products.length });
});

// GET /api/products/:id
const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product || !product.active) return res.status(404).json({ error: "Product not found." });
  res.json({ product });
});

// POST /api/products (admin only)
const createProduct = asyncHandler(async (req, res) => {
  const product = await Product.create(req.body);
  res.status(201).json({ product });
});

// PUT /api/products/:id (admin only)
const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!product) return res.status(404).json({ error: "Product not found." });
  res.json({ product });
});

// DELETE /api/products/:id (admin only) - soft delete
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, { active: false }, { new: true });
  if (!product) return res.status(404).json({ error: "Product not found." });
  res.json({ message: "Product removed from storefront.", product });
});

module.exports = { listProducts, getProduct, createProduct, updateProduct, deleteProduct };
