// Catches any error passed via next(err) or thrown in an async route wrapped with asyncHandler.
function errorHandler(err, req, res, next) {
  console.error(err);

  if (err.name === "ValidationError") {
    return res.status(400).json({ error: Object.values(err.errors).map((e) => e.message).join(", ") });
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || "field";
    return res.status(409).json({ error: `That ${field} is already in use.` });
  }
  if (err.name === "CastError") {
    return res.status(400).json({ error: `Invalid ID: ${err.value}` });
  }

  res.status(err.statusCode || 500).json({ error: err.message || "Something went wrong on the server." });
}

// Wraps an async route handler so thrown errors are passed to errorHandler automatically.
function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

module.exports = { errorHandler, asyncHandler };
