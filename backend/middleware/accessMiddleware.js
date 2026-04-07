const AccessRequest = require("../models/AccessRequest");

// ─────────────────────────────────────────────────────────────
// @desc    Middleware — blocks route if hospital does not have
//          an approved AccessRequest for the target patient.
//
// @usage   Add after `protect` on any route that needs access
//          control. Expects :patientId in route params OR
//          req.body.patientId.
//
//          e.g. router.get("/:patientId/records",
//                  protect, checkAccess, getRecords)
// ─────────────────────────────────────────────────────────────
const checkAccess = async (req, res, next) => {
  try {
    // Resolve patientId from params, body, or query
    const patientId =
      req.params.patientId ||
      req.params.id ||
      req.body.patientId ||
      req.query.patientId;

    const hospitalId = req.hospital.id; // set by protect middleware

    if (!patientId) {
      return res.status(400).json({
        success: false,
        message: "patientId is required to verify access",
      });
    }

    const access = await AccessRequest.findOne({
      patientId,
      hospitalId,
      status: "approved",
    });

    if (!access) {
      return res.status(403).json({
        success: false,
        message:
          "Access not granted. Request OTP-based access and have the patient approve it first.",
      });
    }

    // Attach access record to req for downstream use if needed
    req.accessRecord = access;
    next();
  } catch (error) {
    console.error("checkAccess middleware error:", error);
    res.status(500).json({ success: false, message: "Server error during access check" });
  }
};

module.exports = { checkAccess };
