const Review = require("../models/Review");
const { asyncHandler } = require("../middleware/errorHandler");

// GET /api/reviews/product/:productId
const getProductReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ product: req.params.productId, approved: true }).sort({ createdAt: -1 });
  const avgRating = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
  res.json({ reviews, count: reviews.length, avgRating: Math.round(avgRating * 10) / 10 });
});

// POST /api/reviews  body: { productId, rating, comment, name }
const createReview = asyncHandler(async (req, res) => {
  const { productId, rating, comment } = req.body;
  if (!rating || rating < 1 || rating > 5) return res.status(400).json({ error: "Rating must be between 1 and 5." });

  const review = await Review.create({
    product: productId,
    user: req.user ? req.user._id : null,
    name: req.user ? req.user.name : req.body.name || "Anonymous",
    rating,
    comment: comment || "",
  });
  res.status(201).json({ review });
});

module.exports = { getProductReviews, createReview };
