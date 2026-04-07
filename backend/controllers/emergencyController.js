const Patient = require("../models/Patient");

// ─────────────────────────────────────────────────────────────
// @desc    Emergency access — returns ONLY critical patient data
//          No authentication required (public endpoint)
//          Intended for emergency medical situations where a
//          doctor needs instant access to life-critical info.
//
// @route   GET /api/emergency/:patientId
// @access  Public
//
// ⚠️  STRICT DATA LIMIT — only bloodGroup, allergies, diseases
//     are returned. Full record, reports, and contact details
//     are intentionally excluded.
// ─────────────────────────────────────────────────────────────
const emergencyAccess = async (req, res) => {
  try {
    const { patientId } = req.params;

    // 1. Fetch only the fields needed for emergency care.
    //    Using .select() ensures nothing extra is ever sent,
    //    even if the Patient schema gains new fields later.
    const patient = await Patient.findById(patientId).select(
      "name bloodGroup allergies diseases"
    );

    // 2. Patient not found
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found. Please verify the patient ID.",
      });
    }

    // 3. Return strictly limited emergency data
    res.status(200).json({
      success: true,
      emergency: true,
      warning: "This data is intended for emergency medical use only.",
      data: {
        name:       patient.name,
        bloodGroup: patient.bloodGroup,
        allergies:  patient.allergies,  // critical — drug/substance reactions
        diseases:   patient.diseases,   // critical — existing conditions
      },
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid patient ID format.",
      });
    }
    console.error("emergencyAccess error:", error);
    res.status(500).json({
      success: false,
      message: "Server error during emergency data retrieval.",
    });
  }
};

module.exports = { emergencyAccess };
