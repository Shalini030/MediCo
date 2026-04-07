const path = require("path");
const fs = require("fs");
const Patient = require("../models/Patient");
const AccessRequest = require("../models/AccessRequest");
const { generateSummary } = require("../utils/aiSummary");

// ─────────────────────────────────────────────────────────────
// @desc    Upload a medical report and attach it to a patient
// @route   POST /api/reports/upload
// @access  Private — Hospital JWT required + approved access
// ─────────────────────────────────────────────────────────────
const uploadReport = async (req, res) => {
  // Multer errors are handled by the errorHandler in routes,
  // so by the time we reach here a valid file is guaranteed.

  try {
    const { patientId, title } = req.body;
    const hospitalId = req.hospital.id;

    // 1. Validate required body fields
    if (!patientId || !title) {
      // Clean up the uploaded file if validation fails
      if (req.file) fs.unlinkSync(req.file.path);
      return res.status(400).json({
        success: false,
        message: "patientId and title are required",
      });
    }

    // 2. Ensure a file was actually uploaded
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded. Please attach a PDF or image file.",
      });
    }

    // 3. Verify patient exists
    const patient = await Patient.findById(patientId);
    if (!patient) {
      fs.unlinkSync(req.file.path); // remove orphaned file
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    // 4. Access control — hospital must have approved access
    const access = await AccessRequest.findOne({
      patientId,
      hospitalId,
      status: "approved",
    });

    if (!access) {
      fs.unlinkSync(req.file.path); // remove orphaned file
      return res.status(403).json({
        success: false,
        message:
          "Access not granted. You must have approved access to upload reports for this patient.",
      });
    }

    // 5. Build the publicly accessible file URL
    //    e.g. http://localhost:5000/uploads/report-abc-123.pdf
    const fileUrl = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;

    // 6. Generate mock AI summary based on report title
    const summary = generateSummary(title);

    // 7. Build the new report sub-document
    const newReport = {
      title:      title.trim(),
      fileUrl,
      summary,
      date:       new Date(),
      hospitalId,
    };

    // 8. Push report into patient's reports array and save
    patient.reports.push(newReport);
    await patient.save();

    // 9. Return the newly added report (last item in the array)
    const savedReport = patient.reports[patient.reports.length - 1];

    res.status(201).json({
      success: true,
      message: "Report uploaded and attached to patient record successfully",
      data: {
        reportId:  savedReport._id,
        patientId: patient._id,
        title:     savedReport.title,
        fileUrl:   savedReport.fileUrl,
        summary:   savedReport.summary,
        date:      savedReport.date,
        hospitalId: savedReport.hospitalId,
      },
    });
  } catch (error) {
    // Clean up uploaded file on any unexpected error
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    if (error.name === "CastError") {
      return res.status(400).json({ success: false, message: "Invalid patientId format" });
    }
    console.error("uploadReport error:", error);
    res.status(500).json({ success: false, message: "Server error during report upload" });
  }
};

// ─────────────────────────────────────────────────────────────
// @desc    Get all reports for a patient
// @route   GET /api/reports/:patientId
// @access  Private — Hospital JWT + approved access
// ─────────────────────────────────────────────────────────────
const getPatientReports = async (req, res) => {
  try {
    const { patientId } = req.params;
    const hospitalId = req.hospital.id;

    // 1. Verify patient exists
    const patient = await Patient.findById(patientId);
    if (!patient) {
      return res.status(404).json({ success: false, message: "Patient not found" });
    }

    // 2. Access control
    const access = await AccessRequest.findOne({
      patientId,
      hospitalId,
      status: "approved",
    });

    if (!access) {
      return res.status(403).json({
        success: false,
        message: "Access not granted. Request and receive patient approval first.",
      });
    }

    // 3. Return reports sorted by date descending (newest first)
    const reports = [...patient.reports].sort(
      (a, b) => new Date(b.date) - new Date(a.date)
    );

    res.status(200).json({
      success: true,
      count: reports.length,
      data: reports,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ success: false, message: "Invalid patientId format" });
    }
    console.error("getPatientReports error:", error);
    res.status(500).json({ success: false, message: "Server error fetching reports" });
  }
};

module.exports = { uploadReport, getPatientReports };
