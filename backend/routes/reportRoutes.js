const express = require("express");
const router = express.Router();

const { uploadReport, getPatientReports } = require("../controllers/reportController");
const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

// ─── Multer error handler wrapper ────────────────────────────
// Multer throws its own error objects; this wrapper catches them
// and returns a clean JSON response instead of crashing Express.
const multerErrorHandler = (req, res, next) => {
  // "report" matches the field name expected in the form-data
  upload.single("report")(req, res, (err) => {
    if (err) {
      // Multer-specific errors (file size, file type, etc.)
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
          success: false,
          message: "File too large. Maximum allowed size is 10 MB.",
        });
      }
      // fileFilter rejection or other multer error
      return res.status(400).json({
        success: false,
        message: err.message || "File upload error",
      });
    }
    // No multer error — proceed to controller
    next();
  });
};

// ─── Routes ───────────────────────────────────────────────────

// POST /api/reports/upload
// Upload a report file and attach it to a patient
// Form-data fields: report (file), patientId, title
router.post("/upload", protect, multerErrorHandler, uploadReport);

// GET /api/reports/:patientId
// Get all reports for a patient (newest first)
router.get("/:patientId", protect, getPatientReports);

module.exports = router;
