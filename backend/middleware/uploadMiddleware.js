const multer = require("multer");
const path = require("path");
const fs = require("fs");

// ─── Ensure uploads directory exists ─────────────────────────
const uploadDir = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// ─── Storage Engine ───────────────────────────────────────────
// Saves files to disk under /uploads with a unique filename
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Format: report-<hospitalId>-<timestamp>.<ext>
    // e.g.  report-664abc123-1714900000000.pdf
    const hospitalId = req.hospital?.id || "unknown";
    const timestamp  = Date.now();
    const ext        = path.extname(file.originalname).toLowerCase();
    cb(null, `report-${hospitalId}-${timestamp}${ext}`);
  },
});

// ─── File Filter ──────────────────────────────────────────────
// Accept PDF and common image formats only
const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = [
    "application/pdf",
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
  ];

  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true); // accept file
  } else {
    cb(
      new Error("Invalid file type. Only PDF, JPEG, PNG, and WEBP are allowed."),
      false
    );
  }
};

// ─── Multer Instance ──────────────────────────────────────────
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB max
  },
});

module.exports = upload;
