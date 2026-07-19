const mongoose = require("mongoose");

const SettingsSchema = new mongoose.Schema({
  shippingFee: { type: Number, default: 2000 },
  freeShippingThreshold: { type: Number, default: 55000 },
  contactEmail: { type: String, default: "hello@stylebyhumi.com" },
  contactPhone: { type: String, default: "" },
  contactAddress: { type: String, default: "" },
  hoursWeekday: { type: String, default: "" },
  hoursSaturday: { type: String, default: "" },
});

// Ensures there's always exactly one settings document
SettingsSchema.statics.getSingleton = async function () {
  let settings = await this.findOne();
  if (!settings) {
    settings = await this.create({});
  }
  return settings;
};

module.exports = mongoose.model("Settings", SettingsSchema);
