const express = require("express");
const router = express.Router();

const {
  requestAccess,
  verifyOtp,
  checkAccessStatus,
} = require("../controllers/accessController");
const { protect } = require("../middleware/authMiddleware");

// ─── Hospital requests access to a patient (JWT protected) ───
// POST /api/access/request
router.post("/request", protect, requestAccess);

// ─── Patient submits OTP to approve access (public) ──────────
// POST /api/access/verify
router.post("/verify", verifyOtp);

// ─── Hospital checks if it has approved access (JWT protected) 
// GET  /api/access/status/:patientId
router.get("/status/:patientId", protect, checkAccessStatus);

module.exports = router;
