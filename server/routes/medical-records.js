import express from "express";
import jwt from "jsonwebtoken";
import MedicalRecord from "../models/MedicalRecord.js";
import User from "../models/User.js";
import multer from "multer";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "healthsenseplus_secret_key_2024";

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/medical-records/");
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + "-" + file.originalname);
  },
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: function (req, file, cb) {
    // Accept only certain file types
    const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx/;
    const extname = allowedTypes.test(file.originalname.toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error("Only images, PDFs, and documents are allowed"));
    }
  },
});

// Middleware to verify JWT token
const authenticateToken = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace("Bearer ", "");

    if (!token) {
      return res.status(401).json({ message: "No token provided" });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error("Auth error:", error);
    res.status(401).json({ message: "Invalid token" });
  }
};

// Get medical records
router.get("/", authenticateToken, async (req, res) => {
  try {
    let query = {};

    // Patients can only see their own records
    if (req.user.role === "patient") {
      query.patient = req.user._id;
    }
    // Doctors can see records for their appointments
    else if (req.user.role === "doctor") {
      query.doctor = req.user._id;
    }
    // Admins can see all records
    else if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" });
    }

    const records = await MedicalRecord.find(query)
      .populate("patient", "firstName lastName email")
      .populate("doctor", "firstName lastName specialization")
      .sort({ date: -1 })
      .limit(50);

    res.json({ records });
  } catch (error) {
    console.error("Error fetching medical records:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Create new medical record
router.post("/", authenticateToken, upload.single("file"), async (req, res) => {
  try {
    const { title, description, type } = req.body;

    // For now, only patients can upload their own records
    if (req.user.role !== "patient") {
      return res
        .status(403)
        .json({ message: "Only patients can upload medical records" });
    }

    const recordData = {
      patient: req.user._id,
      title,
      description,
      type,
      date: new Date(),
    };

    // Add file attachment if uploaded
    if (req.file) {
      recordData.attachments = [
        {
          filename: req.file.filename,
          originalName: req.file.originalname,
          mimetype: req.file.mimetype,
          size: req.file.size,
          url: `/uploads/medical-records/${req.file.filename}`,
        },
      ];
    }

    const record = new MedicalRecord(recordData);
    await record.save();

    await record.populate("patient", "firstName lastName email");

    res.status(201).json({
      message: "Medical record created successfully",
      record,
    });
  } catch (error) {
    console.error("Error creating medical record:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get medical record by ID
router.get("/:id", authenticateToken, async (req, res) => {
  try {
    const record = await MedicalRecord.findById(req.params.id)
      .populate("patient", "firstName lastName email")
      .populate("doctor", "firstName lastName specialization");

    if (!record) {
      return res.status(404).json({ message: "Medical record not found" });
    }

    // Check access permissions
    const hasAccess =
      req.user.role === "admin" ||
      (req.user.role === "patient" &&
        record.patient._id.equals(req.user._id)) ||
      (req.user.role === "doctor" &&
        record.doctor &&
        record.doctor._id.equals(req.user._id));

    if (!hasAccess) {
      return res.status(403).json({ message: "Access denied" });
    }

    res.json({ record });
  } catch (error) {
    console.error("Error fetching medical record:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Update medical record
router.patch("/:id", authenticateToken, async (req, res) => {
  try {
    const { title, description, type, notes, diagnosis, treatment } = req.body;

    const record = await MedicalRecord.findById(req.params.id);
    if (!record) {
      return res.status(404).json({ message: "Medical record not found" });
    }

    // Check permissions
    const canEdit =
      req.user.role === "admin" ||
      (req.user.role === "patient" && record.patient.equals(req.user._id)) ||
      (req.user.role === "doctor" &&
        record.doctor &&
        record.doctor.equals(req.user._id));

    if (!canEdit) {
      return res.status(403).json({ message: "Access denied" });
    }

    // Update allowed fields
    if (title) record.title = title;
    if (description) record.description = description;
    if (type) record.type = type;

    // Doctors can add medical notes
    if (req.user.role === "doctor") {
      if (notes) record.notes = notes;
      if (diagnosis) record.diagnosis = diagnosis;
      if (treatment) record.treatment = treatment;
    }

    await record.save();
    await record.populate("patient", "firstName lastName email");
    await record.populate("doctor", "firstName lastName specialization");

    res.json({
      message: "Medical record updated successfully",
      record,
    });
  } catch (error) {
    console.error("Error updating medical record:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Delete medical record
router.delete("/:id", authenticateToken, async (req, res) => {
  try {
    const record = await MedicalRecord.findById(req.params.id);
    if (!record) {
      return res.status(404).json({ message: "Medical record not found" });
    }

    // Only patients can delete their own records, or admins
    const canDelete =
      req.user.role === "admin" ||
      (req.user.role === "patient" && record.patient.equals(req.user._id));

    if (!canDelete) {
      return res.status(403).json({ message: "Access denied" });
    }

    await MedicalRecord.findByIdAndDelete(req.params.id);

    res.json({ message: "Medical record deleted successfully" });
  } catch (error) {
    console.error("Error deleting medical record:", error);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
