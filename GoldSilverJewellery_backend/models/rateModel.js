import mongoose from "mongoose";

const rateSchema = new mongoose.Schema({
  gold24k: { type: Number, required: true, default: 10640 }, // rate per gram in INR
  gold22k: { type: Number, required: true, default: 9750 },
  gold20k: { type: Number, required: true, default: 8860 }, // 20 Karat (83.33% purity)
  gold18k: { type: Number, required: true, default: 7980 },
  gold14k: { type: Number, required: true, default: 6200 },
  silver999: { type: Number, required: true, default: 125 }, // rate per gram in INR
  silver925: { type: Number, required: true, default: 116 },
  gold24kChange: { type: Number, default: 0.45 }, // percentage change
  silver999Change: { type: Number, default: -0.12 },
  currency: { type: String, default: "INR" },
  source: { type: String, default: "System / Admin" },
  updatedAt: { type: Date, default: Date.now, index: true },
  updatedBy: { type: String, default: "System / Admin" }
});

rateSchema.index({ updatedAt: -1 });

const Rate = mongoose.models.Rate || mongoose.model("Rate", rateSchema);

export default Rate;
