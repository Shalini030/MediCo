const Patient = require("../models/Patient");
const AccessRequest = require("../models/AccessRequest");

// ─── Helper: Check if hospital has approved access to patient ─
const hasApprovedAccess = async (patientId, hospitalId) => {
  const access = await AccessRequest.findOne({
    patientId,
    hospitalId,
    status: "approved",
  });
  return !!access;
};

// ─────────────────────────────────────────────────────────────
// @desc    Register a new patient
// @route   POST /api/patients/register
// @access  Public (patients self-register)
// ─────────────────────────────────────────────────────────────
const registerPatient = async (req, res) => {
  try {
    const { name, age, phone, email, bloodGroup, diseases, allergies } = req.body;

    // 1. Validate required fields
    if (!name || !age || !phone || !bloodGroup) {
      return res.status(400).json({
        success: false,
        message: "name, age, phone, and bloodGroup are required",
      });
    }

    // 2. Check for duplicate phone number
    const existingPatient = await Patient.findOne({ phone });
    if (existingPatient) {
      return res.status(409).json({
        success: false,
        message: "A patient with this phone number is already registered",
      });
    }

    // 3. Create patient
    const patient = await Patient.create({
      name,
      age,
      phone,
      email: email || undefined,   // optional — skip if not provided
      bloodGroup,
      diseases: diseases || [],
      allergies: allergies || [],
    });

    res.status(201).json({
      success: true,
      message: "Patient registered successfully",
      data: {
        id: patient._id,
        name: patient.name,
        age: patient.age,
        phone: patient.phone,
        bloodGroup: patient.bloodGroup,
        diseases: patient.diseases,
        allergies: patient.allergies,
        createdAt: patient.createdAt,
      },
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages[0] });
    }
    // Catch duplicate key errors from MongoDB (e.g. race condition)
    if (error.code === 11000) {
      const field = Object.keys(error.keyValue)[0];
      return res.status(409).json({
        success: false,
        message: `A patient with this ${field} already exists`,
      });
    }
    console.error("registerPatient error:", error);
    res.status(500).json({ success: false, message: "Server error during patient registration" });
  }
};

// ─────────────────────────────────────────────────────────────
// @desc    Get full patient details by ID (including reports)
// @route   GET /api/patients/:id
// @access  Private — Hospital must have approved access
// ─────────────────────────────────────────────────────────────
const getPatientById = async (req, res) => {
  try {
    const patientId = req.params.id;
    const hospitalId = req.hospital.id; // from protect middleware

    // 1. Verify patient exists
    const patient = await Patient.findById(patientId);
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    // 2. Enforce access control
    const approved = await hasApprovedAccess(patientId, hospitalId);
    if (!approved) {
      return res.status(403).json({
        success: false,
        message:
          "Access not granted. Please request OTP-based access and have the patient approve it.",
      });
    }

    // 3. Return full patient record including reports
    res.status(200).json({
      success: true,
      data: patient,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ success: false, message: "Invalid patient ID format" });
    }
    console.error("getPatientById error:", error);
    res.status(500).json({ success: false, message: "Server error fetching patient" });
  }
};

// ─────────────────────────────────────────────────────────────
// @desc    Search patient by phone number OR patientId
// @route   GET /api/patients/search?phone=9876543210
//          GET /api/patients/search?patientId=<id>
// @access  Private — Hospital JWT required
//          NOTE: Returns only basic info (no reports) before access
//                is approved, so hospitals can identify the right
//                patient before requesting OTP access.
// ─────────────────────────────────────────────────────────────
const searchPatient = async (req, res) => {
  try {
    const { phone, patientId } = req.query;
    const hospitalId = req.hospital.id;

    // 1. At least one search param required
    if (!phone && !patientId) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one search parameter: phone or patientId",
      });
    }

    // 2. Build query — phone takes priority if both provided
    let patient;
    if (phone) {
      patient = await Patient.findOne({ phone: phone.trim() });
    } else {
      patient = await Patient.findById(patientId);
    }

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "No patient found matching the search criteria",
      });
    }

    // 3. Check if this hospital has approved access
    const approved = await hasApprovedAccess(patient._id, hospitalId);

    // 4a. Approved — return full record including reports
    if (approved) {
      return res.status(200).json({
        success: true,
        accessStatus: "approved",
        data: patient,
      });
    }

    // 4b. Not approved — return limited preview only
    //     Enough for the hospital to confirm identity and request OTP
    return res.status(200).json({
      success: true,
      accessStatus: "not_approved",
      message:
        "Patient found. Request OTP-based access to view full medical records.",
      data: {
        id: patient._id,
        name: patient.name,
        age: patient.age,
        bloodGroup: patient.bloodGroup,
        phone: patient.phone,
      },
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ success: false, message: "Invalid patient ID format" });
    }
    console.error("searchPatient error:", error);
    res.status(500).json({ success: false, message: "Server error during patient search" });
  }
};

module.exports = { registerPatient, getPatientById, searchPatient };
