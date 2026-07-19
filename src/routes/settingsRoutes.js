const express = require("express");
const router = express.Router();
const { getSettings, updateSettings } = require("../controllers/settingsController");
const { requireAuth, requireAdmin } = require("../middleware/auth");

router.get("/", getSettings);
router.put("/", requireAuth, requireAdmin, updateSettings);

module.exports = router;
