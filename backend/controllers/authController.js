const jwt = require("jsonwebtoken");
const Hospital = require("../models/Hospital");

// ─── Helper: Generate JWT Token ───────────────────────────────
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
};

// ─── Helper: Send token response ──────────────────────────────
const sendTokenResponse = (hospital, statusCode, res) => {
  const token = generateToken(hospital._id);

  res.status(statusCode).json({
    success: true,
    token,
    hospital: {
      id: hospital._id,
      name: hospital.name,
      email: hospital.email,
    },
  });
};

// ─────────────────────────────────────────────────────────────
// @desc    Register a new hospital
// @route   POST /api/auth/register
// @access  Public
// ─────────────────────────────────────────────────────────────
const registerHospital = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // 1. Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide name, email, and password",
      });
    }

    // 2. Check if hospital already exists
    const existingHospital = await Hospital.findOne({ email });
    if (existingHospital) {
      return res.status(409).json({
        success: false,
        message: "A hospital with this email already exists",
      });
    }

    // 3. Create hospital — password is hashed via pre-save hook in model
    const hospital = await Hospital.create({ name, email, password });

    // 4. Respond with token
    sendTokenResponse(hospital, 201, res);
  } catch (error) {
    // Handle Mongoose validation errors
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages[0] });
    }
    console.error("Register error:", error);
    res.status(500).json({ success: false, message: "Server error during registration" });
  }
};

// ─────────────────────────────────────────────────────────────
// @desc    Login hospital and return JWT
// @route   POST /api/auth/login
// @access  Public
// ─────────────────────────────────────────────────────────────
const loginHospital = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Validate required fields
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide email and password",
      });
    }

    // 2. Find hospital — explicitly select password (select: false in schema)
    const hospital = await Hospital.findOne({ email }).select("+password");
    if (!hospital) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // 3. Compare entered password with hashed password
    const isMatch = await hospital.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // 4. Respond with token
    sendTokenResponse(hospital, 200, res);
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ success: false, message: "Server error during login" });
  }
};

// ─────────────────────────────────────────────────────────────
// @desc    Get currently logged-in hospital profile
// @route   GET /api/auth/me
// @access  Private (requires JWT)
// ─────────────────────────────────────────────────────────────
const getMe = async (req, res) => {
  try {
    // req.hospital is set by the protect middleware
    const hospital = await Hospital.findById(req.hospital.id);
    if (!hospital) {
      return res.status(404).json({ success: false, message: "Hospital not found" });
    }

    res.status(200).json({
      success: true,
      hospital: {
        id: hospital._id,
        name: hospital.name,
        email: hospital.email,
        createdAt: hospital.createdAt,
      },
    });
  } catch (error) {
    console.error("GetMe error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

module.exports = { registerHospital, loginHospital, getMe };
