const express = require("express");
const router = express.Router();

const {
  registerPatient,
  getPatientById,
  searchPatient,
} = require("../controllers/patientController");
const { protect } = require("../middleware/authMiddleware");

// ─── Public Routes ────────────────────────────────────────────

// POST /api/patients/register
// Register a new patient (self-registration, no auth required)
router.post("/register", registerPatient);

// ─── Protected Routes (Hospital JWT required) ─────────────────

// GET /api/patients/search?phone=9876543210
// GET /api/patients/search?patientId=<id>
// IMPORTANT: /search must be defined BEFORE /:id
// Otherwise Express will treat "search" as a dynamic :id param
router.get("/search", protect, searchPatient);

// GET /api/patients/:id
// Get full patient record — only if access is approved
router.get("/:id", protect, getPatientById);

module.exports = router;
