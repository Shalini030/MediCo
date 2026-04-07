const AccessRequest = require("../models/AccessRequest");
const Patient = require("../models/Patient");
const { generateOtp, getExpiryTime, dispatchOtp } = require("../utils/otpUtils");

// ─────────────────────────────────────────────────────────────
// @desc    Hospital requests access to a patient's records
// @route   POST /api/access/request
// @access  Private (Hospital JWT required)
// ─────────────────────────────────────────────────────────────
const requestAccess = async (req, res) => {
  try {
    const { patientId, otpMethod } = req.body;
    const hospitalId = req.hospital.id; // injected by protect middleware

    // 1. Validate inputs
    if (!patientId || !otpMethod) {
      return res.status(400).json({
        success: false,
        message: "patientId and otpMethod ('phone' or 'email') are required",
      });
    }

    if (!["phone", "email"].includes(otpMethod)) {
      return res.status(400).json({
        success: false,
        message: "otpMethod must be either 'phone' or 'email'",
      });
    }

    // 2. Verify patient exists
    const patient = await Patient.findById(patientId);
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    // 3. Check for an existing pending (non-expired) request
    //    to prevent OTP spam for the same hospital+patient pair
    const existing = await AccessRequest.findOne({
      patientId,
      hospitalId,
      status: "pending",
      expiryTime: { $gt: new Date() }, // not yet expired
    });

    if (existing) {
      return res.status(429).json({
        success: false,
        message: "An active OTP request already exists. Please wait for it to expire before requesting again.",
      });
    }

    // 4. Generate OTP and expiry
    const otp = generateOtp();
    const expiryTime = getExpiryTime();

    // 5. Save access request to DB
    await AccessRequest.create({
      patientId,
      hospitalId,
      otp,
      otpMethod,
      status: "pending",
      expiryTime,
    });

    // 6. Dispatch OTP to patient via chosen method (mock)
    dispatchOtp({
      method: otpMethod,
      phone: patient.phone,
      email: patient.email || null,
      otp,
    });

    res.status(201).json({
      success: true,
      message: `OTP sent to patient's ${otpMethod}. It expires in 5 minutes.`,
      data: {
        patientId,
        hospitalId,
        otpMethod,
        expiryTime,
      },
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ success: false, message: "Invalid patientId format" });
    }
    console.error("requestAccess error:", error);
    res.status(500).json({ success: false, message: "Server error during access request" });
  }
};

// ─────────────────────────────────────────────────────────────
// @desc    Patient verifies OTP to approve hospital access
// @route   POST /api/access/verify
// @access  Public (patient verifies from their side)
// ─────────────────────────────────────────────────────────────
const verifyOtp = async (req, res) => {
  try {
    const { patientId, hospitalId, otp } = req.body;

    // 1. Validate inputs
    if (!patientId || !hospitalId || !otp) {
      return res.status(400).json({
        success: false,
        message: "patientId, hospitalId, and otp are required",
      });
    }

    // 2. Find the most recent pending request for this pair
    //    Explicitly select otp (select: false in schema)
    const accessRequest = await AccessRequest.findOne({
      patientId,
      hospitalId,
      status: "pending",
    })
      .select("+otp")
      .sort({ createdAt: -1 }); // latest request first

    if (!accessRequest) {
      return res.status(404).json({
        success: false,
        message: "No pending access request found for this patient and hospital",
      });
    }

    // 3. Check if OTP has expired
    if (accessRequest.isExpired()) {
      // Mark as expired in DB for audit trail
      accessRequest.status = "expired";
      await accessRequest.save();

      return res.status(410).json({
        success: false,
        message: "OTP has expired. Please ask the hospital to request a new one.",
      });
    }

    // 4. Validate OTP value
    if (accessRequest.otp !== otp.toString().trim()) {
      return res.status(401).json({
        success: false,
        message: "Incorrect OTP. Please try again.",
      });
    }

    // 5. Approve access
    accessRequest.status = "approved";
    await accessRequest.save();

    res.status(200).json({
      success: true,
      message: "Access approved successfully. The hospital can now view your records.",
      data: {
        patientId,
        hospitalId,
        status: "approved",
        approvedAt: new Date(),
      },
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ success: false, message: "Invalid ID format" });
    }
    console.error("verifyOtp error:", error);
    res.status(500).json({ success: false, message: "Server error during OTP verification" });
  }
};

// ─────────────────────────────────────────────────────────────
// @desc    Check if a hospital has approved access to a patient
// @route   GET /api/access/status/:patientId
// @access  Private (Hospital JWT required)
// ─────────────────────────────────────────────────────────────
const checkAccessStatus = async (req, res) => {
  try {
    const { patientId } = req.params;
    const hospitalId = req.hospital.id;

    const accessRequest = await AccessRequest.findOne({
      patientId,
      hospitalId,
      status: "approved",
    }).sort({ createdAt: -1 });

    const hasAccess = !!accessRequest;

    res.status(200).json({
      success: true,
      hasAccess,
      data: hasAccess
        ? {
            patientId,
            hospitalId,
            status: accessRequest.status,
            approvedAt: accessRequest.updatedAt,
          }
        : null,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ success: false, message: "Invalid patientId format" });
    }
    console.error("checkAccessStatus error:", error);
    res.status(500).json({ success: false, message: "Server error checking access status" });
  }
};

module.exports = { requestAccess, verifyOtp, checkAccessStatus };
