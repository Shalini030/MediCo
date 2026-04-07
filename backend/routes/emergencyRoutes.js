const express = require("express");
const router = express.Router();

const { emergencyAccess } = require("../controllers/emergencyController");

// ─────────────────────────────────────────────────────────────
// GET /api/emergency/:patientId
//
// Public endpoint — no JWT required.
// Returns ONLY: name, bloodGroup, allergies, diseases.
// Full records, reports, and contact info are never exposed.
// ─────────────────────────────────────────────────────────────
router.get("/:patientId", emergencyAccess);

module.exports = router;
