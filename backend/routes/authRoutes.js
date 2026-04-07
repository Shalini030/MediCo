const express = require("express");
const router = express.Router();

const { registerHospital, loginHospital, getMe } = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

// ─── Public Routes ────────────────────────────────────────────
// POST /api/auth/register  →  Register a new hospital
router.post("/register", registerHospital);

// POST /api/auth/login     →  Login and receive JWT
router.post("/login", loginHospital);

// ─── Protected Routes ─────────────────────────────────────────
// GET  /api/auth/me        →  Get logged-in hospital profile
router.get("/me", protect, getMe);

module.exports = router;
