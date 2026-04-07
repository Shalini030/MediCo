const jwt = require("jsonwebtoken");
const Hospital = require("../models/Hospital");

// ─────────────────────────────────────────────────────────────
// @desc    Protect routes — verify JWT and attach hospital to req
// @usage   Add as middleware to any protected route
//          e.g. router.get("/profile", protect, getProfile)
// ─────────────────────────────────────────────────────────────
const protect = async (req, res, next) => {
  let token;

  // 1. Extract token from Authorization header (Bearer <token>)
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    token = authHeader.split(" ")[1];
  }

  // 2. Reject if no token found
  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Access denied. No token provided.",
    });
  }

  try {
    // 3. Verify token signature and expiry
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 4. Attach the hospital payload to the request object
    //    We fetch a fresh record (so revoked/deleted hospitals are rejected)
    const hospital = await Hospital.findById(decoded.id);
    if (!hospital) {
      return res.status(401).json({
        success: false,
        message: "Token is valid but hospital no longer exists.",
      });
    }

    req.hospital = { id: hospital._id, name: hospital.name, email: hospital.email };
    next();
  } catch (error) {
    // Handle specific JWT errors with clear messages
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ success: false, message: "Token has expired. Please login again." });
    }
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({ success: false, message: "Invalid token. Please login again." });
    }

    console.error("Auth middleware error:", error);
    res.status(500).json({ success: false, message: "Server error during authentication" });
  }
};

module.exports = { protect };
