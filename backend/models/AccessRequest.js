const mongoose = require("mongoose");

// ─── Main Schema: AccessRequest ───────────────────────────────
const accessRequestSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: [true, "Patient reference is required"],
    },
    hospitalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Hospital",
      required: [true, "Hospital reference is required"],
    },
    otp: {
      type: String,
      required: [true, "OTP is required"],
      select: false, // never exposed in API responses
    },
    otpMethod: {
      type: String,
      enum: {
        values: ["phone", "email"],
        message: '"{VALUE}" is not a valid OTP method. Use "phone" or "email"',
      },
      required: [true, "OTP delivery method is required"],
    },
    status: {
      type: String,
      enum: {
        values: ["pending", "approved", "rejected", "expired"],
        message: '"{VALUE}" is not a valid status',
      },
      default: "pending",
    },
    expiryTime: {
      type: Date,
      required: [true, "Expiry time is required"],
    },
  },
  {
    timestamps: true,
  }
);

// ─── Instance Method: Check if OTP has expired ────────────────
accessRequestSchema.methods.isExpired = function () {
  return Date.now() > this.expiryTime;
};

// ─── Index: Speed up lookups by patientId + hospitalId ────────
accessRequestSchema.index({ patientId: 1, hospitalId: 1 });

module.exports = mongoose.model("AccessRequest", accessRequestSchema);
