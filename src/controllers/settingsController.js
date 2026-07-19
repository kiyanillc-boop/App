const Settings = require("../models/Settings");
const { asyncHandler } = require("../middleware/errorHandler");

// GET /api/settings (public - app needs this for shipping thresholds, contact info)
const getSettings = asyncHandler(async (req, res) => {
  const settings = await Settings.getSingleton();
  res.json({ settings });
});

// PUT /api/settings (admin only)
const updateSettings = asyncHandler(async (req, res) => {
  const settings = await Settings.getSingleton();
  Object.assign(settings, req.body);
  await settings.save();
  res.json({ settings });
});

module.exports = { getSettings, updateSettings };
